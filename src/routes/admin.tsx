import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import {
  getAppSettings,
  saveAppSettings,
  saveCardTheme,
  type CardTheme,
} from "@/lib/apps-settings.functions";
import {
  DEFAULT_APPS,
  TELEGRAM,
  OVERRIDES_KEY,
  loadOverrides,
  saveOverrides,
  loadAddedApps,
  saveAddedApps,
  loadOrder,
  saveOrder,
  applyAppOverrides,
  normalizeWebUrl,
  slugify,
  type Overrides,
  type App,
  type Tag,
  type Genre,
  type AppStatus,
  type PopupFrequency,
} from "@/lib/apps-data";
import { effectiveStatus } from "@/lib/promo";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Yonogameslite" },
      { name: "description", content: "Manage Yonogameslite app listings and download links." },
      { property: "og:title", content: "Admin — Yonogameslite" },
      {
        property: "og:description",
        content: "Manage Yonogameslite app listings and download links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const PASS_KEY = "yge_admin_ok";
const ADMIN_PASSWORD = "yono-admin";

const EMPTY_APP: App = {
  name: "",
  img: "",
  url: "",
  bonusLow: 100,
  bonusHigh: 500,
  min: 100,
  genre: "Rummy",
  desc: "",
};

function isWebUrl(value: string) {
  return Boolean(normalizeWebUrl(value));
}

function toLocalInput(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function fromLocalInput(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

const STATUS_LABEL: Record<AppStatus, string> = {
  upcoming: "UPCOMING",
  new: "NEW",
  latest: "LATEST",
  published: "PUBLISHED",
};

function compressImage(file: File, maxSide = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please select an image file"));
    if (file.size > 8 * 1024 * 1024) return reject(new Error("Image must be smaller than 8 MB"));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read this image"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("This image format is not supported"));
      image.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Could not process this image"));
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function Admin() {
  const [ok, setOk] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    setOk(sessionStorage.getItem(PASS_KEY) === "1");
  }, []);

  if (!ok) {
    return (
      <div style={{ ...page, display: "grid", placeItems: "center" }}>
        <div style={loginCard}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f172a" }}>
            Admin Login
          </h1>
          <p style={{ color: "#64748b", marginTop: 8, fontSize: 14 }}>
            Enter the admin password to manage apps.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pw === ADMIN_PASSWORD) {
                sessionStorage.setItem(PASS_KEY, "1");
                setOk(true);
                setErr("");
              } else setErr("Incorrect password");
            }}
            style={{ display: "flex", gap: 8, marginTop: 18 }}
          >
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Password"
              autoFocus
              style={input}
            />
            <button type="submit" style={btnPrimary}>
              Enter
            </button>
          </form>
          {err && <p style={{ color: "#dc2626", marginTop: 12, fontSize: 13 }}>{err}</p>}
        </div>
      </div>
    );
  }

  return (
    <AdminPanel
      onLogout={() => {
        sessionStorage.removeItem(PASS_KEY);
        setOk(false);
      }}
    />
  );
}

type EditState = { origName: string | null; addedIndex: number | null; draft: App };

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const getCloudSettings = useServerFn(getAppSettings);
  const saveCloudSettings = useServerFn(saveAppSettings);
  const saveTheme = useServerFn(saveCardTheme);
  const [cardTheme, setCardTheme] = useState<CardTheme>("photo");
  const [themeBusy, setThemeBusy] = useState(false);
  const [appOv, setAppOv] = useState<Overrides>({});
  const [q, setQ] = useState("");
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [added, setAdded] = useState<App[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [modalErr, setModalErr] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    void getCloudSettings()
      .then((settings) => {
        if (!active) return;
        setAppOv(settings.appOverrides);
        setAdded(settings.addedApps);
        setOrder(settings.appOrder);
        setCardTheme(settings.cardTheme);
        saveOverrides(OVERRIDES_KEY, settings.appOverrides);
        saveAddedApps(settings.addedApps);
        saveOrder(settings.appOrder);
      })
      .catch(() => {
        if (!active) return;
        setAppOv(loadOverrides(OVERRIDES_KEY));
        setAdded(loadAddedApps());
        setOrder(loadOrder());
      });
    return () => {
      active = false;
    };
  }, [getCloudSettings]);

  const persist = async (nextOv: Overrides, nextAdded: App[], nextOrder: string[]) => {
    try {
      await saveCloudSettings({
        data: {
          password: ADMIN_PASSWORD,
          settings: { appOverrides: nextOv, addedApps: nextAdded, appOrder: nextOrder },
        },
      });
      saveOverrides(OVERRIDES_KEY, nextOv);
      saveAddedApps(nextAdded);
      saveOrder(nextOrder);
      window.dispatchEvent(new CustomEvent("yge:overrides-changed"));
      return true;
    } catch (error) {
      setSaveErr(error instanceof Error ? error.message : "Save failed. Please try again.");
      return false;
    }
  };

  const chooseTheme = async (next: CardTheme) => {
    if (next === cardTheme || themeBusy) return;
    setThemeBusy(true);
    setSaveErr("");
    try {
      await saveTheme({ data: { password: ADMIN_PASSWORD, cardTheme: next } });
      setCardTheme(next);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1400);
    } catch (error) {
      setSaveErr(
        error instanceof Error ? error.message : "Could not save the theme. Please try again.",
      );
    } finally {
      setThemeBusy(false);
    }
  };

  const combined = useMemo(() => {
    const withOv = applyAppOverrides([...added, ...DEFAULT_APPS], appOv);
    if (!order.length) return withOv;
    const map = new Map(withOv.map((a) => [a.name, a]));
    const seen = new Set<string>();
    const res: App[] = [];
    for (const n of order) {
      const a = map.get(n);
      if (a && !seen.has(n)) {
        res.push(a);
        seen.add(n);
      }
    }
    for (const a of withOv) if (!seen.has(a.name)) res.push(a);
    return res;
  }, [added, appOv, order]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    return s ? combined.filter((a) => a.name.toLowerCase().includes(s)) : combined;
  }, [q, combined]);

  const flash = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  };

  const getOverrideKey = (app: App) => {
    const matchingKey = Object.keys(appOv).find((key) => {
      const original = [...added, ...DEFAULT_APPS].find((item) => item.name === key);
      if (!original) return false;
      return applyAppOverrides([original], appOv)[0]?.name === app.name;
    });
    return matchingKey ?? app.name;
  };

  const addedIndexOf = (app: App) => added.findIndex((a) => a.name === app.name);

  const setPosition = async (name: string, pos: number) => {
    const names = combined.map((a) => a.name);
    const from = names.indexOf(name);
    if (from === -1) return;
    const target = Math.max(0, Math.min(names.length - 1, pos - 1));
    if (from === target) return;
    const next = names.slice();
    next.splice(from, 1);
    next.splice(target, 0, name);
    if (!(await persist(appOv, added, next))) return;
    setOrder(next);
    flash();
  };
  const move = (name: string, delta: number) => {
    const from = combined.findIndex((a) => a.name === name);
    if (from !== -1) void setPosition(name, from + 1 + delta);
  };

  const openNew = () => {
    setModalErr("");
    setEdit({ origName: null, addedIndex: null, draft: { ...EMPTY_APP } });
  };
  const openEdit = (app: App) => {
    setModalErr("");
    // Show the status as saved (not the automatic after-launch one) so the admin edits the real setting.
    const status = app.status ?? effectiveStatus({ ...app, launchAt: undefined }, 0);
    setEdit({
      origName: getOverrideKey(app),
      addedIndex: addedIndexOf(app),
      draft: { ...app, status, url: app.url === TELEGRAM ? "" : (app.url ?? "") },
    });
  };

  const uploadModalImage = async (file?: File) => {
    if (!file || !edit) return;
    setUploading(true);
    setModalErr("");
    try {
      const img = await compressImage(file);
      setEdit((cur) => (cur ? { ...cur, draft: { ...cur.draft, img } } : cur));
    } catch (error) {
      setModalErr(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const uploadPopupBg = async (file?: File) => {
    if (!file || !edit) return;
    setUploading(true);
    setModalErr("");
    try {
      const popupBg = await compressImage(file, 900);
      setEdit((cur) => (cur ? { ...cur, draft: { ...cur.draft, popupBg } } : cur));
    } catch (error) {
      setModalErr(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const saveModal = async () => {
    if (!edit) return;
    const d = edit.draft;
    const name = d.name.trim();
    if (!name) {
      setModalErr("Name is required");
      return;
    }
    if (d.img.trim() && !d.img.startsWith("data:image/") && !isWebUrl(d.img)) {
      setModalErr("Enter a valid image URL");
      return;
    }
    const url = d.url?.trim() ? normalizeWebUrl(d.url) : undefined;
    if (d.url?.trim() && !url) {
      setModalErr("Enter a valid download URL, e.g. example.com/app.apk");
      return;
    }
    const telegramUrl = d.telegramUrl?.trim() ? normalizeWebUrl(d.telegramUrl) : undefined;
    if (d.telegramUrl?.trim() && !telegramUrl) {
      setModalErr("Enter a valid Telegram URL, e.g. https://t.me/yourchannel");
      return;
    }
    const popupBg = d.popupBg?.trim() || undefined;
    if (popupBg && !popupBg.startsWith("data:image/") && !isWebUrl(popupBg)) {
      setModalErr("Enter a valid popup background image URL");
      return;
    }
    const status: AppStatus = d.status ?? "published";
    if (status === "upcoming" && d.countdown !== false && !d.launchAt) {
      setModalErr("Set a launch date and time for the countdown, or turn the countdown off");
      return;
    }

    const patch: Partial<App> = {
      name,
      img: d.img.trim() || "/logo.jpg",
      url,
      tag: d.tag || undefined,
      genre: d.genre,
      desc: d.desc?.trim() || undefined,
      section: d.section === "others" ? "others" : undefined,
      status,
      launchAt: d.launchAt || undefined,
      afterLaunch: d.afterLaunch ?? "new",
      recommended: d.recommended === true,
      showInUpcoming: d.showInUpcoming !== false,
      popup: d.popup === true,
      countdown: d.countdown !== false,
      popupFrequency: d.popupFrequency ?? "session",
      popupBg,
      telegramUrl,
      popupTitle: d.popupTitle?.trim() || undefined,
      popupDesc: d.popupDesc?.trim() || undefined,
      hidden: d.hidden === true,
      bonusLow: Number(d.bonusLow) || 0,
      bonusHigh: Number(d.bonusHigh) || 0,
      min: Number(d.min) || 100,
    };

    if (edit.origName === null) {
      const all = [...added, ...DEFAULT_APPS];
      if (all.some((a) => a.name.toLowerCase() === name.toLowerCase())) {
        setModalErr("An app with this name already exists");
        return;
      }
      const next = [{ ...EMPTY_APP, ...patch } as App, ...added];
      if (!(await persist(appOv, next, order))) {
        setModalErr("Could not save the new app. Please try again.");
        return;
      }
      setAdded(next);
    } else if (edit.addedIndex !== null && edit.addedIndex >= 0) {
      const next = added.map((a, i) => (i === edit.addedIndex ? { ...a, ...patch } : a));
      if (!(await persist(appOv, next, order))) {
        setModalErr("Could not save these changes. Please try again.");
        return;
      }
      setAdded(next);
    } else {
      const key = edit.origName;
      const nextOv = { ...appOv, [key]: { ...appOv[key], ...patch } };
      if (!(await persist(nextOv, added, order))) {
        setModalErr("Could not save these changes. Please try again.");
        return;
      }
      setAppOv(nextOv);
    }
    setSaveErr("");
    setEdit(null);
    flash();
  };

  const deleteApp = async (app: App) => {
    const idx = addedIndexOf(app);
    if (idx >= 0) {
      if (!confirm(`Delete "${app.name}"?`)) return;
      const next = added.filter((_, i) => i !== idx);
      if (
        !(await persist(
          appOv,
          next,
          order.filter((name) => name !== app.name),
        ))
      )
        return;
      setAdded(next);
    } else {
      if (!confirm(`Reset "${app.name}" to its default values?`)) return;
      const key = getOverrideKey(app);
      const next = { ...appOv };
      delete next[key];
      if (!(await persist(next, added, order))) return;
      setAppOv(next);
    }
    flash();
  };

  return (
    <div style={page}>
      <div style={topbar}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img
            src="/logo.jpg"
            alt=""
            style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover" }}
          />
          <div>
            <div style={{ fontWeight: 800, color: "#fff", letterSpacing: 0.3 }}>ONLY YONO APP</div>
            <div style={{ fontSize: 11, color: "#c7d2fe" }}>Admin Dashboard</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a href="/" style={btnGhostLight}>
            View site
          </a>
          <button onClick={onLogout} style={btnGhostLight}>
            Log out
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "20px 16px 60px" }}>
        <div
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f172a" }}>
              Apps ({combined.length})
            </h1>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13 }}>
              Edit name, image, download URL, description and section for every app.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              style={{ ...input, minWidth: 200 }}
              placeholder="Search apps…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button style={btnPrimary} onClick={openNew}>
              + Add New App
            </button>
          </div>
        </div>

        <div style={themeCard} role="group" aria-label="Website theme">
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#0f172a" }}>Website theme</div>
            <div style={{ color: "#64748b", fontSize: 12.5, marginTop: 2 }}>
              One click changes how app boxes look for every visitor.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              aria-pressed={cardTheme === "photo"}
              disabled={themeBusy}
              style={cardTheme === "photo" ? themeBtnOn : themeBtnOff}
              onClick={() => void chooseTheme("photo")}
            >
              New Theme
            </button>
            <button
              type="button"
              aria-pressed={cardTheme === "classic"}
              disabled={themeBusy}
              style={cardTheme === "classic" ? themeBtnOn : themeBtnOff}
              onClick={() => void chooseTheme("classic")}
            >
              Classic Theme
            </button>
          </div>
        </div>

        {saved && <div style={savedBar}>✓ Saved</div>}
        {saveErr && <div style={errorBar}>{saveErr}</div>}

        <div style={tableCard}>
          <div style={{ ...trow, ...thead }}>
            <span>#</span>
            <span>App</span>
            <span>Category</span>
            <span>Bonus</span>
            <span>Link</span>
            <span style={{ textAlign: "right" }}>Actions</span>
          </div>
          {filtered.map((a) => {
            const pos = combined.findIndex((x) => x.name === a.name) + 1;
            const custom = Boolean(a.url && a.url !== TELEGRAM);
            return (
              <div key={a.name} style={trow}>
                <div style={{ display: "grid", gap: 4, justifyItems: "center" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button style={miniBtn} title="Move up" onClick={() => move(a.name, -1)}>
                      ▲
                    </button>
                    <button style={miniBtn} title="Move down" onClick={() => move(a.name, 1)}>
                      ▼
                    </button>
                  </div>
                  <input
                    aria-label={`Position of ${a.name}`}
                    type="number"
                    min={1}
                    value={pos}
                    style={posInput}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isFinite(n) && n >= 1) void setPosition(a.name, n);
                    }}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <img
                    src={a.img}
                    alt=""
                    style={thumb}
                    onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        color: "#0f172a",
                        fontSize: 14,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {a.name}
                    </div>
                    <div style={{ color: "#6366f1", fontSize: 12 }}>/{slugify(a.name)}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gap: 4, justifyItems: "start" }}>
                  <span style={{ color: "#475569", fontSize: 13 }}>{a.genre ?? "Rummy"}</span>
                  {a.section === "others" && <span style={badgeBlue}>OTHER APP</span>}
                  {(() => {
                    const st = effectiveStatus(a, Date.now());
                    return st === "published" ? null : (
                      <span style={st === "upcoming" ? badgeAmber : badgeGreenSm}>
                        {STATUS_LABEL[st]}
                      </span>
                    );
                  })()}
                  {a.recommended && <span style={badgeBlue}>RECOMMENDED</span>}
                  {a.popup && <span style={badgeBlue}>POPUP ON</span>}
                  {a.hidden && <span style={badgeRed}>HIDDEN</span>}
                </div>
                <span style={{ color: "#334155", fontSize: 13 }}>
                  ₹{a.bonusLow}-{a.bonusHigh}
                </span>
                <span style={custom ? badgeGreen : badgeGray}>
                  {custom ? "✓ Custom" : "Default"}
                </span>
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button style={btnLink} onClick={() => openEdit(a)}>
                    Edit
                  </button>
                  <button style={btnLinkDanger} onClick={() => void deleteApp(a)}>
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
          {!filtered.length && (
            <div style={{ padding: 24, color: "#64748b", fontSize: 14 }}>
              No apps match this search.
            </div>
          )}
        </div>
      </div>

      {edit && (
        <div
          style={overlay}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEdit(null);
          }}
        >
          <div style={modal} role="dialog" aria-modal="true" aria-label="Edit app">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>
                {edit.origName === null ? "Add New App" : "Edit App"}
              </h2>
              <button style={closeBtn} aria-label="Close" onClick={() => setEdit(null)}>
                ✕
              </button>
            </div>

            <div style={grid2}>
              <label style={lbl}>
                Name *
                <input
                  style={input}
                  value={edit.draft.name}
                  onChange={(e) =>
                    setEdit({ ...edit, draft: { ...edit.draft, name: e.target.value } })
                  }
                />
              </label>
              <label style={lbl}>
                Slug (URL) — auto from name
                <input
                  style={{ ...input, background: "#f1f5f9", color: "#64748b" }}
                  readOnly
                  value={slugify(edit.draft.name)}
                />
              </label>
            </div>

            <div style={lbl}>
              Image *
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                {edit.draft.img ? (
                  <img
                    src={edit.draft.img}
                    alt=""
                    style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover" }}
                    onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")}
                  />
                ) : (
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      background: "#f1f5f9",
                      display: "grid",
                      placeItems: "center",
                      color: "#94a3b8",
                      fontSize: 11,
                    }}
                  >
                    No image
                  </div>
                )}
                <label style={btnSoft}>
                  {uploading ? "Processing…" : edit.draft.img ? "Replace image" : "Upload image"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={uploading}
                    style={{ display: "none" }}
                    onChange={(e) => void uploadModalImage(e.target.files?.[0])}
                  />
                </label>
              </div>
              <input
                style={input}
                placeholder="https://example.com/logo.png"
                value={edit.draft.img.startsWith("data:image/") ? "Uploaded image" : edit.draft.img}
                onFocus={(e) => {
                  if (edit.draft.img.startsWith("data:image/")) e.currentTarget.select();
                }}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v !== "Uploaded image")
                    setEdit({ ...edit, draft: { ...edit.draft, img: v } });
                }}
              />
            </div>

            <div style={grid2}>
              <label style={lbl}>
                Category
                <select
                  style={input}
                  value={edit.draft.genre ?? "Rummy"}
                  onChange={(e) =>
                    setEdit({ ...edit, draft: { ...edit.draft, genre: e.target.value as Genre } })
                  }
                >
                  <option>Rummy</option>
                  <option>Slots</option>
                  <option>Arcade</option>
                  <option>VIP Club</option>
                </select>
              </label>
              <label style={lbl}>
                Sticker on app icon
                <select
                  style={input}
                  value={edit.draft.tag ?? ""}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      draft: {
                        ...edit.draft,
                        tag: (e.target.value || undefined) as Tag | undefined,
                      },
                    })
                  }
                >
                  <option value="">No sticker</option>
                  <option value="new">NEW</option>
                  <option value="top">TOP</option>
                  <option value="vip">VIP</option>
                  <option value="hot">HOT</option>
                  <option value="hb">BONUS</option>
                  <option value="verified">✓ SAFE</option>
                </select>
              </label>
            </div>

            <div style={grid2}>
              <label style={lbl}>
                Bonus (₹ low – high)
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="number"
                    style={input}
                    value={edit.draft.bonusLow}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        draft: { ...edit.draft, bonusLow: Number(e.target.value) },
                      })
                    }
                  />
                  <input
                    type="number"
                    style={input}
                    value={edit.draft.bonusHigh}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        draft: { ...edit.draft, bonusHigh: Number(e.target.value) },
                      })
                    }
                  />
                </div>
              </label>
              <label style={lbl}>
                Min Withdrawal (₹)
                <input
                  type="number"
                  style={input}
                  value={edit.draft.min}
                  onChange={(e) =>
                    setEdit({ ...edit, draft: { ...edit.draft, min: Number(e.target.value) } })
                  }
                />
              </label>
            </div>

            <label style={lbl}>
              Download URL (per-app override)
              <input
                type="text"
                inputMode="url"
                style={input}
                placeholder="https://example.com/app.apk"
                value={edit.draft.url ?? ""}
                onChange={(e) =>
                  setEdit({ ...edit, draft: { ...edit.draft, url: e.target.value } })
                }
              />
              <span style={{ color: "#6366f1", fontSize: 12 }}>
                Leave blank to use the platform default. When set, this URL is used only for this
                app.
              </span>
            </label>

            <label style={lbl}>
              Description
              <textarea
                style={{ ...input, minHeight: 92, resize: "vertical" }}
                placeholder={`Write a short description for ${edit.draft.name || "this app"}…`}
                value={edit.draft.desc ?? ""}
                onChange={(e) =>
                  setEdit({ ...edit, draft: { ...edit.draft, desc: e.target.value } })
                }
              />
            </label>

            <div style={lbl}>
              Section
              <label style={{ ...checkRow, background: "#eff6ff", borderColor: "#bfdbfe" }}>
                <input
                  type="checkbox"
                  checked={edit.draft.section === "others"}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      draft: { ...edit.draft, section: e.target.checked ? "others" : undefined },
                    })
                  }
                />
                <span>
                  Mark as <strong>Other App</strong> — appears in the "Other Apps" tab instead of
                  the All Apps list.
                </span>
              </label>
            </div>

            <fieldset style={promoBox}>
              <legend style={promoLegend}>Promotion &amp; launch</legend>

              <div style={grid2}>
                <label style={lbl}>
                  Application status
                  <select
                    style={input}
                    value={edit.draft.status ?? "published"}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        draft: { ...edit.draft, status: e.target.value as AppStatus },
                      })
                    }
                  >
                    <option value="published">Published</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="new">New</option>
                    <option value="latest">Latest</option>
                  </select>
                </label>
                <label style={lbl}>
                  Launch date and time
                  <input
                    type="datetime-local"
                    style={input}
                    value={toLocalInput(edit.draft.launchAt)}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        draft: { ...edit.draft, launchAt: fromLocalInput(e.target.value) },
                      })
                    }
                  />
                </label>
              </div>

              {(edit.draft.status ?? "published") === "upcoming" && (
                <label style={lbl}>
                  When the countdown reaches zero, change status to
                  <select
                    style={input}
                    value={edit.draft.afterLaunch ?? "new"}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        draft: {
                          ...edit.draft,
                          afterLaunch: e.target.value as "new" | "latest" | "published",
                        },
                      })
                    }
                  >
                    <option value="new">New</option>
                    <option value="latest">Latest</option>
                    <option value="published">Published</option>
                  </select>
                </label>
              )}

              <div style={{ display: "grid", gap: 8 }}>
                <label style={checkRowPlain}>
                  <input
                    type="checkbox"
                    checked={edit.draft.hidden !== true}
                    onChange={(e) =>
                      setEdit({ ...edit, draft: { ...edit.draft, hidden: !e.target.checked } })
                    }
                  />
                  <span>Visible on the website</span>
                </label>
                <label style={checkRowPlain}>
                  <input
                    type="checkbox"
                    checked={edit.draft.recommended === true}
                    onChange={(e) =>
                      setEdit({ ...edit, draft: { ...edit.draft, recommended: e.target.checked } })
                    }
                  />
                  <span>Show in “Recommended by our experts”</span>
                </label>
                <label style={checkRowPlain}>
                  <input
                    type="checkbox"
                    checked={edit.draft.countdown !== false}
                    onChange={(e) =>
                      setEdit({ ...edit, draft: { ...edit.draft, countdown: e.target.checked } })
                    }
                  />
                  <span>Enable countdown</span>
                </label>
                <label style={checkRowPlain}>
                  <input
                    type="checkbox"
                    checked={edit.draft.popup === true}
                    onChange={(e) =>
                      setEdit({ ...edit, draft: { ...edit.draft, popup: e.target.checked } })
                    }
                  />
                  <span>
                    Enable promotional popup (Coming Soon for upcoming apps, New Launch for new or
                    latest apps)
                  </span>
                </label>
              </div>

              <div style={grid2}>
                <label style={lbl}>
                  Popup display frequency
                  <select
                    style={input}
                    value={edit.draft.popupFrequency ?? "session"}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        draft: { ...edit.draft, popupFrequency: e.target.value as PopupFrequency },
                      })
                    }
                  >
                    <option value="session">Once per browser session</option>
                    <option value="daily">Once a day</option>
                    <option value="once">Only once per visitor</option>
                    <option value="always">Every visit</option>
                  </select>
                </label>
                <label style={lbl}>
                  Telegram URL
                  <input
                    type="text"
                    inputMode="url"
                    style={input}
                    placeholder="https://t.me/yourchannel"
                    value={edit.draft.telegramUrl ?? ""}
                    onChange={(e) =>
                      setEdit({ ...edit, draft: { ...edit.draft, telegramUrl: e.target.value } })
                    }
                  />
                </label>
              </div>

              <label style={lbl}>
                Popup title
                <input
                  style={input}
                  maxLength={120}
                  placeholder="WE'RE LAUNCHING SOON!"
                  value={edit.draft.popupTitle ?? ""}
                  onChange={(e) =>
                    setEdit({ ...edit, draft: { ...edit.draft, popupTitle: e.target.value } })
                  }
                />
              </label>
              <label style={lbl}>
                Popup description
                <textarea
                  style={{ ...input, minHeight: 64, resize: "vertical" }}
                  maxLength={600}
                  placeholder="Get Ready to Play & Win"
                  value={edit.draft.popupDesc ?? ""}
                  onChange={(e) =>
                    setEdit({ ...edit, draft: { ...edit.draft, popupDesc: e.target.value } })
                  }
                />
              </label>

              <div style={lbl}>
                Popup background image
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  {edit.draft.popupBg && (
                    <img
                      src={edit.draft.popupBg}
                      alt=""
                      style={{ width: 96, height: 56, borderRadius: 10, objectFit: "cover" }}
                    />
                  )}
                  <label style={btnSoft}>
                    {uploading
                      ? "Processing…"
                      : edit.draft.popupBg
                        ? "Replace background"
                        : "Upload background"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      disabled={uploading}
                      style={{ display: "none" }}
                      onChange={(e) => void uploadPopupBg(e.target.files?.[0])}
                    />
                  </label>
                  {edit.draft.popupBg && (
                    <button
                      type="button"
                      style={btnLinkDanger}
                      onClick={() =>
                        setEdit({ ...edit, draft: { ...edit.draft, popupBg: undefined } })
                      }
                    >
                      Remove background
                    </button>
                  )}
                </div>
              </div>
            </fieldset>

            {modalErr && <div style={errorBar}>{modalErr}</div>}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
              <button style={btnSoft} onClick={() => setEdit(null)}>
                Cancel
              </button>
              <button style={btnPrimary} onClick={() => void saveModal()}>
                Save App
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const page: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f3f4f8",
  color: "#0f172a",
  fontFamily: "Poppins, system-ui, sans-serif",
};
const topbar: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  flexWrap: "wrap",
  padding: "12px 16px",
  background: "linear-gradient(90deg,#2f7dff 0%,#8b5cf6 100%)",
};
const loginCard: React.CSSProperties = {
  width: "min(420px, 92vw)",
  background: "#fff",
  padding: 28,
  borderRadius: 16,
  border: "1px solid #e2e8f0",
  boxShadow: "0 18px 40px rgba(15,23,42,.08)",
};
const input: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #d7dde8",
  background: "#fff",
  color: "#0f172a",
  fontSize: 14,
  fontFamily: "inherit",
};
const btnPrimary: React.CSSProperties = {
  padding: "10px 18px",
  borderRadius: 10,
  border: "none",
  background: "linear-gradient(90deg,#2f7dff 0%,#8b5cf6 100%)",
  color: "#fff",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 14,
  whiteSpace: "nowrap",
};
const btnSoft: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 10,
  border: "1px solid #d7dde8",
  background: "#fff",
  color: "#0f172a",
  fontWeight: 600,
  cursor: "pointer",
  fontSize: 14,
  display: "inline-block",
};
const btnGhostLight: React.CSSProperties = {
  padding: "7px 14px",
  borderRadius: 999,
  border: "1px solid rgba(255,255,255,.55)",
  background: "rgba(255,255,255,.15)",
  color: "#fff",
  cursor: "pointer",
  fontSize: 13,
  textDecoration: "none",
};
const btnLink: React.CSSProperties = {
  border: "none",
  background: "transparent",
  color: "#2f7dff",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 13,
};
const btnLinkDanger: React.CSSProperties = { ...btnLink, color: "#dc2626" };
const miniBtn: React.CSSProperties = {
  border: "1px solid #d7dde8",
  background: "#fff",
  borderRadius: 6,
  width: 24,
  height: 20,
  cursor: "pointer",
  fontSize: 10,
  color: "#475569",
  lineHeight: 1,
};
const posInput: React.CSSProperties = {
  width: 46,
  textAlign: "center",
  padding: "3px 4px",
  borderRadius: 6,
  border: "1px solid #d7dde8",
  fontSize: 12,
  color: "#475569",
};
const tableCard: React.CSSProperties = {
  marginTop: 16,
  background: "#fff",
  border: "1px solid #e4e8f0",
  borderRadius: 14,
  overflow: "hidden",
};
const trow: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "64px minmax(160px,2fr) 130px 110px 110px 130px",
  gap: 12,
  alignItems: "center",
  padding: "10px 14px",
  borderBottom: "1px solid #eef1f6",
};
const thead: React.CSSProperties = {
  background: "#f8fafc",
  fontSize: 11,
  textTransform: "uppercase",
  letterSpacing: 0.6,
  color: "#94a3b8",
  fontWeight: 700,
};
const thumb: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 10,
  objectFit: "cover",
  background: "#f1f5f9",
  flexShrink: 0,
};
const badgeGreen: React.CSSProperties = {
  background: "#dcfce7",
  color: "#15803d",
  borderRadius: 999,
  padding: "4px 10px",
  fontSize: 12,
  fontWeight: 700,
  justifySelf: "start",
};
const badgeGray: React.CSSProperties = {
  background: "#f1f5f9",
  color: "#64748b",
  borderRadius: 999,
  padding: "4px 10px",
  fontSize: 12,
  fontWeight: 600,
  justifySelf: "start",
};
const badgeBlue: React.CSSProperties = {
  background: "#e0edff",
  color: "#1d4ed8",
  borderRadius: 6,
  padding: "2px 6px",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 0.4,
};
const badgeGreenSm: React.CSSProperties = {
  background: "#dcfce7",
  color: "#15803d",
  borderRadius: 6,
  padding: "2px 6px",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 0.4,
};
const badgeRed: React.CSSProperties = {
  background: "#fee2e2",
  color: "#b91c1c",
  borderRadius: 6,
  padding: "2px 6px",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 0.4,
};
const promoBox: React.CSSProperties = {
  border: "1px solid #fde68a",
  background: "#fffdf5",
  borderRadius: 14,
  padding: 14,
  display: "grid",
  gap: 12,
  minWidth: 0,
  margin: 0,
};
const promoLegend: React.CSSProperties = {
  padding: "0 8px",
  fontSize: 13,
  fontWeight: 800,
  color: "#b45309",
};
const checkRowPlain: React.CSSProperties = {
  display: "flex",
  gap: 10,
  alignItems: "flex-start",
  fontSize: 13,
  fontWeight: 500,
  color: "#334155",
};
const themeCard: React.CSSProperties = {
  marginTop: 16,
  display: "flex",
  gap: 12,
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  background: "#fff",
  border: "1px solid #e4e8f0",
  borderRadius: 14,
  padding: "14px 16px",
};
const themeBtnOff: React.CSSProperties = {
  padding: "10px 18px",
  borderRadius: 10,
  border: "1px solid #d7dde8",
  background: "#fff",
  color: "#0f172a",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 14,
};
const themeBtnOn: React.CSSProperties = {
  ...themeBtnOff,
  border: "1px solid transparent",
  background: "linear-gradient(90deg,#2f7dff 0%,#8b5cf6 100%)",
  color: "#fff",
};
const badgeAmber: React.CSSProperties = {
  background: "#fef3c7",
  color: "#b45309",
  borderRadius: 6,
  padding: "2px 6px",
  fontSize: 10,
  fontWeight: 800,
  letterSpacing: 0.4,
};
const savedBar: React.CSSProperties = {
  marginTop: 14,
  padding: "10px 14px",
  background: "#dcfce7",
  color: "#15803d",
  border: "1px solid #bbf7d0",
  borderRadius: 10,
  fontSize: 14,
};
const errorBar: React.CSSProperties = {
  marginTop: 10,
  padding: "10px 14px",
  background: "#fee2e2",
  color: "#b91c1c",
  border: "1px solid #fecaca",
  borderRadius: 10,
  fontSize: 13,
};
const lbl: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  fontSize: 13,
  fontWeight: 600,
  color: "#334155",
};
const grid2: React.CSSProperties = {
  display: "grid",
  gap: 14,
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
};
const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(15,23,42,.45)",
  display: "grid",
  placeItems: "center",
  padding: 16,
  zIndex: 50,
};
const modal: React.CSSProperties = {
  width: "min(700px, 96vw)",
  maxHeight: "90vh",
  overflowY: "auto",
  background: "#fff",
  borderRadius: 18,
  padding: 22,
  display: "grid",
  gap: 14,
  boxShadow: "0 30px 70px rgba(15,23,42,.25)",
};
const closeBtn: React.CSSProperties = {
  border: "none",
  background: "transparent",
  fontSize: 18,
  color: "#94a3b8",
  cursor: "pointer",
};
const checkRow: React.CSSProperties = {
  display: "flex",
  gap: 10,
  alignItems: "flex-start",
  border: "1px solid",
  borderRadius: 10,
  padding: "10px 12px",
  fontSize: 12.5,
  fontWeight: 500,
  color: "#334155",
};
