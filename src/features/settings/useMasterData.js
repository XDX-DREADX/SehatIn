import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * useMasterData: Realtime hook for managing classes, dorm_rooms, and students
 * in the Settings Database Editor (and consuming master lists in dropdowns).
 */
export function useMasterData() {
  const [classes, setClasses] = useState([]);
  const [dormRooms, setDormRooms] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [classesRes, dormsRes, studentsRes] = await Promise.all([
        supabase.from('classes').select('*').order('name', { ascending: true }),
        supabase.from('dorm_rooms').select('*').order('name', { ascending: true }),
        supabase
          .from('students')
          .select(
            '*, class_ref:class_id(id, name, grade), dorm_ref:dorm_room_id(id, name, capacity), wali_kelas:wali_kelas_id(full_name)'
          )
          .order('full_name', { ascending: true }),
      ]);

      if (classesRes.error) throw classesRes.error;
      if (dormsRes.error) throw dormsRes.error;
      if (studentsRes.error) throw studentsRes.error;

      setClasses(classesRes.data || []);
      setDormRooms(dormsRes.data || []);
      setStudents(studentsRes.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat data master.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    const channelId = `master-data-sync-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'classes' },
        () => fetchAll()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'dorm_rooms' },
        () => fetchAll()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'students' },
        () => fetchAll()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAll]);

  return {
    classes,
    dormRooms,
    students,
    loading,
    error,
    refetch: fetchAll,
  };
}
