DROP POLICY "Site settings are publicly readable" ON public.site_settings;
CREATE POLICY "Site settings are publicly readable"
ON public.site_settings FOR SELECT
TO anon, authenticated
USING (id = 'apps');