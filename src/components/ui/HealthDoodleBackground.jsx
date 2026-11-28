/**
 * HealthDoodleBackground — Minimalist line-art health & dorm SVG doodles
 * rendered behind the entire app interface with gentle ambient animations.
 * Uses Sage Green (#7A907C) at subtle opacity in Light Mode and (#8FA891) in Dark Mode.
 */
export default function HealthDoodleBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden text-[#7A907C] opacity-[0.075] select-none dark:text-[#8FA891] dark:opacity-[0.05] print:hidden"
    >
      {/* 1. Stetoskop — Top Left */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-float absolute top-[7%] left-[4%] h-28 w-28 sm:h-36 sm:w-36"
      >
        <path d="M28 18v24a20 20 0 0 0 40 0V18" />
        <path d="M22 18h10M64 18h10" />
        <path d="M48 62v18a18 18 0 0 0 36 0v-6" />
        <circle cx="84" cy="64" r="9" />
        <circle cx="84" cy="64" r="3" />
      </svg>

      {/* 2. Garis Detak Jantung / EKG — Top Center-Right */}
      <svg
        viewBox="0 0 280 70"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-ecg absolute top-[12%] right-[12%] h-16 w-56 sm:h-20 sm:w-72"
      >
        <path
          className="doodle-ecg-path"
          d="M6 38h48l12-18 14 38 16-48 16 44 12-16h44l10-12 10 24 12-32 10 20h62"
        />
      </svg>

      {/* 3. Kapsul Obat — Middle Left */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-drift absolute top-[44%] left-[7%] h-24 w-24 -rotate-12 sm:h-28 sm:w-28"
      >
        <rect x="26" y="14" width="48" height="72" rx="24" transform="rotate(35 50 50)" />
        <line x1="30" y1="36" x2="70" y2="64" />
        <path d="M44 28a12 12 0 0 1 12 4" />
      </svg>

      {/* 4. Palang Medis — Upper Middle */}
      <svg
        viewBox="0 0 80 80"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-float-slow absolute top-[28%] left-[44%] h-16 w-16 sm:h-20 sm:w-20"
      >
        <path d="M32 12h16v20h20v16H48v20H32V48H12V32h20V12z" />
      </svg>

      {/* 5. Termometer — Middle Right */}
      <svg
        viewBox="0 0 100 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-drift-reverse absolute top-[46%] right-[6%] h-28 w-24 rotate-12 sm:h-32 sm:w-28"
      >
        <path d="M42 18a8 8 0 0 1 16 0v54a16 16 0 1 1-16 0V18z" />
        <circle cx="50" cy="86" r="6" />
        <line x1="50" y1="42" x2="50" y2="80" />
        <line x1="62" y1="28" x2="70" y2="28" />
        <line x1="62" y1="40" x2="68" y2="40" />
        <line x1="62" y1="52" x2="70" y2="52" />
      </svg>

      {/* 6. Daun Herbal — Bottom Left */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-float absolute bottom-[8%] left-[14%] h-28 w-28 sm:h-32 sm:w-32"
      >
        <path d="M24 96C26 52 54 24 96 22c-2 42-30 70-72 74z" />
        <path d="M24 96L74 46" />
        <path d="M44 76l-4-16M58 62l16 4M54 66l-4-14" />
      </svg>

      {/* 7. Stetoskop Kecil / Palang & EKG — Bottom Right */}
      <svg
        viewBox="0 0 180 90"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-float-slow absolute right-[10%] bottom-[10%] h-24 w-44 sm:h-28 sm:w-52"
      >
        <path d="M12 52h30l10-18 12 34 12-40 12 24h28" />
        <circle cx="144" cy="48" r="22" />
        <path d="M144 37v22M133 48h22" />
      </svg>

      {/* 8. Daun Herbal Kecil — Top Right Corner */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="doodle-drift absolute top-[6%] right-[4%] h-20 w-20 -rotate-45 sm:h-24 sm:w-24"
      >
        <path d="M20 80C22 44 46 22 82 20c-2 36-24 58-62 60z" />
        <path d="M20 80L64 36" />
      </svg>
    </div>
  );
}
