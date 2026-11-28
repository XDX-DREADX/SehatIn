import { motion, useReducedMotion } from 'framer-motion';

/**
 * PageWrapper — adds safe top padding below the fixed CapsuleNav,
 * consistent horizontal padding, and subtle fluid page entrance.
 */
export default function PageWrapper({ children, className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.main
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`mx-auto max-w-[1440px] px-4 pt-20 pb-8 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </motion.main>
  );
}
