export const TELEGRAM = "https://t.me/+Dthb4oLJ0dgxM2U1";
export const WHATSAPP = "https://whatsapp.com/channel/0029Vb6umiEDTkK2Ykp5LU1c";

export type Tag = "new" | "top" | "vip" | "hot" | "hb" | "verified";

/** Text printed on the sticker that sits on an app's icon. */
export const TAG_LABELS: Record<Tag, string> = {
  new: "NEW",
  hot: "HOT",
  top: "TOP",
  vip: "VIP",
  hb: "BONUS",
  verified: "✓ SAFE",
};
export type Genre = "Rummy" | "Slots" | "Arcade" | "VIP Club";
export type Section = "upcoming" | "others";
export type AppStatus = "upcoming" | "new" | "latest" | "published";
export type PopupFrequency = "always" | "session" | "daily" | "once";
export type App = {
  name: string;
  img: string;
  url?: string;
  tag?: Tag;
  bonusLow: number;
  bonusHigh: number;
  min: number;
  category?: "new";
  genre?: Genre;
  desc?: string;
  section?: Section;
  /** Promotion and launch settings, managed from the admin panel. */
  status?: AppStatus;
  launchAt?: string;
  afterLaunch?: "new" | "latest" | "published";
  recommended?: boolean;
  showInUpcoming?: boolean;
  popup?: boolean;
  countdown?: boolean;
  popupFrequency?: PopupFrequency;
  popupBg?: string;
  telegramUrl?: string;
  popupTitle?: string;
  popupDesc?: string;
  hidden?: boolean;
};

export const PROMO_KEYS = [
  "status",
  "launchAt",
  "afterLaunch",
  "recommended",
  "showInUpcoming",
  "popup",
  "countdown",
  "popupFrequency",
  "popupBg",
  "telegramUrl",
  "popupTitle",
  "popupDesc",
  "hidden",
] as const;

export type Top3Item = {
  rank: number;
  cls: string;
  name: string;
  img: string;
  url: string;
  chip: string;
  chipText: string;
};

export const DEFAULT_APPS: App[] = [
  {
    name: "MAX RUMMY",
    img: "https://i.ibb.co/1tR7QTGW/IMG-20260709-080319-822.jpg",
    bonusLow: 100,
    bonusHigh: 500,
    min: 100,
    category: "new",
    url: TELEGRAM,
  },
  {
    name: "Rummy 91",
    img: "https://i.ibb.co/FLSwG59H/logo-3.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Saga Slots",
    img: "https://i.ibb.co/b55wNKN5/logo-26.png",
    bonusLow: 100,
    bonusHigh: 500,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Diwa Games",
    img: "https://i.ibb.co/FkWtjHqz/IMG-20260622-210931-220.jpg",
    bonusLow: 10,
    bonusHigh: 108,
    min: 100,
    category: "new",
    url: TELEGRAM,
  },
  {
    name: "Yes Spin",
    img: "https://i.ibb.co/MFN3gRP/logo-11.png",
    bonusLow: 7,
    bonusHigh: 177,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "JAIHO 91",
    img: "https://iili.io/BijDIFp.jpg",
    bonusLow: 100,
    bonusHigh: 500,
    min: 100,
    category: "new",
    url: TELEGRAM,
  },
  {
    name: "Game Rummy",
    img: "https://i.ibb.co/HDJzJQNN/logo-9.png",
    bonusLow: 11,
    bonusHigh: 99,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Spin 777",
    img: "https://i.ibb.co/mF65q9pR/logo-31.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Gogo Rummy",
    img: "https://i.ibb.co/tpRcmxwr/logo-34.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Yono Slots",
    img: "https://i.ibb.co/ycLnwxnH/logo-41.png",
    bonusLow: 20,
    bonusHigh: 100,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Jaiho Slots",
    img: "https://i.ibb.co/qL8gy5pf/logo-20.png",
    bonusLow: 8,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Ind Club",
    img: "https://i.ibb.co/nNGfzhN4/logo-18.png",
    bonusLow: 7,
    bonusHigh: 177,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Jaiho 777",
    img: "https://iili.io/Cf5aNGp.jpg",
    bonusLow: 100,
    bonusHigh: 500,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Diwa VIP",
    img: "https://iili.io/BywzKJa.jpg",
    bonusLow: 10,
    bonusHigh: 108,
    min: 100,
    category: "new",
    url: TELEGRAM,
  },
  {
    name: "Diwa 777",
    img: "https://i.ibb.co/yBMK7Rw0/789-Kr-Cad-Que.png",
    bonusLow: 9,
    bonusHigh: 67,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Club Inr",
    img: "https://i.ibb.co/sph1Zrxh/logo-10.png",
    bonusLow: 11,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Diwa Slot",
    img: "https://iili.io/B4y5d2p.jpg",
    bonusLow: 10,
    bonusHigh: 50,
    min: 109,
    url: TELEGRAM,
  },
  {
    name: "Joy Rummy",
    img: "https://i.ibb.co/YTj93TXm/695cdb6aefd5f.jpg",
    bonusLow: 13,
    bonusHigh: 99,
    min: 100,
    category: "new",
    url: TELEGRAM,
  },
  {
    name: "Inr Rummy",
    img: "https://i.ibb.co/67WX681g/6948fb4665db0.png",
    bonusLow: 9,
    bonusHigh: 49,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Good Slots",
    img: "https://i.ibb.co/zVc27xxx/IMG-20260210-103139-768.jpg",
    bonusLow: 8,
    bonusHigh: 88,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Boss Rummy",
    img: "https://i.ibb.co/XM0ysYV/693b9926245fa.png",
    bonusLow: 100,
    bonusHigh: 500,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Rummy 77",
    img: "https://i.ibb.co/YBv1f8D7/Rummy77.png",
    bonusLow: 13,
    bonusHigh: 67,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Rumble Rummy",
    img: "https://i.ibb.co/mr8GyZRw/logo-8.png",
    bonusLow: 100,
    bonusHigh: 500,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Ok Rummy",
    img: "https://i.ibb.co/M5WGGDSy/logo.png",
    bonusLow: 11,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Rummy Ludo",
    img: "https://i.ibb.co/LhQXnqXn/logo-3.png",
    bonusLow: 8,
    bonusHigh: 88,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Rummy 888",
    img: "https://i.ibb.co/sdFmWGrk/Rummy888.png",
    bonusLow: 11,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "777 Game",
    img: "https://i.ibb.co/ds8WWP1Z/logo-4.png",
    bonusLow: 7,
    bonusHigh: 177,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Bingo 101",
    img: "https://i.ibb.co/jPfwGJts/logo-36.png",
    bonusLow: 11,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Hindi 777",
    img: "https://i.ibb.co/MxNbhXs8/logo-5.png",
    bonusLow: 8,
    bonusHigh: 88,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Love Rummy",
    img: "https://i.ibb.co/216Yk8yx/logo-12.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Share Slots",
    img: "https://i.ibb.co/Jj3GS6QC/logo-13.png",
    bonusLow: 8,
    bonusHigh: 66,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Maha Games",
    img: "https://i.ibb.co/WvWqhVj8/logo-14.png",
    bonusLow: 8,
    bonusHigh: 188,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Hi Rummy",
    img: "https://i.ibb.co/TB6kdjch/logo-15.png",
    bonusLow: 8,
    bonusHigh: 88,
    min: 109,
    url: TELEGRAM,
  },
  {
    name: "Jaiho Win",
    img: "https://i.ibb.co/8n00h0L1/logo-16.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Ind Rummy",
    img: "https://i.ibb.co/0y4qBLXH/logo-17.png",
    bonusLow: 13,
    bonusHigh: 67,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Ind Slots",
    img: "https://i.ibb.co/qLFb2hwk/logo-19.png",
    bonusLow: 11,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Jaiho Rummy",
    img: "https://i.ibb.co/GQB7mrK8/logo-23.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Jaiho Spin",
    img: "https://i.ibb.co/fzQ2S4wM/logo-24.png",
    bonusLow: 11,
    bonusHigh: 91,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Top Rummy",
    img: "https://i.ibb.co/wNG83MLx/logo-2.png",
    bonusLow: 15,
    bonusHigh: 55,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Slots Spin",
    img: "https://i.ibb.co/1fqTZhSS/logo-27.png",
    bonusLow: 7,
    bonusHigh: 113,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Slots Winner",
    img: "https://i.ibb.co/Zzn4QH97/logo-25.png",
    bonusLow: 38,
    bonusHigh: 78,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Spin 101",
    img: "https://i.ibb.co/gLkdKNqG/logo-29.png",
    bonusLow: 8,
    bonusHigh: 88,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Spin Crush",
    img: "https://i.ibb.co/211Yrr1v/logo-28.png",
    bonusLow: 19,
    bonusHigh: 49,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Spin Winner",
    img: "https://i.ibb.co/ycPJqxVD/logo-32.png",
    bonusLow: 13,
    bonusHigh: 67,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Spin Gold",
    img: "https://i.ibb.co/20WFWD3y/logo-30.png",
    bonusLow: 9,
    bonusHigh: 88,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "789 Jackpot",
    img: "https://i.ibb.co/d4sQ2sgy/logo-33.png",
    bonusLow: 13,
    bonusHigh: 33,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "567 Slots",
    img: "https://i.ibb.co/PzjdKb9s/logo-39.png",
    bonusLow: 7,
    bonusHigh: 55,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Jaiho Arcade",
    img: "https://i.ibb.co/8LG0MGfr/logo-21.png",
    bonusLow: 7,
    bonusHigh: 177,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Mbm Bet",
    img: "https://i.ibb.co/N65Xb8BS/logo-37.png",
    bonusLow: 7,
    bonusHigh: 77,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Yono Arcade",
    img: "https://i.ibb.co/QjQp9CLF/logo-42.png",
    bonusLow: 7,
    bonusHigh: 55,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Mqm Bet",
    img: "https://i.ibb.co/sdRbG20b/789-B8w-UQGR7.png",
    bonusLow: 15,
    bonusHigh: 67,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Yono VIP",
    img: "https://i.ibb.co/MxYnrNKV/logo-40.png",
    bonusLow: 8,
    bonusHigh: 33,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Yono Games",
    img: "https://i.ibb.co/ycLnwxnH/logo-41.png",
    bonusLow: 9,
    bonusHigh: 66,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Yono Rummy",
    img: "https://i.ibb.co/ycLnwxnH/logo-41.png",
    bonusLow: 33,
    bonusHigh: 133,
    min: 100,
    url: TELEGRAM,
  },
  {
    name: "Diwa Win",
    img: "https://iili.io/C1pRrGV.png",
    bonusLow: 10,
    bonusHigh: 108,
    min: 109,
    url: TELEGRAM,
  },
];

export const DEFAULT_TOP3: Top3Item[] = [
  {
    rank: 1,
    cls: "gold-rank",
    name: "Saga Slots",
    img: "https://i.ibb.co/b55wNKN5/logo-26.png",
    url: TELEGRAM,
    chip: "vip",
    chipText: "VIP",
  },
  {
    rank: 2,
    cls: "silver-rank",
    name: "Boss Rummy",
    img: "https://i.ibb.co/XM0ysYV/693b9926245fa.png",
    url: TELEGRAM,
    chip: "top",
    chipText: "TOP",
  },
  {
    rank: 3,
    cls: "bronze-rank",
    name: "Rumble Rummy",
    img: "https://i.ibb.co/mr8GyZRw/logo-8.png",
    url: TELEGRAM,
    chip: "top",
    chipText: "TOP",
  },
];

export type Override = Partial<Omit<App, "category">> & { name?: string; url?: string };
export type Overrides = Record<string, Override>;

export const OVERRIDES_KEY = "yge_app_overrides";
export const TOP3_OVERRIDES_KEY = "yge_top3_overrides";
export const ADDED_APPS_KEY = "yge_added_apps";
export const ORDER_KEY = "yge_app_order";

export function loadOrder(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: string[]): boolean {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    window.dispatchEvent(new CustomEvent("yge:overrides-changed"));
    return true;
  } catch {
    return false;
  }
}

export function applyOrder(apps: App[], order: string[]): App[] {
  if (!order.length) return apps;
  const map = new Map(apps.map((a) => [a.name, a]));
  const seen = new Set<string>();
  const result: App[] = [];
  for (const name of order) {
    const a = map.get(name);
    if (a && !seen.has(name)) {
      result.push(a);
      seen.add(name);
    }
  }
  for (const a of apps) if (!seen.has(a.name)) result.push(a);
  return result;
}

export function normalizeWebUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

export function isDirectDownloadUrl(value?: string): value is string {
  if (!value) return false;
  return Boolean(normalizeWebUrl(value));
}

export function loadAddedApps(): App[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ADDED_APPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as App[]) : [];
  } catch {
    return [];
  }
}

export function saveAddedApps(apps: App[]): boolean {
  try {
    localStorage.setItem(ADDED_APPS_KEY, JSON.stringify(apps));
    window.dispatchEvent(new CustomEvent("yge:overrides-changed"));
    return true;
  } catch {
    return false;
  }
}

export function getAllApps(): App[] {
  const overrides = loadOverrides(OVERRIDES_KEY);
  const added = loadAddedApps();
  return applyAppOverrides([...added, ...DEFAULT_APPS], overrides);
}

export function loadOverrides(key: string): Overrides {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") as Overrides;
  } catch {
    return {};
  }
}

export function saveOverrides(key: string, o: Overrides): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(o));
    window.dispatchEvent(new CustomEvent("yge:overrides-changed"));
    return true;
  } catch {
    return false;
  }
}

export function applyAppOverrides(apps: App[], o: Overrides): App[] {
  return apps.map((a) => {
    const ov = o[a.name];
    if (!ov) return a;
    const merged: App = { ...a };
    if (typeof ov.name === "string" && ov.name.trim()) merged.name = ov.name;
    if (typeof ov.url === "string" && ov.url.trim()) merged.url = ov.url;
    if (typeof ov.img === "string" && ov.img.trim()) merged.img = ov.img;
    if (typeof ov.bonusLow === "number") merged.bonusLow = ov.bonusLow;
    if (typeof ov.bonusHigh === "number") merged.bonusHigh = ov.bonusHigh;
    if (typeof ov.min === "number") merged.min = ov.min;
    if ("tag" in ov) merged.tag = ov.tag as Tag | undefined;
    if ("genre" in ov) merged.genre = ov.genre as Genre | undefined;
    if (typeof ov.desc === "string") merged.desc = ov.desc;
    if ("section" in ov) merged.section = ov.section as Section | undefined;
    const target = merged as Record<string, unknown>;
    const source = ov as Record<string, unknown>;
    for (const key of PROMO_KEYS) if (key in source) target[key] = source[key];
    return merged;
  });
}

export function applyTop3Overrides(items: Top3Item[], o: Overrides): Top3Item[] {
  return items.map((t) => {
    const ov = o[t.name];
    if (!ov) return t;
    return { ...t, name: ov.name?.trim() ? ov.name : t.name, url: ov.url?.trim() ? ov.url : t.url };
  });
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function findAppBySlug(apps: App[], slug: string): App | undefined {
  return apps.find((a) => slugify(a.name) === slug);
}
