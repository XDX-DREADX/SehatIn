-- ============================================================================
-- SehatIn v1.5 Migration (Part 2):
--   Penyuntikan Data 71 Siswa Kelas XII (XII.1, XII.2, XII.4, XII.5, XII.6)
--   Dikelompokkan berdasarkan Kelas dengan Foreign Key valid ke
--   public.classes dan public.dorm_rooms.
-- ============================================================================

-- 1. Pastikan 5 kelas tujuan tersedia di public.classes
INSERT INTO public.classes (name, grade)
VALUES
  ('XII.1', 'XII'),
  ('XII.2', 'XII'),
  ('XII.4', 'XII'),
  ('XII.5', 'XII'),
  ('XII.6', 'XII')
ON CONFLICT (name) DO NOTHING;

-- 2. Pastikan kamar asrama putra tersedia di public.dorm_rooms
INSERT INTO public.dorm_rooms (name, capacity)
VALUES
  ('Asrama A-101', 12),
  ('Asrama A-102', 12),
  ('Asrama A-103', 12),
  ('Asrama A-104', 12),
  ('Asrama A-105', 12),
  ('Asrama A-106', 12),
  ('Asrama A-107', 12),
  ('Asrama A-108', 12),
  ('Asrama A-109', 12),
  ('Asrama A-110', 12),
  ('Asrama A-111', 12),
  ('Asrama A-112', 12)
ON CONFLICT (name) DO UPDATE SET
  capacity = GREATEST(public.dorm_rooms.capacity, EXCLUDED.capacity);

-- 3. Seed 71 siswa dikelompokkan rapi berdasarkan Kelas (XII.1, XII.2, XII.4, XII.5, XII.6)
WITH seed_data (nis, full_name, class_name, dorm_room) AS (
  VALUES
    -- === KELAS XII.1 (9 siswa) ===
    ('2324501', 'Aditya Rahman',                            'XII.1', 'Asrama A-101'),
    ('2324502', 'Akmal Riko Ardiansyah',                    'XII.1', 'Asrama A-101'),
    ('2324503', 'Akram',                                    'XII.1', 'Asrama A-101'),
    ('2324504', 'Ibra Octavian Mustofa',                    'XII.1', 'Asrama A-101'),
    ('2324505', 'Muhammad Fikri Ardiansyah',                'XII.1', 'Asrama A-102'),
    ('2324506', 'Muhammad Haikal Izzati',                   'XII.1', 'Asrama A-102'),
    ('2324507', 'Naufales Alifta Nugraha',                  'XII.1', 'Asrama A-102'),
    ('2324508', 'Rafi Ihsan Athallah',                      'XII.1', 'Asrama A-102'),
    ('2324509', 'Rafif Irsyad Najwan',                      'XII.1', 'Asrama A-102'),

    -- === KELAS XII.2 (10 siswa) ===
    ('2324510', 'Alvian Nur Hafidz Junior',                 'XII.2', 'Asrama A-103'),
    ('2324511', 'Damar Ardiyanto Kaka',                     'XII.2', 'Asrama A-103'),
    ('2324512', 'Darell Yusuf Firdaus',                     'XII.2', 'Asrama A-103'),
    ('2324513', 'Hilal Abiyu Sahih',                        'XII.2', 'Asrama A-103'),
    ('2324514', 'Malik Akbar Hendarlin',                    'XII.2', 'Asrama A-103'),
    ('2324515', 'Muhamad Faiz Fauzan',                      'XII.2', 'Asrama A-104'),
    ('2324516', 'Muhammad Ariq Febrian',                    'XII.2', 'Asrama A-104'),
    ('2324517', 'Muhammad Raihan Rizqi',                    'XII.2', 'Asrama A-104'),
    ('2324518', 'Muhammad Rasydan Syahim Al Rohman',        'XII.2', 'Asrama A-104'),
    ('2324519', 'Syafiq Athaya Koswara',                    'XII.2', 'Asrama A-104'),

    -- === KELAS XII.4 (24 siswa) ===
    ('2324520', 'Achmad Wildan Zulkarnain',                 'XII.4', 'Asrama A-105'),
    ('2324521', 'Andhika Irawan',                           'XII.4', 'Asrama A-105'),
    ('2324522', 'Faiq Kamil Aflah',                         'XII.4', 'Asrama A-105'),
    ('2324523', 'Faishal Fawwaz Alqodri',                   'XII.4', 'Asrama A-105'),
    ('2324524', 'Faizal Muhammad Hisyam',                   'XII.4', 'Asrama A-105'),
    ('2324525', 'Fakhri Nabiha Rizqullah',                  'XII.4', 'Asrama A-105'),
    ('2324526', 'Fariz Prayata Yodha',                      'XII.4', 'Asrama A-106'),
    ('2324527', 'Hasan Fiqri Maulidan',                     'XII.4', 'Asrama A-106'),
    ('2324528', 'Khaled Nashat An-Nasrullah',               'XII.4', 'Asrama A-106'),
    ('2324529', 'M. Azril Asfihani',                        'XII.4', 'Asrama A-106'),
    ('2324530', 'Mohammad Fajrul Ilham',                    'XII.4', 'Asrama A-106'),
    ('2324531', 'Muhammad Akmal Faruq',                     'XII.4', 'Asrama A-106'),
    ('2324532', 'Muhammad Fatih Alwan',                     'XII.4', 'Asrama A-107'),
    ('2324533', 'Muhammad Kenzi Hidayatullah',              'XII.4', 'Asrama A-107'),
    ('2324534', 'Muhammad Sayyid Adhitya Loka Jagatdhita',  'XII.4', 'Asrama A-107'),
    ('2324535', 'Nayaka Bama Alim',                         'XII.4', 'Asrama A-107'),
    ('2324536', 'Nazla Ramadhani Pamungkas',                'XII.4', 'Asrama A-107'),
    ('2324537', 'Novendra Pasha Ibrahim',                   'XII.4', 'Asrama A-107'),
    ('2324538', 'Rafi Rahmat Diharjo',                      'XII.4', 'Asrama A-108'),
    ('2324539', 'Rakha Arkana Hanania',                     'XII.4', 'Asrama A-108'),
    ('2324540', 'Rama Abyan Permana',                       'XII.4', 'Asrama A-108'),
    ('2324541', 'Said Akmal Putra Ramadhan',                'XII.4', 'Asrama A-108'),
    ('2324542', 'Tio Oktavian',                             'XII.4', 'Asrama A-108'),
    ('2324543', 'Yusuf Muhamad Ibnu Tamim',                 'XII.4', 'Asrama A-108'),

    -- === KELAS XII.5 (14 siswa) ===
    ('2324544', 'Abid Chesta Argana Hardi',                 'XII.5', 'Asrama A-109'),
    ('2324545', 'Aditya Fathan Nur Rizki',                  'XII.5', 'Asrama A-109'),
    ('2324546', 'Choiril Wahyu Wicaksono',                  'XII.5', 'Asrama A-109'),
    ('2324547', 'Fahrudin Yafi',                            'XII.5', 'Asrama A-109'),
    ('2324548', 'Galang Pandu Wiguna',                      'XII.5', 'Asrama A-109'),
    ('2324549', 'Kinan Ramadhan Agusta Sulisryanto',        'XII.5', 'Asrama A-109'),
    ('2324550', 'Muhamad Alif Al''Ansori',                  'XII.5', 'Asrama A-109'),
    ('2324551', 'Muhammad Aqiil An-Nawaz',                  'XII.5', 'Asrama A-110'),
    ('2324552', 'Muhammad Arvin Ar Rasyid',                 'XII.5', 'Asrama A-110'),
    ('2324553', 'Restu Aji Dharma',                         'XII.5', 'Asrama A-110'),
    ('2324554', 'Reza Pratama Ridwan',                      'XII.5', 'Asrama A-110'),
    ('2324555', 'Syafiq Ridho Raihan',                      'XII.5', 'Asrama A-110'),
    ('2324556', 'Tristan Giffary Barbarossa',               'XII.5', 'Asrama A-110'),
    ('2324557', 'Tubagus Khois Muzakky',                    'XII.5', 'Asrama A-110'),

    -- === KELAS XII.6 (14 siswa) ===
    ('2324558', 'Arya Mandalika',                           'XII.6', 'Asrama A-111'),
    ('2324559', 'Dafa Rayfan Krismalela',                   'XII.6', 'Asrama A-111'),
    ('2324560', 'Danish Juan Fairuz',                       'XII.6', 'Asrama A-111'),
    ('2324561', 'Fathan Ghifari Annasyid',                  'XII.6', 'Asrama A-111'),
    ('2324562', 'Gabriel Nur El-Irfan',                     'XII.6', 'Asrama A-111'),
    ('2324563', 'Gelora Ghandur Ghani Jumawar',             'XII.6', 'Asrama A-111'),
    ('2324564', 'Haikal Subkhi Subisri',                    'XII.6', 'Asrama A-111'),
    ('2324565', 'Kaysan Nawfal Ali',                        'XII.6', 'Asrama A-112'),
    ('2324566', 'Mufaqih Almudzakir',                       'XII.6', 'Asrama A-112'),
    ('2324567', 'Muhammad Adha Alipan',                     'XII.6', 'Asrama A-112'),
    ('2324568', 'Muhammad Al Rizky',                        'XII.6', 'Asrama A-112'),
    ('2324569', 'Rizqy Anugrah Ramadhan',                   'XII.6', 'Asrama A-112'),
    ('2324570', 'Sutan Ariffin',                            'XII.6', 'Asrama A-112'),
    ('2324571', 'Syuhada Arif Maulana',                     'XII.6', 'Asrama A-112')
),
default_wali AS (
  SELECT id FROM public.profiles WHERE role = 'wali_kelas'::user_role LIMIT 1
)
INSERT INTO public.students (
  nis,
  full_name,
  class_id,
  class_name,
  dorm_room_id,
  dorm_room,
  wali_kelas_id
)
SELECT
  s.nis,
  s.full_name,
  c.id,
  c.name,
  d.id,
  d.name,
  (SELECT id FROM default_wali)
FROM seed_data s
JOIN public.classes c ON c.name = s.class_name
JOIN public.dorm_rooms d ON d.name = s.dorm_room
ON CONFLICT (nis) DO UPDATE SET
  full_name    = EXCLUDED.full_name,
  class_id     = EXCLUDED.class_id,
  class_name   = EXCLUDED.class_name,
  dorm_room_id = EXCLUDED.dorm_room_id,
  dorm_room    = EXCLUDED.dorm_room;
