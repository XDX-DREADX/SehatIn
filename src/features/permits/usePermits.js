import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * Hook to fetch and manage return permits (Perizinan).
 *
 * Actual schema — return_permits:
 *   id, visit_id (FK→visits), doctor_id (FK→profiles),
 *   medical_reason, return_date, est_back_date, pickup_person,
 *   status (permit_status enum: pending_wali|pending_kesiswaan|pending_tu|approved|rejected),
 *   approved_by_wali (FK→profiles), approved_by_kesiswaan (FK→profiles),
 *   printed_by_tu (FK→profiles),
 *   created_at, updated_at
 */
export function usePermits(filters = {}) {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPermits = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('return_permits')
        .select(`
          *,
          doctor:doctor_id(full_name, signature_url),
          wali_approver:approved_by_wali(full_name, signature_url),
          kesiswaan_approver:approved_by_kesiswaan(full_name, signature_url),
          tu_printer:printed_by_tu(full_name),
          visit:visit_id(
            id, symptoms, status, check_in_time,
            students(
              nis, full_name, class_name, dorm_room, parent_contact, wali_kelas_id,
              wali_kelas:wali_kelas_id(full_name, signature_url)
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (filters.status) {
        query = query.eq('status', filters.status);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setPermits(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.status]);

  useEffect(() => {
    fetchPermits();
  }, [fetchPermits]);

  return { permits, loading, error, refetch: fetchPermits };
}
