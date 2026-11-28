import { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { supabase } from '@/lib/supabase/client';
import { MEDICINE_CATEGORIES } from '@/utils/constants';

/**
 * AddMedicineModal — Add a new medicine to public.medicines (Admin UKS & Dokter only).
 */
export default function AddMedicineModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    kode_obat: '',
    name: '',
    category: 'Analgesik',
    current_stock: 0,
    min_stock: 20,
    unit: 'tablet',
    expiry_date: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.kode_obat.trim() || !form.name.trim()) {
      setError('Kode obat dan nama obat wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { error: insertErr } = await supabase.from('medicines').insert({
        kode_obat: form.kode_obat.trim().toUpperCase(),
        name: form.name.trim(),
        category: form.category,
        current_stock: Number(form.current_stock) || 0,
        min_stock: Number(form.min_stock) || 0,
        unit: form.unit.trim() || 'unit',
        expiry_date: form.expiry_date || null,
      });
      if (insertErr) throw insertErr;

      setForm({
        kode_obat: '',
        name: '',
        category: 'Analgesik',
        current_stock: 0,
        min_stock: 20,
        unit: 'tablet',
        expiry_date: '',
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menambah obat.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatedModal
      open={open}
      onClose={onClose}
      className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-neutral-900">
          Tambah Obat Baru
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-neutral-400 hover:bg-canvas hover:text-neutral-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Kode Obat *
            </label>
            <input
              type="text"
              required
              value={form.kode_obat}
              onChange={(e) => setForm({ ...form, kode_obat: e.target.value })}
              placeholder="OBT-014"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-sm uppercase text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
          <div className="col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Nama Obat *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Paracetamol 500 mg"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Kategori
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            >
              {MEDICINE_CATEGORIES.filter((c) => c !== 'Semua').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Satuan
            </label>
            <input
              type="text"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="tablet / kapsul / botol"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Stok Awal
            </label>
            <input
              type="number"
              min="0"
              value={form.current_stock}
              onChange={(e) => setForm({ ...form, current_stock: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 tabular-nums focus:border-sage-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Stok Minimum
            </label>
            <input
              type="number"
              min="0"
              value={form.min_stock}
              onChange={(e) => setForm({ ...form, min_stock: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 tabular-nums focus:border-sage-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Kedaluwarsa
            </label>
            <input
              type="date"
              value={form.expiry_date}
              onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-canvas"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-5 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Simpan Obat
          </button>
        </div>
      </form>
    </AnimatedModal>
  );
}
