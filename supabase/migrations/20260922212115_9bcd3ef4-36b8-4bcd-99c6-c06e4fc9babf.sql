CREATE TABLE public.site_settings (
  id text PRIMARY KEY,
  app_overrides jsonb NOT NULL DEFAULT '{}'::jsonb,
  added_apps jsonb NOT NULL DEFAULT '[]'::jsonb,
  app_order jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Site settings are publicly readable"
ON public.site_settings FOR SELECT
TO anon, authenticated
USING (true);
INSERT INTO public.site_settings (id) VALUES ('apps');
ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;