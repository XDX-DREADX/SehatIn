import { useState, useEffect, useRef } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { supabase } from '@/lib/supabase/client';

/**
 * UpdateMedicineModal — Update stock, minimum threshold, and expiry date.
 */
export default function UpdateMedicineModal({ medicine, onClose, onUpdated }) {
  const [currentStock, setCurrentStock] = useState(0);
  const [minStock, setMinStock] = useState(0);
  const [expiryDate, setExpiryDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const lastMedicineRef = useRef(medicine);
  if (medicine) lastMedicineRef.current = medicine;
  const activeMedicine = medicine || lastMedicineRef.current;

  useEffect(() => {
    if (medicine) {
      setCurrentStock(medicine.current_stock ?? 0);
      setMinStock(medicine.min_stock ?? 0);
      setExpiryDate(medicine.expiry_date ? medicine.expiry_date.slice(0, 10) : '');
      setError('');
    }
  }, [medicine]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeMedicine) return;
    setSubmitting(true);
    setError('');
    try {
      const nextStock = Math.max(0, Number(currentStock) || 0);
      const nextMin = Math.max(0, Number(minStock) || 0);
      const delta = nextStock - (activeMedicine.current_stock ?? 0);

      const { error: updateErr } = await supabase
        .from('medicines')
        .update({
          current_stock: nextStock,
          min_stock: nextMin,
          expiry_date: expiryDate || null,
        })
        .eq('id', activeMedicine.id);

      if (updateErr) throw updateErr;

      onUpdated?.(activeMedicine, delta);
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal memperbarui data obat.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatedModal
      open={Boolean(medicine)}
      onClose={onClose}
      className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
    >
      {activeMedicine && (
        <>
          <div className="flex items-start justify-between">
            <div>
              <p className="font-mono text-xs text-neutral-400">{activeMedicine.kode_obat}</p>
              <h2 className="mt-0.5 font-serif text-xl font-semibold text-neutral-900">
                {activeMedicine.name}
              </h2>
            </div>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Stok Saat Ini ({activeMedicine.unit || 'unit'})
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={currentStock}
                  onChange={(e) => setCurrentStock(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 tabular-nums focus:border-sage-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Batas Minimum
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 tabular-nums focus:border-sage-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                Tanggal Kedaluwarsa
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
              />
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
                Simpan Perubahan
              </button>
            </div>
          </form>
        </>
      )}
    </AnimatedModal>
  );
}
