import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const REMEMBER_ME_KEY = 'sehatin_remember_me';

export function getRememberMePreference() {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(REMEMBER_ME_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

export function setRememberMePreference(remember) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REMEMBER_ME_KEY, remember ? 'true' : 'false');
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

const adaptiveAuthStorage = {
  getItem(key) {
    if (typeof window === 'undefined') return null;
    try {
      const preferLocal = getRememberMePreference();
      if (preferLocal) {
        return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
      }
      return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    if (typeof window === 'undefined') return;
    try {
      if (getRememberMePreference()) {
        window.localStorage.setItem(key, value);
        window.sessionStorage.removeItem(key);
      } else {
        window.sessionStorage.setItem(key, value);
        window.localStorage.removeItem(key);
      }
    } catch {
      // ignore storage errors
    }
  },
  removeItem(key) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  },
};

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[SehatIn] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env: running in offline mode.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: adaptiveAuthStorage,
    },
  }
);
