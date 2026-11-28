import { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { supabase } from '@/lib/supabase/client';
import { useVisits } from '@/features/patients/useVisits';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { validatePermitForm } from '@/utils/validators';

/**
 * CreatePermitModal — Doctor submits a new return permit request (Tahap 1).
 */
export default function CreatePermitModal({ open, onClose, onCreated }) {
  const { user } = useAuth();
  const { visits } = useVisits();

  const [form, setForm] = useState({
    visit_id: '',
    medical_reason: '',
    return_date: new Date().toISOString().slice(0, 10),
    est_back_date: '',
    pickup_person: '',
    parent_phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleVisitChange = (nextVisitId) => {
    const selectedVisit = visits.find((v) => v.id === nextVisitId);
    const existingPhone = selectedVisit?.students?.parent_contact || '';
    setForm((prev) => ({
      ...prev,
      visit_id: nextVisitId,
      parent_phone: existingPhone,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validatePermitForm(form);
    if (Object.keys(errs).length > 0) {
      setError(Object.values(errs)[0]);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { error: insertErr } = await supabase.from('return_permits').insert({
        visit_id: form.visit_id,
        doctor_id: user?.id,
        medical_reason: form.medical_reason.trim(),
        return_date: form.return_date,
        est_back_date: form.est_back_date || null,
        pickup_person: form.pickup_person.trim(),
        parent_phone: form.parent_phone.trim(),
        status: 'pending_wali',
      });
      if (insertErr) throw insertErr;

      // Update linked visit status to izin_pulang
      await supabase
        .from('visits')
        .update({ status: 'izin_pulang' })
        .eq('id', form.visit_id);

      setForm({
        visit_id: '',
        medical_reason: '',
        return_date: new Date().toISOString().slice(0, 10),
        est_back_date: '',
        pickup_person: '',
        parent_phone: '',
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal mengajukan izin pulang.');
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
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-sage-600">
            TAHAP 1 · PENGAJUAN DOKTER
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-semibold text-neutral-900">
            Ajukan Izin Pulang Sakit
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
        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Pilih Kunjungan Santri *
          </label>
          <select
            required
            value={form.visit_id}
            onChange={(e) => handleVisitChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
          >
            <option value="">-- Pilih pasien kunjungan --</option>
            {visits.map((v) => (
              <option key={v.id} value={v.id}>
                {v.students?.full_name || 'Santri'} ({v.students?.class_name || '—'}) —{' '}
                {v.symptoms}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Alasan Medis / Rekomendasi *
          </label>
          <textarea
            required
            rows={3}
            value={form.medical_reason}
            onChange={(e) => setForm({ ...form, medical_reason: e.target.value })}
            placeholder="Contoh: Demam naik-turun 4 hari, membutuhkan pemeriksaan lab dan perawatan keluarga."
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Tanggal Pulang *
            </label>
            <input
              type="date"
              required
              value={form.return_date}
              onChange={(e) => setForm({ ...form, return_date: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Estimasi Kembali
            </label>
            <input
              type="date"
              value={form.est_back_date}
              onChange={(e) => setForm({ ...form, est_back_date: e.target.value })}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Nama Penjemput (Orang Tua / Wali) *
            </label>
            <input
              type="text"
              required
              value={form.pickup_person}
              onChange={(e) => setForm({ ...form, pickup_person: e.target.value })}
              placeholder="Contoh: Ibu Rina (ibu kandung)"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Nomor Telepon Orang Tua / Wali *
            </label>
            <input
              type="tel"
              required
              value={form.parent_phone}
              onChange={(e) => setForm({ ...form, parent_phone: e.target.value })}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm tabular-nums text-neutral-900 focus:border-sage-500 focus:outline-none"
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
            Ajukan Izin Pulang
          </button>
        </div>
      </form>
    </AnimatedModal>
  );
}
