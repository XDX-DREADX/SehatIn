// Script untuk seeding data students dan visits langsung melalui client terautentikasi:
//   node supabase/seed-data.mjs
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

console.log('Authenticating as Admin UKS...');
const { data: auth, error: authErr } = await sb.auth.signInWithPassword({
  email: 'admin.uks@smancmbbs.sch.id',
  password: 'TanyaKepsek',
});

if (authErr) {
  console.error('Gagal login:', authErr.message);
  process.exit(1);
}
console.log('Login berhasil:', auth.user.email);

// 1. DATA SISWA (72 Siswa: Termasuk 36 Siswa XII.3 MIPA)
const students = [
  // Kelas X.1 MIPA
  { nis: '2425101', full_name: 'Aditya Pratama Putra', class_name: 'X.1 MIPA', dorm_room: 'Asrama A-101', parent_contact: '0812-3456-7801' },
  { nis: '2425102', full_name: 'Bintang Cahya Ramadhani', class_name: 'X.1 MIPA', dorm_room: 'Asrama B-201', parent_contact: '0812-3456-7802' },
  { nis: '2425103', full_name: 'Daffa Alfarezi Hakim', class_name: 'X.1 MIPA', dorm_room: 'Asrama A-102', parent_contact: '0812-3456-7803' },
  { nis: '2425104', full_name: 'Fadhila Nisa Azzahra', class_name: 'X.1 MIPA', dorm_room: 'Asrama B-202', parent_contact: '0812-3456-7804' },
  { nis: '2425105', full_name: 'Hafizhan Maulana Yusuf', class_name: 'X.1 MIPA', dorm_room: 'Asrama A-103', parent_contact: '0812-3456-7805' },
  { nis: '2425106', full_name: 'Keisha Putri Maharani', class_name: 'X.1 MIPA', dorm_room: 'Asrama B-203', parent_contact: '0812-3456-7806' },

  // Kelas X.2 IPS
  { nis: '2425201', full_name: 'Bagas Satria Nugroho', class_name: 'X.2 IPS', dorm_room: 'Asrama A-104', parent_contact: '0812-3456-7807' },
  { nis: '2425202', full_name: 'Clarissa Aulia Putri', class_name: 'X.2 IPS', dorm_room: 'Asrama B-204', parent_contact: '0812-3456-7808' },
  { nis: '2425203', full_name: 'Dimas Prasetyo Wibowo', class_name: 'X.2 IPS', dorm_room: 'Asrama A-105', parent_contact: '0812-3456-7809' },
  { nis: '2425204', full_name: 'Elsa Rahmadani Fitri', class_name: 'X.2 IPS', dorm_room: 'Asrama B-205', parent_contact: '0812-3456-7810' },
  { nis: '2425205', full_name: 'Farhan Ramadhan Syah', class_name: 'X.2 IPS', dorm_room: 'Asrama A-106', parent_contact: '0812-3456-7811' },
  { nis: '2425206', full_name: 'Gita Permata Sari', class_name: 'X.2 IPS', dorm_room: 'Asrama B-206', parent_contact: '0812-3456-7812' },

  // Kelas XI.1 MIPA
  { nis: '2324101', full_name: 'Akbar Maulana Ibrahim', class_name: 'XI.1 MIPA', dorm_room: 'Asrama A-107', parent_contact: '0812-3456-7813' },
  { nis: '2324102', full_name: 'Bella Safira Kusuma', class_name: 'XI.1 MIPA', dorm_room: 'Asrama B-207', parent_contact: '0812-3456-7814' },
  { nis: '2324103', full_name: 'Cakra Wijaya Kusuma', class_name: 'XI.1 MIPA', dorm_room: 'Asrama A-108', parent_contact: '0812-3456-7815' },
  { nis: '2324104', full_name: 'Dinda Ayu Lestari', class_name: 'XI.1 MIPA', dorm_room: 'Asrama B-208', parent_contact: '0812-3456-7816' },
  { nis: '2324105', full_name: 'Erlangga Bima Sakti', class_name: 'XI.1 MIPA', dorm_room: 'Asrama A-109', parent_contact: '0812-3456-7817' },
  { nis: '2324106', full_name: 'Fira Nabila Khairunnisa', class_name: 'XI.1 MIPA', dorm_room: 'Asrama B-209', parent_contact: '0812-3456-7818' },

  // Kelas XI.2 IPS
  { nis: '2324201', full_name: 'Galih Pangestu Adi', class_name: 'XI.2 IPS', dorm_room: 'Asrama A-110', parent_contact: '0812-3456-7819' },
  { nis: '2324202', full_name: 'Hana Yasmin Salsabila', class_name: 'XI.2 IPS', dorm_room: 'Asrama B-210', parent_contact: '0812-3456-7820' },
  { nis: '2324203', full_name: 'Ilham Kurniawan Putra', class_name: 'XI.2 IPS', dorm_room: 'Asrama A-111', parent_contact: '0812-3456-7821' },
  { nis: '2324204', full_name: 'Jihan Amelia Putri', class_name: 'XI.2 IPS', dorm_room: 'Asrama B-211', parent_contact: '0812-3456-7822' },
  { nis: '2324205', full_name: 'Kevin Alfarizi Hidayat', class_name: 'XI.2 IPS', dorm_room: 'Asrama A-112', parent_contact: '0812-3456-7823' },
  { nis: '2324206', full_name: 'Laila Nurul Hidayah', class_name: 'XI.2 IPS', dorm_room: 'Asrama B-212', parent_contact: '0812-3456-7824' },

  // Kelas XII.1 MIPA
  { nis: '2223101', full_name: 'Malik Abdul Aziz', class_name: 'XII.1 MIPA', dorm_room: 'Asrama A-101', parent_contact: '0812-3456-7825' },
  { nis: '2223102', full_name: 'Nadia Syifa Fauziah', class_name: 'XII.1 MIPA', dorm_room: 'Asrama B-201', parent_contact: '0812-3456-7826' },
  { nis: '2223103', full_name: 'Omar Fathan Alfaruq', class_name: 'XII.1 MIPA', dorm_room: 'Asrama A-102', parent_contact: '0812-3456-7827' },
  { nis: '2223104', full_name: 'Putri Salsabila Rahma', class_name: 'XII.1 MIPA', dorm_room: 'Asrama B-202', parent_contact: '0812-3456-7828' },
  { nis: '2223105', full_name: 'Qori Hafizuddin Akbar', class_name: 'XII.1 MIPA', dorm_room: 'Asrama A-103', parent_contact: '0812-3456-7829' },
  { nis: '2223106', full_name: 'Rania Zahra Maulida', class_name: 'XII.1 MIPA', dorm_room: 'Asrama B-203', parent_contact: '0812-3456-7830' },

  // Kelas XII.2 IPS
  { nis: '2223201', full_name: 'Salman Alfarisi Gunawan', class_name: 'XII.2 IPS', dorm_room: 'Asrama A-104', parent_contact: '0812-3456-7831' },
  { nis: '2223202', full_name: 'Tania Putri Oktaviani', class_name: 'XII.2 IPS', dorm_room: 'Asrama B-204', parent_contact: '0812-3456-7832' },
  { nis: '2223203', full_name: 'Umar Syarifudin Hakim', class_name: 'XII.2 IPS', dorm_room: 'Asrama A-105', parent_contact: '0812-3456-7833' },
  { nis: '2223204', full_name: 'Vina Melinda Sari', class_name: 'XII.2 IPS', dorm_room: 'Asrama B-205', parent_contact: '0812-3456-7834' },
  { nis: '2223205', full_name: 'Wildan Firdaus Nugraha', class_name: 'XII.2 IPS', dorm_room: 'Asrama A-106', parent_contact: '0812-3456-7835' },
  { nis: '2223206', full_name: 'Yasmine Azzahra Putri', class_name: 'XII.2 IPS', dorm_room: 'Asrama B-206', parent_contact: '0812-3456-7836' },

  // Kelas XII.3 MIPA (Sesuai c:\Users\Administrator\Documents\XII.3.txt)
  { nis: '2223301', full_name: 'Muhamad Azis Bintang Samudra', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-107', parent_contact: '0812-3456-7837' },
  { nis: '2223302', full_name: 'Rofifah Nurkhairy', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-207', parent_contact: '0812-3456-7838' },
  { nis: '2223303', full_name: 'Ainiya azmi shafa', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-208', parent_contact: '0812-3456-7839' },
  { nis: '2223304', full_name: 'Alghani Haikal Rahman', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-108', parent_contact: '0812-3456-7840' },
  { nis: '2223305', full_name: 'Ara Miskya Tabita', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-209', parent_contact: '0812-3456-7841' },
  { nis: '2223306', full_name: 'Arfi Dimas Wikrama', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-109', parent_contact: '0812-3456-7842' },
  { nis: '2223307', full_name: 'Atharana Hazmi Rafif', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-110', parent_contact: '0812-3456-7843' },
  { nis: '2223308', full_name: 'Aurelia Azzahra Inayah Santoso', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-210', parent_contact: '0812-3456-7844' },
  { nis: '2223309', full_name: 'Avril Indah Kirana', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-211', parent_contact: '0812-3456-7845' },
  { nis: '2223310', full_name: 'Dzaki Zayyan Fadhailir Robby', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-111', parent_contact: '0812-3456-7846' },
  { nis: '2223311', full_name: 'Eksak Munajat Pratama', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-112', parent_contact: '0812-3456-7847' },
  { nis: '2223312', full_name: 'Faiz Satya Dhanurendra', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-101', parent_contact: '0812-3456-7848' },
  { nis: '2223313', full_name: 'Ganesha Teguh Syahriza', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-102', parent_contact: '0812-3456-7849' },
  { nis: '2223314', full_name: 'Ghazy Alkamil Ahmad', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-103', parent_contact: '0812-3456-7850' },
  { nis: '2223315', full_name: 'Ikhsan Dzaky Rakan', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-104', parent_contact: '0812-3456-7851' },
  { nis: '2223316', full_name: 'Irsyad Al Ghifari Fauzi', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-105', parent_contact: '0812-3456-7852' },
  { nis: '2223317', full_name: 'Kayana Amira Kinanti', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-212', parent_contact: '0812-3456-7853' },
  { nis: '2223318', full_name: 'Keyla Adisti Santoso', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-201', parent_contact: '0812-3456-7854' },
  { nis: '2223319', full_name: 'Khonsa Nurina Utami', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-202', parent_contact: '0812-3456-7855' },
  { nis: '2223320', full_name: 'Marisa Salma', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-203', parent_contact: '0812-3456-7856' },
  { nis: '2223321', full_name: 'Moch. Farhat Alfaridzi', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-106', parent_contact: '0812-3456-7857' },
  { nis: '2223322', full_name: 'Muhamad Raihan Akash Ardhani', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-107', parent_contact: '0812-3456-7858' },
  { nis: '2223323', full_name: 'Muhammad Alif Arridho', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-108', parent_contact: '0812-3456-7859' },
  { nis: '2223324', full_name: 'Muhammad Aulia Rahman', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-109', parent_contact: '0812-3456-7860' },
  { nis: '2223325', full_name: 'Muhammad Azhar Al Ghifary', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-110', parent_contact: '0812-3456-7861' },
  { nis: '2223326', full_name: 'Muhammad Fadli Al-Ghifari', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-111', parent_contact: '0812-3456-7862' },
  { nis: '2223327', full_name: 'Narendra Wisnu Prakoso', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-112', parent_contact: '0812-3456-7863' },
  { nis: '2223328', full_name: 'Nazillah Novita Afriyani', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-204', parent_contact: '0812-3456-7864' },
  { nis: '2223329', full_name: 'Nirmasita Arsa Wistara', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-205', parent_contact: '0812-3456-7865' },
  { nis: '2223330', full_name: 'Nisrina Athiroh Izdihar', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-206', parent_contact: '0812-3456-7866' },
  { nis: '2223331', full_name: 'Nizar Dihailova', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-101', parent_contact: '0812-3456-7867' },
  { nis: '2223332', full_name: 'Rafi Raihan Altiando', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-102', parent_contact: '0812-3456-7868' },
  { nis: '2223333', full_name: 'Rayhandika Rafif Sakhy', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-103', parent_contact: '0812-3456-7869' },
  { nis: '2223334', full_name: 'Rayno Fathir Qurniawan', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-104', parent_contact: '0812-3456-7870' },
  { nis: '2223335', full_name: 'Sultan Milky', class_name: 'XII.3 MIPA', dorm_room: 'Asrama A-105', parent_contact: '0812-3456-7871' },
  { nis: '2223336', full_name: 'Zeta Azzahrah', class_name: 'XII.3 MIPA', dorm_room: 'Asrama B-207', parent_contact: '0812-3456-7872' },
];

console.log(`Upserting ${students.length} students...`);
const { data: upsertedStudents, error: studentErr } = await sb
  .from('students')
  .upsert(students, { onConflict: 'nis' })
  .select();

if (studentErr) {
  console.error('Gagal memasukkan data students:', studentErr.message);
  process.exit(1);
}
console.log(`Berhasil menyimpan ${upsertedStudents?.length ?? students.length} data santri.`);

// 2. DATA SAMPLE VISITS
const studentMap = new Map((upsertedStudents || []).map((s) => [s.nis, s.id]));

// Fallback jika upsert select tidak mengembalikan id: query langsung
if (studentMap.size === 0) {
  const { data: allStud } = await sb.from('students').select('id, nis');
  (allStud || []).forEach((s) => studentMap.set(s.nis, s.id));
}

const now = new Date();
const sampleVisits = [
  {
    nis: '2223301',
    symptoms: 'Demam sejak dini hari, pusing ringan, tenggorokan agak kering',
    vital_temp: 38.2,
    vital_bp: '110/70',
    status: 'observasi',
    check_in_time: new Date(now.getTime() - 25 * 60000).toISOString(),
  },
  {
    nis: '2223308',
    symptoms: 'Nyeri lambung / maag setelah melewatkan sarapan pagi',
    vital_temp: 36.6,
    vital_bp: '105/70',
    status: 'ditangani',
    check_in_time: new Date(now.getTime() - 60 * 60000).toISOString(),
  },
  {
    nis: '2324103',
    symptoms: 'Batuk berdahak dan sesak napas ringan setelah olahraga pagi',
    vital_temp: 37.4,
    vital_bp: '115/75',
    status: 'konsultasi',
    check_in_time: new Date(now.getTime() - 120 * 60000).toISOString(),
  },
  {
    nis: '2425101',
    symptoms: 'Luka lecet di lutut kanan akibat terjatuh di lapangan basket',
    vital_temp: 36.7,
    vital_bp: '110/75',
    status: 'observasi',
    check_in_time: new Date(now.getTime() - 180 * 60000).toISOString(),
  },
  {
    nis: '2223321',
    symptoms: 'Pusing ringan akibat kurang tidur, sudah istirahat dan membaik',
    vital_temp: 36.5,
    vital_bp: '118/78',
    status: 'sembuh',
    check_in_time: new Date(now.getTime() - 240 * 60000).toISOString(),
  },
];

console.log('Inserting sample visits...');
for (const v of sampleVisits) {
  const studentId = studentMap.get(v.nis);
  if (!studentId) {
    console.warn(`Santri dengan NIS ${v.nis} tidak ditemukan, melewati kunjungan.`);
    continue;
  }

  // Cek apakah kunjungan serupa sudah ada
  const { data: existing } = await sb
    .from('visits')
    .select('id')
    .eq('student_id', studentId)
    .eq('symptoms', v.symptoms);

  if (existing && existing.length > 0) {
    console.log(`Kunjungan santri NIS ${v.nis} sudah ada.`);
    continue;
  }

  const { error: visitErr } = await sb.from('visits').insert({
    student_id: studentId,
    admin_uks_id: auth.user.id,
    symptoms: v.symptoms,
    vital_temp: v.vital_temp,
    vital_bp: v.vital_bp,
    status: v.status,
    check_in_time: v.check_in_time,
  });

  if (visitErr) {
    console.error(`Gagal insert visit untuk NIS ${v.nis}:`, visitErr.message);
  } else {
    console.log(`Berhasil insert visit untuk NIS ${v.nis} (${v.status}).`);
  }
}

console.log('\n--- VERIFIKASI AKHIR DATABASE ---');
for (const table of ['profiles', 'doctors', 'medicines', 'students', 'visits']) {
  const { count, error } = await sb.from(table).select('*', { count: 'exact', head: true });
  console.log(`${table}: ${count ?? 0} baris ${error ? '(' + error.message + ')' : ''}`);
}

await sb.auth.signOut();
console.log('Seeding selesai dan berhasil.');
