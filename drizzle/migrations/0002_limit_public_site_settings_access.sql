DROP POLICY "Site settings are publicly readable" ON public.site_settings;
REVOKE SELECT ON public.site_settings FROM anon, authenticated;