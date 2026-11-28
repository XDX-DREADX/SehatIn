import { useState, useEffect } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';
import { ROLE_LABELS } from '@/utils/constants';
import { getInitials } from '@/utils/formatters';
import { getRememberMePreference } from '@/lib/supabase/client';

const NIP_TO_EMAIL = {
  'DOK-001': 'dokter1@smancmbbs.sch.id',
  'DOK-002': 'dokter2@smancmbbs.sch.id',
  'DOK-003': 'dokter3@smancmbbs.sch.id',
  'DOK-004': 'dokter4@smancmbbs.sch.id',
  'DOK-005': 'dokter5@smancmbbs.sch.id',
  'DOK-006': 'dokter6@smancmbbs.sch.id',
  '197905142005': 'wali.kelas@smancmbbs.sch.id',
  '198811202012': 'tata.usaha@smancmbbs.sch.id',
};

const ROLE_DEFAULT_EMAIL = {
  admin_uks: 'admin.uks@smancmbbs.sch.id',
  kesiswaan: 'wakasek.kesiswaan@smancmbbs.sch.id',
  wali_kelas: 'wali.kelas@smancmbbs.sch.id',
  tu: 'tata.usaha@smancmbbs.sch.id',
};

/**
 * PasswordVerification: Login State 3.
 * Verifies user credentials via Supabase Auth with Show Password toggle.
 */
export default function PasswordVerification({
  selectedRole,
  selectedDoctor,
  onBack,
  onSubmit,
  submitting,
  error,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(getRememberMePreference);

  useEffect(() => {
    const nip = selectedDoctor?.profiles?.nip_username;
    if (nip && NIP_TO_EMAIL[nip]) {
      setEmail(NIP_TO_EMAIL[nip]);
    } else if (selectedRole && ROLE_DEFAULT_EMAIL[selectedRole]) {
      setEmail(ROLE_DEFAULT_EMAIL[selectedRole]);
    } else {
      setEmail('');
    }
  }, [selectedRole, selectedDoctor]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ email: email.trim(), password, rememberMe });
  };

  const doctorName = selectedDoctor?.profiles?.full_name;
  const stepLabel = selectedRole === 'dokter' ? 'LANGKAH 3' : 'LANGKAH 2';

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        disabled={submitting}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-sage-700 disabled:opacity-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {selectedRole === 'dokter' ? 'Ganti dokter' : 'Ganti peran'}
      </button>

      <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
        {stepLabel} · VERIFIKASI
      </p>
      <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900">
        Verifikasi Kata Sandi
      </h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        Masukkan kredensial akun untuk masuk sebagai{' '}
        <span className="font-semibold text-sage-700">
          {ROLE_LABELS[selectedRole]}
        </span>
        .
      </p>

      {/* Selected Doctor Summary Banner */}
      {selectedDoctor && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-sage-200 bg-sage-50/70 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-500 text-xs font-semibold text-white">
            {getInitials(doctorName)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-neutral-900">
              {doctorName}
            </p>
            <p className="truncate text-[11px] text-neutral-500">
              {selectedDoctor.specialization || 'Dokter Mitra'}
              {selectedDoctor.profiles?.nip_username
                ? ` · NIP ${selectedDoctor.profiles.nip_username}`
                : ''}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-medium text-neutral-700"
          >
            Email Akun
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@asrama.sch.id"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-medium text-neutral-700"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-neutral-400 transition-colors hover:text-neutral-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <label
          htmlFor="login-remember"
          className="flex cursor-pointer items-center gap-2.5 select-none text-xs text-neutral-600"
        >
          <input
            id="login-remember"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-border text-sage-600 accent-sage-600 focus:ring-2 focus:ring-sage-500/30"
          />
          <span>Ingat saya di perangkat ini</span>
        </label>

        <button
          type="submit"
          disabled={submitting || !email.trim() || !password}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sage-600 focus:outline-none focus:ring-2 focus:ring-sage-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memverifikasi...
            </>
          ) : (
            'Masuk ke SehatIn'
          )}
        </button>
      </form>
    </div>
  );
}
