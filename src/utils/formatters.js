/**
 * Format a Date to Indonesian locale date string.
 * e.g. "Kamis, 27 November 2026"
 */
export function formatDateID(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format a Date to WIB time string.
 * e.g. "08:30 WIB"
 */
export function formatTimeWIB(date) {
  return (
    new Date(date).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }) + ' WIB'
  );
}

/**
 * Relative time (e.g. "5 menit lalu", "2 jam lalu")
 */
export function relativeTime(date) {
  const now = new Date();
  const diff = Math.floor((now - new Date(date)) / 1000);

  if (diff < 60) return 'Baru saja';
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

/**
 * Generate initials from a full name (max 2 chars).
 * e.g. "Dr. Ahmad Fauzi" => "AF"
 */
export function getInitials(name) {
  if (!name) return '?';
  const parts = name
    .replace(/^(Dr\.|dr\.|Prof\.|Sp\.\w+)/gi, '')
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || '?';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Format a number with dot separators (Indonesian style).
 * e.g. 1240 => "1.240"
 */
export function formatNumber(num) {
  return num?.toLocaleString('id-ID') ?? '0';
}

/**
 * Short date for tables: "27 Nov 2026"
 */
export function formatShortDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
