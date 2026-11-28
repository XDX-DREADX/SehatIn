import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * Hook to fetch and manage visits (Data Pasien) with real-time Supabase sync.
 *
 * Actual schema — visits:
 *   id, student_id (FK→students), admin_uks_id (FK→profiles),
 *   symptoms, vital_temp, vital_bp,
 *   status (visit_status enum: observasi|ditangani|konsultasi|izin_pulang|rujuk|sembuh),
 *   check_in_time, handled_time
 */
export function useVisits(filters = {}) {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchVisits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('visits')
        .select('*, students(nis, full_name, class_name, dorm_room, parent_contact), profiles:admin_uks_id(full_name)')
        .order('check_in_time', { ascending: false });

      if (filters.status && filters.status !== 'Semua') {
        query = query.eq('status', filters.status);
      }
      if (filters.search) {
        query = query.or(`symptoms.ilike.%${filters.search}%`);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setVisits(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.search]);

  useEffect(() => {
    fetchVisits();

    const channelId = `visits-realtime-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'visits' },
        () => fetchVisits()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchVisits]);

  return { visits, loading, error, refetch: fetchVisits };
}
