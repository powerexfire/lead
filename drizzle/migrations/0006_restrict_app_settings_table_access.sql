DROP POLICY IF EXISTS "Authenticated users can read app settings" ON public.app_settings;
REVOKE SELECT ON TABLE public.app_settings FROM authenticated;