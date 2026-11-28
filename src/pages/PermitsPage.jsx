import { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { usePermits } from '@/features/permits/usePermits';
import { useRolePermissions } from '@/lib/supabase/hooks/useRolePermissions';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { supabase } from '@/lib/supabase/client';
import PermitQueueList from '@/features/permits/PermitQueueList';
import PermitDetailCard from '@/features/permits/PermitDetailCard';
import PermitActionPanel from '@/features/permits/PermitActionPanel';
import CreatePermitModal from '@/features/permits/CreatePermitModal';
import PermitPrintView from '@/features/permits/PermitPrintView';

export default function PermitsPage() {
  const { profile } = useAuth();
  const perms = useRolePermissions();
  const { permits: rawPermits, loading, refetch } = usePermits();

  const permits = useMemo(() => {
    if (perms.role === 'wali_kelas' && profile?.id) {
      return rawPermits.filter(
        (p) => p.visit?.students?.wali_kelas_id === profile.id
      );
    }
    return rawPermits;
  }, [rawPermits, perms.role, profile?.id]);

  const [selectedId, setSelectedId] = useState(null);
  const [checkedIds, setCheckedIds] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [printedIds, setPrintedIds] = useState([]);

  // Auto-select first permit & prune stale checked IDs
  useEffect(() => {
    if (permits.length > 0 && !permits.some((p) => p.id === selectedId)) {
      setSelectedId(permits[0].id);
    } else if (permits.length === 0) {
      setSelectedId(null);
    }
    setCheckedIds((prev) => prev.filter((id) => permits.some((p) => p.id === id)));
  }, [permits, selectedId]);

  // Realtime updates on return_permits
  useEffect(() => {
    const channelId = `permits-sync-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'return_permits' },
        () => refetch()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  const selectedPermit = useMemo(
    () => permits.find((p) => p.id === selectedId) || null,
    [permits, selectedId]
  );

  // Count permits awaiting action by the current user's role
  const pendingActionCount = useMemo(() => {
    if (perms.role === 'wali_kelas') {
      return permits.filter((p) => p.status === 'pending_wali').length;
    }
    if (perms.role === 'kesiswaan') {
      return permits.filter((p) => p.status === 'pending_kesiswaan').length;
    }
    if (perms.role === 'tu') {
      return permits.filter((p) => p.status === 'pending_tu').length;
    }
    return 0;
  }, [permits, perms.role]);

  const handleToggleCheck = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (checkedIds.length === permits.length) {
      setCheckedIds([]);
    } else {
      setCheckedIds(permits.map((p) => p.id));
    }
  };

  const handleDeleteSelected = async () => {
    if (checkedIds.length === 0) return;
    setDeleting(true);
    setDeleteError('');
    try {
      const { error } = await supabase
        .from('return_permits')
        .delete()
        .in('id', checkedIds);
      if (error) throw error;

      setCheckedIds([]);
      setDeleteConfirmOpen(false);
      await refetch();
    } catch (err) {
      setDeleteError(err.message || 'Gagal menghapus riwayat izin pulang.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
            BIROKRASI TERINTEGRASI
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
            Perizinan
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Alur persetujuan izin pulang: Dokter → Wali Kelas → Kesiswaan → Tata Usaha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {perms.canDeletePermit && checkedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setDeleteError('');
                setDeleteConfirmOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100/70"
            >
              <Trash2 className="h-4 w-4" />
              Hapus Terpilih ({checkedIds.length})
            </button>
          )}

          {perms.canCreatePermit && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-600"
            >
              <Plus className="h-4 w-4" />
              Ajukan Izin Pulang
            </button>
          )}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <PermitQueueList
            permits={permits}
            selectedId={selectedId}
            onSelect={(p) => setSelectedId(p.id)}
            pendingActionCount={pendingActionCount}
            loading={loading}
            canDelete={perms.canDeletePermit}
            checkedIds={checkedIds}
            onToggleCheck={handleToggleCheck}
            onToggleSelectAll={handleToggleSelectAll}
            onRequestDeleteSelected={() => {
              setDeleteError('');
              setDeleteConfirmOpen(true);
            }}
          />
        </div>

        <div className="lg:col-span-8">
          <PermitDetailCard
            permit={selectedPermit}
            actionSlot={
              <PermitActionPanel
                permit={selectedPermit}
                hasPrinted={printedIds.includes(selectedPermit?.id)}
                onUpdated={refetch}
                onOpenPrint={() => setPrintOpen(true)}
              />
            }
          />
        </div>
      </div>

      <CreatePermitModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={refetch}
      />

      <PermitPrintView
        permit={printOpen ? selectedPermit : null}
        onClose={() => setPrintOpen(false)}
        onPrinted={() => {
          if (selectedPermit?.id) {
            setPrintedIds((prev) =>
              prev.includes(selectedPermit.id) ? prev : [...prev, selectedPermit.id]
            );
          }
        }}
      />

      {/* Delete Confirmation Modal */}
      <AnimatedModal
        open={deleteConfirmOpen}
        onClose={() => !deleting && setDeleteConfirmOpen(false)}
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-neutral-900">
              Hapus Riwayat Izin Pulang?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              Anda akan menghapus <strong>{checkedIds.length}</strong> data pengajuan izin pulang dari database secara permanen. Tindakan ini tidak dapat dibatalkan.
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
            onClick={() => setDeleteConfirmOpen(false)}
            className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-canvas"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDeleteSelected}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Ya, Hapus ({checkedIds.length})
          </button>
        </div>
      </AnimatedModal>
    </PageWrapper>
  );
}
