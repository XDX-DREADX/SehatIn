import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { UKS_HOURS } from '@/utils/constants';

const BED_STORAGE_KEY = 'sehatin_bed_capacity';
const HOURS_STORAGE_KEY = 'sehatin_uks_hours';

function readCachedBedCapacity() {
  try {
    const val = Number(localStorage.getItem(BED_STORAGE_KEY));
    return val > 0 ? val : 8;
  } catch {
    return 8;
  }
}

function readCachedHours() {
  try {
    const raw = localStorage.getItem(HOURS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.open && parsed?.close) return parsed;
    }
  } catch {
    // ignore
  }
  return UKS_HOURS;
}

/**
 * useSystemSettings — Syncs bed_capacity and uks_hours with public.system_settings
 * in real-time via Supabase Realtime, with localStorage cache for instant paint.
 */
export function useSystemSettings() {
  const [bedCapacity, setBedCapacity] = useState(readCachedBedCapacity);
  const [uksHours, setUksHours] = useState(readCachedHours);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('key, value');
      if (error) throw error;

      (data || []).forEach((row) => {
        if (row.key === 'bed_capacity') {
          const num = Number(row.value);
          if (num > 0) {
            setBedCapacity(num);
            try {
              localStorage.setItem(BED_STORAGE_KEY, String(num));
            } catch {
              // ignore
            }
          }
        }
        if (row.key === 'uks_hours' && row.value?.open && row.value?.close) {
          setUksHours(row.value);
          try {
            localStorage.setItem(HOURS_STORAGE_KEY, JSON.stringify(row.value));
          } catch {
            // ignore
          }
        }
      });
    } catch (err) {
      console.warn('[useSystemSettings] fallback to local cache:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();

    const channelId = `system-settings-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'system_settings' },
        () => fetchSettings()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchSettings]);

  const saveSettings = useCallback(async ({ nextBedCapacity, nextHours }) => {
    const updates = [];
    if (typeof nextBedCapacity === 'number' && nextBedCapacity > 0) {
      setBedCapacity(nextBedCapacity);
      try {
        localStorage.setItem(BED_STORAGE_KEY, String(nextBedCapacity));
      } catch {
        // ignore
      }
      updates.push({
        key: 'bed_capacity',
        value: nextBedCapacity,
        updated_at: new Date().toISOString(),
      });
    }
    if (nextHours?.open && nextHours?.close) {
      setUksHours(nextHours);
      try {
        localStorage.setItem(HOURS_STORAGE_KEY, JSON.stringify(nextHours));
      } catch {
        // ignore
      }
      updates.push({
        key: 'uks_hours',
        value: nextHours,
        updated_at: new Date().toISOString(),
      });
    }

    if (updates.length > 0) {
      const { error } = await supabase
        .from('system_settings')
        .upsert(updates, { onConflict: 'key' });
      if (error) throw error;
    }
  }, []);

  return {
    bedCapacity,
    uksHours,
    loading,
    saveSettings,
    refetch: fetchSettings,
  };
}
