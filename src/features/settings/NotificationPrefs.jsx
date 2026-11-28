import { useState } from 'react';

const DEFAULT_PREFS = {
  criticalStock: true,
  liveChatSound: true,
  permitReminder: true,
};

export default function NotificationPrefs() {
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('sehatin_notif_prefs');
      return saved ? JSON.parse(saved) : DEFAULT_PREFS;
    } catch {
      return DEFAULT_PREFS;
    }
  });

  const toggle = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem('sehatin_notif_prefs', JSON.stringify(next));
  };

  const items = [
    {
      key: 'criticalStock',
      title: 'Peringatan Stok Obat Kritis',
      desc: 'Tampilkan indikator saat stok obat mencapai batas minimum.',
    },
    {
      key: 'liveChatSound',
      title: 'Notifikasi Pesan Konsultasi Baru',
      desc: 'Beri tanda pada sesi Live Chat & Open Question yang masuk.',
    },
    {
      key: 'permitReminder',
      title: 'Pengingat Antrean Perizinan',
      desc: 'Hitung otomatis pengajuan izin pulang yang menunggu tindakan peran Anda.',
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h2 className="font-serif text-lg font-semibold text-neutral-900">
        Preferensi Notifikasi
      </h2>
      <p className="mt-1 text-xs text-neutral-500">
        Atur notifikasi lokal untuk membantu respon cepat di UKS.
      </p>

      <div className="mt-5 divide-y divide-border/60">
        {items.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div>
              <p className="text-sm font-medium text-neutral-900">{item.title}</p>
              <p className="text-xs text-neutral-500">{item.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => toggle(item.key)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                prefs[item.key] ? 'bg-sage-500' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-surface shadow-xs transition-transform ${
                  prefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
