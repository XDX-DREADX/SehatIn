import {
  GraduationCap,
  Stethoscope,
  ShieldPlus,
  UserCheck,
  FileText,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { ROLES } from '@/utils/constants';

const ROLE_CARDS = [
  {
    role: ROLES.KESISWAAN,
    title: 'Kesiswaan',
    description: 'Pantau santri & setujui izin pulang',
    icon: GraduationCap,
    featured: false,
  },
  {
    role: ROLES.DOCTOR,
    title: 'Dokter',
    description: 'Konsultasi, resep & ajukan izin',
    icon: Stethoscope,
    featured: true,
  },
  {
    role: ROLES.ADMIN_UKS,
    title: 'Admin UKS',
    description: 'Kelola pasien, obat & open question',
    icon: ShieldPlus,
    featured: false,
  },
  {
    role: ROLES.WALI_KELAS,
    title: 'Wali Kelas',
    description: 'Setujui izin pulang santri kelas Anda',
    icon: UserCheck,
    featured: false,
  },
  {
    role: ROLES.TU,
    title: 'Tata Usaha',
    description: 'Cetak surat izin & konfirmasi kepulangan',
    icon: FileText,
    featured: false,
  },
];

/**
 * RoleSelector — Login State 1.
 * Displays 5 role cards (Kesiswaan, Dokter, Admin UKS, Wali Kelas, Tata Usaha).
 */
export default function RoleSelector({ onSelectRole }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
        LANGKAH 1
      </p>
      <h1 className="mt-1.5 font-serif text-2xl font-semibold text-neutral-900 sm:text-3xl">
        Masuk sebagai siapa?
      </h1>
      <p className="mt-2 text-sm text-neutral-500">
        Pilih peran Anda. Menu dan wewenang akan menyesuaikan peran yang dipilih.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ROLE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.role}
              type="button"
              onClick={() => onSelectRole(card.role)}
              className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-sage-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sage-500/40"
            >
              <div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                    card.featured
                      ? 'bg-sage-500 text-white'
                      : 'bg-sage-100 text-sage-700 group-hover:bg-sage-500 group-hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-neutral-900">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                  {card.description}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-1 text-xs font-medium text-neutral-600 transition-colors group-hover:text-sage-600">
                <span>Pilih</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-neutral-400">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <span>
          Wali Kelas &amp; Tata Usaha hanya memiliki akses ke modul Perizinan.
        </span>
      </div>
    </div>
  );
}
