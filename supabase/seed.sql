-- ============================================================================
-- SehatIn — All-in-One Database Seed & RLS Policies (supabase/seed.sql)
-- Password untuk seluruh akun demo: TanyaKepsek
--
-- CARA PAKAI:
-- - Via CLI / API: node supabase/run-sql.mjs supabase/seed.sql
-- - Via Supabase Dashboard -> SQL Editor -> Paste & Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ============================================================================
-- 1. SEED AKUN PENGGUNA (auth.users)
--    Email disimpan huruf kecil karena GoTrue melakukan normalisasi lowercase.
-- ============================================================================
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  email_change_token_current,
  recovery_token,
  reauthentication_token,
  phone_change,
  phone_change_token,
  is_sso_user,
  is_anonymous
)
VALUES
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '11111111-1111-4111-8111-111111111101'::uuid,
    'authenticated', 'authenticated',
    'admin.uks@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Siti Rahmawati","role":"admin_uks"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '11111111-1111-4111-8111-111111111102'::uuid,
    'authenticated', 'authenticated',
    'wakasek.kesiswaan@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Hendra Wijaya, M.Pd","role":"kesiswaan"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '22222222-2222-4222-8222-222222222201'::uuid,
    'authenticated', 'authenticated',
    'dokter1@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Prof. Dr. dr. Ari Fahrial Syam","role":"dokter"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '22222222-2222-4222-8222-222222222202'::uuid,
    'authenticated', 'authenticated',
    'dokter2@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"dr. Erlina Burhan","role":"dokter"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '22222222-2222-4222-8222-222222222203'::uuid,
    'authenticated', 'authenticated',
    'dokter3@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Prof. Dr. dr. Aman Bhakti Pulungan","role":"dokter"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '22222222-2222-4222-8222-222222222204'::uuid,
    'authenticated', 'authenticated',
    'dokter4@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Prof. dr. Taruna Ikrar","role":"dokter"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '22222222-2222-4222-8222-222222222205'::uuid,
    'authenticated', 'authenticated',
    'dokter5@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"dr. Lie A. Dharmawan","role":"dokter"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '22222222-2222-4222-8222-222222222206'::uuid,
    'authenticated', 'authenticated',
    'dokter6@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"dr. Dante Saksono Harbuwono","role":"dokter"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  )
ON CONFLICT (id) DO UPDATE SET
  email                      = EXCLUDED.email,
  encrypted_password         = EXCLUDED.encrypted_password,
  email_confirmed_at         = EXCLUDED.email_confirmed_at,
  raw_app_meta_data          = EXCLUDED.raw_app_meta_data,
  raw_user_meta_data         = EXCLUDED.raw_user_meta_data,
  confirmation_token         = '',
  email_change               = '',
  email_change_token_new     = '',
  email_change_token_current = '',
  recovery_token             = '',
  reauthentication_token     = '',
  is_sso_user                = false,
  is_anonymous               = false,
  updated_at                 = now();

-- ============================================================================
-- 2. SEED IDENTITIES (auth.identities) — Diperlukan oleh Supabase Auth login
-- ============================================================================
INSERT INTO auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  gen_random_uuid(),
  u.id,
  u.id::text,
  jsonb_build_object(
    'sub', u.id::text,
    'email', u.email,
    'email_verified', true,
    'phone_verified', false
  ),
  'email',
  now(),
  now(),
  now()
FROM auth.users u
WHERE u.id IN (
  '11111111-1111-4111-8111-111111111101'::uuid,
  '11111111-1111-4111-8111-111111111102'::uuid,
  '22222222-2222-4222-8222-222222222201'::uuid,
  '22222222-2222-4222-8222-222222222202'::uuid,
  '22222222-2222-4222-8222-222222222203'::uuid,
  '22222222-2222-4222-8222-222222222204'::uuid,
  '22222222-2222-4222-8222-222222222205'::uuid,
  '22222222-2222-4222-8222-222222222206'::uuid
)
AND NOT EXISTS (
  SELECT 1 FROM auth.identities ai
  WHERE ai.user_id = u.id AND ai.provider = 'email'
);

-- ============================================================================
-- 3. SEED PROFILES (public.profiles) — Relasi 1:1 dengan auth.users.id
-- ============================================================================
INSERT INTO public.profiles (id, full_name, nip_username, role, avatar_url)
VALUES
  ('11111111-1111-4111-8111-111111111101'::uuid, 'Siti Rahmawati',                    '198703122010', 'admin_uks'::user_role, NULL),
  ('11111111-1111-4111-8111-111111111102'::uuid, 'Hendra Wijaya, M.Pd',               '198205182008', 'kesiswaan'::user_role, NULL),
  ('22222222-2222-4222-8222-222222222201'::uuid, 'Prof. Dr. dr. Ari Fahrial Syam',    'DOK-001',      'dokter'::user_role,    NULL),
  ('22222222-2222-4222-8222-222222222202'::uuid, 'dr. Erlina Burhan',                 'DOK-002',      'dokter'::user_role,    NULL),
  ('22222222-2222-4222-8222-222222222203'::uuid, 'Prof. Dr. dr. Aman Bhakti Pulungan','DOK-003',      'dokter'::user_role,    NULL),
  ('22222222-2222-4222-8222-222222222204'::uuid, 'Prof. dr. Taruna Ikrar',            'DOK-004',      'dokter'::user_role,    NULL),
  ('22222222-2222-4222-8222-222222222205'::uuid, 'dr. Lie A. Dharmawan',              'DOK-005',      'dokter'::user_role,    NULL),
  ('22222222-2222-4222-8222-222222222206'::uuid, 'dr. Dante Saksono Harbuwono',       'DOK-006',      'dokter'::user_role,    NULL)
ON CONFLICT (id) DO UPDATE SET
  full_name    = EXCLUDED.full_name,
  nip_username = EXCLUDED.nip_username,
  role         = EXCLUDED.role;

-- ============================================================================
-- 4. SEED DOCTORS (public.doctors) — 6 Dokter Mitra (awal offline; realtime
--    diubah otomatis menjadi true saat dokter login & false saat logout/tutup)
-- ============================================================================
INSERT INTO public.doctors (profile_id, specialization, is_online, schedule_info)
VALUES
  ('22222222-2222-4222-8222-222222222201'::uuid, 'Penyakit Dalam',            false, '10:00 – 12:00 WIB'),
  ('22222222-2222-4222-8222-222222222202'::uuid, 'Paru & Pernapasan',         false, '08:00 – 12:00 WIB'),
  ('22222222-2222-4222-8222-222222222203'::uuid, 'Kesehatan Anak & Remaja',   false, '09:00 – 13:00 WIB'),
  ('22222222-2222-4222-8222-222222222204'::uuid, 'Saraf & Umum',              false, '13:00 – 16:00 WIB'),
  ('22222222-2222-4222-8222-222222222205'::uuid, 'Bedah Umum & P3K',          false, '15:00 – 18:00 WIB'),
  ('22222222-2222-4222-8222-222222222206'::uuid, 'Penyakit Dalam & Metabolik',false, '19:00 – 21:00 WIB')
ON CONFLICT (profile_id) DO UPDATE SET
  specialization = EXCLUDED.specialization,
  is_online      = EXCLUDED.is_online,
  schedule_info  = EXCLUDED.schedule_info;

-- ============================================================================
-- 5. SEED MEDICINES (public.medicines) — 18 Item Obat & P3K Esensial UKS
-- ============================================================================
INSERT INTO public.medicines (kode_obat, name, category, current_stock, min_stock, unit, expiry_date)
VALUES
  ('OBT-001', 'Paracetamol 500 mg',                 'Analgesik',     24,  100, 'tablet', '2027-03-15'),
  ('OBT-002', 'Asam Mefenamat 500 mg',              'Analgesik',     95,  50,  'kaplet', '2027-08-20'),
  ('OBT-003', 'Ibuprofen 400 mg',                   'Analgesik',     120, 60,  'tablet', '2027-10-10'),
  ('OBT-004', 'Amoksisilin 500 mg',                 'Antibiotik',    80,  40,  'kapsul', '2027-05-30'),
  ('OBT-005', 'Cefadroxil 500 mg',                  'Antibiotik',    45,  30,  'kapsul', '2027-09-12'),
  ('OBT-006', 'Antasida Doen',                      'Saluran Cerna', 45,  30,  'tablet', (CURRENT_DATE + INTERVAL '20 days')::date),
  ('OBT-007', 'Oralit 200 ml',                      'Saluran Cerna', 12,  50,  'sachet', '2027-01-25'),
  ('OBT-008', 'Loperamide 2 mg',                    'Saluran Cerna', 60,  25,  'tablet', '2027-11-01'),
  ('OBT-009', 'Cetirizine 10 mg',                   'Alergi',        15,  40,  'tablet', '2027-06-18'),
  ('OBT-010', 'CTM 4 mg',                           'Alergi',        200, 80,  'tablet', '2028-02-14'),
  ('OBT-011', 'Betadine (Povidone Iodine) 60 ml',   'P3K',           18,  10,  'botol',  '2027-12-05'),
  ('OBT-012', 'Kasa Steril 16x16',                  'P3K',           8,   30,  'pak',    '2028-04-01'),
  ('OBT-013', 'Plester Luka',                       'P3K',           150, 100, 'lembar', '2029-01-15'),
  ('OBT-014', 'Minyak Kayu Putih 60 ml',            'P3K',           22,  15,  'botol',  '2027-09-28'),
  ('OBT-015', 'Alkohol Swab 70%',                   'P3K',           180, 80,  'pcs',    '2028-06-30'),
  ('OBT-016', 'Salbutamol Inhaler',                 'Pernapasan',    6,   4,   'unit',   (CURRENT_DATE + INTERVAL '15 days')::date),
  ('OBT-017', 'OBH Combi Batuk Flu 100 ml',         'Pernapasan',    14,  10,  'botol',  '2027-07-22'),
  ('OBT-018', 'Vitamin C 500 mg',                   'Suplemen',      340, 150, 'tablet', '2027-04-19')
ON CONFLICT (kode_obat) DO UPDATE SET
  name          = EXCLUDED.name,
  category      = EXCLUDED.category,
  current_stock = EXCLUDED.current_stock,
  min_stock     = EXCLUDED.min_stock,
  unit          = EXCLUDED.unit,
  expiry_date   = EXCLUDED.expiry_date;

-- ============================================================================
-- 5b. SEED STUDENTS (public.students) — Kelas X, XI, XII & 36 Siswa XII.3 MIPA
-- ============================================================================
INSERT INTO public.students (nis, full_name, class_name, dorm_room, parent_contact)
VALUES
  -- Kelas X.1 MIPA (Placeholder)
  ('2425101', 'Aditya Pratama Putra',    'X.1 MIPA',   'Asrama A-101', '0812-3456-7801'),
  ('2425102', 'Bintang Cahya Ramadhani', 'X.1 MIPA',   'Asrama B-201', '0812-3456-7802'),
  ('2425103', 'Daffa Alfarezi Hakim',    'X.1 MIPA',   'Asrama A-102', '0812-3456-7803'),
  ('2425104', 'Fadhila Nisa Azzahra',    'X.1 MIPA',   'Asrama B-202', '0812-3456-7804'),
  ('2425105', 'Hafizhan Maulana Yusuf',  'X.1 MIPA',   'Asrama A-103', '0812-3456-7805'),
  ('2425106', 'Keisha Putri Maharani',   'X.1 MIPA',   'Asrama B-203', '0812-3456-7806'),

  -- Kelas X.2 IPS (Placeholder)
  ('2425201', 'Bagas Satria Nugroho',    'X.2 IPS',    'Asrama A-104', '0812-3456-7807'),
  ('2425202', 'Clarissa Aulia Putri',    'X.2 IPS',    'Asrama B-204', '0812-3456-7808'),
  ('2425203', 'Dimas Prasetyo Wibowo',   'X.2 IPS',    'Asrama A-105', '0812-3456-7809'),
  ('2425204', 'Elsa Rahmadani Fitri',    'X.2 IPS',    'Asrama B-205', '0812-3456-7810'),
  ('2425205', 'Farhan Ramadhan Syah',    'X.2 IPS',    'Asrama A-106', '0812-3456-7811'),
  ('2425206', 'Gita Permata Sari',       'X.2 IPS',    'Asrama B-206', '0812-3456-7812'),

  -- Kelas XI.1 MIPA (Placeholder)
  ('2324101', 'Akbar Maulana Ibrahim',   'XI.1 MIPA',  'Asrama A-107', '0812-3456-7813'),
  ('2324102', 'Bella Safira Kusuma',     'XI.1 MIPA',  'Asrama B-207', '0812-3456-7814'),
  ('2324103', 'Cakra Wijaya Kusuma',     'XI.1 MIPA',  'Asrama A-108', '0812-3456-7815'),
  ('2324104', 'Dinda Ayu Lestari',       'XI.1 MIPA',  'Asrama B-208', '0812-3456-7816'),
  ('2324105', 'Erlangga Bima Sakti',     'XI.1 MIPA',  'Asrama A-109', '0812-3456-7817'),
  ('2324106', 'Fira Nabila Khairunnisa', 'XI.1 MIPA',  'Asrama B-209', '0812-3456-7818'),

  -- Kelas XI.2 IPS (Placeholder)
  ('2324201', 'Galih Pangestu Adi',      'XI.2 IPS',   'Asrama A-110', '0812-3456-7819'),
  ('2324202', 'Hana Yasmin Salsabila',   'XI.2 IPS',   'Asrama B-210', '0812-3456-7820'),
  ('2324203', 'Ilham Kurniawan Putra',   'XI.2 IPS',   'Asrama A-111', '0812-3456-7821'),
  ('2324204', 'Jihan Amelia Putri',      'XI.2 IPS',   'Asrama B-211', '0812-3456-7822'),
  ('2324205', 'Kevin Alfarizi Hidayat',  'XI.2 IPS',   'Asrama A-112', '0812-3456-7823'),
  ('2324206', 'Laila Nurul Hidayah',     'XI.2 IPS',   'Asrama B-212', '0812-3456-7824'),

  -- Kelas XII.1 MIPA (Placeholder)
  ('2223101', 'Malik Abdul Aziz',        'XII.1 MIPA', 'Asrama A-101', '0812-3456-7825'),
  ('2223102', 'Nadia Syifa Fauziah',     'XII.1 MIPA', 'Asrama B-201', '0812-3456-7826'),
  ('2223103', 'Omar Fathan Alfaruq',     'XII.1 MIPA', 'Asrama A-102', '0812-3456-7827'),
  ('2223104', 'Putri Salsabila Rahma',   'XII.1 MIPA', 'Asrama B-202', '0812-3456-7828'),
  ('2223105', 'Qori Hafizuddin Akbar',   'XII.1 MIPA', 'Asrama A-103', '0812-3456-7829'),
  ('2223106', 'Rania Zahra Maulida',     'XII.1 MIPA', 'Asrama B-203', '0812-3456-7830'),

  -- Kelas XII.2 IPS (Placeholder)
  ('2223201', 'Salman Alfarisi Gunawan', 'XII.2 IPS',  'Asrama A-104', '0812-3456-7831'),
  ('2223202', 'Tania Putri Oktaviani',   'XII.2 IPS',  'Asrama B-204', '0812-3456-7832'),
  ('2223203', 'Umar Syarifudin Hakim',   'XII.2 IPS',  'Asrama A-105', '0812-3456-7833'),
  ('2223204', 'Vina Melinda Sari',       'XII.2 IPS',  'Asrama B-205', '0812-3456-7834'),
  ('2223205', 'Wildan Firdaus Nugraha',  'XII.2 IPS',  'Asrama A-106', '0812-3456-7835'),
  ('2223206', 'Yasmine Azzahra Putri',   'XII.2 IPS',  'Asrama B-206', '0812-3456-7836'),

  -- Kelas XII.3 MIPA (36 Siswa Sesuai XII.3.txt)
  ('2223301', 'Muhamad Azis Bintang Samudra',    'XII.3 MIPA', 'Asrama A-107', '0812-3456-7837'),
  ('2223302', 'Rofifah Nurkhairy',               'XII.3 MIPA', 'Asrama B-207', '0812-3456-7838'),
  ('2223303', 'Ainiya azmi shafa',               'XII.3 MIPA', 'Asrama B-208', '0812-3456-7839'),
  ('2223304', 'Alghani Haikal Rahman',           'XII.3 MIPA', 'Asrama A-108', '0812-3456-7840'),
  ('2223305', 'Ara Miskya Tabita',               'XII.3 MIPA', 'Asrama B-209', '0812-3456-7841'),
  ('2223306', 'Arfi Dimas Wikrama',              'XII.3 MIPA', 'Asrama A-109', '0812-3456-7842'),
  ('2223307', 'Atharana Hazmi Rafif',            'XII.3 MIPA', 'Asrama A-110', '0812-3456-7843'),
  ('2223308', 'Aurelia Azzahra Inayah Santoso',  'XII.3 MIPA', 'Asrama B-210', '0812-3456-7844'),
  ('2223309', 'Avril Indah Kirana',              'XII.3 MIPA', 'Asrama B-211', '0812-3456-7845'),
  ('2223310', 'Dzaki Zayyan Fadhailir Robby',    'XII.3 MIPA', 'Asrama A-111', '0812-3456-7846'),
  ('2223311', 'Eksak Munajat Pratama',           'XII.3 MIPA', 'Asrama A-112', '0812-3456-7847'),
  ('2223312', 'Faiz Satya Dhanurendra',          'XII.3 MIPA', 'Asrama A-101', '0812-3456-7848'),
  ('2223313', 'Ganesha Teguh Syahriza',          'XII.3 MIPA', 'Asrama A-102', '0812-3456-7849'),
  ('2223314', 'Ghazy Alkamil Ahmad',             'XII.3 MIPA', 'Asrama A-103', '0812-3456-7850'),
  ('2223315', 'Ikhsan Dzaky Rakan',              'XII.3 MIPA', 'Asrama A-104', '0812-3456-7851'),
  ('2223316', 'Irsyad Al Ghifari Fauzi',         'XII.3 MIPA', 'Asrama A-105', '0812-3456-7852'),
  ('2223317', 'Kayana Amira Kinanti',            'XII.3 MIPA', 'Asrama B-212', '0812-3456-7853'),
  ('2223318', 'Keyla Adisti Santoso',            'XII.3 MIPA', 'Asrama B-201', '0812-3456-7854'),
  ('2223319', 'Khonsa Nurina Utami',             'XII.3 MIPA', 'Asrama B-202', '0812-3456-7855'),
  ('2223320', 'Marisa Salma',                    'XII.3 MIPA', 'Asrama B-203', '0812-3456-7856'),
  ('2223321', 'Moch. Farhat Alfaridzi',          'XII.3 MIPA', 'Asrama A-106', '0812-3456-7857'),
  ('2223322', 'Muhamad Raihan Akash Ardhani',    'XII.3 MIPA', 'Asrama A-107', '0812-3456-7858'),
  ('2223323', 'Muhammad Alif Arridho',           'XII.3 MIPA', 'Asrama A-108', '0812-3456-7859'),
  ('2223324', 'Muhammad Aulia Rahman',           'XII.3 MIPA', 'Asrama A-109', '0812-3456-7860'),
  ('2223325', 'Muhammad Azhar Al Ghifary',       'XII.3 MIPA', 'Asrama A-110', '0812-3456-7861'),
  ('2223326', 'Muhammad Fadli Al-Ghifari',       'XII.3 MIPA', 'Asrama A-111', '0812-3456-7862'),
  ('2223327', 'Narendra Wisnu Prakoso',          'XII.3 MIPA', 'Asrama A-112', '0812-3456-7863'),
  ('2223328', 'Nazillah Novita Afriyani',        'XII.3 MIPA', 'Asrama B-204', '0812-3456-7864'),
  ('2223329', 'Nirmasita Arsa Wistara',          'XII.3 MIPA', 'Asrama B-205', '0812-3456-7865'),
  ('2223330', 'Nisrina Athiroh Izdihar',         'XII.3 MIPA', 'Asrama B-206', '0812-3456-7866'),
  ('2223331', 'Nizar Dihailova',                 'XII.3 MIPA', 'Asrama A-101', '0812-3456-7867'),
  ('2223332', 'Rafi Raihan Altiando',            'XII.3 MIPA', 'Asrama A-102', '0812-3456-7868'),
  ('2223333', 'Rayhandika Rafif Sakhy',          'XII.3 MIPA', 'Asrama A-103', '0812-3456-7869'),
  ('2223334', 'Rayno Fathir Qurniawan',          'XII.3 MIPA', 'Asrama A-104', '0812-3456-7870'),
  ('2223335', 'Sultan Milky',                    'XII.3 MIPA', 'Asrama A-105', '0812-3456-7871'),
  ('2223336', 'Zeta Azzahrah',                   'XII.3 MIPA', 'Asrama B-207', '0812-3456-7872')
ON CONFLICT (nis) DO UPDATE SET
  full_name      = EXCLUDED.full_name,
  class_name     = EXCLUDED.class_name,
  dorm_room      = EXCLUDED.dorm_room,
  parent_contact = EXCLUDED.parent_contact;

-- ============================================================================
-- 5c. SEED SAMPLE VISITS (public.visits) — 5 Sampel Kunjungan Hari Ini
-- ============================================================================
INSERT INTO public.visits (student_id, admin_uks_id, symptoms, vital_temp, vital_bp, status, check_in_time)
SELECT
  s.id,
  '11111111-1111-4111-8111-111111111101'::uuid,
  v.symptoms,
  v.vital_temp,
  v.vital_bp,
  v.status::visit_status,
  v.check_in_time
FROM (
  VALUES
    ('2223301', 'Demam sejak dini hari, pusing ringan, tenggorokan agak kering',   38.2, '110/70', 'observasi',  now() - INTERVAL '25 minutes'),
    ('2223308', 'Nyeri lambung / maag setelah melewatkan sarapan pagi',             36.6, '105/70', 'ditangani',  now() - INTERVAL '1 hour'),
    ('2324103', 'Batuk berdahak dan sesak napas ringan setelah olahraga pagi',      37.4, '115/75', 'konsultasi', now() - INTERVAL '2 hours'),
    ('2425101', 'Luka lecet di lutut kanan akibat terjatuh di lapangan basket',     36.7, '110/75', 'observasi',  now() - INTERVAL '3 hours'),
    ('2223321', 'Pusing ringan akibat kurang tidur, sudah istirahat dan membaik',   36.5, '118/78', 'sembuh',     now() - INTERVAL '4 hours')
) AS v(nis, symptoms, vital_temp, vital_bp, status, check_in_time)
JOIN public.students s ON s.nis = v.nis
WHERE NOT EXISTS (
  SELECT 1 FROM public.visits existing
  WHERE existing.student_id = s.id AND existing.symptoms = v.symptoms
);

-- ============================================================================
-- 6. ROW LEVEL SECURITY (RLS) & GRANTS
--    - Anon hanya boleh membaca doctors & profiles dokter untuk Login State 2B.
--    - Data santri, kunjungan, obat, konsultasi, perizinan hanya untuk staf login.
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON public.students, public.visits, public.medicines, public.consultations, public.chat_messages, public.return_permits FROM anon;
GRANT SELECT ON public.doctors, public.profiles TO anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;

CREATE OR REPLACE FUNCTION public.auth_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.auth_role() TO anon, authenticated;

ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visits          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_permits  ENABLE ROW LEVEL SECURITY;

-- PROFILES: anon boleh baca profil dokter (untuk DoctorGrid di halaman login)
DROP POLICY IF EXISTS "profiles_select_doctor_public" ON public.profiles;
CREATE POLICY "profiles_select_doctor_public" ON public.profiles
  FOR SELECT TO anon
  USING (role = 'dokter'::user_role);

DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated" ON public.profiles
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- DOCTORS: anon & authenticated boleh membaca 6 kartu dokter
DROP POLICY IF EXISTS "doctors_select_public" ON public.doctors;
CREATE POLICY "doctors_select_public" ON public.doctors
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "doctors_update_own" ON public.doctors;
CREATE POLICY "doctors_update_own" ON public.doctors
  FOR UPDATE TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- STUDENTS & VISITS (hanya authenticated)
DROP POLICY IF EXISTS "students_select_auth" ON public.students;
CREATE POLICY "students_select_auth" ON public.students
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "students_write_medical" ON public.students;
CREATE POLICY "students_write_medical" ON public.students
  FOR ALL TO authenticated
  USING (public.auth_role() IN ('admin_uks', 'dokter'))
  WITH CHECK (public.auth_role() IN ('admin_uks', 'dokter'));

DROP POLICY IF EXISTS "visits_select_auth" ON public.visits;
CREATE POLICY "visits_select_auth" ON public.visits
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "visits_write_medical" ON public.visits;
CREATE POLICY "visits_write_medical" ON public.visits
  FOR ALL TO authenticated
  USING (public.auth_role() IN ('admin_uks', 'dokter'))
  WITH CHECK (public.auth_role() IN ('admin_uks', 'dokter'));

-- MEDICINES
DROP POLICY IF EXISTS "medicines_select_auth" ON public.medicines;
CREATE POLICY "medicines_select_auth" ON public.medicines
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "medicines_write_medical" ON public.medicines;
CREATE POLICY "medicines_write_medical" ON public.medicines
  FOR ALL TO authenticated
  USING (public.auth_role() IN ('admin_uks', 'dokter'))
  WITH CHECK (public.auth_role() IN ('admin_uks', 'dokter'));

-- CONSULTATIONS & CHAT_MESSAGES
DROP POLICY IF EXISTS "consultations_select_auth" ON public.consultations;
CREATE POLICY "consultations_select_auth" ON public.consultations
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "consultations_write_medical" ON public.consultations;
CREATE POLICY "consultations_write_medical" ON public.consultations
  FOR ALL TO authenticated
  USING (public.auth_role() IN ('admin_uks', 'dokter'))
  WITH CHECK (public.auth_role() IN ('admin_uks', 'dokter'));

DROP POLICY IF EXISTS "chat_select_auth" ON public.chat_messages;
CREATE POLICY "chat_select_auth" ON public.chat_messages
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "chat_insert_sender" ON public.chat_messages;
CREATE POLICY "chat_insert_sender" ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND public.auth_role() IN ('admin_uks', 'dokter')
  );

-- RETURN_PERMITS (hanya authenticated sesuai role berwenang)
DROP POLICY IF EXISTS "permits_select_auth" ON public.return_permits;
CREATE POLICY "permits_select_auth" ON public.return_permits
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "permits_insert_doctor" ON public.return_permits;
CREATE POLICY "permits_insert_doctor" ON public.return_permits
  FOR INSERT TO authenticated
  WITH CHECK (public.auth_role() = 'dokter');

DROP POLICY IF EXISTS "permits_update_staff" ON public.return_permits;
CREATE POLICY "permits_update_staff" ON public.return_permits
  FOR UPDATE TO authenticated
  USING (public.auth_role() IN ('dokter', 'kesiswaan', 'admin_uks', 'wali_kelas', 'tu'))
  WITH CHECK (public.auth_role() IN ('dokter', 'kesiswaan', 'admin_uks', 'wali_kelas', 'tu'));

-- REALTIME PUBLICATION
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['doctors', 'consultations', 'chat_messages', 'return_permits', 'visits', 'medicines']
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END LOOP;
END $$;

-- ============================================================================
-- 7. STORAGE BUCKETS (chat-attachments & avatars) & RLS POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'chat-attachments',
    'chat-attachments',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'audio/webm', 'audio/mpeg', 'audio/ogg', 'audio/mp4']
  ),
  (
    'avatars',
    'avatars',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  )
ON CONFLICT (id) DO UPDATE SET
  public             = EXCLUDED.public,
  file_size_limit    = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "chat_attachments_select_public" ON storage.objects;
CREATE POLICY "chat_attachments_select_public" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'chat-attachments');

DROP POLICY IF EXISTS "chat_attachments_insert_auth" ON storage.objects;
CREATE POLICY "chat_attachments_insert_auth" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'chat-attachments');

DROP POLICY IF EXISTS "chat_attachments_update_auth" ON storage.objects;
CREATE POLICY "chat_attachments_update_auth" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'chat-attachments')
  WITH CHECK (bucket_id = 'chat-attachments');

DROP POLICY IF EXISTS "chat_attachments_delete_auth" ON storage.objects;
CREATE POLICY "chat_attachments_delete_auth" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'chat-attachments');

DROP POLICY IF EXISTS "avatars_select_public" ON storage.objects;
CREATE POLICY "avatars_select_public" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_insert_auth" ON storage.objects;
CREATE POLICY "avatars_insert_auth" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_update_auth" ON storage.objects;
CREATE POLICY "avatars_update_auth" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars')
  WITH CHECK (bucket_id = 'avatars');

-- ============================================================================
-- 8. PUBLIC STATS RPC (untuk statistik real-time halaman Login)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_public_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'doctor_count', (SELECT count(*) FROM public.doctors),
    'student_count', (SELECT count(*) FROM public.students),
    'online_doctor_count', (SELECT count(*) FROM public.doctors WHERE is_online = true)
  );
$$;

GRANT EXECUTE ON FUNCTION public.get_public_stats() TO anon, authenticated;

-- VERIFIKASI HASIL SEED
SELECT
  (SELECT count(*) FROM auth.users)        AS total_auth_users,
  (SELECT count(*) FROM public.profiles)   AS total_profiles,
  (SELECT count(*) FROM public.doctors)    AS total_doctors,
  (SELECT count(*) FROM public.medicines)  AS total_medicines,
  (SELECT count(*) FROM public.students)   AS total_students,
  (SELECT count(*) FROM public.visits)     AS total_visits,
  (SELECT count(*) FROM storage.buckets WHERE id IN ('chat-attachments', 'avatars')) AS total_buckets;
