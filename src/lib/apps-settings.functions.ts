import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const appSchema = z.object({
  name: z.string().trim().min(1).max(120),
  img: z.string().max(500_000),
  url: z.string().max(2_000).optional(),
  tag: z.enum(["new", "top", "vip", "hot", "hb", "verified"]).optional(),
  bonusLow: z.number().finite(),
  bonusHigh: z.number().finite(),
  min: z.number().finite(),
  category: z.literal("new").optional(),
  genre: z.enum(["Rummy", "Slots", "Arcade", "VIP Club"]).optional(),
  desc: z.string().max(10_000).optional(),
  section: z.enum(["upcoming", "others"]).optional(),
  status: z.enum(["upcoming", "new", "latest", "published"]).optional(),
  launchAt: z.string().max(40).optional(),
  afterLaunch: z.enum(["new", "latest", "published"]).optional(),
  recommended: z.boolean().optional(),
  showInUpcoming: z.boolean().optional(),
  popup: z.boolean().optional(),
  countdown: z.boolean().optional(),
  popupFrequency: z.enum(["always", "session", "daily", "once"]).optional(),
  popupBg: z.string().max(700_000).optional(),
  telegramUrl: z.string().max(2_000).optional(),
  popupTitle: z.string().max(120).optional(),
  popupDesc: z.string().max(600).optional(),
  hidden: z.boolean().optional(),
});

const overrideSchema = appSchema.partial();

const settingsSchema = z.object({
  appOverrides: z.record(z.string(), overrideSchema),
  addedApps: z.array(appSchema),
  appOrder: z.array(z.string()),
});

const cardThemeSchema = z.enum(["photo", "classic"]);
export type CardTheme = z.infer<typeof cardThemeSchema>;

export type CloudAppSettings = z.infer<typeof settingsSchema>;

export const getAppSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("site_settings")
    .select("app_overrides, added_apps, app_order, card_theme")
    .eq("id", "apps")
    .single();

  if (error) throw new Error(`Could not load app settings: ${error.message}`);
  const settings = settingsSchema.parse({
    appOverrides: data.app_overrides,
    addedApps: data.added_apps,
    appOrder: data.app_order,
  });
  const cardTheme: CardTheme = data.card_theme === "classic" ? "classic" : "photo";
  return { ...settings, cardTheme };
});

export const saveAppSettings = createServerFn({ method: "POST" })
  .validator((input) => z.object({ password: z.string(), settings: settingsSchema }).parse(input))
  .handler(async ({ data }) => {
    if (data.password !== "yono-admin") throw new Error("Admin access denied");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("site_settings").upsert({
      id: "apps",
      app_overrides: data.settings.appOverrides,
      added_apps: data.settings.addedApps,
      app_order: data.settings.appOrder,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(`Could not save app settings: ${error.message}`);
    return { success: true };
  });

/** Site-wide card design, chosen by the owner in the admin panel. */
export const saveCardTheme = createServerFn({ method: "POST" })
  .validator((input) => z.object({ password: z.string(), cardTheme: cardThemeSchema }).parse(input))
  .handler(async ({ data }) => {
    if (data.password !== "yono-admin") throw new Error("Admin access denied");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("site_settings")
      .update({ card_theme: data.cardTheme, updated_at: new Date().toISOString() })
      .eq("id", "apps");
    if (error) throw new Error(`Could not save the theme: ${error.message}`);
    return { success: true };
  });
