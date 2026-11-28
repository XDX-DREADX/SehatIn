import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';

/**
 * Hook to fetch and manage medicines (Data Obat / Inventaris UKS).
 *
 * Actual schema — medicines:
 *   id, kode_obat (unique), name, category, current_stock, min_stock, unit, expiry_date
 */
export function useMedicines(filters = {}) {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let query = supabase
        .from('medicines')
        .select('*')
        .order('name', { ascending: true });

      if (filters.category && filters.category !== 'Semua') {
        query = query.eq('category', filters.category);
      }
      if (filters.search) {
        query = query.or(
          `name.ilike.%${filters.search}%,kode_obat.ilike.%${filters.search}%`
        );
      }

      const { data, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setMedicines(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters.category, filters.search]);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  /**
   * Adjust stock by delta (+1 or -1).
   * Updates the `current_stock` column.
   */
  const adjustStock = async (id, delta) => {
    const medicine = medicines.find((m) => m.id === id);
    if (!medicine) return;
    const newStock = Math.max(0, medicine.current_stock + delta);
    const { error: updateError } = await supabase
      .from('medicines')
      .update({ current_stock: newStock })
      .eq('id', id);
    if (updateError) throw updateError;
    await fetchMedicines();
  };

  return { medicines, loading, error, refetch: fetchMedicines, adjustStock };
}
