import { User, KeyRound, Bell, Palette, Sliders, Users, Database } from 'lucide-react';

const SETTINGS_TABS = [
  { key: 'profil', label: 'Profil', icon: User },
  { key: 'keamanan', label: 'Keamanan', icon: KeyRound },
  { key: 'notifikasi', label: 'Notifikasi', icon: Bell },
  { key: 'tampilan', label: 'Tampilan', icon: Palette },
  { key: 'sistem', label: 'Sistem', icon: Sliders },
  { key: 'database', label: 'Database Editor', icon: Database, adminOnly: true },
  { key: 'hak_akses', label: 'Hak Akses', icon: Users },
];

/**
 * SettingsNav — Internal vertical sub-navigation inside SettingsPage.
 */
export default function SettingsNav({ activeTab, onChange, canEditDatabase = false }) {
  const visibleTabs = SETTINGS_TABS.filter((tab) => !tab.adminOnly || canEditDatabase);

  return (
    <div className="rounded-2xl border border-border bg-surface p-2 shadow-xs">
      <div className="space-y-1">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onChange(tab.key)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-sage-500 text-white shadow-xs'
                  : 'text-neutral-600 hover:bg-canvas hover:text-neutral-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
