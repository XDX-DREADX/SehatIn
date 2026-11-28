import { useState, useMemo, useEffect } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { useConsultations } from '@/features/chat/useConsultations';
import { useVisits } from '@/features/patients/useVisits';
import { useRolePermissions } from '@/lib/supabase/hooks/useRolePermissions';
import { supabase } from '@/lib/supabase/client';
import { UKS_HOURS } from '@/utils/constants';
import SessionList from '@/features/chat/SessionList';
import ChatArea from '@/features/chat/ChatArea';
import PatientVitalsPanel from '@/features/chat/PatientVitalsPanel';
import OpenQuestionModal from '@/features/chat/OpenQuestionModal';
import EndSummaryModal from '@/features/chat/EndSummaryModal';

function isWithinOperationalHours() {
  const now = new Date();
  const hhmm = now.toTimeString().slice(0, 5);
  return hhmm >= UKS_HOURS.open && hhmm <= UKS_HOURS.close;
}

export default function ConsultationsPage() {
  const perms = useRolePermissions();
  const [activeTab, setActiveTab] = useState('live_chat');
  const { consultations, loading, refetch } = useConsultations({ type: activeTab });
  const { visits } = useVisits();

  const [selectedId, setSelectedId] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [openQuestionOpen, setOpenQuestionOpen] = useState(false);
  const [endSummaryOpen, setEndSummaryOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Auto-select first session when tab or list changes & prune stale checked IDs
  useEffect(() => {
    if (consultations.length > 0 && !consultations.some((c) => c.id === selectedId)) {
      setSelectedId(consultations[0].id);
    } else if (consultations.length === 0) {
      setSelectedId(null);
    }
    setCheckedIds((prev) => prev.filter((id) => consultations.some((c) => c.id === id)));
  }, [consultations, selectedId]);

  // Realtime sync on consultations table (e.g. session closed by doctor)
  useEffect(() => {
    const channelId = `consultations-sync-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'consultations' },
        () => refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  const activeConsultation = useMemo(
    () => consultations.find((c) => c.id === selectedId) || null,
    [consultations, selectedId]
  );

  // Gather past visits for the selected student
  const patientHistory = useMemo(() => {
    const nis = activeConsultation?.visit?.students?.nis;
    if (!nis) return [];
    return visits.filter(
      (v) => v.students?.nis === nis && v.id !== activeConsultation.visit_id
    );
  }, [visits, activeConsultation]);

  const handleToggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (checkedIds.length === consultations.length) {
      setCheckedIds([]);
    } else {
      setCheckedIds(consultations.map((c) => c.id));
    }
  };

  const handleConfirmDelete = async () => {
    const targetIds = bulkDeleteOpen
      ? checkedIds
      : deleteTarget
        ? [deleteTarget.id]
        : [];
    if (targetIds.length === 0) return;

    setDeleting(true);
    setDeleteError('');
    try {
      // Hapus pesan terkait terlebih dahulu agar aman walau FK tanpa cascade
      const { error: msgErr } = await supabase
        .from('chat_messages')
        .delete()
        .in('consultation_id', targetIds);
      if (msgErr) throw msgErr;

      const { error: consErr } = await supabase
        .from('consultations')
        .delete()
        .in('id', targetIds);
      if (consErr) throw consErr;

      if (selectedId && targetIds.includes(selectedId)) {
        setSelectedId(null);
      }
      setCheckedIds((prev) => prev.filter((id) => !targetIds.includes(id)));
      setDeleteTarget(null);
      setBulkDeleteOpen(false);
      await refetch();
    } catch (err) {
      setDeleteError(err.message || 'Gagal menghapus riwayat konsultasi.');
    } finally {
      setDeleting(false);
    }
  };

  const operational = isWithinOperationalHours();

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
          {operational ? 'DALAM JAM OPERASIONAL' : 'DI LUAR JAM OPERASIONAL'}
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
          Konsultasi
        </h1>
      </div>

      {/* Split-Screen Telemedis Container */}
      <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface shadow-xs lg:grid-cols-12">
        {/* Left: Session List */}
        <div className="lg:col-span-3">
          <SessionList
            sessions={consultations}
            activeTab={activeTab}
            onTabChange={(tab) => {
              setActiveTab(tab);
              setSelectedId(null);
              setCheckedIds([]);
            }}
            selectedId={selectedId}
            onSelect={(s) => setSelectedId(s.id)}
            canOpenQuestion={perms.canOpenQuestion || perms.role === 'dokter'}
            onOpenNewQuestion={() => setOpenQuestionOpen(true)}
            canDelete={perms.canDeleteConsultation}
            checkedIds={checkedIds}
            onToggleCheck={handleToggleCheck}
            onToggleSelectAll={handleToggleSelectAll}
            onRequestDeleteSelected={() => {
              setDeleteError('');
              setBulkDeleteOpen(true);
            }}
            onRequestDelete={(s) => {
              setDeleteError('');
              setDeleteTarget(s);
            }}
            loading={loading}
          />
        </div>

        {/* Center: Live Chat Area */}
        <div className="lg:col-span-6">
          <ChatArea
            consultation={activeConsultation}
            canSendMessage={perms.canSendMessage}
            canCloseConsultation={perms.canCloseConsultation}
            onOpenEndSummary={() => setEndSummaryOpen(true)}
          />
        </div>

        {/* Right: Vitals, History & End Summary */}
        <div className="lg:col-span-3">
          <PatientVitalsPanel
            consultation={activeConsultation}
            patientHistory={patientHistory}
            canCloseConsultation={perms.canCloseConsultation}
            onOpenEndSummary={() => setEndSummaryOpen(true)}
          />
        </div>
      </div>

      {/* Modals */}
      <OpenQuestionModal
        open={openQuestionOpen}
        onClose={() => setOpenQuestionOpen(false)}
        onCreated={refetch}
      />

      <EndSummaryModal
        open={endSummaryOpen}
        consultation={activeConsultation}
        onClose={() => setEndSummaryOpen(false)}
        onClosed={refetch}
      />

      {/* Delete Consultation Confirmation Modal (Single & Bulk) */}
      <AnimatedModal
        open={Boolean(deleteTarget) || bulkDeleteOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
            setBulkDeleteOpen(false);
          }
        }}
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-900">
              Hapus Riwayat Konsultasi?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              {bulkDeleteOpen ? (
                <>
                  Anda akan menghapus{' '}
                  <strong className="text-neutral-800">{checkedIds.length}</strong> sesi
                  konsultasi beserta seluruh riwayat pesannya secara permanen dari sistem.
                </>
              ) : (
                <>
                  Seluruh riwayat pesan konsultasi milik{' '}
                  <strong className="text-neutral-800">
                    {deleteTarget?.visit?.students?.full_name || 'santri ini'}
                  </strong>{' '}
                  akan dihapus permanen dari sistem.
                </>
              )}
            </p>
          </div>
        </div>

        {deleteError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {deleteError}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              setDeleteTarget(null);
              setBulkDeleteOpen(false);
            }}
            className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-canvas"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirmDelete}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {bulkDeleteOpen ? `Ya, Hapus (${checkedIds.length})` : 'Ya, Hapus Riwayat'}
          </button>
        </div>
      </AnimatedModal>
    </PageWrapper>
  );
}
