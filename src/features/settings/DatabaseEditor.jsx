import { useState, useMemo } from 'react';
import {
  Database,
  GraduationCap,
  BedDouble,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useMasterData } from './useMasterData';

function inferGrade(className = '') {
  const trimmed = className.trim();
  if (!trimmed) return '';
  if (trimmed.includes('.')) return trimmed.split('.')[0];
  if (trimmed.includes(' ')) return trimmed.split(' ')[0];
  return '';
}

/**
 * DatabaseEditor: Full real-time CRUD interface for Admin UKS in Settings:
 *   1. Daftar Kelas (public.classes)
 *   2. Kamar Asrama (public.dorm_rooms)
 *   3. Anggota Kelas / Siswa (public.students)
 */
export default function DatabaseEditor() {
  const { classes, dormRooms, students, loading, error: loadError, refetch } = useMasterData();
  const [subTab, setSubTab] = useState('classes'); // 'classes' | 'dorms' | 'students'
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  // Class form state
  const [editingClassId, setEditingClassId] = useState(null);
  const [classForm, setClassForm] = useState({ name: '', grade: '' });

  // Dorm room form state
  const [editingDormId, setEditingDormId] = useState(null);
  const [dormForm, setDormForm] = useState({ name: '', capacity: 4 });

  // Student form & filter state
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [studentForm, setStudentForm] = useState({
    nis: '',
    full_name: '',
    class_id: '',
    dorm_room_id: '',
    parent_contact: '',
  });
  const [studentSearch, setStudentSearch] = useState('');
  const [studentClassFilter, setStudentClassFilter] = useState('Semua');

  const notify = (type, text) => {
    setFeedback({ type, text });
  };

  // Counts per class and dorm room
  const classStudentCounts = useMemo(() => {
    const map = {};
    for (const s of students) {
      const key = s.class_id || s.class_name;
      if (key) map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [students]);

  const dormStudentCounts = useMemo(() => {
    const map = {};
    for (const s of students) {
      const key = s.dorm_room_id || s.dorm_room;
      if (key) map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (studentClassFilter !== 'Semua' && s.class_name !== studentClassFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (s.full_name || '').toLowerCase().includes(q) ||
        (s.nis || '').toLowerCase().includes(q) ||
        (s.dorm_room || '').toLowerCase().includes(q)
      );
    });
  }, [students, studentSearch, studentClassFilter]);

  // ─── CLASSES CRUD ───
  const resetClassForm = () => {
    setEditingClassId(null);
    setClassForm({ name: '', grade: '' });
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    const name = classForm.name.trim();
    if (!name) return;
    const grade = classForm.grade.trim() || inferGrade(name) || null;

    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (editingClassId) {
        const oldClass = classes.find((c) => c.id === editingClassId);
        const { error } = await supabase
          .from('classes')
          .update({ name, grade })
          .eq('id', editingClassId);
        if (error) throw error;

        // Sinkronkan class_name pada students terkait
        if (oldClass && oldClass.name !== name) {
          await supabase
            .from('students')
            .update({ class_name: name })
            .or(`class_id.eq.${editingClassId},class_name.eq.${oldClass.name}`);
        }
        notify('success', `Kelas "${name}" berhasil diperbarui.`);
      } else {
        const { error } = await supabase.from('classes').insert({ name, grade });
        if (error) throw error;
        notify('success', `Kelas "${name}" berhasil ditambahkan.`);
      }
      resetClassForm();
      await refetch();
    } catch (err) {
      notify('error', err.message || 'Gagal menyimpan data kelas.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClass = async (cls) => {
    if (!window.confirm(`Hapus kelas "${cls.name}" dari daftar master?`)) return;
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const { error } = await supabase.from('classes').delete().eq('id', cls.id);
      if (error) throw error;
      if (editingClassId === cls.id) resetClassForm();
      notify('success', `Kelas "${cls.name}" berhasil dihapus.`);
      await refetch();
    } catch (err) {
      notify('error', err.message || 'Gagal menghapus kelas.');
    } finally {
      setSaving(false);
    }
  };

  // ─── DORM ROOMS CRUD ───
  const resetDormForm = () => {
    setEditingDormId(null);
    setDormForm({ name: '', capacity: 4 });
  };

  const handleSaveDorm = async (e) => {
    e.preventDefault();
    const name = dormForm.name.trim();
    const capacity = Math.max(1, Number(dormForm.capacity) || 4);
    if (!name) return;

    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (editingDormId) {
        const oldDorm = dormRooms.find((d) => d.id === editingDormId);
        const { error } = await supabase
          .from('dorm_rooms')
          .update({ name, capacity })
          .eq('id', editingDormId);
        if (error) throw error;

        if (oldDorm && oldDorm.name !== name) {
          await supabase
            .from('students')
            .update({ dorm_room: name })
            .or(`dorm_room_id.eq.${editingDormId},dorm_room.eq.${oldDorm.name}`);
        }
        notify('success', `Kamar "${name}" berhasil diperbarui.`);
      } else {
        const { error } = await supabase.from('dorm_rooms').insert({ name, capacity });
        if (error) throw error;
        notify('success', `Kamar "${name}" berhasil ditambahkan.`);
      }
      resetDormForm();
      await refetch();
    } catch (err) {
      notify('error', err.message || 'Gagal menyimpan data kamar.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDorm = async (dorm) => {
    if (!window.confirm(`Hapus kamar asrama "${dorm.name}"?`)) return;
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const { error } = await supabase.from('dorm_rooms').delete().eq('id', dorm.id);
      if (error) throw error;
      if (editingDormId === dorm.id) resetDormForm();
      notify('success', `Kamar "${dorm.name}" berhasil dihapus.`);
      await refetch();
    } catch (err) {
      notify('error', err.message || 'Gagal menghapus kamar.');
    } finally {
      setSaving(false);
    }
  };

  // ─── STUDENTS CRUD ───
  const resetStudentForm = () => {
    setEditingStudentId(null);
    setStudentForm({
      nis: '',
      full_name: '',
      class_id: '',
      dorm_room_id: '',
      parent_contact: '',
    });
  };

  const handleEditStudent = (s) => {
    const matchedClass =
      classes.find((c) => c.id === s.class_id) ||
      classes.find((c) => c.name === s.class_name);
    const matchedDorm =
      dormRooms.find((d) => d.id === s.dorm_room_id) ||
      dormRooms.find((d) => d.name === s.dorm_room);

    setEditingStudentId(s.id);
    setStudentForm({
      nis: s.nis || '',
      full_name: s.full_name || '',
      class_id: matchedClass?.id || '',
      dorm_room_id: matchedDorm?.id || '',
      parent_contact: s.parent_contact || '',
    });
    setFeedback({ type: '', text: '' });
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    const nis = studentForm.nis.trim();
    const full_name = studentForm.full_name.trim();
    if (!nis || !full_name) {
      notify('error', 'NIS dan Nama Lengkap siswa wajib diisi.');
      return;
    }

    const selectedClass = classes.find((c) => c.id === studentForm.class_id);
    const selectedDorm = dormRooms.find((d) => d.id === studentForm.dorm_room_id);

    const payload = {
      nis,
      full_name,
      class_id: selectedClass?.id || null,
      class_name: selectedClass?.name || null,
      dorm_room_id: selectedDorm?.id || null,
      dorm_room: selectedDorm?.name || null,
      parent_contact: studentForm.parent_contact.trim() || null,
    };

    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (editingStudentId) {
        const { error } = await supabase
          .from('students')
          .update(payload)
          .eq('id', editingStudentId);
        if (error) throw error;
        notify('success', `Data siswa "${full_name}" berhasil diperbarui.`);
      } else {
        // Assign default wali kelas if available
        const { data: waliList } = await supabase
          .from('profiles')
          .select('id')
          .eq('role', 'wali_kelas')
          .limit(1);
        const defaultWaliId = waliList?.[0]?.id || null;

        const { error } = await supabase.from('students').insert({
          ...payload,
          wali_kelas_id: defaultWaliId,
        });
        if (error) throw error;
        notify('success', `Siswa "${full_name}" berhasil ditambahkan.`);
      }
      resetStudentForm();
      await refetch();
    } catch (err) {
      notify('error', err.message || 'Gagal menyimpan data siswa.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStudent = async (s) => {
    if (
      !window.confirm(
        `Hapus siswa "${s.full_name}" (NIS ${s.nis})? Riwayat kunjungan terkait mungkin ikut terpengaruh.`
      )
    ) {
      return;
    }
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const { error } = await supabase.from('students').delete().eq('id', s.id);
      if (error) throw error;
      if (editingStudentId === s.id) resetStudentForm();
      notify('success', `Data siswa "${s.full_name}" berhasil dihapus.`);
      await refetch();
    } catch (err) {
      notify('error', err.message || 'Gagal menghapus data siswa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-neutral-900">
            <Database className="h-4 w-4 text-sage-600" />
            Database Editor (Master Kelas &amp; Kamar)
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Kelola data master kelas, kamar asrama, dan anggota siswa secara real-time.
            Perubahan langsung sinkron ke dropdown kunjungan pasien &amp; perizinan.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-neutral-500">
          <span className="rounded-full bg-sage-100 px-2.5 py-1 font-semibold tabular-nums text-sage-800">
            {classes.length} Kelas
          </span>
          <span className="rounded-full bg-sage-100 px-2.5 py-1 font-semibold tabular-nums text-sage-800">
            {dormRooms.length} Kamar
          </span>
          <span className="rounded-full bg-sage-100 px-2.5 py-1 font-semibold tabular-nums text-sage-800">
            {students.length} Siswa
          </span>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-canvas/60 p-1">
        {[
          { key: 'classes', label: 'Daftar Kelas', icon: GraduationCap },
          { key: 'dorms', label: 'Kamar Asrama', icon: BedDouble },
          { key: 'students', label: 'Anggota Siswa', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setSubTab(tab.key);
                setFeedback({ type: '', text: '' });
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                active
                  ? 'bg-surface text-sage-800 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {(feedback.text || loadError) && (
        <div
          className={`mt-4 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            feedback.type === 'success'
              ? 'border-sage-200 bg-sage-50 text-sage-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{feedback.text || loadError}</span>
          </div>
          {feedback.text && (
            <button
              type="button"
              onClick={() => setFeedback({ type: '', text: '' })}
              className="rounded p-0.5 hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="mt-6 flex items-center justify-center py-12 text-xs text-neutral-400">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-sage-500" />
          Memuat data master dari Supabase...
        </div>
      ) : (
        <>
          {/* ─── TAB 1: DAFTAR KELAS ─── */}
          {subTab === 'classes' && (
            <div className="mt-5 space-y-5">
              <form
                onSubmit={handleSaveClass}
                className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-canvas/50 p-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Nama Kelas *
                  </label>
                  <input
                    type="text"
                    required
                    value={classForm.name}
                    onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                    placeholder="Contoh: XII.3 MIPA atau XI MIPA 1"
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Tingkat (Opsional)
                  </label>
                  <input
                    type="text"
                    value={classForm.grade}
                    onChange={(e) => setClassForm({ ...classForm, grade: e.target.value })}
                    placeholder="X / XI / XII"
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div className="flex items-end gap-2 sm:col-span-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    {editingClassId ? 'Simpan' : 'Tambah'}
                  </button>
                  {editingClassId && (
                    <button
                      type="button"
                      onClick={resetClassForm}
                      className="rounded-xl border border-border bg-surface px-2.5 py-2 text-xs text-neutral-500 hover:bg-canvas"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-canvas/60 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    <tr>
                      <th className="px-4 py-2.5">Nama Kelas</th>
                      <th className="px-4 py-2.5">Tingkat</th>
                      <th className="px-4 py-2.5 text-center">Jumlah Siswa</th>
                      <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {classes.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                          Belum ada data kelas.
                        </td>
                      </tr>
                    ) : (
                      classes.map((cls) => {
                        const count =
                          classStudentCounts[cls.id] ?? classStudentCounts[cls.name] ?? 0;
                        return (
                          <tr key={cls.id} className="hover:bg-canvas/40">
                            <td className="px-4 py-2.5 font-semibold text-neutral-900">
                              {cls.name}
                            </td>
                            <td className="px-4 py-2.5 text-neutral-600">
                              {cls.grade || inferGrade(cls.name) || ''}
                            </td>
                            <td className="px-4 py-2.5 text-center tabular-nums text-neutral-700">
                              {count}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingClassId(cls.id);
                                    setClassForm({
                                      name: cls.name,
                                      grade: cls.grade || '',
                                    });
                                  }}
                                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-sage-50 hover:text-sage-700"
                                  title="Edit Kelas"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => handleDeleteClass(cls)}
                                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600"
                                  title="Hapus Kelas"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ─── TAB 2: KAMAR ASRAMA ─── */}
          {subTab === 'dorms' && (
            <div className="mt-5 space-y-5">
              <form
                onSubmit={handleSaveDorm}
                className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-canvas/50 p-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-6">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Nama Kamar Asrama *
                  </label>
                  <input
                    type="text"
                    required
                    value={dormForm.name}
                    onChange={(e) => setDormForm({ ...dormForm, name: e.target.value })}
                    placeholder="Contoh: Asrama A-105"
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Kapasitas Ranjang *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    required
                    value={dormForm.capacity}
                    onChange={(e) =>
                      setDormForm({ ...dormForm, capacity: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs tabular-nums text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div className="flex items-end gap-2 sm:col-span-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    {editingDormId ? 'Simpan' : 'Tambah'}
                  </button>
                  {editingDormId && (
                    <button
                      type="button"
                      onClick={resetDormForm}
                      className="rounded-xl border border-border bg-surface px-2.5 py-2 text-xs text-neutral-500 hover:bg-canvas"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-canvas/60 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    <tr>
                      <th className="px-4 py-2.5">Nama Kamar</th>
                      <th className="px-4 py-2.5 text-center">Kapasitas Ranjang</th>
                      <th className="px-4 py-2.5 text-center">Terisi</th>
                      <th className="px-4 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {dormRooms.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-neutral-400">
                          Belum ada data kamar asrama.
                        </td>
                      </tr>
                    ) : (
                      dormRooms.map((dorm) => {
                        const occupied =
                          dormStudentCounts[dorm.id] ?? dormStudentCounts[dorm.name] ?? 0;
                        const isFull = occupied >= dorm.capacity;
                        return (
                          <tr key={dorm.id} className="hover:bg-canvas/40">
                            <td className="px-4 py-2.5 font-semibold text-neutral-900">
                              {dorm.name}
                            </td>
                            <td className="px-4 py-2.5 text-center tabular-nums text-neutral-700">
                              {dorm.capacity} ranjang
                            </td>
                            <td className="px-4 py-2.5 text-center">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                                  isFull
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-sage-100 text-sage-800'
                                }`}
                              >
                                {occupied} / {dorm.capacity}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingDormId(dorm.id);
                                    setDormForm({
                                      name: dorm.name,
                                      capacity: dorm.capacity,
                                    });
                                  }}
                                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-sage-50 hover:text-sage-700"
                                  title="Edit Kamar"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => handleDeleteDorm(dorm)}
                                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600"
                                  title="Hapus Kamar"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ─── TAB 3: ANGGOTA KELAS / SISWA ─── */}
          {subTab === 'students' && (
            <div className="mt-5 space-y-5">
              <form
                onSubmit={handleSaveStudent}
                className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-canvas/50 p-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    NIS *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.nis}
                    onChange={(e) => setStudentForm({ ...studentForm, nis: e.target.value })}
                    placeholder="2223399"
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs tabular-nums text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Nama Lengkap Siswa *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.full_name}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, full_name: e.target.value })
                    }
                    placeholder="Nama lengkap siswa"
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    No. Telepon Orang Tua
                  </label>
                  <input
                    type="tel"
                    value={studentForm.parent_contact}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, parent_contact: e.target.value })
                    }
                    placeholder="0812-xxxx-xxxx"
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs tabular-nums text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Kelas *
                  </label>
                  <select
                    required
                    value={studentForm.class_id}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, class_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  >
                    <option value="">Pilih kelas</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5">
                  <label className="mb-1 block text-[11px] font-medium text-neutral-600">
                    Kamar Asrama *
                  </label>
                  <select
                    required
                    value={studentForm.dorm_room_id}
                    onChange={(e) =>
                      setStudentForm({ ...studentForm, dorm_room_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  >
                    <option value="">Pilih kamar asrama</option>
                    {dormRooms.map((d) => {
                      const occ = dormStudentCounts[d.id] ?? dormStudentCounts[d.name] ?? 0;
                      return (
                        <option key={d.id} value={d.id}>
                          {d.name} ({occ}/{d.capacity} ranjang)
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="flex items-end gap-2 sm:col-span-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    {editingStudentId ? 'Simpan' : 'Tambah'}
                  </button>
                  {editingStudentId && (
                    <button
                      type="button"
                      onClick={resetStudentForm}
                      className="rounded-xl border border-border bg-surface px-2.5 py-2 text-xs text-neutral-500 hover:bg-canvas"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>

              {/* Search & Class Filter */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Cari nama, NIS, atau kamar..."
                    className="w-full rounded-xl border border-border bg-surface py-2 pr-3 pl-8.5 text-xs text-neutral-900 focus:border-sage-500 focus:outline-none"
                  />
                </div>
                <select
                  value={studentClassFilter}
                  onChange={(e) => setStudentClassFilter(e.target.value)}
                  className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-neutral-700 focus:border-sage-500 focus:outline-none"
                >
                  <option value="Semua">Semua Kelas</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Students Table */}
              <div className="max-h-[420px] overflow-auto rounded-xl border border-border">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 z-10 border-b border-border bg-canvas text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    <tr>
                      <th className="px-3.5 py-2.5">NIS</th>
                      <th className="px-3.5 py-2.5">Nama Siswa</th>
                      <th className="px-3.5 py-2.5">Kelas</th>
                      <th className="px-3.5 py-2.5">Kamar Asrama</th>
                      <th className="px-3.5 py-2.5">No. Telp Ortu</th>
                      <th className="px-3.5 py-2.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-neutral-400">
                          Tidak ada data siswa yang cocok.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s) => (
                        <tr key={s.id} className="hover:bg-canvas/40">
                          <td className="px-3.5 py-2.5 font-mono text-[11px] text-neutral-500">
                            {s.nis}
                          </td>
                          <td className="px-3.5 py-2.5 font-semibold text-neutral-900">
                            {s.full_name}
                          </td>
                          <td className="px-3.5 py-2.5 text-neutral-700">
                            {s.class_ref?.name || s.class_name || ''}
                          </td>
                          <td className="px-3.5 py-2.5 text-neutral-700">
                            {s.dorm_ref?.name || s.dorm_room || ''}
                          </td>
                          <td className="px-3.5 py-2.5 tabular-nums text-neutral-600">
                            {s.parent_contact || ''}
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditStudent(s)}
                                className="rounded-lg p-1.5 text-neutral-500 hover:bg-sage-50 hover:text-sage-700"
                                title="Edit Siswa"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() => handleDeleteStudent(s)}
                                className="rounded-lg p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600"
                                title="Hapus Siswa"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
