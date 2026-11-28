import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import AuthCapsuleNav from '@/components/layout/AuthCapsuleNav';
import AuthHeroPanel from '@/components/auth/AuthHeroPanel';
import StepIndicator from '@/components/auth/StepIndicator';
import RoleSelector from '@/components/auth/RoleSelector';
import DoctorGrid from '@/components/auth/DoctorGrid';
import PasswordVerification from '@/components/auth/PasswordVerification';
import { signIn, signOut, fetchUserProfile } from '@/lib/supabase/auth';
import { setRememberMePreference } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { ROLES, ROLE_LABELS, getHomePath } from '@/utils/constants';

/**
 * LoginPage: Multi-Step Interactive Authentication
 * State 1: Pilih Peran (Kesiswaan, Dokter, Admin UKS, Wali Kelas, Tata Usaha)
 * State 2B: Pilih 1 dari 6 Kartu Dokter (khusus peran Dokter)
 * State 3: Verifikasi Kata Sandi (dengan Show Password & validasi role)
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState(1); // 1 | 2 (DoctorGrid) | 3 (PasswordVerification)
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated with a loaded profile
  useEffect(() => {
    if (!authLoading && user && profile) {
      navigate(getHomePath(profile.role), { replace: true });
    }
  }, [authLoading, user, profile, navigate]);

  const handleSelectRole = (role) => {
    setError('');
    setSelectedRole(role);
    if (role === ROLES.DOCTOR) {
      setSelectedDoctor(null);
      setStep(2);
    } else {
      setSelectedDoctor(null);
      setStep(3);
    }
  };

  const handleSelectDoctor = (doctor) => {
    setError('');
    setSelectedDoctor(doctor);
    setStep(3);
  };

  const handleBack = () => {
    setError('');
    if (step === 3 && selectedRole === ROLES.DOCTOR) {
      setStep(2);
    } else {
      setSelectedRole(null);
      setSelectedDoctor(null);
      setStep(1);
    }
  };

  const handleLoginSubmit = async ({ email, password, rememberMe = true }) => {
    setSubmitting(true);
    setError('');
    try {
      setRememberMePreference(rememberMe);
      const authData = await signIn(email, password);
      const userId = authData?.user?.id;
      if (!userId) {
        throw new Error('Gagal memverifikasi sesi pengguna.');
      }

      // Verify role matches selected role
      const userProfile = await fetchUserProfile(userId);
      if (userProfile.role !== selectedRole) {
        await signOut();
        throw new Error(
          `Akun ini terdaftar sebagai ${ROLE_LABELS[userProfile.role] || userProfile.role}, bukan ${ROLE_LABELS[selectedRole]}.`
        );
      }

      // If doctor flow, verify selected doctor matches authenticated profile
      if (
        selectedRole === ROLES.DOCTOR &&
        selectedDoctor &&
        userProfile.id !== selectedDoctor.profile_id
      ) {
        await signOut();
        const selectedName = selectedDoctor.profiles?.full_name || 'dokter terpilih';
        throw new Error(
          `Akun ini bukan milik ${selectedName}. Silakan pilih kartu dokter yang sesuai.`
        );
      }

      navigate(getHomePath(userProfile.role), { replace: true });
    } catch (err) {
      setError(
        err.message === 'Invalid login credentials'
          ? 'Email atau kata sandi salah. Silakan periksa kembali.'
          : err.message || 'Terjadi kesalahan saat masuk.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stepMotion = prefersReducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
      };

  const stepKey = `${step}-${selectedRole || 'none'}-${selectedDoctor?.profile_id || 'none'}`;

  return (
    <div className="min-h-screen bg-transparent px-4 pt-24 pb-12 sm:px-6 lg:px-8">
      <AuthCapsuleNav />

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left Hero Panel */}
        <div className="lg:col-span-5">
          <AuthHeroPanel />
        </div>

        {/* Right Multi-Step Login Card */}
        <div className="flex items-center lg:col-span-7">
          <div className="w-full overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8 lg:p-10">
            <StepIndicator
              currentStep={step}
              isDoctorFlow={selectedRole === ROLES.DOCTOR}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={stepKey}
                initial={stepMotion.initial}
                animate={stepMotion.animate}
                exit={stepMotion.exit}
                transition={stepMotion.transition}
              >
                {step === 1 && <RoleSelector onSelectRole={handleSelectRole} />}

                {step === 2 && (
                  <DoctorGrid
                    onSelectDoctor={handleSelectDoctor}
                    onBack={handleBack}
                  />
                )}

                {step === 3 && (
                  <PasswordVerification
                    selectedRole={selectedRole}
                    selectedDoctor={selectedDoctor}
                    onBack={handleBack}
                    onSubmit={handleLoginSubmit}
                    submitting={submitting}
                    error={error}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
