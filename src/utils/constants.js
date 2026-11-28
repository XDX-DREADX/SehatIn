// ─── Role enums (matches profiles.role USER-DEFINED type) ───
export const ROLES = {
  ADMIN_UKS: 'admin_uks',
  DOCTOR: 'dokter',
  KESISWAAN: 'kesiswaan',
  WALI_KELAS: 'wali_kelas',
  TU: 'tu',
};

export const getHomePath = (role) =>
  role === ROLES.WALI_KELAS || role === ROLES.TU ? '/perizinan' : '/dashboard';

export const ROLE_LABELS = {
  admin_uks: 'Admin UKS',
  dokter: 'Dokter',
  kesiswaan: 'Kesiswaan',
  wali_kelas: 'Wali Kelas',
  tu: 'Tata Usaha',
};

// ─── Visit status enums (matches visit_status USER-DEFINED type) ───
// Default: 'observasi'
export const VISIT_STATUS = [
  'Semua',
  'observasi',
  'ditangani',
  'konsultasi',
  'izin_pulang',
  'rujuk',
  'sembuh',
];

export const VISIT_STATUS_LABELS = {
  observasi: 'Observasi',
  ditangani: 'Ditangani',
  konsultasi: 'Konsultasi',
  izin_pulang: 'Izin Pulang',
  rujuk: 'Rujuk',
  sembuh: 'Sembuh',
};

export const VISIT_STATUS_COLORS = {
  observasi: { bg: 'bg-status-observation-bg', text: 'text-status-observation' },
  ditangani: { bg: 'bg-sage-100', text: 'text-sage-700' },
  konsultasi: { bg: 'bg-status-consultation-bg', text: 'text-status-consultation' },
  izin_pulang: { bg: 'bg-status-online-bg', text: 'text-status-online' },
  rujuk: { bg: 'bg-gray-800', text: 'text-white' },
  sembuh: { bg: 'bg-status-online-bg', text: 'text-status-online' },
};

// ─── Consultation status enums (matches consult_status USER-DEFINED type) ───
// Default: 'active'
export const CONSULT_STATUS = {
  ACTIVE: 'active',
  FINISHED: 'finished',
};

export const CONSULT_STATUS_LABELS = {
  active: 'Aktif',
  finished: 'Selesai',
};

// ─── Permit status enums (matches permit_status USER-DEFINED type) ───
// Default: 'pending_wali'
export const PERMIT_STATUS = {
  PENDING_WALI: 'pending_wali',
  PENDING_KESISWAAN: 'pending_kesiswaan',
  PENDING_TU: 'pending_tu',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const PERMIT_STATUS_LABELS = {
  pending_wali: 'Menunggu Wali Kelas',
  pending_kesiswaan: 'Menunggu Kesiswaan',
  pending_tu: 'Menunggu Tata Usaha',
  approved: 'Disetujui · Surat Dicetak',
  rejected: 'Dikembalikan',
};

// ─── Permit stepper steps (mapped to permit_status flow) ───
export const PERMIT_STEPS = [
  { key: 'dokter', label: 'Dokter', statusAfter: 'pending_wali' },
  { key: 'wali_kelas', label: 'Wali Kelas', statusAfter: 'pending_kesiswaan' },
  { key: 'kesiswaan', label: 'Kesiswaan', statusAfter: 'pending_tu' },
  { key: 'tata_usaha', label: 'Tata Usaha', statusAfter: 'approved' },
  { key: 'pulang', label: 'Pulang', statusAfter: 'approved' },
];

// ─── Medicine categories ───
export const MEDICINE_CATEGORIES = [
  'Semua',
  'Analgesik',
  'Antibiotik',
  'Saluran Cerna',
  'Alergi',
  'P3K',
  'Pernapasan',
  'Suplemen',
];

// ─── UKS operational hours ───
export const UKS_HOURS = {
  open: '07:00',
  close: '21:00',
};

// ─── Chart period options ───
export const CHART_PERIODS = ['Weekly', 'Monthly', 'Yearly'];

// ─── Navigation menu items ───
export const NAV_ITEMS = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: 'LayoutDashboard',
    roles: ['admin_uks', 'dokter', 'kesiswaan'],
  },
  {
    label: 'Data Pasien',
    path: '/data-pasien',
    icon: 'Users',
    roles: ['admin_uks', 'dokter', 'kesiswaan'],
  },
  {
    label: 'Data Obat',
    path: '/data-obat',
    icon: 'Pill',
    roles: ['admin_uks', 'dokter', 'kesiswaan'],
  },
  {
    label: 'Konsultasi',
    path: '/konsultasi',
    icon: 'MessageCircle',
    roles: ['admin_uks', 'dokter', 'kesiswaan'],
  },
  {
    label: 'Perizinan',
    path: '/perizinan',
    icon: 'ClipboardCheck',
    roles: ['admin_uks', 'dokter', 'kesiswaan', 'wali_kelas', 'tu'],
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: 'Settings',
    roles: ['admin_uks', 'dokter', 'kesiswaan', 'wali_kelas', 'tu'],
  },
];
