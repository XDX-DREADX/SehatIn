import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

const GRADE_ORDER = { X: 1, XI: 2, XII: 3 };

/**
 * Mengelompokkan daftar santri berdasarkan tingkat (X, XI, XII) dan nama kelas.
 * @returns {Array<{ grade: string, classes: Array<{ className: string, students: Array }> }>}
 */
export function groupStudentsByClass(students = []) {
  const gradeMap = new Map();

  for (const student of students) {
    const className = (student.class_name || 'Lainnya').trim();
    const grade = className.includes('.') ? className.split('.')[0] : 'Lainnya';

    if (!gradeMap.has(grade)) gradeMap.set(grade, new Map());
    const classMap = gradeMap.get(grade);
    if (!classMap.has(className)) classMap.set(className, []);
    classMap.get(className).push(student);
  }

  return [...gradeMap.entries()]
    .sort(([a], [b]) => (GRADE_ORDER[a] || 99) - (GRADE_ORDER[b] || 99) || a.localeCompare(b))
    .map(([grade, classMap]) => ({
      grade,
      classes: [...classMap.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([className, list]) => ({
          className,
          students: [...list].sort((a, b) => a.full_name.localeCompare(b.full_name)),
        })),
    }));
}

/**
 * Hook to fetch students for selection and class filtering.
 *
 * Actual schema — students:
 *   id, nis (unique), full_name, class_name, dorm_room,
 *   parent_contact, wali_kelas_id (FK→profiles)
 */
export function useStudents(search = '') {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('students')
        .select('*, wali_kelas:wali_kelas_id(full_name)')
        .order('full_name', { ascending: true });

      if (search) {
        query = query.or(
          `full_name.ilike.%${search}%,nis.ilike.%${search}%,class_name.ilike.%${search}%`
        );
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setStudents(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    const channelId = `students-sync-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'students' },
        () => fetchStudents()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStudents]);

  return { students, loading, error, refetch: fetchStudents };
}
