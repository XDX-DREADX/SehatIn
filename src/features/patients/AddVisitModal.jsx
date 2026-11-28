import { useState, useMemo } from 'react';
import { X, Loader2, AlertCircle, Search } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { useStudents, groupStudentsByClass } from './useStudents';
import { useMasterData } from '@/features/settings/useMasterData';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { VISIT_STATUS_LABELS } from '@/utils/constants';
import { validateVisitForm } from '@/utils/validators';

/**
 * AddVisitModal: Create a new student UKS visit record with class grouping & student search.
 */
export default function AddVisitModal({ open, onClose, onCreated }) {
  const { profile } = useAuth();
  const { students } = useStudents();
  const { classes: masterClasses } = useMasterData();

  const [selectedClass, setSelectedClass] = useState('');
  const [studentQuery, setStudentQuery] = useState('');
  const [form, setForm] = useState({
    student_id: '',
    symptoms: '',
    vital_temp: '',
    vital_bp: '',
    status: 'observasi',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const groupedClasses = useMemo(
    () => groupStudentsByClass(students, masterClasses),
    [students, masterClasses]
  );

  const filteredStudents = useMemo(() => {
    if (!selectedClass) return [];
    const q = studentQuery.trim().toLowerCase();
    return students.filter((s) => {
      const clsName = s.class_ref?.name || s.class_name;
      if (clsName !== selectedClass) return false;
      if (!q) return true;
      return (
        s.full_name.toLowerCase().includes(q) ||
        (s.nis || '').toLowerCase().includes(q)
      );
    });
  }, [students, selectedClass, studentQuery]);

  const handleClassChange = (nextClass) => {
    setSelectedClass(nextClass);
    setStudentQuery('');
    setForm((prev) => ({ ...prev, student_id: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateVisitForm(form);
    if (Object.keys(errs).length > 0) {
      setError(Object.values(errs)[0]);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { error: insertErr } = await supabase.from('visits').insert({
        student_id: form.student_id,
        admin_uks_id: profile?.id || null,
        symptoms: form.symptoms.trim(),
        vital_temp: form.vital_temp ? parseFloat(form.vital_temp) : null,
        vital_bp: form.vital_bp.trim() || null,
        status: form.status,
      });
      if (insertErr) throw insertErr;

      setSelectedClass('');
      setStudentQuery('');
      setForm({
        student_id: '',
        symptoms: '',
        vital_temp: '',
        vital_bp: '',
        status: 'observasi',
      });
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan kunjungan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatedModal
      open={open}
      onClose={onClose}
      className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-neutral-900">
          Tambah Kunjungan UKS
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-neutral-400 hover:bg-canvas hover:text-neutral-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Kelas *
            </label>
            <select
              required
              value={selectedClass}
              onChange={(e) => handleClassChange(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
            >
              <option value="">Pilih kelas</option>
              {groupedClasses.map((grp) => (
                <optgroup key={grp.grade} label={`Kelas ${grp.grade}`}>
                  {grp.classes.map((cls) => (
                    <option key={cls.className} value={cls.className}>
                      {cls.className} ({cls.students.length} siswa)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Cari Nama / NIS
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                disabled={!selectedClass}
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder={selectedClass ? 'Ketik nama atau NIS...' : 'Pilih kelas dahulu'}
                className="w-full rounded-xl border border-border bg-surface py-2.5 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-sage-500 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Pilih Siswa *
          </label>
          <select
            required
            disabled={!selectedClass}
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none disabled:opacity-60"
          >
            <option value="">
              {!selectedClass
                ? 'Pilih kelas terlebih dahulu'
                : filteredStudents.length === 0
                  ? '-- Siswa tidak ditemukan --'
                  : `Pilih siswa (${filteredStudents.length})`}
            </option>
            {filteredStudents.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.nis}) · {s.dorm_room}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Keluhan / Gejala *
          </label>
          <textarea
            required
            rows={3}
            value={form.symptoms}
            onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            placeholder="Contoh: Demam sejak malam, pusing, mual..."
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-sage-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Suhu Tubuh (°C)
            </label>
            <input
              type="number"
              step="0.1"
              value={form.vital_temp}
              onChange={(e) => setForm({ ...form, vital_temp: e.target.value })}
              placeholder="37.5"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-neutral-900 tabular-nums focus:border-sage-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700">
              Tekanan Darah
            </label>
            <input
              type="text"
              value={form.vital_bp}
              onChange={(e) => setForm({ ...form, vital_bp: e.target.value })}
              placeholder="110/70"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-neutral-900 tabular-nums focus:border-sage-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700">
            Status Awal
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:outline-none"
          >
            {Object.entries(VISIT_STATUS_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-canvas"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-5 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Simpan Kunjungan
          </button>
        </div>
      </form>
    </AnimatedModal>
  );
}
