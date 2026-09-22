import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_APPS,
  DEFAULT_TOP3,
  TELEGRAM,
  OVERRIDES_KEY,
  TOP3_OVERRIDES_KEY,
  loadOverrides,
  saveOverrides,
  loadAddedApps,
  saveAddedApps,
  loadOrder,
  saveOrder,
  applyAppOverrides,
  normalizeWebUrl,
  isDirectDownloadUrl,
  type Overrides,
  type App,
  type Tag,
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
const ADMIN_PASSWORD = "yono-admin"; // change locally then save; edits stay in this browser
const EMPTY_APP: App = { name: "", img: "", url: "", bonusLow: 100, bonusHigh: 500, min: 100 };

function isWebUrl(value: string) {
  return Boolean(normalizeWebUrl(value));
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file"));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Image must be smaller than 8 MB"));
      return;
    }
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
        if (!context) {
          reject(new Error("Could not process this image"));
          return;
        }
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
      <div style={wrap}>
        <div style={card}>
          <h1 style={{ margin: 0, fontFamily: "Bebas Neue, sans-serif", fontSize: 32, letterSpacing: 1 }}>Admin Login</h1>
          <p style={{ color: "#94a3b8", marginTop: 8 }}>Enter the admin password to edit app names and download URLs.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pw === ADMIN_PASSWORD) {
                sessionStorage.setItem(PASS_KEY, "1");
                setOk(true);
                setErr("");
              } else {
                setErr("Incorrect password");
              }
            }}
            style={{ display: "flex", gap: 8, marginTop: 16 }}
          >
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Password"
              autoFocus
              style={input}
            />
            <button type="submit" style={btnPrimary}>Enter</button>
          </form>
          {err && <p style={{ color: "#f87171", marginTop: 12 }}>{err}</p>}
          <p style={{ color: "#64748b", marginTop: 20, fontSize: 12 }}>
            Edits are stored in this browser only (localStorage). To change the password, edit <code>ADMIN_PASSWORD</code> in <code>src/routes/admin.tsx</code>.
          </p>
        </div>
      </div>
    );
  }

  return <AdminPanel onLogout={() => { sessionStorage.removeItem(PASS_KEY); setOk(false); }} />;
}

function AdminPanel({ onLogout }: { onLogout: () => void }) {
  const [appOv, setAppOv] = useState<Overrides>({});
  const [top3Ov, setTop3Ov] = useState<Overrides>({});
  const [q, setQ] = useState("");
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState<App[]>([]);
  const [form, setForm] = useState<App>(EMPTY_APP);
  const [formErr, setFormErr] = useState("");
  const [saveErr, setSaveErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [order, setOrder] = useState<string[]>([]);

  useEffect(() => {
    setAppOv(loadOverrides(OVERRIDES_KEY));
    setTop3Ov(loadOverrides(TOP3_OVERRIDES_KEY));
    setAdded(loadAddedApps());
    setOrder(loadOrder());
  }, []);

  // Combined list: added apps first, then defaults; then reorder + overrides applied
  const combined = useMemo(() => {
    const merged = [...added, ...DEFAULT_APPS];
    const withOv = applyAppOverrides(merged, appOv);
    // reorder by saved order; unknowns append
    if (!order.length) return withOv;
    const map = new Map(withOv.map((a) => [a.name, a]));
    const seen = new Set<string>();
    const res: App[] = [];
    for (const n of order) { const a = map.get(n); if (a && !seen.has(n)) { res.push(a); seen.add(n); } }
    for (const a of withOv) if (!seen.has(a.name)) res.push(a);
    return res;
  }, [added, appOv, order]);

  const filteredApps = useMemo(() => {
    const s = q.toLowerCase().trim();
    return s ? combined.filter((a) => a.name.toLowerCase().includes(s)) : combined;
  }, [q, combined]);

  const flash = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  };

  const addApp = () => {
    setFormErr("");
    if (!form.name.trim()) { setFormErr("Name is required"); return; }
    if (form.img.trim() && !form.img.startsWith("data:image/") && !isWebUrl(form.img.trim())) { setFormErr("Enter a valid image URL"); return; }
    if (!form.url?.trim()) { setFormErr("Download URL is required"); return; }
    const downloadUrl = normalizeWebUrl(form.url);
    if (!downloadUrl || !isDirectDownloadUrl(downloadUrl)) { setFormErr("Enter a direct app download URL, not a Telegram link"); return; }
    const all = [...added, ...DEFAULT_APPS];
    if (all.some((a) => a.name.toLowerCase() === form.name.trim().toLowerCase())) {
      setFormErr("An app with this name already exists");
      return;
    }
    const newApp: App = {
      ...form,
      name: form.name.trim(),
      img: form.img.trim() || "/logo.jpg",
      url: downloadUrl,
      bonusLow: Number(form.bonusLow) || 0,
      bonusHigh: Number(form.bonusHigh) || 0,
      min: Number(form.min) || 100,
      tag: form.tag || undefined,
      category: form.tag === "new" ? "new" : undefined,
    };
    const next = [newApp, ...added];
    if (!saveAddedApps(next)) {
      setFormErr("Could not save. The browser storage is full; try a smaller image.");
      return;
    }
    setAdded(next);
    setForm(EMPTY_APP);
    flash();
  };

  const uploadFormImage = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setFormErr("");
    try {
      const img = await compressImage(file);
      setForm((current) => ({ ...current, img }));
    } catch (error) {
      setFormErr(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const updateAdded = (index: number, patch: Partial<App>) => {
    const next = added.map((app, appIndex) => appIndex === index ? { ...app, ...patch } : app);
    if (!saveAddedApps(next)) {
      setFormErr("Could not save. The browser storage is full.");
      return;
    }
    setAdded(next);
    flash();
  };

  const uploadAddedImage = async (index: number, file?: File) => {
    if (!file) return;
    setFormErr("");
    try {
      updateAdded(index, { img: await compressImage(file) });
    } catch (error) {
      setFormErr(error instanceof Error ? error.message : "Image upload failed");
    }
  };

  const removeAdded = (name: string) => {
    if (!confirm(`Remove "${name}"?`)) return;
    const next = added.filter((a) => a.name !== name);
    if (!saveAddedApps(next)) {
      setFormErr("Could not update browser storage.");
      return;
    }
    setAdded(next);
    flash();
  };

  const updateApp = (origName: string, patch: Partial<App>) => {
    setAppOv((prev) => {
      const next = { ...prev, [origName]: { ...prev[origName], ...patch } };
      if (!saveOverrides(OVERRIDES_KEY, next)) {
        setSaveErr("Save failed. Browser storage is full—remove a large uploaded photo and try again.");
        return prev;
      }
      setSaveErr("");
      flash();
      return next;
    });
  };

  const saveDownloadUrl = (origName: string, value: string) => {
    const normalized = normalizeWebUrl(value);
    if (!normalized) {
      setSaveErr("Please enter a valid download link, for example https://example.com/app.apk");
      return;
    }
    updateApp(origName, { url: normalized });
  };

  const getOverrideKey = (app: App) => {
    const matchingKey = Object.keys(appOv).find((key) => {
      const original = [...added, ...DEFAULT_APPS].find((item) => item.name === key);
      if (!original) return false;
      return applyAppOverrides([original], appOv)[0]?.name === app.name;
    });
    return matchingKey ?? app.name;
  };

  const uploadAppImage = async (origName: string, file?: File) => {
    if (!file) return;
    try {
      const img = await compressImage(file);
      updateApp(origName, { img });
    } catch (error) {
      setFormErr(error instanceof Error ? error.message : "Image upload failed");
    }
  };

  // Reorder by setting position (1-based). origName -> new position among combined list
  const setPosition = (origName: string, pos: number) => {
    const names = combined.map((a) => a.name);
    const from = names.indexOf(origName);
    if (from === -1) return;
    const target = Math.max(0, Math.min(names.length - 1, pos - 1));
    if (from === target) return;
    const next = names.slice();
    next.splice(from, 1);
    next.splice(target, 0, origName);
    saveOrder(next);
    setOrder(next);
    flash();
  };
  const move = (origName: string, delta: number) => {
    const names = combined.map((a) => a.name);
    const from = names.indexOf(origName);
    if (from === -1) return;
    setPosition(origName, from + 1 + delta);
  };
  const updateTop3 = (origName: string, field: "name" | "url", val: string) => {
    setTop3Ov((prev) => {
      const next = { ...prev, [origName]: { ...prev[origName], [field]: val } };
      if (!saveOverrides(TOP3_OVERRIDES_KEY, next)) {
        setSaveErr("Save failed. Browser storage is full—remove a large uploaded photo and try again.");
        return prev;
      }
      setSaveErr("");
      flash();
      return next;
    });
  };
  const resetOne = (origName: string, which: "app" | "top3") => {
    if (which === "app") {
      setAppOv((prev) => {
        const next = { ...prev };
        delete next[origName];
        saveOverrides(OVERRIDES_KEY, next);
        flash();
        return next;
      });
    } else {
      setTop3Ov((prev) => {
        const next = { ...prev };
        delete next[origName];
        saveOverrides(TOP3_OVERRIDES_KEY, next);
        flash();
        return next;
      });
    }
  };
  const resetAll = () => {
    if (!confirm("Reset all overrides to defaults?")) return;
    setAppOv({});
    setTop3Ov({});
    setOrder([]);
    saveOverrides(OVERRIDES_KEY, {});
    saveOverrides(TOP3_OVERRIDES_KEY, {});
    saveOrder([]);
    flash();
  };

  return (
    <div style={wrap}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: "Bebas Neue, sans-serif", fontSize: 40, letterSpacing: 1 }}>Admin Panel</h1>
            <p style={{ color: "#94a3b8", margin: "4px 0 0" }}>Update each app's display name and download URL. Changes save instantly to this browser.</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a href="/" style={btnGhost}>← View site</a>
            <button onClick={resetAll} style={btnDanger}>Reset all</button>
            <button onClick={onLogout} style={btnGhost}>Log out</button>
          </div>
        </div>

        {saved && <div style={savedBar}>✓ Saved</div>}
        {saveErr && <div style={errorBar}>{saveErr}</div>}

        <h2 style={sectionTitle}>➕ Add New App</h2>
        <form onSubmit={(event) => { event.preventDefault(); addApp(); }} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 16, display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
            <label style={lbl}>Name<input style={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="App name" /></label>
            <label style={lbl}>Image URL (optional if uploading)<input style={input} value={form.img.startsWith("data:image/") ? "" : form.img} onChange={(e) => setForm({ ...form, img: e.target.value })} placeholder="https://example.com/logo.png" /></label>
            <label style={lbl}>Direct Download URL *<input type="text" inputMode="url" style={input} value={form.url ?? ""} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="example.com/app.apk" /></label>
            <label style={lbl}>Tag
              <select style={input} value={form.tag ?? ""} onChange={(e) => setForm({ ...form, tag: (e.target.value || undefined) as Tag | undefined })}>
                <option value="">None</option>
                <option value="new">NEW</option>
                <option value="top">TOP</option>
                <option value="vip">VIP</option>
                <option value="hot">HOT</option>
                <option value="hb">HIGH BONUS</option>
                <option value="verified">VERIFIED</option>
              </select>
            </label>
            <label style={lbl}>Bonus Low (₹)<input type="number" style={input} value={form.bonusLow} onChange={(e) => setForm({ ...form, bonusLow: Number(e.target.value) })} /></label>
            <label style={lbl}>Bonus High (₹)<input type="number" style={input} value={form.bonusHigh} onChange={(e) => setForm({ ...form, bonusHigh: Number(e.target.value) })} /></label>
            <label style={lbl}>Min. Withdrawal (₹)<input type="number" style={input} value={form.min} onChange={(e) => setForm({ ...form, min: Number(e.target.value) })} /></label>
          </div>
          <div style={uploadBox}>
            {form.img ? <img key={form.img} src={form.img} alt="App logo preview" style={{ ...thumb, width: 72, height: 72 }} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} /> : <div style={uploadPlaceholder}>No image</div>}
            <label style={uploadButton}>
              {uploading ? "Processing…" : "Upload image"}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} onChange={(e) => void uploadFormImage(e.target.files?.[0])} style={{ display: "none" }} />
            </label>
            <span style={{ color: "#94a3b8", fontSize: 12 }}>PNG, JPG or WebP · automatically optimized</span>
          </div>
          {formErr && <div style={{ color: "#f87171", fontSize: 13 }}>{formErr}</div>}
          <div><button type="submit" style={btnPrimary}>Add App</button></div>
        </form>

        {added.length > 0 && (
          <>
            <h2 style={sectionTitle}>Added Apps ({added.length})</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {added.map((a, index) => (
                <div key={index} style={row}>
                  <img src={a.img} alt={a.name} style={thumb} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                  <div style={{ flex: 1, minWidth: 240, display: "grid", gap: 8 }}>
                    <input aria-label={`${a.name} name`} style={input} value={a.name} onChange={(e) => updateAdded(index, { name: e.target.value })} />
                    <input aria-label={`${a.name} image URL`} style={input} value={a.img.startsWith("data:image/") ? "Uploaded image" : a.img} onFocus={(e) => { if (a.img.startsWith("data:image/")) e.currentTarget.select(); }} onChange={(e) => updateAdded(index, { img: e.target.value === "Uploaded image" ? a.img : e.target.value })} />
                    <input aria-label={`${a.name} download URL`} type="text" inputMode="url" style={input} value={a.url ?? ""} onChange={(e) => updateAdded(index, { url: e.target.value })} onBlur={(e) => { const url = normalizeWebUrl(e.target.value); if (url) updateAdded(index, { url }); }} placeholder="Direct download URL" />
                    <div style={{ color: "#94a3b8", fontSize: 12 }}>₹{a.bonusLow}-{a.bonusHigh} · Min ₹{a.min} {a.tag ? `· ${a.tag.toUpperCase()}` : ""}</div>
                  </div>
                  <label style={btnGhost}>Upload photo<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => void uploadAddedImage(index, e.target.files?.[0])} style={{ display: "none" }} /></label>
                  {isDirectDownloadUrl(a.url) ? <a href={normalizeWebUrl(a.url)} target="_blank" rel="noopener noreferrer" style={btnPrimary}>Test download</a> : <span style={invalidBadge}>Direct URL required</span>}
                  <button style={btnDanger} onClick={() => removeAdded(a.name)}>Delete</button>
                </div>
              ))}
            </div>
          </>
        )}

        <h2 style={sectionTitle}>Top 3 Apps</h2>
        <div style={{ display: "grid", gap: 10 }}>
          {DEFAULT_TOP3.map((t) => {
            const ov = top3Ov[t.name] || {};
            const dirty = ov.name || ov.url;
            return (
              <div key={t.name} style={row}>
                <img src={t.img} alt={t.name} style={thumb} />
                <div style={{ minWidth: 120, color: "#94a3b8", fontSize: 12 }}>
                  <div style={{ color: "#e2e8f0", fontWeight: 600 }}>#{t.rank}</div>
                  <div>Original: {t.name}</div>
                </div>
                <input style={input} placeholder={t.name} value={ov.name ?? ""} onChange={(e) => updateTop3(t.name, "name", e.target.value)} />
                <input type="text" inputMode="url" style={input} placeholder="Direct download URL" value={ov.url ?? (t.url === TELEGRAM ? "" : t.url)} onChange={(e) => updateTop3(t.name, "url", e.target.value)} onBlur={(e) => { const url = normalizeWebUrl(e.target.value); if (url) updateTop3(t.name, "url", url); }} />
                <button style={dirty ? btnGhost : btnDisabled} disabled={!dirty} onClick={() => resetOne(t.name, "top3")}>Reset</button>
              </div>
            );
          })}
        </div>

        <h2 style={sectionTitle}>All Apps ({combined.length}) — edits auto-save</h2>
        <input
          style={{ ...input, marginBottom: 12, maxWidth: 320 }}
          placeholder="Search apps..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div style={{ display: "grid", gap: 10 }}>
          {filteredApps.map((a) => {
            const overrideKey = getOverrideKey(a);
            const ov = appOv[overrideKey] || {};
            const dirty = Boolean(ov.name || ov.url || ov.img || ov.tag !== undefined || ov.bonusLow !== undefined || ov.bonusHigh !== undefined || ov.min !== undefined);
            const pos = combined.findIndex((x) => x.name === a.name) + 1;
            return (
              <div key={a.name} style={{ ...row, alignItems: "flex-start" }}>
                <img src={a.img} alt={a.name} style={thumb} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center", minWidth: 76 }}>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button style={btnGhost} onClick={() => move(a.name, -1)} title="Move up">▲</button>
                    <button style={btnGhost} onClick={() => move(a.name, 1)} title="Move down">▼</button>
                  </div>
                  <input aria-label="Position" type="number" min={1} max={combined.length} style={{ ...input, minWidth: 60, width: 70, textAlign: "center" }} value={pos}
                    onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= 1) setPosition(a.name, n); }} />
                  <div style={{ color: "#64748b", fontSize: 11 }}>Position</div>
                </div>
                <div style={{ flex: 1, minWidth: 260, display: "grid", gap: 6 }}>
                   <input aria-label="Name" style={input} value={ov.name ?? a.name} onChange={(e) => updateApp(overrideKey, { name: e.target.value })} />
                  <input aria-label="Image URL" style={input} placeholder="Image URL or upload below" value={(ov.img ?? a.img).startsWith("data:image/") ? "Uploaded image" : (ov.img ?? a.img)}
                    onFocus={(e) => { if ((ov.img ?? a.img).startsWith("data:image/")) e.currentTarget.select(); }}
                     onChange={(e) => { const v = e.target.value; if (v !== "Uploaded image") updateApp(overrideKey, { img: v }); }} />
                  <input aria-label="Download URL" type="text" inputMode="url" style={input} placeholder="Direct download URL (example.com/app.apk)"
                    value={ov.url ?? (a.url === TELEGRAM ? "" : a.url ?? "")}
                      onChange={(e) => updateApp(overrideKey, { url: e.target.value })}
                      onBlur={(e) => saveDownloadUrl(overrideKey, e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); saveDownloadUrl(overrideKey, e.currentTarget.value); e.currentTarget.blur(); } }} />
                  <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))" }}>
                     <label style={lbl}>Bonus Low ₹<input type="number" style={input} value={ov.bonusLow ?? a.bonusLow} onChange={(e) => updateApp(overrideKey, { bonusLow: Number(e.target.value) })} /></label>
                     <label style={lbl}>Bonus High ₹<input type="number" style={input} value={ov.bonusHigh ?? a.bonusHigh} onChange={(e) => updateApp(overrideKey, { bonusHigh: Number(e.target.value) })} /></label>
                     <label style={lbl}>Min ₹<input type="number" style={input} value={ov.min ?? a.min} onChange={(e) => updateApp(overrideKey, { min: Number(e.target.value) })} /></label>
                    <label style={lbl}>Tag
                       <select style={input} value={(ov.tag ?? a.tag) ?? ""} onChange={(e) => updateApp(overrideKey, { tag: (e.target.value || undefined) as Tag | undefined })}>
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
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                   <label style={btnGhost}>Upload photo<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => void uploadAppImage(overrideKey, e.target.files?.[0])} style={{ display: "none" }} /></label>
                  {isDirectDownloadUrl(ov.url ?? a.url) ? <a href={normalizeWebUrl(ov.url ?? a.url ?? "")} target="_blank" rel="noopener noreferrer" style={btnPrimary}>Test</a> : <span style={invalidBadge}>URL?</span>}
                   <button style={dirty ? btnGhost : btnDisabled} disabled={!dirty} onClick={() => resetOne(overrideKey, "app")}>Reset</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const wrap: React.CSSProperties = { minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", padding: "40px 20px", fontFamily: "Poppins, system-ui, sans-serif" };
const card: React.CSSProperties = { maxWidth: 440, margin: "60px auto", background: "#1e293b", padding: 32, borderRadius: 16, border: "1px solid #334155" };
const input: React.CSSProperties = { flex: 1, minWidth: 160, padding: "10px 12px", borderRadius: 8, border: "1px solid #334155", background: "#0f172a", color: "#e2e8f0", fontSize: 14 };
const btnPrimary: React.CSSProperties = { padding: "10px 18px", borderRadius: 8, border: "none", background: "#eab308", color: "#0f172a", fontWeight: 700, cursor: "pointer" };
const btnGhost: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "1px solid #334155", background: "transparent", color: "#e2e8f0", cursor: "pointer", textDecoration: "none", display: "inline-block", fontSize: 13 };
const btnDisabled: React.CSSProperties = { ...btnGhost, opacity: 0.35, cursor: "not-allowed" };
const btnDanger: React.CSSProperties = { padding: "8px 14px", borderRadius: 8, border: "1px solid #7f1d1d", background: "#450a0a", color: "#fecaca", cursor: "pointer", fontSize: 13 };
const row: React.CSSProperties = { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: 10 };
const thumb: React.CSSProperties = { width: 44, height: 44, borderRadius: 8, objectFit: "cover", background: "#0f172a" };
const sectionTitle: React.CSSProperties = { fontFamily: "Bebas Neue, sans-serif", fontSize: 28, letterSpacing: 1, marginTop: 32, marginBottom: 12 };
const savedBar: React.CSSProperties = { marginTop: 16, padding: "10px 14px", background: "#052e16", color: "#86efac", border: "1px solid #14532d", borderRadius: 8, fontSize: 14 };
const errorBar: React.CSSProperties = { marginTop: 16, padding: "10px 14px", background: "#450a0a", color: "#fecaca", border: "1px solid #7f1d1d", borderRadius: 8, fontSize: 14 };
const lbl: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#94a3b8" };
const uploadBox: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", padding: 12, border: "1px dashed #475569", borderRadius: 8, background: "#0f172a" };
const uploadPlaceholder: React.CSSProperties = { width: 72, height: 72, display: "grid", placeItems: "center", borderRadius: 8, background: "#1e293b", color: "#64748b", fontSize: 11 };
const uploadButton: React.CSSProperties = { ...btnPrimary, display: "inline-block" };
const invalidBadge: React.CSSProperties = { padding: "8px 10px", borderRadius: 8, background: "#450a0a", color: "#fecaca", fontSize: 12 };