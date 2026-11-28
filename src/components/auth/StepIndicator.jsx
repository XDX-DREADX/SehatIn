import { Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * StepIndicator — Displays the multi-step progress at the top of the login card.
 * Smoothly animates active indicator transitions, completion checkmarks, and connector lines.
 */
export default function StepIndicator({ currentStep, isDoctorFlow }) {
  const prefersReducedMotion = useReducedMotion();

  const steps = isDoctorFlow
    ? [
        { id: 1, label: 'Pilih peran' },
        { id: 2, label: 'Pilih dokter' },
        { id: 3, label: 'Verifikasi' },
      ]
    : [
        { id: 1, label: 'Pilih peran' },
        { id: 3, label: 'Verifikasi', displayNum: 2 },
      ];

  const activeIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="mb-6 flex items-center gap-3">
      {steps.map((step, idx) => {
        const isCompleted = idx < activeIndex;
        const isActive = idx === activeIndex;
        const num = step.displayNum ?? idx + 1;

        return (
          <motion.div
            key={step.id}
            layout={!prefersReducedMotion}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="flex flex-1 items-center gap-2.5 last:flex-none"
          >
            <div className="flex items-center gap-2">
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { scale: isActive ? 1.08 : 1 }
                }
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors duration-200 ${
                  isCompleted || isActive
                    ? 'bg-sage-500 text-white shadow-xs'
                    : 'border border-border bg-canvas text-neutral-400'
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isCompleted ? (
                    <motion.span
                      key="check"
                      initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="flex items-center justify-center"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key={`num-${num}`}
                      initial={prefersReducedMotion ? false : { scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 0.14 }}
                    >
                      {num}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>

              <span
                className={`whitespace-nowrap text-xs font-medium transition-colors duration-200 ${
                  isActive || isCompleted ? 'text-neutral-800' : 'text-neutral-400'
                }`}
              >
                {step.label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div className="relative h-px flex-1 overflow-hidden bg-border">
                <motion.div
                  initial={false}
                  animate={{ scaleX: isCompleted ? 1 : 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{ transformOrigin: 'left' }}
                  className="absolute inset-0 bg-sage-500"
                />
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
