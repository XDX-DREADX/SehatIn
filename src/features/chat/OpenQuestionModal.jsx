import { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { supabase } from '@/lib/supabase/client';
import { useVisits } from '@/features/patients/useVisits';
import { useDoctorsRealtime } from '@/features/doctors/useDoctorsRealtime';

/**
 * OpenQuestionModal — Create a new Live Chat or Open Question consultation session.
 */
export default function OpenQuestionModal({ open, onClose, onCreated }) {
  const { visits } = useVisits();
  const { doctors } = useDoctorsRealtime();
  const [visitId, setVisitId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [isOpenQuestion, setIsOpenQuestion] = useState(true);
  const [questionText, setQuestionText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!visitId || !doctorId) {
      setError('Pilih kunjungan santri dan dokter tujuan.');
      return;
    }
    if (isOpenQuestion && !questionText.trim()) {
      setError('Pertanyaan / catatan awal wajib diisi untuk Open Question.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { error: insertErr } = await supabase.from('consultations').insert({
        visit_id: visitId,
        doctor_id: doctorId,
        open_question: isOpenQuestion ? questionText.trim() : null,
        status: 'active',
      });
      if (insertErr) throw insertErr;

      setVisitId('');
      setDoctorId('');
      setQuestionText('');
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal membuat sesi konsultasi.');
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
          Buat Sesi Konsultasi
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
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-canvas p-1">
          <button
            type="button"
            onClick={() => setIsOpenQuestion(false)}
            className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
              !isOpenQuestion ? 'bg-surface text-neutral-900 shadow-xs' : 'text-neutral-500'
            }`}
          >
            Live Chat
          </button>
          <button
            type="button"
            onClick={() => setIsOpenQuestion(true)}
            className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
              isOpenQuestion ? 'bg-surface text-neutral-900 shadow-xs' : 'text-neutral-500'
            }`}
          >
            Open Question
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Kunjungan Santri *
          </label>
          <select
            required
            value={visitId}
            onChange={(e) => setVisitId(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
          >
            <option value="">-- Pilih pasien kunjungan --</option>
            {visits.map((v) => (
              <option key={v.id} value={v.id}>
                {v.students?.full_name || 'Santri'} — {v.symptoms}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Dokter Tujuan *
          </label>
          <select
            required
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
          >
            <option value="">-- Pilih dokter --</option>
            {doctors.map((d) => (
              <option key={d.profile_id} value={d.profile_id}>
                {d.profiles?.full_name} ({d.is_online ? 'Online' : 'Offline'})
              </option>
            ))}
          </select>
        </div>

        {isOpenQuestion && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Pertanyaan / Keluhan Awal *
            </label>
            <textarea
              required
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Tuliskan diagnosis awal atau pertanyaan untuk dokter..."
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            />
          </div>
        )}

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
            Mulai Sesi
          </button>
        </div>
      </form>
    </AnimatedModal>
  );
}
