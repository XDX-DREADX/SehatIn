import { useMemo } from 'react';
import { useAuth } from './useAuth';

/**
 * Returns a permissions object based on the active role.
 *
 * Usage:
 *   const perms = useRolePermissions();
 *   if (perms.canEditMedicine) { ... }
 */
export function useRolePermissions() {
  const { profile } = useAuth();
  const role = profile?.role;

  return useMemo(() => {
    const is = (r) => role === r;

    return {
      role,

      // Dashboard
      canViewDashboard: !!role,

      // Visits / Patients
      canAddVisit: is('admin_uks') || is('dokter'),
      canEditVisit: is('admin_uks') || is('dokter'),
      canViewVisits: !!role,

      // Medicines / Inventory
      canEditMedicine: is('admin_uks') || is('dokter'),
      canAddMedicine: is('admin_uks') || is('dokter'),
      canAdjustStock: is('admin_uks') || is('dokter'),
      canViewMedicines: !!role,

      // Consultations / Chat
      canOpenQuestion: is('admin_uks'),
      canSendMessage: is('admin_uks') || is('dokter'),
      canCloseConsultation: is('dokter'),
      canDeleteConsultation: is('admin_uks') || is('dokter'),
      canViewConsultations: !!role,

      // Permits
      canCreatePermit: is('dokter'),
      canDeletePermit: is('admin_uks') || is('dokter') || is('kesiswaan'),
      canApprovePermitStep: (step) => {
        if (step === 'dokter') return is('dokter');
        if (step === 'kesiswaan') return is('kesiswaan');
        // wali_kelas and tata_usaha use direct access tokens
        return false;
      },
      canViewPermits: !!role,
      canPrintPermit: false, // TU only via direct access

      // Settings
      canViewSettings: !!role,
      canEditSystemSettings: is('admin_uks'),
    };
  }, [role]);
}
