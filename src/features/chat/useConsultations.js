import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * Hook to fetch and manage consultations (Konsultasi / Telemedis).
 *
 * Actual schema — consultations:
 *   id, visit_id (FK→visits ON DELETE CASCADE), doctor_id (FK→profiles),
 *   open_question (text — null for live chat, filled for open question),
 *   status (consult_status enum: active|finished),
 *   summary_meds, summary_treatment,
 *   started_at, ended_at
 */
export function useConsultations(filters = {}) {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('consultations')
        .select(`
          *,
          doctor:doctor_id(full_name, nip_username, avatar_url),
          visit:visit_id(
            id, symptoms, vital_temp, vital_bp, status, check_in_time,
            students(nis, full_name, class_name, dorm_room)
          )
        `)
        .order('started_at', { ascending: false });

      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      // Filter by type: open_question is null for live chat, non-null for open question
      if (filters.type === 'live_chat') {
        query = query.is('open_question', null);
      } else if (filters.type === 'open_question') {
        query = query.not('open_question', 'is', null);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setConsultations(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.type, filters.status]);

  useEffect(() => {
    fetchConsultations();
  }, [fetchConsultations]);

  return { consultations, loading, error, refetch: fetchConsultations };
}
