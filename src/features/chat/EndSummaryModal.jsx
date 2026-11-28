import { useState, useRef } from 'react';
import { X, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { supabase } from '@/lib/supabase/client';
import { validateEndSummary } from '@/utils/validators';

/**
 * EndSummaryModal — Strictly for Doctors to close a consultation session.
 * Requires summary_meds (Saran Pemberian Obat) & summary_treatment (Saran Perlakuan).
 */
export default function EndSummaryModal({ open, consultation, onClose, onClosed }) {
  const [summaryMeds, setSummaryMeds] = useState('');
  const [summaryTreatment, setSummaryTreatment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const lastConsultationRef = useRef(consultation);
  if (consultation) lastConsultationRef.current = consultation;
  const activeConsultation = consultation || lastConsultationRef.current;

  const studentName = activeConsultation?.visit?.students?.full_name || 'Santri';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeConsultation) return;

    const errs = validateEndSummary(summaryMeds, summaryTreatment);
    if (Object.keys(errs).length > 0) {
      setError(Object.values(errs)[0]);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { error: updateErr } = await supabase
        .from('consultations')
        .update({
          summary_meds: summaryMeds.trim(),
          summary_treatment: summaryTreatment.trim(),
          status: 'finished',
          ended_at: new Date().toISOString(),
        })
        .eq('id', activeConsultation.id);

      if (updateErr) throw updateErr;

      setSummaryMeds('');
      setSummaryTreatment('');
      onClosed?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menutup sesi konsultasi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatedModal
      open={Boolean(open && consultation)}
      onClose={onClose}
      className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl"
    >
      {activeConsultation && (
        <>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-sage-600">
                END SUMMARY · KHUSUS DOKTER
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-neutral-900">
                Ringkasan Akhir Konsultasi
              </h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                Pasien: <strong className="text-neutral-800">{studentName}</strong>
              </p>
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
                Saran Pemberian Obat *
              </label>
              <textarea
                required
                rows={3}
                value={summaryMeds}
                onChange={(e) => setSummaryMeds(e.target.value)}
                placeholder="Contoh: Antasida Doen 1 tablet dikunyah sebelum makan, Paracetamol 500mg jika demam > 38°C..."
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                Saran Perlakuan / Tindak Lanjut *
              </label>
              <textarea
                required
                rows={3}
                value={summaryTreatment}
                onChange={(e) => setSummaryTreatment(e.target.value)}
                placeholder="Contoh: Istirahat di UKS selama 4 jam, pantau suhu tiap 2 jam, ajukan izin pulang jika keluhan berlanjut..."
                className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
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
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Tutup Sesi &amp; Simpan Summary
              </button>
            </div>
          </form>
        </>
      )}
    </AnimatedModal>
  );
}
