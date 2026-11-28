-- ============================================================================
-- SehatIn v1.4 Migration:
--   1. Tabel Master public.classes (Daftar Kelas) & public.dorm_rooms (Kamar Asrama)
--   2. Relasi FK students.class_id -> classes(id) & students.dorm_room_id -> dorm_rooms(id)
--   3. Backfill classes & dorm_rooms dari data students yang sudah ada
--   4. Kolom parent_phone pada public.return_permits untuk input manual telepon orang tua
--   5. Kebijakan RLS (SELECT authenticated, ALL admin_uks) & Realtime Publication
-- ============================================================================

-- 1. Tabel public.classes
CREATE TABLE IF NOT EXISTS public.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  grade text,
  created_at timestamp with time zone DEFAULT now()
);

-- 2. Tabel public.dorm_rooms
CREATE TABLE IF NOT EXISTS public.dorm_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  capacity integer NOT NULL DEFAULT 4 CHECK (capacity > 0),
  created_at timestamp with time zone DEFAULT now()
);

-- 3. Relasi FK pada public.students (tetap mempertahankan class_name & dorm_room)
ALTER TABLE public.students
  ADD COLUMN IF NOT EXISTS class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS dorm_room_id uuid REFERENCES public.dorm_rooms(id) ON DELETE SET NULL;

-- 4. Kolom parent_phone pada public.return_permits
ALTER TABLE public.return_permits
  ADD COLUMN IF NOT EXISTS parent_phone text;

-- 5. Backfill data classes & dorm_rooms dari tabel students eksisting
INSERT INTO public.classes (name, grade)
SELECT DISTINCT
  trim(class_name) AS name,
  CASE
    WHEN position('.' in trim(class_name)) > 0 THEN split_part(trim(class_name), '.', 1)
    WHEN position(' ' in trim(class_name)) > 0 THEN split_part(trim(class_name), ' ', 1)
    ELSE NULL
  END AS grade
FROM public.students
WHERE class_name IS NOT NULL AND trim(class_name) <> ''
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.dorm_rooms (name, capacity)
SELECT
  trim(dorm_room) AS name,
  GREATEST(4, count(*)::integer) AS capacity
FROM public.students
WHERE dorm_room IS NOT NULL AND trim(dorm_room) <> ''
GROUP BY trim(dorm_room)
ON CONFLICT (name) DO NOTHING;

-- Tautkan class_id & dorm_room_id pada students yang belum tertaut
UPDATE public.students s
SET class_id = c.id
FROM public.classes c
WHERE s.class_id IS NULL
  AND s.class_name IS NOT NULL
  AND trim(s.class_name) = c.name;

UPDATE public.students s
SET dorm_room_id = d.id
FROM public.dorm_rooms d
WHERE s.dorm_room_id IS NULL
  AND s.dorm_room IS NOT NULL
  AND trim(s.dorm_room) = d.name;

-- 6. Grants & Row Level Security (RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON public.classes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.dorm_rooms TO authenticated;

ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dorm_rooms ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "classes_select_auth" ON public.classes;
CREATE POLICY "classes_select_auth" ON public.classes
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "classes_write_admin" ON public.classes;
CREATE POLICY "classes_write_admin" ON public.classes
  FOR ALL TO authenticated
  USING (public.auth_role() = 'admin_uks')
  WITH CHECK (public.auth_role() = 'admin_uks');

DROP POLICY IF EXISTS "dorm_rooms_select_auth" ON public.dorm_rooms;
CREATE POLICY "dorm_rooms_select_auth" ON public.dorm_rooms
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "dorm_rooms_write_admin" ON public.dorm_rooms;
CREATE POLICY "dorm_rooms_write_admin" ON public.dorm_rooms
  FOR ALL TO authenticated
  USING (public.auth_role() = 'admin_uks')
  WITH CHECK (public.auth_role() = 'admin_uks');

-- 7. Realtime publication untuk classes, dorm_rooms, dan students
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.classes;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.dorm_rooms;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.students;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
