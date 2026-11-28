-- ============================================================================
-- SehatIn v1.3 Migration:
--   1. Tabel public.system_settings (kapasitas ranjang & jam operasional real-time)
--   2. Kebijakan RLS DELETE pada return_permits & chat_messages
--   3. Daftarkan system_settings ke publication supabase_realtime
-- ============================================================================

-- 1. Tabel konfigurasi sistem
CREATE TABLE IF NOT EXISTS public.system_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamp with time zone DEFAULT now()
);

INSERT INTO public.system_settings (key, value)
VALUES
  ('bed_capacity', '8'::jsonb),
  ('uks_hours', '{"open":"07:00","close":"21:00"}'::jsonb)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.system_settings TO authenticated;
GRANT INSERT, UPDATE ON public.system_settings TO authenticated;

DROP POLICY IF EXISTS "system_settings_select_auth" ON public.system_settings;
CREATE POLICY "system_settings_select_auth" ON public.system_settings
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "system_settings_write_admin" ON public.system_settings;
CREATE POLICY "system_settings_write_admin" ON public.system_settings
  FOR ALL TO authenticated
  USING (public.auth_role() = 'admin_uks')
  WITH CHECK (public.auth_role() = 'admin_uks');

-- 2. Kebijakan RLS DELETE untuk return_permits & chat_messages
DROP POLICY IF EXISTS "permits_delete_authorized" ON public.return_permits;
CREATE POLICY "permits_delete_authorized" ON public.return_permits
  FOR DELETE TO authenticated
  USING (public.auth_role() IN ('admin_uks', 'dokter', 'kesiswaan'));

DROP POLICY IF EXISTS "chat_delete_medical" ON public.chat_messages;
CREATE POLICY "chat_delete_medical" ON public.chat_messages
  FOR DELETE TO authenticated
  USING (public.auth_role() IN ('admin_uks', 'dokter'));

-- 3. Realtime publication untuk system_settings
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.system_settings;
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;
