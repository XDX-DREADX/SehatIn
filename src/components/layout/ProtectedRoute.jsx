import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { getHomePath } from '@/utils/constants';

/**
 * Route guard: redirects to /login if not authenticated.
 * Optionally restricts by allowed roles.
 *
 * Usage:
 *   <Route element={<ProtectedRoute allowedRoles={['admin_uks','dokter']} />}>
 *     <Route path="/data-obat" element={<MedicinesPage />} />
 *   </Route>
 */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-sage-300 border-t-sage-600" />
          <p className="text-sm text-neutral-500">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to={getHomePath(profile.role)} replace />;
  }

  return children;
}
