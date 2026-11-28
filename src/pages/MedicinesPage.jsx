import { useState, useMemo } from 'react';
import { Plus, Lock, ShieldCheck } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { useMedicines } from '@/features/inventory/useMedicines';
import { useRolePermissions } from '@/lib/supabase/hooks/useRolePermissions';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { ROLE_LABELS } from '@/utils/constants';
import InventorySummaryCards from '@/features/inventory/InventorySummaryCards';
import MedicineFilterBar from '@/features/inventory/MedicineFilterBar';
import MedicineTable from '@/features/inventory/MedicineTable';
import AddMedicineModal from '@/features/inventory/AddMedicineModal';
import UpdateMedicineModal from '@/features/inventory/UpdateMedicineModal';
import RestockAndHistoryPanels from '@/features/inventory/RestockAndHistoryPanels';

export default function MedicinesPage() {
  const { profile } = useAuth();
  const perms = useRolePermissions();

  const [category, setCategory] = useState('Semua');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [changeLog, setChangeLog] = useState([]);

  const { medicines, loading, refetch, adjustStock } = useMedicines({
    category,
    search,
  });

  const criticalMedicines = useMemo(
    () => medicines.filter((m) => (m.current_stock ?? 0) <= (m.min_stock ?? 0)),
    [medicines]
  );

  const expiringSoonCount = useMemo(
    () =>
      medicines.filter((m) => {
        if (!m.expiry_date) return false;
        const diffDays = (new Date(m.expiry_date) - new Date()) / (1000 * 60 * 60 * 24);
        return diffDays <= 30;
      }).length,
    [medicines]
  );

  const recordChange = (medicine, delta) => {
    if (!delta) return;
    const time = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setChangeLog((prev) => [
      {
        id: `${medicine.id}-${Date.now()}`,
        medicineName: medicine.name,
        delta,
        actor: profile?.full_name || ROLE_LABELS[perms.role] || 'Petugas',
        time,
      },
      ...prev,
    ]);
  };

  const handleQuickAdjust = async (med, delta) => {
    if (!perms.canAdjustStock) return;
    try {
      await adjustStock(med.id, delta);
      recordChange(med, delta);
    } catch (err) {
      console.error('[MedicinesPage] adjustStock error:', err.message);
    }
  };

  const roleLabel = ROLE_LABELS[perms.role] || 'Pengguna';

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
            INVENTARIS UKS
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
            Data Obat
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Stok obat dan perlengkapan medis, diperbarui setiap ada perubahan.
          </p>
        </div>

        {perms.canAddMedicine && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-600"
          >
            <Plus className="h-4 w-4" />
            Tambah Obat
          </button>
        )}
      </div>

      {/* Role Permission Banner */}
      <div
        className={`mb-5 flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-xs ${
          perms.canEditMedicine
            ? 'border-sage-200 bg-sage-50/70 text-sage-800'
            : 'border-amber-200 bg-amber-50/70 text-amber-800'
        }`}
      >
        {perms.canEditMedicine ? (
          <>
            <ShieldCheck className="h-4 w-4 shrink-0 text-sage-600" />
            <span>
              <strong>Akses penuh.</strong> Sebagai {roleLabel}, Anda dapat menambah atau mengurangi stok obat.
            </span>
          </>
        ) : (
          <>
            <Lock className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Mode lihat saja (Read-only).</strong> Sebagai {roleLabel}, tombol +, -, dan Update dinonaktifkan — hanya Admin UKS dan Dokter yang dapat mengubah stok.
            </span>
          </>
        )}
      </div>

      {/* Summary KPI Cards */}
      <InventorySummaryCards
        totalItems={medicines.length}
        criticalCount={criticalMedicines.length}
        expiringSoonCount={expiringSoonCount}
        sessionMovements={changeLog.length}
      />

      {/* Filter & Search */}
      <div className="my-5">
        <MedicineFilterBar
          activeCategory={category}
          onCategoryChange={setCategory}
          search={search}
          onSearchChange={setSearch}
        />
      </div>

      {/* Inventory Table */}
      <MedicineTable
        medicines={medicines}
        loading={loading}
        canEdit={perms.canEditMedicine}
        onAdjustStock={handleQuickAdjust}
        onOpenUpdate={(med) => perms.canEditMedicine && setEditingMed(med)}
      />

      {/* Restock & Change History Panels */}
      <RestockAndHistoryPanels
        criticalMedicines={criticalMedicines}
        changeLog={changeLog}
      />

      {/* Modals */}
      <AddMedicineModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={refetch}
      />

      <UpdateMedicineModal
        medicine={editingMed}
        onClose={() => setEditingMed(null)}
        onUpdated={(med, delta) => {
          recordChange(med, delta);
          refetch();
        }}
      />
    </PageWrapper>
  );
}
