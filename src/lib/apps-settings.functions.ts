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
  genre: z.enum(["Rummy", "Slots", "Arcade", "VIP Club", "Puzzle", "Strategy", "Casual", "Board & Card", "Other"]).optional(),
  desc: z.string().max(10_000).optional(),
  section: z.enum(["upcoming", "others"]).optional(),
  approvedFreeToPlay: z.boolean().optional(),
});

const overrideSchema = appSchema.partial();
const settingsSchema = z.object({
  appOverrides: z.record(z.string(), overrideSchema),
  addedApps: z.array(appSchema),
  appOrder: z.array(z.string()),
  cardTheme: z.enum(["photo", "classic"]),
});

const publicAppSchema = z.object({
  name: z.string().trim().min(1).max(120),
  img: z.string().max(500_000),
  url: z.string().max(2_000).optional(),
  tag: z.enum(["new", "top", "vip", "hot", "hb", "verified"]).optional(),
  category: z.literal("new").optional(),
  genre: z.enum(["Rummy", "Slots", "Arcade", "VIP Club", "Puzzle", "Strategy", "Casual", "Board & Card", "Other"]).optional(),
  desc: z.string().max(10_000).optional(),
  section: z.enum(["upcoming", "others"]).optional(),
  approvedFreeToPlay: z.literal(true),
});

export const getPublicDirectory = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("site_settings")
    .select("app_overrides, added_apps, app_order, card_theme")
    .eq("id", "apps")
    .single();

  if (error) return { games: [], cardTheme: "photo" as const };

  const settings = settingsSchema.parse({
    appOverrides: data.app_overrides,
    addedApps: data.added_apps,
    appOrder: data.app_order,
    cardTheme: data.card_theme,
  });
  const { DEFAULT_APPS, applyAppOverrides, applyOrder } = await import("./apps-data");
  const combined = applyOrder(
    applyAppOverrides([...settings.addedApps, ...DEFAULT_APPS], settings.appOverrides),
    settings.appOrder,
  );
  const approvedGames = combined
    .filter((app) => app.approvedFreeToPlay === true)
    .map((app) => publicAppSchema.parse({ ...app, approvedFreeToPlay: true }));

  return { games: approvedGames, cardTheme: settings.cardTheme };
});

export const getAdminAppSettings = createServerFn({ method: "GET" })
  .validator((input) => z.object({ password: z.string() }).parse(input))
  .handler(async ({ data }) => {
    if (data.password !== "yono-admin") throw new Error("Admin access denied");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("site_settings")
      .select("app_overrides, added_apps, app_order, card_theme")
      .eq("id", "apps")
      .single();
    if (error) throw new Error("Could not load directory settings");
    return settingsSchema.parse({
      appOverrides: row.app_overrides,
      addedApps: row.added_apps,
      appOrder: row.app_order,
      cardTheme: row.card_theme,
    });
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
      card_theme: data.settings.cardTheme,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Could not save directory settings");
    return { success: true };
  });