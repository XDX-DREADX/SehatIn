-- ============================================================================
-- SehatIn v1.3 Migration:
--   1. Tambah kolom signature_url pada public.profiles
--   2. Buat bucket Storage 'signatures' + RLS policies
--   3. Seed akun & profil untuk Wali Kelas dan Tata Usaha (TU)
--   4. Tautkan students.wali_kelas_id yang masih NULL ke Wali Kelas default
--   5. Pastikan GRANT SELECT pada public.profiles untuk authenticated
-- ============================================================================

-- 1. Kolom signature_url pada public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS signature_url text;

-- 2. Bucket Storage 'signatures' (idempoten)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'signatures',
  'signatures',
  true,
  2097152, -- 2 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public             = EXCLUDED.public,
  file_size_limit    = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Kebijakan RLS untuk bucket 'signatures' pada storage.objects
DROP POLICY IF EXISTS "signatures_select_public" ON storage.objects;
CREATE POLICY "signatures_select_public" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'signatures');

DROP POLICY IF EXISTS "signatures_insert_own" ON storage.objects;
CREATE POLICY "signatures_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'signatures'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "signatures_update_own" ON storage.objects;
CREATE POLICY "signatures_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'signatures'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'signatures'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "signatures_delete_own" ON storage.objects;
CREATE POLICY "signatures_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'signatures'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. Seed akun auth.users untuk Wali Kelas & Tata Usaha (password: TanyaKepsek)
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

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
    '33333333-3333-4333-8333-333333333301'::uuid,
    'authenticated', 'authenticated',
    'wali.kelas@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Dra. Ratna Kusumawati","role":"wali_kelas"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  ),
  (
    '00000000-0000-0000-0000-000000000000'::uuid,
    '33333333-3333-4333-8333-333333333302'::uuid,
    'authenticated', 'authenticated',
    'tata.usaha@smancmbbs.sch.id',
    extensions.crypt('TanyaKepsek', extensions.gen_salt('bf', 10)),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Bambang Sutrisno, S.Kom","role":"tu"}'::jsonb,
    false, now(), now(), '', '', '', '', '', '', '', '', false, false
  )
ON CONFLICT (id) DO NOTHING;

-- Seed auth.identities untuk kedua akun baru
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
  '33333333-3333-4333-8333-333333333301'::uuid,
  '33333333-3333-4333-8333-333333333302'::uuid
)
AND NOT EXISTS (
  SELECT 1 FROM auth.identities ai
  WHERE ai.user_id = u.id AND ai.provider = 'email'
);

-- Seed public.profiles untuk Wali Kelas & Tata Usaha
INSERT INTO public.profiles (id, full_name, nip_username, role, avatar_url)
VALUES
  ('33333333-3333-4333-8333-333333333301'::uuid, 'Dra. Ratna Kusumawati',   '197905142005', 'wali_kelas'::user_role, NULL),
  ('33333333-3333-4333-8333-333333333302'::uuid, 'Bambang Sutrisno, S.Kom', '198811202012', 'tu'::user_role,         NULL)
ON CONFLICT (id) DO UPDATE SET
  full_name    = EXCLUDED.full_name,
  nip_username = EXCLUDED.nip_username,
  role         = EXCLUDED.role;

-- 4. Tautkan santri yang belum memiliki wali_kelas_id ke Wali Kelas default
UPDATE public.students
SET wali_kelas_id = '33333333-3333-4333-8333-333333333301'::uuid
WHERE wali_kelas_id IS NULL;

-- 5. Pastikan GRANT SELECT pada public.profiles untuk authenticated
GRANT SELECT ON public.profiles TO authenticated;
