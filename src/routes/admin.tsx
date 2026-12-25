import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { getAdminAppSettings, saveAppSettings } from "@/lib/apps-settings.functions";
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
} from "@/lib/apps-data";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Admin — Yono Games Empire" },
    { name: "description", content: "Manage Yono Games Empire app listings and download links." },
    { property: "og:title", content: "Admin — Yono Games Empire" },
    { property: "og:description", content: "Manage Yono Games Empire app listings and download links." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Admin,
});

const PASS_KEY = "yge_admin_ok";
const ADMIN_PASSWORD = "yono-admin";

const EMPTY_APP: App = { name: "", img: "", url: "", bonusLow: 0, bonusHigh: 0, min: 0, genre: "Casual", desc: "", approvedFreeToPlay: false };

function isWebUrl(value: string) {
  return Boolean(normalizeWebUrl(value));
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please select an image file"));
    if (file.size > 8 * 1024 * 1024) return reject(new Error("Image must be smaller than 8 MB"));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read this image"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("This image format is not supported"));
      image.onload = () => {
        const maxSide = 512;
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

  useEffect(() => { setOk(sessionStorage.getItem(PASS_KEY) === "1"); }, []);

  if (!ok) {
    return (
      <div style={{ ...page, display: "grid", placeItems: "center" }}>
        <div style={loginCard}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f172a" }}>Admin Login</h1>
          <p style={{ color: "#64748b", marginTop: 8, fontSize: 14 }}>Enter the admin password to manage apps.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pw === ADMIN_PASSWORD) { sessionStorage.setItem(PASS_KEY, "1"); setOk(true); setErr(""); }
              else setErr("Incorrect password");
            }}
            style={{ display: "flex", gap: 8, marginTop: 18 }}
          >
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" autoFocus style={input} />
            <button type="submit" style={btnPrimary}>Enter</button>
          </form>
          {err && <p style={{ color: "#dc2626", marginTop: 12, fontSize: 13 }}>{err}</p>}
        </div>
      </div>
    );
  }

  return <AdminPanel onLogout={() => { sessionStorage.removeItem(PASS_KEY); setOk(false); }} />;
}

type EditState = { origName: string | null; addedIndex: number | null; draft: App };

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const getCloudSettings = useServerFn(getAdminAppSettings);
  const saveCloudSettings = useServerFn(saveAppSettings);
  const [appOv, setAppOv] = useState<Overrides>({});
  const [q, setQ] = useState("");
  const [saved, setSaved] = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [added, setAdded] = useState<App[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [cardTheme, setCardTheme] = useState<"photo" | "classic">("photo");
  const [edit, setEdit] = useState<EditState | null>(null);
  const [modalErr, setModalErr] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    void getCloudSettings({ data: { password: ADMIN_PASSWORD } }).then((settings) => {
      if (!active) return;
      setAppOv(settings.appOverrides);
      setAdded(settings.addedApps);
      setOrder(settings.appOrder);
      setCardTheme(settings.cardTheme);
      window.localStorage.setItem("yge_card_theme", settings.cardTheme);
      saveOverrides(OVERRIDES_KEY, settings.appOverrides);
      saveAddedApps(settings.addedApps);
      saveOrder(settings.appOrder);
    }).catch(() => {
      if (!active) return;
      setAppOv(loadOverrides(OVERRIDES_KEY));
      setAdded(loadAddedApps());
      setOrder(loadOrder());
      const savedTheme = window.localStorage.getItem("yge_card_theme");
      if (savedTheme === "photo" || savedTheme === "classic") setCardTheme(savedTheme);
    });
    return () => { active = false; };
  }, [getCloudSettings]);

  const persist = async (nextOv: Overrides, nextAdded: App[], nextOrder: string[], nextTheme: "photo" | "classic" = cardTheme) => {
    try {
      await saveCloudSettings({ data: {
        password: ADMIN_PASSWORD,
        settings: { appOverrides: nextOv, addedApps: nextAdded, appOrder: nextOrder, cardTheme: nextTheme },
      } });
      saveOverrides(OVERRIDES_KEY, nextOv);
      saveAddedApps(nextAdded);
      saveOrder(nextOrder);
      window.localStorage.setItem("yge_card_theme", nextTheme);
      window.dispatchEvent(new CustomEvent("yge:overrides-changed"));
      return true;
    } catch (error) {
      setSaveErr(error instanceof Error ? error.message : "Save failed. Please try again.");
      return false;
    }
  };

  const chooseCardTheme = async (nextTheme: "photo" | "classic") => {
    if (nextTheme === cardTheme) return;
    setSaveErr("");
    if (!await persist(appOv, added, order, nextTheme)) return;
    setCardTheme(nextTheme);
    flash();
  };

  const combined = useMemo(() => {
    const withOv = applyAppOverrides([...added, ...DEFAULT_APPS], appOv);
    if (!order.length) return withOv;
    const map = new Map(withOv.map((a) => [a.name, a]));
    const seen = new Set<string>();
    const res: App[] = [];
    for (const n of order) { const a = map.get(n); if (a && !seen.has(n)) { res.push(a); seen.add(n); } }
    for (const a of withOv) if (!seen.has(a.name)) res.push(a);
    return res;
  }, [added, appOv, order]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    return s ? combined.filter((a) => a.name.toLowerCase().includes(s)) : combined;
  }, [q, combined]);

  const flash = () => { setSaved(true); window.setTimeout(() => setSaved(false), 1400); };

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
    if (!await persist(appOv, added, next)) return;
    setOrder(next);
    flash();
  };
  const move = (name: string, delta: number) => {
    const from = combined.findIndex((a) => a.name === name);
    if (from !== -1) void setPosition(name, from + 1 + delta);
  };

  const openNew = () => { setModalErr(""); setEdit({ origName: null, addedIndex: null, draft: { ...EMPTY_APP } }); };
  const openEdit = (app: App) => {
    setModalErr("");
    setEdit({ origName: getOverrideKey(app), addedIndex: addedIndexOf(app), draft: { ...app, approvedFreeToPlay: app.approvedFreeToPlay === true && Boolean(app.freeToPlayConfirmedAt), url: app.url === TELEGRAM ? "" : app.url ?? "" } });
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

  const saveModal = async () => {
    if (!edit) return;
    const d = edit.draft;
    const name = d.name.trim();
    if (!name) { setModalErr("Name is required"); return; }
    if (d.img.trim() && !d.img.startsWith("data:image/") && !isWebUrl(d.img)) { setModalErr("Enter a valid image URL"); return; }
    const url = d.url?.trim() ? normalizeWebUrl(d.url) : undefined;
    if (d.url?.trim() && !url) { setModalErr("Enter a valid download URL, e.g. example.com/app.apk"); return; }

    const patch: Partial<App> = {
      name,
      img: d.img.trim() || "/logo.jpg",
      url,
      tag: d.tag || undefined,
      genre: d.genre,
      desc: d.desc?.trim() || undefined,
      section: d.section,
      approvedFreeToPlay: d.approvedFreeToPlay === true,
      freeToPlayConfirmedAt: d.approvedFreeToPlay === true ? new Date().toISOString() : undefined,
    };

    if (edit.origName === null) {
      const all = [...added, ...DEFAULT_APPS];
      if (all.some((a) => a.name.toLowerCase() === name.toLowerCase())) { setModalErr("An app with this name already exists"); return; }
      const next = [{ ...EMPTY_APP, ...patch } as App, ...added];
      if (!await persist(appOv, next, order)) { setModalErr("Could not save the new app. Please try again."); return; }
      setAdded(next);
    } else if (edit.addedIndex !== null && edit.addedIndex >= 0) {
      const next = added.map((a, i) => (i === edit.addedIndex ? { ...a, ...patch } : a));
      if (!await persist(appOv, next, order)) { setModalErr("Could not save these changes. Please try again."); return; }
      setAdded(next);
    } else {
      const key = edit.origName;
      const nextOv = { ...appOv, [key]: { ...appOv[key], ...patch } };
      if (!await persist(nextOv, added, order)) { setModalErr("Could not save these changes. Please try again."); return; }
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
      if (!await persist(appOv, next, order.filter((name) => name !== app.name))) return;
      setAdded(next);
    } else {
      if (!confirm(`Reset "${app.name}" to its default values?`)) return;
      const key = getOverrideKey(app);
      const next = { ...appOv };
      delete next[key];
      if (!await persist(next, added, order)) return;
      setAppOv(next);
    }
    flash();
  };

  return (
    <div style={page}>
      <div style={topbar}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src="/logo.jpg" alt="" style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover" }} />
          <div>
            <div style={{ fontWeight: 800, color: "#fff", letterSpacing: .3 }}>ONLY YONO APP</div>
            <div style={{ fontSize: 11, color: "#c7d2fe" }}>Admin Dashboard</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a href="/" style={btnGhostLight}>View site</a>
          <button onClick={onLogout} style={btnGhostLight}>Log out</button>
        </div>
      </div>

      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "20px 16px 60px" }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f172a" }}>Games ({combined.length})</h1>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13 }}>Manage game details and approve only eligible free-to-play listings.</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input style={{ ...input, minWidth: 200 }} placeholder="Search apps…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button style={btnPrimary} onClick={openNew}>+ Add New Game</button>
          </div>
        </div>

        {saved && <div style={savedBar}>✓ Saved</div>}
        {saveErr && <div style={errorBar}>{saveErr}</div>}

        <section style={{ ...tableCard, padding: 18 }} aria-labelledby="layout-setting-title">
          <div style={{ marginBottom: 12 }}>
          <h2 id="layout-setting-title" style={{ margin: 0, color: "#0f172a", fontSize: 17, fontWeight: 800 }}>Public game-card layout</h2>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13 }}>Choose the layout every visitor sees. You can switch it with one click.</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {(["photo", "classic"] as const).map((theme) => {
              const selected = cardTheme === theme;
              return <button key={theme} type="button" aria-pressed={selected} onClick={() => void chooseCardTheme(theme)} style={{ ...btnSoft, display: "grid", gap: 3, minWidth: 180, textAlign: "left", background: selected ? "linear-gradient(100deg,#2f7dff,#8b5cf6)" : "#fff", borderColor: selected ? "transparent" : "#d7dde8", color: selected ? "#fff" : "#0f172a" }}>
                <strong>{theme === "photo" ? "Three-column grid" : "Compact single-line rows"}</strong>
                <span style={{ fontSize: 12, opacity: .8 }}>{selected ? "Currently shown on the site" : "Click to switch site layout"}</span>
              </button>;
            })}
          </div>
        </section>

        <div style={tableCard}>
          <div style={{ ...trow, ...thead }}>
            <span>#</span><span>Game</span><span>Category</span><span>Public listing</span><span style={{ textAlign: "right" }}>Actions</span>
          </div>
          {filtered.map((a) => {
            const pos = combined.findIndex((x) => x.name === a.name) + 1;
            return (
              <div key={a.name} style={trow}>
                <div style={{ display: "grid", gap: 4, justifyItems: "center" }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button style={miniBtn} title="Move up" onClick={() => move(a.name, -1)}>▲</button>
                    <button style={miniBtn} title="Move down" onClick={() => move(a.name, 1)}>▼</button>
                  </div>
                  <input aria-label={`Position of ${a.name}`} type="number" min={1} value={pos} style={posInput}
                    onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= 1) void setPosition(a.name, n); }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <img src={a.img} alt="" style={thumb} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.name}</div>
                    <div style={{ color: "#6366f1", fontSize: 12 }}>/{slugify(a.name)}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gap: 4, justifyItems: "start" }}>
                  <span style={{ color: "#475569", fontSize: 13 }}>{a.genre ?? "Rummy"}</span>
                  {a.section === "upcoming" && <span style={badgeAmber}>UPCOMING</span>}
                </div>
                <span style={a.approvedFreeToPlay ? badgeGreen : badgeGray}>{a.approvedFreeToPlay ? "✓ Approved" : "Hidden until approved"}</span>
                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button style={btnLink} onClick={() => openEdit(a)}>Edit</button>
                   <button style={btnLinkDanger} onClick={() => void deleteApp(a)}>Delete</button>
                </div>
              </div>
            );
          })}
          {!filtered.length && <div style={{ padding: 24, color: "#64748b", fontSize: 14 }}>No apps match this search.</div>}
        </div>
      </div>

      {edit && (
        <div style={overlay} onClick={(e) => { if (e.target === e.currentTarget) setEdit(null); }}>
          <div style={modal} role="dialog" aria-modal="true" aria-label="Edit app">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>{edit.origName === null ? "Add New Game" : "Edit Game"}</h2>
              <button style={closeBtn} aria-label="Close" onClick={() => setEdit(null)}>✕</button>
            </div>

            <div style={grid2}>
              <label style={lbl}>Name *
                <input style={input} value={edit.draft.name} onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, name: e.target.value } })} />
              </label>
              <label style={lbl}>Slug (URL) — auto from name
                <input style={{ ...input, background: "#f1f5f9", color: "#64748b" }} readOnly value={slugify(edit.draft.name)} />
              </label>
            </div>

            <div style={lbl}>Image *
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                {edit.draft.img
                  ? <img src={edit.draft.img} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover" }} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                  : <div style={{ width: 56, height: 56, borderRadius: 12, background: "#f1f5f9", display: "grid", placeItems: "center", color: "#94a3b8", fontSize: 11 }}>No image</div>}
                <label style={btnSoft}>
                  {uploading ? "Processing…" : edit.draft.img ? "Replace image" : "Upload image"}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} style={{ display: "none" }} onChange={(e) => void uploadModalImage(e.target.files?.[0])} />
                </label>
              </div>
              <input style={input} placeholder="https://example.com/logo.png"
                value={edit.draft.img.startsWith("data:image/") ? "Uploaded image" : edit.draft.img}
                onFocus={(e) => { if (edit.draft.img.startsWith("data:image/")) e.currentTarget.select(); }}
                onChange={(e) => { const v = e.target.value; if (v !== "Uploaded image") setEdit({ ...edit, draft: { ...edit.draft, img: v } }); }} />
            </div>

            <div style={grid2}>
              <label style={lbl}>Category
                <select style={input} value={edit.draft.genre ?? "Casual"} onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, genre: e.target.value as Genre } })}>
                  <option>Arcade</option><option>Puzzle</option><option>Strategy</option><option>Casual</option><option>Board &amp; Card</option><option>Other</option>
                </select>
              </label>
              <label style={lbl}>Badge
                <select style={input} value={edit.draft.tag ?? ""} onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, tag: (e.target.value || undefined) as Tag | undefined } })}>
                  <option value="">None</option>
                  <option value="new">NEW</option>
                  <option value="top">TOP</option>
                  <option value="vip">VIP</option>
                  <option value="hot">HOT</option>
                  <option value="hb">HIGH BONUS</option>
                  <option value="verified">VERIFIED</option>
                </select>
              </label>
            </div>

            <label style={lbl}>Game page or destination URL
              <input type="text" inputMode="url" style={input} placeholder="https://example.com/game"
                value={edit.draft.url ?? ""} onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, url: e.target.value } })} />
              <span style={{ color: "#6366f1", fontSize: 12 }}>Add a destination only when it is appropriate for this free-to-play listing.</span>
            </label>

            <label style={lbl}>Description
              <textarea style={{ ...input, minHeight: 92, resize: "vertical" }} placeholder={`Write a short description for ${edit.draft.name || "this app"}…`}
                value={edit.draft.desc ?? ""} onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, desc: e.target.value } })} />
            </label>

            <div style={lbl}>Publishing eligibility
              <label style={{ ...checkRow, background: edit.draft.approvedFreeToPlay ? "#ecfdf5" : "#f8fafc", borderColor: edit.draft.approvedFreeToPlay ? "#86efac" : "#dbe2ea" }}>
                <input type="checkbox" checked={edit.draft.approvedFreeToPlay === true}
                  onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, approvedFreeToPlay: e.target.checked } })} />
                <span>I confirm this game is legal for its intended audience, age-appropriate, free to play, and has no betting, deposits, or cash rewards. Unchecked games stay hidden from the public directory.</span>
              </label>
            </div>

            <div style={lbl}>Section
              <label style={{ ...checkRow, background: "#fffbeb", borderColor: "#fde68a" }}>
                <input type="checkbox" checked={edit.draft.section === "upcoming"}
                  onChange={(e) => setEdit({ ...edit, draft: { ...edit.draft, section: e.target.checked ? "upcoming" : undefined } })} />
                <span>Mark as <strong>Upcoming App</strong> — appears in the "Upcoming Apps" section on the home page instead of the main list.</span>
              </label>
            </div>

            {modalErr && <div style={errorBar}>{modalErr}</div>}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
              <button style={btnSoft} onClick={() => setEdit(null)}>Cancel</button>
              <button style={btnPrimary} onClick={() => void saveModal()}>Save Game</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const page: React.CSSProperties = { minHeight: "100vh", background: "#f3f4f8", color: "#0f172a", fontFamily: "Poppins, system-ui, sans-serif" };
const topbar: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "12px 16px", background: "linear-gradient(90deg,#2f7dff 0%,#8b5cf6 100%)" };
const loginCard: React.CSSProperties = { width: "min(420px, 92vw)", background: "#fff", padding: 28, borderRadius: 16, border: "1px solid #e2e8f0", boxShadow: "0 18px 40px rgba(15,23,42,.08)" };
const input: React.CSSProperties = { width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 10, border: "1px solid #d7dde8", background: "#fff", color: "#0f172a", fontSize: 14, fontFamily: "inherit" };
const btnPrimary: React.CSSProperties = { padding: "10px 18px", borderRadius: 10, border: "none", background: "linear-gradient(90deg,#2f7dff 0%,#8b5cf6 100%)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 14, whiteSpace: "nowrap" };
const btnSoft: React.CSSProperties = { padding: "10px 16px", borderRadius: 10, border: "1px solid #d7dde8", background: "#fff", color: "#0f172a", fontWeight: 600, cursor: "pointer", fontSize: 14, display: "inline-block" };
const btnGhostLight: React.CSSProperties = { padding: "7px 14px", borderRadius: 999, border: "1px solid rgba(255,255,255,.55)", background: "rgba(255,255,255,.15)", color: "#fff", cursor: "pointer", fontSize: 13, textDecoration: "none" };
const btnLink: React.CSSProperties = { border: "none", background: "transparent", color: "#2f7dff", fontWeight: 700, cursor: "pointer", fontSize: 13 };
const btnLinkDanger: React.CSSProperties = { ...btnLink, color: "#dc2626" };
const miniBtn: React.CSSProperties = { border: "1px solid #d7dde8", background: "#fff", borderRadius: 6, width: 24, height: 20, cursor: "pointer", fontSize: 10, color: "#475569", lineHeight: 1 };
const posInput: React.CSSProperties = { width: 46, textAlign: "center", padding: "3px 4px", borderRadius: 6, border: "1px solid #d7dde8", fontSize: 12, color: "#475569" };
const tableCard: React.CSSProperties = { marginTop: 16, background: "#fff", border: "1px solid #e4e8f0", borderRadius: 14, overflow: "hidden" };
const trow: React.CSSProperties = { display: "grid", gridTemplateColumns: "64px minmax(160px,2fr) 130px 160px 130px", gap: 12, alignItems: "center", padding: "10px 14px", borderBottom: "1px solid #eef1f6" };
const thead: React.CSSProperties = { background: "#f8fafc", fontSize: 11, textTransform: "uppercase", letterSpacing: .6, color: "#94a3b8", fontWeight: 700 };
const thumb: React.CSSProperties = { width: 40, height: 40, borderRadius: 10, objectFit: "cover", background: "#f1f5f9", flexShrink: 0 };
const badgeGreen: React.CSSProperties = { background: "#dcfce7", color: "#15803d", borderRadius: 999, padding: "4px 10px", fontSize: 12, fontWeight: 700, justifySelf: "start" };
const badgeGray: React.CSSProperties = { background: "#f1f5f9", color: "#64748b", borderRadius: 999, padding: "4px 10px", fontSize: 12, fontWeight: 600, justifySelf: "start" };
const badgeBlue: React.CSSProperties = { background: "#e0edff", color: "#1d4ed8", borderRadius: 6, padding: "2px 6px", fontSize: 10, fontWeight: 800, letterSpacing: .4 };
const badgeAmber: React.CSSProperties = { background: "#fef3c7", color: "#b45309", borderRadius: 6, padding: "2px 6px", fontSize: 10, fontWeight: 800, letterSpacing: .4 };
const savedBar: React.CSSProperties = { marginTop: 14, padding: "10px 14px", background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0", borderRadius: 10, fontSize: 14 };
const errorBar: React.CSSProperties = { marginTop: 10, padding: "10px 14px", background: "#fee2e2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: 10, fontSize: 13 };
const lbl: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: "#334155" };
const grid2: React.CSSProperties = { display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" };
const overlay: React.CSSProperties = { position: "fixed", inset: 0, background: "rgba(15,23,42,.45)", display: "grid", placeItems: "center", padding: 16, zIndex: 50 };
const modal: React.CSSProperties = { width: "min(700px, 96vw)", maxHeight: "90vh", overflowY: "auto", background: "#fff", borderRadius: 18, padding: 22, display: "grid", gap: 14, boxShadow: "0 30px 70px rgba(15,23,42,.25)" };
const closeBtn: React.CSSProperties = { border: "none", background: "transparent", fontSize: 18, color: "#94a3b8", cursor: "pointer" };
const checkRow: React.CSSProperties = { display: "flex", gap: 10, alignItems: "flex-start", border: "1px solid", borderRadius: 10, padding: "10px 12px", fontSize: 12.5, fontWeight: 500, color: "#334155" };
