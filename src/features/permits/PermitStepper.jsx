import { Check, XCircle } from 'lucide-react';
import { PERMIT_STEPS } from '@/utils/constants';

function getStepState(status, stepIndex) {
  if (status === 'rejected') {
    if (stepIndex === 0) return { state: 'done', sub: 'Selesai' };
    return { state: 'rejected', sub: 'Dikembalikan' };
  }

  const activeIndexMap = {
    pending_wali: 1,
    pending_kesiswaan: 2,
    pending_tu: 3,
    approved: 5, // TU sudah mencetak surat → seluruh tahap selesai
  };

  const activeIndex = activeIndexMap[status] ?? 1;

  if (stepIndex < activeIndex) {
    return { state: 'done', sub: 'Selesai' };
  }
  if (stepIndex === activeIndex) {
    return {
      state: 'active',
      sub: stepIndex === 3 ? 'Print Surat' : 'Ditinjau',
    };
  }
  return {
    state: 'pending',
    sub: stepIndex === 3 ? 'Print Surat' : 'Menunggu',
  };
}

/**
 * PermitStepper — 5-node visual stepper:
 * Dokter -> Wali Kelas -> Kesiswaan -> Tata Usaha -> Pulang
 */
export default function PermitStepper({ status }) {
  return (
    <div className="py-4">
      <div className="flex items-start justify-between">
        {PERMIT_STEPS.map((step, idx) => {
          const { state, sub } = getStepState(status, idx);
          const isLast = idx === PERMIT_STEPS.length - 1;

          return (
            <div key={step.key} className="relative flex flex-1 flex-col items-center text-center">
              {/* Connector Line */}
              {!isLast && (
                <div
                  className={`absolute left-1/2 top-4 h-0.5 w-full -translate-y-1/2 ${
                    state === 'done' ? 'bg-sage-500' : 'bg-border'
                  }`}
                />
              )}

              {/* Node Circle */}
              <div
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  state === 'done'
                    ? 'bg-sage-500 text-white'
                    : state === 'active'
                      ? 'border-2 border-neutral-800 bg-surface text-neutral-900'
                      : state === 'rejected'
                        ? 'bg-status-offline-bg text-status-offline'
                        : 'bg-canvas text-neutral-400 border border-border'
                }`}
              >
                {state === 'done' ? (
                  <Check className="h-4 w-4" />
                ) : state === 'rejected' ? (
                  <XCircle className="h-4 w-4" />
                ) : (
                  idx + 1
                )}
              </div>

              <p className="mt-2 text-xs font-semibold text-neutral-800">
                {step.label}
              </p>
              <p className="text-[11px] text-neutral-400">{sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
