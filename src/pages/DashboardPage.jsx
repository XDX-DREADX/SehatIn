import { useMemo } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import StatCards from '@/components/dashboard/StatCards';
import CumulativeChart from '@/components/dashboard/CumulativeChart';
import TopComplaints from '@/components/dashboard/TopComplaints';
import TodayPatientsTable from '@/components/dashboard/TodayPatientsTable';
import DoctorSchedule from '@/components/dashboard/DoctorSchedule';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { useVisits } from '@/features/patients/useVisits';
import { useMedicines } from '@/features/inventory/useMedicines';
import { useConsultations } from '@/features/chat/useConsultations';
import { useDoctorsRealtime } from '@/features/doctors/useDoctorsRealtime';
import { useSystemSettings } from '@/features/settings/useSystemSettings';
import { ROLE_LABELS } from '@/utils/constants';
import { formatDateID, formatTimeWIB } from '@/utils/formatters';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

export default function DashboardPage() {
  const { profile } = useAuth();
  const { visits, loading: visitsLoading } = useVisits();
  const { medicines } = useMedicines();
  const { consultations } = useConsultations({ status: 'active' });
  const { doctors, loading: doctorsLoading } = useDoctorsRealtime();
  const { bedCapacity } = useSystemSettings();

  const { todayVisits, yesterdayDelta, inUksCount } = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const todayList = visits.filter(
      (v) => v.check_in_time && new Date(v.check_in_time).toISOString().slice(0, 10) === todayStr
    );
    const yesterdayCount = visits.filter(
      (v) => v.check_in_time && new Date(v.check_in_time).toISOString().slice(0, 10) === yesterdayStr
    ).length;

    const activeBeds = visits.filter(
      (v) => v.status === 'observasi' || v.status === 'ditangani'
    ).length;

    return {
      todayVisits: todayList,
      yesterdayDelta: todayList.length - yesterdayCount,
      inUksCount: activeBeds,
    };
  }, [visits]);

  const criticalMedicines = useMemo(
    () => medicines.filter((m) => (m.current_stock ?? 0) <= (m.min_stock ?? 0)),
    [medicines]
  );

  const liveChatCount = consultations.filter((c) => !c.open_question).length;
  const openQuestionCount = consultations.filter((c) => Boolean(c.open_question)).length;

  const firstName = profile?.full_name?.split(' ')[0] || 'Pengguna';
  const roleLabel = ROLE_LABELS[profile?.role] || 'Pengguna';

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
          {formatDateID(new Date()).toUpperCase()} · {formatTimeWIB(new Date())}
        </p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
          {getGreeting()}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Ringkasan kesehatan asrama hari ini, disesuaikan untuk peran {roleLabel}.
        </p>
      </div>

      {/* Row 1: 4 Stat Cards */}
      <StatCards
        todayCount={todayVisits.length}
        yesterdayDelta={yesterdayDelta}
        inUksCount={inUksCount}
        bedCapacity={bedCapacity}
        activeConsultCount={consultations.length}
        liveChatCount={liveChatCount}
        openQuestionCount={openQuestionCount}
        criticalMedicines={criticalMedicines}
        loading={visitsLoading}
      />

      {/* Row 2: Cumulative Chart + Top Complaints */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CumulativeChart visits={visits} />
        </div>
        <div>
          <TopComplaints visits={todayVisits.length > 0 ? todayVisits : visits} />
        </div>
      </div>

      {/* Row 3: Today Patients Table + Doctor Schedule */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TodayPatientsTable visits={todayVisits} loading={visitsLoading} />
        </div>
        <div>
          <DoctorSchedule doctors={doctors} loading={doctorsLoading} />
        </div>
      </div>
    </PageWrapper>
  );
}
