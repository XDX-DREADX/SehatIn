import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase/client';
import { fetchAllDoctors } from '@/lib/supabase/auth';

/**
 * useDoctorsRealtime — Fetches all partner doctors and listens in real-time
 * to INSERT / UPDATE / DELETE changes on public.doctors (especially is_online).
 * Sorts online doctors first.
 */
export function useDoctorsRealtime() {
  const [rawDoctors, setRawDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAllDoctors();
        if (active) setRawDoctors(data);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat daftar dokter.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    const channelId = `doctors-status-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'doctors' },
        (payload) => {
          if (!active) return;

          if (payload.eventType === 'DELETE') {
            const oldId = payload.old?.profile_id;
            setRawDoctors((prev) => prev.filter((d) => d.profile_id !== oldId));
            return;
          }

          const updated = payload.new;
          if (!updated?.profile_id) return;

          setRawDoctors((prev) => {
            const idx = prev.findIndex((d) => d.profile_id === updated.profile_id);
            if (idx === -1) {
              // New doctor row without profiles join — refetch full list
              fetchAllDoctors()
                .then((fresh) => {
                  if (active) setRawDoctors(fresh);
                })
                .catch(() => {});
              return prev;
            }
            const next = [...prev];
            next[idx] = { ...next[idx], ...updated };
            return next;
          });
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const doctors = useMemo(() => {
    return [...rawDoctors].sort((a, b) => {
      const onlineDiff = Number(Boolean(b.is_online)) - Number(Boolean(a.is_online));
      if (onlineDiff !== 0) return onlineDiff;
      return (a.profiles?.full_name || '').localeCompare(b.profiles?.full_name || '');
    });
  }, [rawDoctors]);

  return { doctors, loading, error };
}
