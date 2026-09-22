import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_APPS,
  DEFAULT_TOP3,
  TELEGRAM,
  WHATSAPP,
  OVERRIDES_KEY,
  TOP3_OVERRIDES_KEY,
  applyAppOverrides,
  applyTop3Overrides,
  applyOrder,
  loadAddedApps,
  loadOverrides,
  loadOrder,
  isDirectDownloadUrl,
  normalizeWebUrl,
  slugify,
  type Tag,
} from "@/lib/apps-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "YONO Games Empire — Rummy, Slots & Arcade Apps" },
      { name: "description", content: "Browse YONO rummy, slots and arcade apps with bonuses and direct download links." },
      { property: "og:title", content: "YONO Games Empire — Rummy, Slots & Arcade Apps" },
      { property: "og:description", content: "Browse YONO rummy, slots and arcade apps with bonuses and direct download links." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const TAG_LABELS: Record<Tag, { text: string; cls: string }> = {
  new: { text: "NEW", cls: "new" },
  top: { text: "TOP", cls: "top" },
  vip: { text: "VIP", cls: "vip" },
  hot: { text: "HOT", cls: "hot" },
  hb: { text: "HIGH BONUS", cls: "hb" },
  verified: { text: "VERIFIED", cls: "verified" },
};

const TICKER_MSGS = [
  { name: "Rahul from Delhi", action: "just downloaded Yono Rummy", icon: "🎮" },
  { name: "Priya from Mumbai", action: "won ₹500 on Saga Slots", icon: "🎰" },
  { name: "Amit from Bengaluru", action: "joined Boss Rummy", icon: "🃏" },
  { name: "Neha from Kolkata", action: "claimed ₹108 bonus", icon: "💰" },
  { name: "Vikram from Jaipur", action: "downloaded Rumble Rummy", icon: "🎮" },
  { name: "Sneha from Chennai", action: "installed Spin 777", icon: "🎰" },
  { name: "Rohan from Pune", action: "earned ₹280 in slots", icon: "💰" },
  { name: "Kavya from Hyderabad", action: "joined Diwa Games", icon: "🎲" },
];

const LANGS = ["🇮🇳 English", "🇮🇳 हिंदी", "🇮🇳 తెలుగు", "🇮🇳 தமிழ்", "🇮🇳 বাংলা", "🇮🇳 मराठी", "🇮🇳 ગુજરાતી", "🇮🇳 ಕನ್ನಡ"];

function Index() {
  const [tab, setTab] = useState<"all" | "new" | "upcoming">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [saved, setSaved] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [announce, setAnnounce] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [visitors, setVisitors] = useState(533);
  const [today, setToday] = useState(9349);
  const [tIdx, setTIdx] = useState(0);
  const [apps, setApps] = useState(DEFAULT_APPS);
  const [top3, setTop3] = useState(DEFAULT_TOP3);

  useEffect(() => {
    const refresh = () => {
      const overrides = loadOverrides(OVERRIDES_KEY);
      const added = loadAddedApps();
      const ordered = applyOrder(applyAppOverrides([...added, ...DEFAULT_APPS], overrides), loadOrder());
      setApps(ordered);
      setTop3(applyTop3Overrides(DEFAULT_TOP3, { ...overrides, ...loadOverrides(TOP3_OVERRIDES_KEY) }));
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("yge:overrides-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("yge:overrides-changed", refresh);
    };
  }, []);

  useEffect(() => {
    try {
      setSaved(JSON.parse(localStorage.getItem("yge_saved") || "[]"));
    } catch {}
  }, []);

  useEffect(() => {
    const v = setInterval(() => {
      setVisitors((x) => {
        let n = x + Math.floor(Math.random() * 7) - 2;
        if (n < 400) n = 500;
        if (n > 900) n = 700;
        return n;
      });
    }, 2500);
    const d = setInterval(() => setToday((x) => x + Math.floor(Math.random() * 3) + 1), 3800);
    const t = setInterval(() => setTIdx((i) => (i + 1) % TICKER_MSGS.length), 3500);
    return () => {
      clearInterval(v);
      clearInterval(d);
      clearInterval(t);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const shareApp = async (app: { name: string }) => {
    const url = `${window.location.origin}/app/${slugify(app.name)}`;
    const shareData = { title: app.name, text: `Check out ${app.name} on Yono Games Empire`, url };
    try {
      if (navigator.share) { await navigator.share(shareData); return; }
    } catch {}
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied to clipboard");
    } catch {
      showToast(url);
    }
  };

  const toggleSave = (name: string) => {
    setSaved((prev) => {
      const next = prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name];
      try {
        localStorage.setItem("yge_saved", JSON.stringify(next));
      } catch {}
      showToast(prev.includes(name) ? `Removed ${name} from saved` : `Saved ${name} to your list!`);
      return next;
    });
  };

  const downloadApp = (app: { name: string; url?: string }) => {
    if (!isDirectDownloadUrl(app.url)) {
      showToast(`Download link for ${app.name} is not available yet.`);
      return;
    }
    showToast(`Opening ${app.name} download…`);
    window.open(normalizeWebUrl(app.url), "_blank", "noopener,noreferrer");
  };

  const filtered = useMemo(() => {
    if (tab === "upcoming") return [];
    let list = apps.slice();
    if (tab === "new") list = list.filter((a) => a.category === "new" || a.tag === "new");
    const s = search.toLowerCase().trim();
    if (s) list = list.filter((a) => a.name.toLowerCase().includes(s));
    if (sort === "bonusHigh") list.sort((a, b) => b.bonusHigh - a.bonusHigh);
    else if (sort === "bonusLow") list.sort((a, b) => a.bonusHigh - b.bonusHigh);
    else if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [tab, search, sort, apps]);

  const ticker = TICKER_MSGS[tIdx];

  return (
    <>
      {announce && (
        <div className="announce-bar">
          <div className="announce-inner">
            <span className="pulse-dot"></span>
            <div className="announce-scroll">
              Welcome to YONO GAMES EMPIRE — India's No.1 platform for Yono Rummy, Slots & Arcade apps. Join our Telegram & WhatsApp for daily new app updates and instant bonuses!
            </div>
            <button className="announce-close" onClick={() => setAnnounce(false)}>&times;</button>
          </div>
        </div>
      )}

      <header className="header">
        <div className="container header-inner">
          <a href="#" className="brand">
            <img src="/logo.jpg" alt="Yono Games Empire" className="brand-logo" />
            <div className="brand-text">
              <h1>YONO GAMES <span>EMPIRE</span></h1>
              <p>Premium Real Money Gaming Apps</p>
            </div>
          </a>
          <nav className={`nav-menu${menuOpen ? " open" : ""}`}>
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#apps" onClick={() => setMenuOpen(false)}>All Apps</a>
            <a href="#top-apps" onClick={() => setMenuOpen(false)}>Top Apps</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>
          <div className="header-actions">
            <div className="lang-select">
              <select onChange={(e) => showToast(`Language set: ${e.target.value}`)} defaultValue={LANGS[0]}>
                {LANGS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <button className="menu-toggle" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-bg"></div>
        <div className="container hero-inner">
          <div className="hero-content">
            <div className="hero-badge"><span className="dot"></span> India's #1 Yono Apps Directory</div>
            <h2 className="hero-title">Download All <span className="gold-text">YONO APPS</span><br />Get ₹55 to ₹500 Instant Bonus</h2>
            <p className="hero-sub">Rummy · Slots · Bingo · Spin · Arcade — 50+ trusted apps, verified daily. Play, win, and withdraw instantly.</p>
            <div className="hero-cta">
              <a href="#apps" className="btn btn-gold">Explore All Apps</a>
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Join Telegram</a>
            </div>
            <div className="trust-strip">
              <div><strong>10,00,000+</strong><span>Happy Users</span></div>
              <div><strong>₹50 Lakh+</strong><span>Bonus Claimed</span></div>
              <div><strong>100% Safe</strong><span>Verified Apps</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-logo-ring"><img src="/logo.jpg" alt="Yono Games Empire Logo" /></div>
            <div className="floating-coin coin-1">₹</div>
            <div className="floating-coin coin-2">₹</div>
            <div className="floating-coin coin-3">₹</div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon green">●</div>
              <div><div className="stat-label">Live Visitors</div><div className="stat-value">{visitors}</div><div className="stat-sub">people online now</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon gold">↓</div>
              <div><div className="stat-label">Total Downloads</div><div className="stat-value">9,75,432</div><div className="stat-sub">across all apps</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">⚡</div>
              <div><div className="stat-label">Downloads Today</div><div className="stat-value">{today.toLocaleString("en-IN")}+</div><div className="stat-sub">and counting</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">▦</div>
              <div><div className="stat-label">Apps Listed</div><div className="stat-value">50+</div><div className="stat-sub">updated daily</div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="top-apps">
        <div className="container">
          <div className="section-head">
            <div>
              <h3 className="section-title"><span className="fire">🔥</span> Top 3 Apps Today</h3>
              <p className="section-sub">Editor's top picks — updated daily</p>
            </div>
          </div>
          <div className="top3-grid">
            {top3.map((t) => (
              <div key={t.rank} className={`top3-card ${t.cls}`}>
                <div className="rank">{t.rank}</div>
                <Link to="/app/$slug" params={{ slug: slugify(t.name) }}>
                  <img src={t.img} alt={t.name} style={{ cursor: "pointer" }} />
                </Link>
                <span className={`chip ${t.chip}`}>{t.chipText}</span>
                <h4>
                  <Link to="/app/$slug" params={{ slug: slugify(t.name) }} style={{ color: "inherit", textDecoration: "none" }}>
                    {t.name}
                  </Link>
                </h4>
                <div className="bonus">₹100 - ₹500</div>
                <div className="min">Min Withdraw ₹100</div>
                {isDirectDownloadUrl(t.url) ? (
                  <a className="btn btn-download" href={normalizeWebUrl(t.url)} target="_blank" rel="noopener noreferrer" onClick={() => showToast(`Opening ${t.name} download…`)}>Download</a>
                ) : (
                  <button className="btn btn-download" onClick={() => downloadApp(t)}>Download</button>
                )}
                <div className="social-row">
                  <button className={`social-btn like${saved.includes(t.name) ? " active" : ""}`} onClick={() => toggleSave(t.name)}>{saved.includes(t.name) ? "♥" : "♡"} <span>Like</span></button>
                  <button className="social-btn share" onClick={() => shareApp(t)}>↗ <span>Share</span></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ticker-section">
        <div className="container">
          <div className="ticker">
            <div className="ticker-icon">{ticker.icon}</div>
            <div className="ticker-content"><strong>{ticker.name}</strong> {ticker.action} · <em>Just now</em></div>
          </div>
        </div>
      </section>

      <section className="section apps-section" id="apps">
        <div className="container">
          <div className="apps-header">
            <div className="tabs">
              {(["all", "new", "upcoming"] as const).map((t) => (
                <button key={t} className={`tab${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>
                  {t === "all" ? "All Apps" : t === "new" ? "New Apps" : "Upcoming"}
                </button>
              ))}
            </div>
            <div className="filter-bar">
              <div className="search-box">
                <input type="text" placeholder="Search apps..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Sort: Default</option>
                <option value="bonusHigh">Bonus: High</option>
                <option value="bonusLow">Bonus: Low</option>
                <option value="az">A - Z</option>
              </select>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="apps-grid">
              {filtered.map((app, i) => {
                const tagInfo = app.tag ? TAG_LABELS[app.tag] : null;
                const isSaved = saved.includes(app.name);
                return (
                  <div className="app-card" key={app.name}>
                    <div className="num">{i + 1}</div>
                    <div className={`heart${isSaved ? " active" : ""}`} onClick={() => toggleSave(app.name)}>{isSaved ? "♥" : "♡"}</div>
                    <Link to="/app/$slug" params={{ slug: slugify(app.name) }}>
                      <img src={app.img} alt={app.name} loading="lazy" style={{ cursor: "pointer" }} onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                    </Link>
                    {tagInfo && <span className={`chip ${tagInfo.cls}`}>{tagInfo.text}</span>}
                    <div className="card-info">
                      <h5>
                        <Link to="/app/$slug" params={{ slug: slugify(app.name) }} style={{ color: "inherit", textDecoration: "none" }}>
                          {app.name}
                        </Link>
                      </h5>
                      <div className="meta-row">
                        <span className="star">★</span>
                        <span className="rating">4.9</span>
                        <span className="meta-text">₹{app.bonusLow}–₹{app.bonusHigh} · Min ₹{app.min}</span>
                      </div>
                    </div>
                    <div className="card-actions">
                      {isDirectDownloadUrl(app.url) ? (
                        <a className="btn btn-download" href={normalizeWebUrl(app.url)} target="_blank" rel="noopener noreferrer" onClick={() => showToast(`Opening ${app.name} download…`)}>⬇ Download</a>
                      ) : (
                        <button className="btn btn-download" onClick={() => downloadApp(app)}>⬇ Download</button>
                      )}
                      <Link to="/app/$slug" params={{ slug: slugify(app.name) }} className="btn btn-outline">Details</Link>
                      <div className="social-row">
                        <button className={`social-btn like${isSaved ? " active" : ""}`} onClick={() => toggleSave(app.name)} aria-label="Like">
                          {isSaved ? "♥" : "♡"} <span>Like</span>
                        </button>
                        <button className="social-btn share" onClick={() => shareApp(app)} aria-label="Share">
                          ↗ <span>Share</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ display: "block" }}>
              <div className="empty-emoji">🎰</div>
              <h4>{tab === "upcoming" ? "NO UPCOMING APPS RIGHT NOW!" : "No apps found"}</h4>
              <p>{tab === "upcoming" ? "Check back soon for upcoming Yono apps." : "Try a different search or filter"}</p>
            </div>
          )}
        </div>
      </section>

      <section className="community-section">
        <div className="container">
          <div className="community-inner">
            <div className="community-text">
              <h3>Join Our <span className="gold-text">YONO GAMES EMPIRE</span> Community</h3>
              <p>Get instant notifications for new apps, exclusive promo codes, high bonus alerts and daily withdrawal tips.</p>
            </div>
            <div className="community-buttons">
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="comm-btn telegram">
                <div><span>Join Us on</span><strong>Telegram</strong></div>
              </a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="comm-btn whatsapp">
                <div><span>Join Us on</span><strong>WhatsApp</strong></div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section seo-section" id="about">
        <div className="container">
          <h2 className="seo-title">YONO GAMES EMPIRE — Download All Yono Apps ₹55 to ₹500 Bonus & New Yono Rummy</h2>
          <p className="seo-lead">YONO GAMES EMPIRE is a premium platform where you can find the latest real money gaming apps in one place. Users can download apps offering signup bonuses from ₹55 to ₹500 and start playing instantly.</p>
          <div className="seo-cards">
            <div className="seo-card"><h4>Yono Rummy APK</h4><p>Yono Rummy is India's most popular Rummy APK. Download and get a bonus every day — new players enjoy a special ₹68 sign-up bonus. Smooth gameplay, fast withdrawals, and 24/7 support make Yono Rummy the No.1 choice for rummy lovers across India.</p></div>
            <div className="seo-card"><h4>Yono VIP APK</h4><p>Yono VIP is the best earning APK — enjoy bonuses available 24/7. Play Slots, Poker, Rummy, and Skill Games exclusively on Yono VIP. Premium gaming with higher rewards and lightning-fast payouts.</p></div>
            <div className="seo-card"><h4>Yono Games APK</h4><p>Yono Games APK — India's No.1 Games Top APK. Play Slot Machine games for smooth gameplay with fast withdrawals. Get a ₹89 bonus instantly and enjoy a wide range of exciting games every day.</p></div>
            <div className="seo-card"><h4>2026 Yono App List</h4><p>Download all Yono Rummy Apps and get ₹500 to ₹1500 Sign Up Bonus with minimum withdrawal of ₹100. Includes Yono Rummy, Rummy Ludo, Rummy 77, Hindi 777, OK Rummy, Yes Spin, India Slots, Yono 777, Yono Games, 91 Club, Rumble Rummy and more.</p></div>
          </div>
          <div className="notice">
            <h4>⚠ Important Notice</h4>
            <p><strong>YONO GAMES EMPIRE</strong> does not run or operate the apps listed here. Rummy apps can be addictive and financially risky. Only for <strong>18+</strong>. Please read our Disclaimer page and the specific disclaimer for each app.</p>
            <p><strong>Alert:</strong> Rummy is banned in Andhra Pradesh, Sikkim, Nagaland, Assam, Arunachal Pradesh, Tamil Nadu, Odisha, and Telangana.</p>
          </div>
        </div>
      </section>

      <footer className="footer" id="contact">
        <div className="container footer-inner">
          <div className="footer-col">
            <div className="footer-brand">
              <img src="/logo.jpg" alt="Yono Games Empire" />
              <div><h4>YONO GAMES EMPIRE</h4><p>Premium Yono Apps Directory</p></div>
            </div>
            <p className="footer-desc">Your one-stop destination for all trusted Yono real money apps — Rummy, Slots, Bingo, Spin, Arcade with instant sign-up bonuses.</p>
          </div>
          <div className="footer-col">
            <h5>Quick Links</h5>
            <a href="#home">Home</a><a href="#apps">All Apps</a><a href="#top-apps">Top Apps</a><a href="#about">About Us</a>
          </div>
          <div className="footer-col">
            <h5>Legal</h5>
            <a href="#">Privacy Policy</a><a href="#">Terms & Conditions</a><a href="#">Disclaimer</a><a href="#">Contact Us</a>
          </div>
          <div className="footer-col">
            <h5>Follow Us</h5>
            <div className="social-row">
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="social telegram" aria-label="Telegram">TG</a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="social whatsapp" aria-label="WhatsApp">WA</a>
            </div>
            <p className="footer-note">Get instant updates on new apps & bonuses</p>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>© 2026 <strong>YONO GAMES EMPIRE</strong>. All rights reserved. Play Responsibly · 18+ Only</p>
          </div>
        </div>
      </footer>

      <div className="float-buttons">
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="float-btn wa" aria-label="WhatsApp">WA</a>
        <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="float-btn tg" aria-label="Telegram">TG</a>
      </div>

      <div className={`toast${toast ? " show" : ""}`} id="toast">{toast}</div>
    </>
  );
}