import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { useRolePermissions } from '@/lib/supabase/hooks/useRolePermissions';
import SettingsNav from '@/features/settings/SettingsNav';
import ProfileForm from '@/features/settings/ProfileForm';
import SecurityForm from '@/features/settings/SecurityForm';
import NotificationPrefs from '@/features/settings/NotificationPrefs';
import ThemeSettings from '@/features/settings/ThemeSettings';
import SystemConfig from '@/features/settings/SystemConfig';
import AccessMatrix from '@/features/settings/AccessMatrix';
import SignatureManager from '@/features/settings/SignatureManager';
import DatabaseEditor from '@/features/settings/DatabaseEditor';

export default function SettingsPage() {
  const perms = useRolePermissions();
  const [activeTab, setActiveTab] = useState('profil');

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
          PENGATURAN
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Kelola profil, kata sandi, notifikasi, dan konfigurasi sistem.
        </p>
      </div>

      {/* 2-Column Settings Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <SettingsNav
            activeTab={activeTab}
            onChange={setActiveTab}
            canEditDatabase={perms.canEditSystemSettings}
          />
        </div>

        <div className="lg:col-span-9">
          {activeTab === 'profil' && (
            <>
              <ProfileForm />
              {perms.canManageSignature && <SignatureManager />}
            </>
          )}
          {activeTab === 'keamanan' && <SecurityForm />}
          {activeTab === 'notifikasi' && <NotificationPrefs />}
          {activeTab === 'tampilan' && <ThemeSettings />}
          {activeTab === 'sistem' && (
            <SystemConfig canEdit={perms.canEditSystemSettings} />
          )}
          {activeTab === 'database' && perms.canEditSystemSettings && (
            <DatabaseEditor />
          )}
          {activeTab === 'hak_akses' && <AccessMatrix />}
        </div>
      </div>
    </PageWrapper>
  );
}
