import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import { formatNumber } from '@/utils/formatters';

/**
 * AuthHeroPanel — Left-column visual card on the Login page.
 * Displays dynamic, real-time counts of partner doctors and students from Supabase.
 */
export default function AuthHeroPanel() {
  const [stats, setStats] = useState({
    doctorCount: null,
    studentCount: null,
  });

  const loadStats = useCallback(async () => {
    try {
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_public_stats');
      if (!rpcError && rpcData) {
        setStats({
          doctorCount: rpcData.doctor_count ?? 0,
          studentCount: rpcData.student_count ?? 0,
        });
        return;
      }

      const [doctorsRes, studentsRes] = await Promise.all([
        supabase.from('doctors').select('*', { count: 'exact', head: true }),
        supabase.from('students').select('*', { count: 'exact', head: true }),
      ]);

      setStats({
        doctorCount: doctorsRes.error ? 0 : (doctorsRes.count ?? 0),
        studentCount: studentsRes.error ? 0 : (studentsRes.count ?? 0),
      });
    } catch (err) {
      console.error('[AuthHeroPanel] failed to fetch stats:', err.message);
    }
  }, []);

  useEffect(() => {
    loadStats();

    const channelId = `login-hero-stats-${Math.random().toString(36).slice(2, 9)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'doctors' },
        () => loadStats()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'students' },
        () => loadStats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadStats]);

  return (
    <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl bg-sage-800 p-8 text-white shadow-xl lg:min-h-[560px] lg:p-10">
      {/* Subtle Architectural / Clinic Room Backdrop SVG + Sage Gradient Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sage-700/90 via-sage-800/95 to-sage-900"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 600 700"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="windowGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#A0B5A2" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {/* Minimalist Clinic Window & Curtain Lines */}
        <rect x="210" y="50" width="220" height="310" rx="8" fill="url(#windowGlow)" />
        <line x1="320" y1="50" x2="320" y2="360" stroke="#EEF2EE" strokeWidth="3" strokeOpacity="0.4" />
        <line x1="210" y1="205" x2="430" y2="205" stroke="#EEF2EE" strokeWidth="3" strokeOpacity="0.4" />
        {/* Medical Cabinet & Bed Silhouette */}
        <rect x="40" y="130" width="120" height="290" rx="6" fill="#E4EBE4" fillOpacity="0.18" />
        <rect x="270" y="420" width="290" height="90" rx="12" fill="#FFFFFF" fillOpacity="0.15" />
        <circle cx="100" cy="95" r="24" fill="#FFFFFF" fillOpacity="0.15" />
      </svg>

      {/* Bottom Copy & Real-Time Metrics */}
      <div className="relative z-10 mt-auto pt-12">
        <h2 className="font-serif text-3xl font-medium leading-tight tracking-tight text-white sm:text-4xl">
          Kesehatan santri asrama, terpantau dalam satu alur.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-sage-100/85">
          Kunjungan UKS, konsultasi dokter, stok obat, hingga izin pulang — terhubung antara UKS, dokter, wali kelas, kesiswaan, dan TU.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/15 pt-6">
          <div>
            <p className="font-serif text-2xl font-semibold tabular-nums text-white sm:text-3xl">
              {stats.doctorCount === null ? '—' : formatNumber(stats.doctorCount)}
            </p>
            <p className="mt-0.5 text-xs text-sage-200/80">Dokter mitra</p>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold tabular-nums text-white sm:text-3xl">
              {stats.studentCount === null ? '—' : formatNumber(stats.studentCount)}
            </p>
            <p className="mt-0.5 text-xs text-sage-200/80">Santri terdaftar</p>
          </div>
        </div>
      </div>
    </div>
  );
}
