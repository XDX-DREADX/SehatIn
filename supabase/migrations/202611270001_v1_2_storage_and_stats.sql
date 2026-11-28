-- ============================================================================
-- SehatIn v1.2 Migration:
--   1. Storage Buckets (chat-attachments & avatars) + Storage RLS Policies
--   2. Public Stats RPC (get_public_stats) untuk AuthHeroPanel (Login Page)
--
-- Eksekusi via Supabase CLI: npx supabase db push
-- Atau jalankan di Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Buat bucket Storage (idempoten)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'chat-attachments',
    'chat-attachments',
    true,
    10485760, -- 10 MB
    ARRAY[
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'audio/webm',
      'audio/mpeg',
      'audio/ogg',
      'audio/mp4'
    ]
  ),
  (
    'avatars',
    'avatars',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  )
ON CONFLICT (id) DO UPDATE SET
  public             = EXCLUDED.public,
  file_size_limit    = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Kebijakan RLS untuk bucket 'chat-attachments' pada storage.objects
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

-- 3. Kebijakan RLS untuk bucket 'avatars' pada storage.objects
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

-- 4. RPC get_public_stats() untuk statistik real-time halaman Login (tanpa ekspos data pribadi)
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
