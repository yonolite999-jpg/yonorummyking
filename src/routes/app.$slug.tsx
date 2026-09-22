import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  DEFAULT_APPS,
  OVERRIDES_KEY,
  TELEGRAM,
  WHATSAPP,
  applyAppOverrides,
  findAppBySlug,
  loadAddedApps,
  loadOverrides,
  isDirectDownloadUrl,
  normalizeWebUrl,
  slugify,
  type App,
} from "@/lib/apps-data";

export const Route = createFileRoute("/app/$slug")({
  component: AppDetail,
  head: ({ params }) => {
    const app = findAppBySlug(DEFAULT_APPS, params.slug);
    const title = app ? `${app.name} — Download & Bonus | YONO GAMES EMPIRE` : "App — YONO GAMES EMPIRE";
    const desc = app
      ? `Download ${app.name} and get ₹${app.bonusLow} to ₹${app.bonusHigh} sign up bonus. Min withdrawal ₹${app.min}.`
      : "Yono Games Empire app details.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(app ? [{ property: "og:image", content: app.img }, { name: "twitter:image", content: app.img }] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container" style={{ padding: "80px 20px", textAlign: "center" }}>
      <h1 style={{ color: "#f5c518" }}>App not found</h1>
      <p style={{ color: "#bbb", marginTop: 12 }}>The app you're looking for isn't in our directory.</p>
      <Link to="/" className="btn btn-gold" style={{ marginTop: 20, display: "inline-block" }}>Back to Home</Link>
    </div>
  ),
});

function AppDetail() {
  const { slug } = Route.useParams();
  const [app, setApp] = useState<App | undefined>(() => findAppBySlug(DEFAULT_APPS, slug));
  const [ready, setReady] = useState(() => Boolean(findAppBySlug(DEFAULT_APPS, slug)));
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      const added = loadAddedApps();
      const apps = applyAppOverrides([...added, ...DEFAULT_APPS], loadOverrides(OVERRIDES_KEY));
      setApp(findAppBySlug(apps, slug));
      setReady(true);
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("yge:overrides-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("yge:overrides-changed", refresh);
    };
  }, [slug]);

  if (!ready) {
    return <div style={{ minHeight: "100vh", background: "#0b0b12" }} />;
  }

  if (!app) {
    throw notFound();
  }

  const download = () => {
    if (!isDirectDownloadUrl(app.url)) {
      setToast(`Download link for ${app.name} is not available yet.`);
      window.setTimeout(() => setToast(null), 2400);
      return;
    }
    setToast(`Opening ${app.name} download…`);
    window.open(normalizeWebUrl(app.url), "_blank", "noopener,noreferrer");
    window.setTimeout(() => setToast(null), 2400);
  };

  const screenshots = [app.img, app.img, app.img];

  return (
    <div style={{ minHeight: "100vh", background: "#0b0b12", color: "#fff" }}>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <img src="/logo.jpg" alt="Yono Games Empire" className="brand-logo" />
            <div className="brand-text">
              <h1>YONO GAMES <span>EMPIRE</span></h1>
              <p>Premium Real Money Gaming Apps</p>
            </div>
          </Link>
          <nav className="nav-menu">
            <Link to="/">Home</Link>
          </nav>
        </div>
      </header>

      <section style={{ padding: "40px 0 20px" }}>
        <div className="container">
          <Link to="/" style={{ color: "#f5c518", textDecoration: "none", fontSize: 14 }}>← Back to all apps</Link>
        </div>
      </section>

      <section style={{ padding: "20px 0 40px" }}>
        <div className="container" style={{ display: "grid", gap: 32, gridTemplateColumns: "minmax(0,1fr)", alignItems: "start" }}>
          <div style={{ display: "grid", gap: 24, gridTemplateColumns: "220px 1fr", alignItems: "center" }}>
            <img
              src={app.img}
              alt={app.name}
              onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")}
              style={{ width: "100%", maxWidth: 220, borderRadius: 24, boxShadow: "0 10px 40px rgba(245,197,24,.25)" }}
            />
            <div>
              <h1 style={{ fontSize: 40, margin: 0, color: "#f5c518", fontFamily: "'Bebas Neue', sans-serif", letterSpacing: 1 }}>
                {app.name}
              </h1>
              <p style={{ color: "#bbb", marginTop: 8 }}>Real money gaming · Verified listing</p>
              <div style={{ display: "flex", gap: 12, marginTop: 16, flexWrap: "wrap" }}>
                <div style={{ background: "#1a1a24", padding: "12px 16px", borderRadius: 12, border: "1px solid #2a2a38" }}>
                  <div style={{ color: "#888", fontSize: 12 }}>Sign Up Bonus</div>
                  <div style={{ color: "#f5c518", fontWeight: 700, fontSize: 18 }}>₹{app.bonusLow} - ₹{app.bonusHigh}</div>
                </div>
                <div style={{ background: "#1a1a24", padding: "12px 16px", borderRadius: 12, border: "1px solid #2a2a38" }}>
                  <div style={{ color: "#888", fontSize: 12 }}>Min Withdrawal</div>
                  <div style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>₹{app.min}</div>
                </div>
              </div>
              {isDirectDownloadUrl(app.url) ? (
                <a className="btn btn-download" href={normalizeWebUrl(app.url)} target="_blank" rel="noopener noreferrer" style={{ marginTop: 20, fontSize: 16, padding: "14px 32px", display: "inline-block" }}>
                  Download {app.name}
                </a>
              ) : (
                <button className="btn btn-download" onClick={download} style={{ marginTop: 20, fontSize: 16, padding: "14px 32px" }}>
                  Download {app.name}
                </button>
              )}
            </div>
          </div>

          <div>
            <h2 style={{ color: "#f5c518", fontSize: 22, marginBottom: 12 }}>About {app.name}</h2>
            <p style={{ color: "#ccc", lineHeight: 1.7 }}>
              {app.name} is one of India's trusted real-money gaming apps listed on YONO GAMES EMPIRE.
              Enjoy smooth gameplay, instant withdrawals and daily bonuses. New players receive a sign-up
              bonus between ₹{app.bonusLow} and ₹{app.bonusHigh}, with a minimum withdrawal of just ₹{app.min}.
              Play Rummy, Slots, Bingo, Spin and Arcade games with fast payouts and 24/7 support.
            </p>
            <ul style={{ color: "#ccc", lineHeight: 1.9, marginTop: 12, paddingLeft: 20 }}>
              <li>Instant sign-up bonus up to ₹{app.bonusHigh}</li>
              <li>Fast withdrawals with UPI, Paytm & bank transfer</li>
              <li>Safe, secure and verified by YONO GAMES EMPIRE</li>
              <li>24/7 customer support via Telegram & WhatsApp</li>
            </ul>
          </div>

          <div>
            <h2 style={{ color: "#f5c518", fontSize: 22, marginBottom: 12 }}>Screenshots</h2>
            <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
              {screenshots.map((s, i) => (
                <div
                  key={i}
                  style={{
                    background: "#1a1a24",
                    border: "1px solid #2a2a38",
                    borderRadius: 16,
                    padding: 12,
                    aspectRatio: "9/16",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={s}
                    alt={`${app.name} screenshot ${i + 1}`}
                    onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")}
                    style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 12 }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: "#1a1a24", border: "1px solid #2a2a38", borderRadius: 16, padding: 20 }}>
            <h3 style={{ color: "#f5c518", marginTop: 0 }}>Get download link instantly</h3>
            <p style={{ color: "#bbb", marginBottom: 16 }}>Join our community for the direct APK link and daily bonuses.</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {isDirectDownloadUrl(app.url) ? <a href={normalizeWebUrl(app.url)} target="_blank" rel="noopener noreferrer" className="btn btn-gold">Download Now</a> : <button className="btn btn-gold" disabled>Download unavailable</button>}
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Telegram</a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn btn-outline">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#f5c518", color: "#000", padding: "12px 24px", borderRadius: 999, fontWeight: 600, zIndex: 9999 }}>
          {toast}
        </div>
      )}
    </div>
  );
}

export { slugify };