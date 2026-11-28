import { createContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { fetchUserProfile, fetchDoctorProfile, signOut as authSignOut } from '@/lib/supabase/auth';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load profile (and doctor record + online status if applicable) whenever session changes
  const loadProfile = useCallback(async (userId) => {
    try {
      const profileData = await fetchUserProfile(userId);
      setProfile(profileData);

      if (profileData.role === 'dokter') {
        await supabase
          .from('doctors')
          .update({ is_online: true })
          .eq('profile_id', profileData.id);
        const doctorData = await fetchDoctorProfile(profileData.id);
        setDoctor(doctorData);
      } else {
        setDoctor(null);
      }
    } catch (err) {
      console.error('[AuthContext] Failed to load profile:', err.message);
      setProfile(null);
      setDoctor(null);
    }
  }, []);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s?.user?.id) {
        loadProfile(s.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => {
        setSession(s);
        if (s?.user?.id) {
          loadProfile(s.user.id);
        } else {
          setProfile(null);
          setDoctor(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  // Best-effort offline update when doctor leaves/closes tab
  useEffect(() => {
    if (profile?.role !== 'dokter' || !profile?.id) return undefined;

    const markOffline = () => {
      supabase
        .from('doctors')
        .update({ is_online: false })
        .eq('profile_id', profile.id)
        .then(() => {});
    };

    window.addEventListener('pagehide', markOffline);
    return () => window.removeEventListener('pagehide', markOffline);
  }, [profile?.id, profile?.role]);

  const handleSignOut = useCallback(async () => {
    if (profile?.role === 'dokter' && profile?.id) {
      try {
        await supabase
          .from('doctors')
          .update({ is_online: false })
          .eq('profile_id', profile.id);
      } catch {
        // best-effort offline update
      }
    }
    await authSignOut();
    setSession(null);
    setProfile(null);
    setDoctor(null);
  }, [profile]);

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    doctor,
    role: profile?.role ?? null,
    loading,
    signOut: handleSignOut,
    refreshProfile: () => session?.user?.id && loadProfile(session.user.id),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
