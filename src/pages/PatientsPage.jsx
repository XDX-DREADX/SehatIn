import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { useVisits } from '@/features/patients/useVisits';
import { useStudents } from '@/features/patients/useStudents';
import { useRolePermissions } from '@/lib/supabase/hooks/useRolePermissions';
import VisitFilterBar from '@/features/patients/VisitFilterBar';
import VisitTable from '@/features/patients/VisitTable';
import AddVisitModal from '@/features/patients/AddVisitModal';
import VisitDetailDrawer from '@/features/patients/VisitDetailDrawer';
import { VISIT_STATUS } from '@/utils/constants';

export default function PatientsPage() {
  const perms = useRolePermissions();
  const { visits, loading, refetch } = useVisits();
  const { students } = useStudents();

  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [activeStatus, setActiveStatus] = useState('Semua');
  const [sortDesc, setSortDesc] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState(null);

  const classOptions = useMemo(() => {
    const set = new Set();
    students.forEach((s) => s.class_name && set.add(s.class_name));
    visits.forEach((v) => v.students?.class_name && set.add(v.students.class_name));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [students, visits]);

  // Compute counts per status across all visits
  const statusCounts = useMemo(() => {
    const counts = { Semua: visits.length };
    VISIT_STATUS.forEach((s) => {
      if (s !== 'Semua') counts[s] = 0;
    });
    visits.forEach((v) => {
      if (counts[v.status] !== undefined) counts[v.status] += 1;
    });
    return counts;
  }, [visits]);

  // Filter & sort client-side for instant responsiveness across joined student fields
  const filteredVisits = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = visits.filter((v) => {
      if (activeStatus !== 'Semua' && v.status !== activeStatus) return false;
      if (selectedClass !== 'Semua' && v.students?.class_name !== selectedClass) return false;
      if (!q) return true;
      const studentName = (v.students?.full_name || '').toLowerCase();
      const nis = (v.students?.nis || '').toLowerCase();
      const className = (v.students?.class_name || '').toLowerCase();
      const symptoms = (v.symptoms || '').toLowerCase();
      const code = `kj-${v.id.slice(0, 6)}`.toLowerCase();
      return (
        studentName.includes(q) ||
        nis.includes(q) ||
        className.includes(q) ||
        symptoms.includes(q) ||
        code.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const ta = new Date(a.check_in_time || 0).getTime();
      const tb = new Date(b.check_in_time || 0).getTime();
      return sortDesc ? tb - ta : ta - tb;
    });
  }, [visits, activeStatus, selectedClass, search, sortDesc]);

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
            REKAM KUNJUNGAN
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
            Data Pasien
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Seluruh kunjungan santri ke UKS, otomatis diurutkan dari input terbaru.
          </p>
        </div>

        {perms.canAddVisit && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-600"
          >
            <Plus className="h-4 w-4" />
            Tambah Kunjungan
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-5">
        <VisitFilterBar
          search={search}
          onSearchChange={setSearch}
          selectedClass={selectedClass}
          onClassChange={setSelectedClass}
          classOptions={classOptions}
          sortDesc={sortDesc}
          onToggleSort={() => setSortDesc((p) => !p)}
          activeStatus={activeStatus}
          onStatusChange={setActiveStatus}
          statusCounts={statusCounts}
        />
      </div>

      {/* Table */}
      <VisitTable
        visits={filteredVisits}
        loading={loading}
        onSelectVisit={(v) => setSelectedVisit(v)}
      />

      {/* Modals */}
      <AddVisitModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={refetch}
      />

      <VisitDetailDrawer
        visit={selectedVisit}
        onClose={() => setSelectedVisit(null)}
        canEdit={perms.canEditVisit}
        onUpdated={refetch}
      />
    </PageWrapper>
  );
}
