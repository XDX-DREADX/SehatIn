import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import CapsuleNav from '@/components/layout/CapsuleNav';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import HealthDoodleBackground from '@/components/ui/HealthDoodleBackground';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import PatientsPage from '@/pages/PatientsPage';
import MedicinesPage from '@/pages/MedicinesPage';
import ConsultationsPage from '@/pages/ConsultationsPage';
import PermitsPage from '@/pages/PermitsPage';
import PermitDirectAccessPage from '@/pages/PermitDirectAccessPage';
import SettingsPage from '@/pages/SettingsPage';

function AppLayout({ children }) {
  return (
    <>
      <CapsuleNav />
      {children}
    </>
  );
}

export default function App() {
  const location = useLocation();

  // Public routes that don't use the capsule nav
  const isPublicRoute =
    location.pathname === '/login' ||
    location.pathname.startsWith('/perizinan/akses/');

  return (
    <>
      <HealthDoodleBackground />
      <div className="relative z-10 min-h-screen">
        <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/perizinan/akses/:token" element={<PermitDirectAccessPage />} />

      {/* Protected Routes with CapsuleNav */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin_uks', 'dokter', 'kesiswaan']}>
            <AppLayout><DashboardPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/data-pasien"
        element={
          <ProtectedRoute allowedRoles={['admin_uks', 'dokter', 'kesiswaan']}>
            <AppLayout><PatientsPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/data-obat"
        element={
          <ProtectedRoute allowedRoles={['admin_uks', 'dokter', 'kesiswaan']}>
            <AppLayout><MedicinesPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/konsultasi"
        element={
          <ProtectedRoute allowedRoles={['admin_uks', 'dokter', 'kesiswaan']}>
            <AppLayout><ConsultationsPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/perizinan"
        element={
          <ProtectedRoute>
            <AppLayout><PermitsPage /></AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AppLayout><SettingsPage /></AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Root redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
      </div>
    </>
  );
}
