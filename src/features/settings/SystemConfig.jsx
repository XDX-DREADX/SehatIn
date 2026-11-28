import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useSystemSettings } from './useSystemSettings';

export default function SystemConfig({ canEdit = false }) {
  const { bedCapacity: remoteBedCapacity, uksHours, saveSettings } = useSystemSettings();

  const [bedCapacity, setBedCapacity] = useState(remoteBedCapacity);
  const [openTime, setOpenTime] = useState(uksHours.open);
  const [closeTime, setCloseTime] = useState(uksHours.close);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setBedCapacity(remoteBedCapacity);
  }, [remoteBedCapacity]);

  useEffect(() => {
    setOpenTime(uksHours.open);
    setCloseTime(uksHours.close);
  }, [uksHours.open, uksHours.close]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await saveSettings({
        nextBedCapacity: Number(bedCapacity) || 8,
        nextHours: { open: openTime, close: closeTime },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Gagal menyimpan konfigurasi sistem.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h2 className="font-serif text-lg font-semibold text-neutral-900">
        Konfigurasi Sistem UKS
      </h2>
      <p className="mt-1 text-xs text-neutral-500">
        Pengaturan kapasitas ranjang UKS dan jam operasional konsultasi Live Chat (tersinkronisasi real-time ke Dashboard).
      </p>

      {saved && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-sage-200 bg-sage-50 p-3 text-xs text-sage-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Konfigurasi sistem disimpan dan disinkronkan ke Dashboard.</span>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="mt-5 max-w-md space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">
            Kapasitas Ranjang UKS
          </label>
          <input
            type="number"
            min="1"
            max="50"
            disabled={!canEdit || saving}
            value={bedCapacity}
            onChange={(e) => setBedCapacity(Number(e.target.value))}
            className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-neutral-900 tabular-nums disabled:opacity-60"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">
              Jam Buka (WIB)
            </label>
            <input
              type="time"
              disabled={!canEdit || saving}
              value={openTime}
              onChange={(e) => setOpenTime(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-neutral-900 disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-600">
              Jam Tutup (WIB)
            </label>
            <input
              type="time"
              disabled={!canEdit || saving}
              value={closeTime}
              onChange={(e) => setCloseTime(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-neutral-900 disabled:opacity-60"
            />
          </div>
        </div>

        {canEdit ? (
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Simpan Konfigurasi
          </button>
        ) : (
          <p className="text-[11px] text-neutral-400">
            Hanya Admin UKS yang dapat mengubah konfigurasi sistem.
          </p>
        )}
      </form>
    </div>
  );
}
