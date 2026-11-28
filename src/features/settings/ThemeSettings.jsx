import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

const THEME_OPTIONS = [
  {
    key: 'light',
    title: 'Mode Terang',
    desc: 'Tampilan alabaster & sage green cerah untuk pencahayaan ruangan terang.',
    icon: Sun,
  },
  {
    key: 'dark',
    title: 'Mode Gelap',
    desc: 'Mengurangi silau layar pada jaga malam dengan palet slate-sage yang lembut.',
    icon: Moon,
  },
  {
    key: 'system',
    title: 'Ikuti Sistem',
    desc: 'Otomatis menyesuaikan tema terang atau gelap dari pengaturan perangkat.',
    icon: Monitor,
  },
];

/**
 * ThemeSettings — 3-option theme selector inside Settings -> Tampilan.
 */
export default function ThemeSettings() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg font-semibold text-neutral-900">
            Tampilan &amp; Tema
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Pilih tema antarmuka aplikasi. Tema aktif saat ini:{' '}
            <strong className="text-sage-700">
              {resolvedTheme === 'dark' ? 'Gelap' : 'Terang'}
            </strong>
            .
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const isSelected = theme === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setTheme(opt.key)}
              className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-sage-500 bg-sage-50 ring-2 ring-sage-500/20'
                  : 'border-border bg-canvas/40 hover:border-sage-300 hover:bg-sage-50/40'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    isSelected
                      ? 'bg-sage-500 text-white'
                      : 'bg-surface text-neutral-600 border border-border'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {isSelected && (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sage-500 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm font-semibold text-neutral-900">
                {opt.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                {opt.desc}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
