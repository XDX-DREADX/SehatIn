import { supabase } from './client';

/**
 * Sign in with email and password.
 * Supabase Auth uses email for signIn — the nip_username is on profiles table.
 */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Update the current user's password.
 */
export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return data;
}

/**
 * Fetch the profile record for the authenticated user.
 * Table: profiles (id, full_name, nip_username, role, avatar_url, created_at)
 */
export async function fetchUserProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

/**
 * Fetch the doctor record linked to a profile.
 * Table: doctors (profile_id, specialization, is_online, schedule_info)
 */
export async function fetchDoctorProfile(profileId) {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('profile_id', profileId)
    .single();
  if (error) throw error;
  return data;
}

/**
 * Fetch all doctors with their profile info (for DoctorGrid in login State 2B).
 * Joins doctors → profiles to get full_name, nip_username, avatar_url.
 */
export async function fetchAllDoctors() {
  const { data, error } = await supabase
    .from('doctors')
    .select('*, profiles(id, full_name, nip_username, avatar_url)');
  if (error) throw error;
  return data || [];
}

/**
 * Get the current session (or null).
 */
export async function getSession() {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}
