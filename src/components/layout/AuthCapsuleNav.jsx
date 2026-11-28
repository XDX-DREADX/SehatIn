import { useState } from 'react';
import { HeartPulse, ShieldCheck, HelpCircle, X, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import AnimatedModal from '@/components/ui/AnimatedModal';

/**
 * AuthCapsuleNav — Compact top-center capsule navbar for the Login & Direct Access pages.
 */
export default function AuthCapsuleNav() {
  const [helpOpen, setHelpOpen] = useState(false);
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <>
      <nav className="fixed top-4 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full border border-border bg-surface/80 px-3 py-1 shadow-lg shadow-black/5 backdrop-blur-md">
        <div className="flex items-center gap-1.5 pl-0.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-500">
            <HeartPulse className="h-4 w-4 text-white" />
          </div>
          <span className="font-serif text-sm font-semibold text-sage-800">
            SehatIn
          </span>
        </div>

        <div className="hidden items-center gap-1 px-1.5 text-xs text-neutral-500 sm:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-sage-500" />
          <span>Koneksi aman</span>
        </div>

        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-neutral-600 transition-colors hover:bg-sage-50 hover:text-sage-700"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>Bantuan</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          title={resolvedTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-sage-50 hover:text-sage-700"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </nav>

      <AnimatedModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-semibold text-neutral-900">
            Panduan Masuk SehatIn
          </h3>
          <button
            type="button"
            onClick={() => setHelpOpen(false)}
            className="rounded-lg p-1 text-neutral-400 hover:bg-canvas hover:text-neutral-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-neutral-600">
          <li>
            <strong className="text-neutral-800">Kesiswaan &amp; Admin UKS:</strong> Pilih peran pada Langkah 1, lalu masukkan email dan kata sandi akun Anda.
          </li>
          <li>
            <strong className="text-neutral-800">Dokter Mitra:</strong> Pilih peran Dokter, pilih nama Anda dari daftar 6 dokter mitra, lalu verifikasi kata sandi.
          </li>
          <li>
            <strong className="text-neutral-800">Wali Kelas &amp; Tata Usaha:</strong> Gunakan tautan akses langsung yang dikirimkan untuk meninjau atau mencetak izin pulang.
          </li>
        </ul>
        <button
          type="button"
          onClick={() => setHelpOpen(false)}
          className="mt-5 w-full rounded-xl bg-sage-500 py-2 text-xs font-semibold text-white transition-colors hover:bg-sage-600"
        >
          Mengerti
        </button>
      </AnimatedModal>
    </>
  );
}
