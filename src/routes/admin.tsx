import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_APPS,
  DEFAULT_TOP3,
  OVERRIDES_KEY,
  TOP3_OVERRIDES_KEY,
  loadOverrides,
  saveOverrides,
  loadAddedApps,
  saveAddedApps,
  type Overrides,
  type App,
  type Tag,
  TELEGRAM,
} from "@/lib/apps-data";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Yono Games Empire" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const PASS_KEY = "yge_admin_ok";
const ADMIN_PASSWORD = "yono-admin"; // change locally then save; edits stay in this browser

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
  const emptyForm: App = { name: "", img: "", url: TELEGRAM, bonusLow: 100, bonusHigh: 500, min: 100 };
  const [form, setForm] = useState<App>(emptyForm);
  const [formErr, setFormErr] = useState("");

  useEffect(() => {
    setAppOv(loadOverrides(OVERRIDES_KEY));
    setTop3Ov(loadOverrides(TOP3_OVERRIDES_KEY));
    setAdded(loadAddedApps());
  }, []);

  const filteredApps = useMemo(() => {
    const s = q.toLowerCase().trim();
    return s ? DEFAULT_APPS.filter((a) => a.name.toLowerCase().includes(s)) : DEFAULT_APPS;
  }, [q]);

  const flash = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1400);
  };

  const addApp = () => {
    setFormErr("");
    if (!form.name.trim()) { setFormErr("Name is required"); return; }
    if (!form.img.trim()) { setFormErr("Image URL is required"); return; }
    const all = [...added, ...DEFAULT_APPS];
    if (all.some((a) => a.name.toLowerCase() === form.name.trim().toLowerCase())) {
      setFormErr("An app with this name already exists");
      return;
    }
    const newApp: App = {
      ...form,
      name: form.name.trim(),
      img: form.img.trim(),
      url: form.url?.trim() || TELEGRAM,
      bonusLow: Number(form.bonusLow) || 0,
      bonusHigh: Number(form.bonusHigh) || 0,
      min: Number(form.min) || 100,
      tag: form.tag || undefined,
      category: form.tag === "new" ? "new" : undefined,
    };
    const next = [newApp, ...added];
    setAdded(next);
    saveAddedApps(next);
    setForm(emptyForm);
    flash();
  };

  const removeAdded = (name: string) => {
    if (!confirm(`Remove "${name}"?`)) return;
    const next = added.filter((a) => a.name !== name);
    setAdded(next);
    saveAddedApps(next);
    flash();
  };

  const updateApp = (origName: string, field: "name" | "url", val: string) => {
    setAppOv((prev) => {
      const next = { ...prev, [origName]: { ...prev[origName], [field]: val } };
      saveOverrides(OVERRIDES_KEY, next);
      flash();
      return next;
    });
  };
  const updateTop3 = (origName: string, field: "name" | "url", val: string) => {
    setTop3Ov((prev) => {
      const next = { ...prev, [origName]: { ...prev[origName], [field]: val } };
      saveOverrides(TOP3_OVERRIDES_KEY, next);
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
    saveOverrides(OVERRIDES_KEY, {});
    saveOverrides(TOP3_OVERRIDES_KEY, {});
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

        <h2 style={sectionTitle}>➕ Add New App</h2>
        <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 16, display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
            <label style={lbl}>Name<input style={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="App name" /></label>
            <label style={lbl}>Image URL<input style={input} value={form.img} onChange={(e) => setForm({ ...form, img: e.target.value })} placeholder="https://..." /></label>
            <label style={lbl}>Download URL<input style={input} value={form.url ?? ""} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></label>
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
          {form.img && <img src={form.img} alt="preview" style={{ ...thumb, width: 60, height: 60 }} onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")} />}
          {formErr && <div style={{ color: "#f87171", fontSize: 13 }}>{formErr}</div>}
          <div><button onClick={addApp} style={btnPrimary}>Add App</button></div>
        </div>

        {added.length > 0 && (
          <>
            <h2 style={sectionTitle}>Added Apps ({added.length})</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {added.map((a) => (
                <div key={a.name} style={row}>
                  <img src={a.img} alt={a.name} style={thumb} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                  <div style={{ flex: 1, minWidth: 160 }}>
                    <div style={{ color: "#e2e8f0", fontWeight: 600 }}>{a.name}</div>
                    <div style={{ color: "#94a3b8", fontSize: 12 }}>₹{a.bonusLow}-{a.bonusHigh} · Min ₹{a.min} {a.tag ? `· ${a.tag.toUpperCase()}` : ""}</div>
                    <div style={{ color: "#64748b", fontSize: 11, wordBreak: "break-all" }}>{a.url}</div>
                  </div>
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
                <input style={input} placeholder="Download URL" value={ov.url ?? ""} onChange={(e) => updateTop3(t.name, "url", e.target.value)} />
                <button style={dirty ? btnGhost : btnDisabled} disabled={!dirty} onClick={() => resetOne(t.name, "top3")}>Reset</button>
              </div>
            );
          })}
        </div>

        <h2 style={sectionTitle}>All Apps ({DEFAULT_APPS.length})</h2>
        <input
          style={{ ...input, marginBottom: 12, maxWidth: 320 }}
          placeholder="Search apps..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div style={{ display: "grid", gap: 10 }}>
          {filteredApps.map((a) => {
            const ov = appOv[a.name] || {};
            const dirty = ov.name || ov.url;
            return (
              <div key={a.name} style={row}>
                <img src={a.img} alt={a.name} style={thumb} />
                <div style={{ minWidth: 140, color: "#94a3b8", fontSize: 12 }}>
                  <div style={{ color: "#e2e8f0", fontWeight: 600 }}>{a.name}</div>
                  <div>Original name</div>
                </div>
                <input style={input} placeholder={a.name} value={ov.name ?? ""} onChange={(e) => updateApp(a.name, "name", e.target.value)} />
                <input style={input} placeholder={a.url || "Download URL"} value={ov.url ?? ""} onChange={(e) => updateApp(a.name, "url", e.target.value)} />
                <button style={dirty ? btnGhost : btnDisabled} disabled={!dirty} onClick={() => resetOne(a.name, "app")}>Reset</button>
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
const lbl: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#94a3b8" };