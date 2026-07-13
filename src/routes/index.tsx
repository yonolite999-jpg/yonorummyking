import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/")({
  component: Index,
});

const TELEGRAM = "https://t.me/+Dthb4oLJ0dgxM2U1";
const WHATSAPP = "https://whatsapp.com/channel/0029Vb6umiEDTkK2Ykp5LU1c";

type Tag = "new" | "top" | "vip" | "hot" | "hb" | "verified";
type App = {
  name: string;
  img: string;
  url?: string;
  tag?: Tag;
  bonusLow: number;
  bonusHigh: number;
  min: number;
  category?: "new";
};

const APPS: App[] = [
  { name: "MAX RUMMY", img: "https://i.ibb.co/1tR7QTGW/IMG-20260709-080319-822.jpg", tag: "new", bonusLow: 100, bonusHigh: 500, min: 100, category: "new" , url: TELEGRAM},
  { name: "Rummy 91", img: "https://i.ibb.co/FLSwG59H/logo-3.png", tag: "top", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Saga Slots", img: "https://i.ibb.co/b55wNKN5/logo-26.png", tag: "vip", bonusLow: 100, bonusHigh: 500, min: 100 , url: TELEGRAM},
  { name: "Diwa Games", img: "https://i.ibb.co/FkWtjHqz/IMG-20260622-210931-220.jpg", tag: "new", bonusLow: 10, bonusHigh: 108, min: 100, category: "new" , url: TELEGRAM},
  { name: "Yes Spin", img: "https://i.ibb.co/MFN3gRP/logo-11.png", tag: "hb", bonusLow: 7, bonusHigh: 177, min: 100 , url: TELEGRAM},
  { name: "JAIHO 91", img: "https://iili.io/BijDIFp.jpg", tag: "new", bonusLow: 100, bonusHigh: 500, min: 100, category: "new" , url: TELEGRAM},
  { name: "Game Rummy", img: "https://i.ibb.co/HDJzJQNN/logo-9.png", bonusLow: 11, bonusHigh: 99, min: 100 , url: TELEGRAM},
  { name: "Spin 777", img: "https://i.ibb.co/mF65q9pR/logo-31.png", tag: "hot", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Gogo Rummy", img: "https://i.ibb.co/tpRcmxwr/logo-34.png", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Yono Slots", img: "https://i.ibb.co/ycLnwxnH/logo-41.png", bonusLow: 20, bonusHigh: 100, min: 100 , url: TELEGRAM},
  { name: "Jaiho Slots", img: "https://i.ibb.co/qL8gy5pf/logo-20.png", bonusLow: 8, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "Ind Club", img: "https://i.ibb.co/nNGfzhN4/logo-18.png", bonusLow: 7, bonusHigh: 177, min: 100 , url: TELEGRAM},
  { name: "Jaiho 777", img: "https://iili.io/Cf5aNGp.jpg", bonusLow: 100, bonusHigh: 500, min: 100 , url: TELEGRAM},
  { name: "Diwa VIP", img: "https://iili.io/BywzKJa.jpg", tag: "new", bonusLow: 10, bonusHigh: 108, min: 100, category: "new" , url: TELEGRAM},
  { name: "Diwa 777", img: "https://i.ibb.co/yBMK7Rw0/789-Kr-Cad-Que.png", bonusLow: 9, bonusHigh: 67, min: 100 , url: TELEGRAM},
  { name: "Club Inr", img: "https://i.ibb.co/sph1Zrxh/logo-10.png", bonusLow: 11, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "Diwa Slot", img: "https://iili.io/B4y5d2p.jpg", tag: "hot", bonusLow: 10, bonusHigh: 50, min: 109 , url: TELEGRAM},
  { name: "Joy Rummy", img: "https://i.ibb.co/YTj93TXm/695cdb6aefd5f.jpg", tag: "new", bonusLow: 13, bonusHigh: 99, min: 100, category: "new" , url: TELEGRAM},
  { name: "Inr Rummy", img: "https://i.ibb.co/67WX681g/6948fb4665db0.png", bonusLow: 9, bonusHigh: 49, min: 100 , url: TELEGRAM},
  { name: "Good Slots", img: "https://i.ibb.co/zVc27xxx/IMG-20260210-103139-768.jpg", bonusLow: 8, bonusHigh: 88, min: 100 , url: TELEGRAM},
  { name: "Boss Rummy", img: "https://i.ibb.co/XM0ysYV/693b9926245fa.png", tag: "top", bonusLow: 100, bonusHigh: 500, min: 100 , url: TELEGRAM},
  { name: "Rummy 77", img: "https://i.ibb.co/YBv1f8D7/Rummy77.png", bonusLow: 13, bonusHigh: 67, min: 100 , url: TELEGRAM},
  { name: "Rumble Rummy", img: "https://i.ibb.co/mr8GyZRw/logo-8.png", tag: "top", bonusLow: 100, bonusHigh: 500, min: 100 , url: TELEGRAM},
  { name: "Ok Rummy", img: "https://i.ibb.co/M5WGGDSy/logo.png", bonusLow: 11, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "Rummy Ludo", img: "https://i.ibb.co/LhQXnqXn/logo-3.png", bonusLow: 8, bonusHigh: 88, min: 100 , url: TELEGRAM},
  { name: "Rummy 888", img: "https://i.ibb.co/sdFmWGrk/Rummy888.png", bonusLow: 11, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "777 Game", img: "https://i.ibb.co/ds8WWP1Z/logo-4.png", bonusLow: 7, bonusHigh: 177, min: 100 , url: TELEGRAM},
  { name: "Bingo 101", img: "https://i.ibb.co/jPfwGJts/logo-36.png", bonusLow: 11, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "Hindi 777", img: "https://i.ibb.co/MxNbhXs8/logo-5.png", bonusLow: 8, bonusHigh: 88, min: 100 , url: TELEGRAM},
  { name: "Love Rummy", img: "https://i.ibb.co/216Yk8yx/logo-12.png", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Share Slots", img: "https://i.ibb.co/Jj3GS6QC/logo-13.png", bonusLow: 8, bonusHigh: 66, min: 100 , url: TELEGRAM},
  { name: "Maha Games", img: "https://i.ibb.co/WvWqhVj8/logo-14.png", bonusLow: 8, bonusHigh: 188, min: 100 , url: TELEGRAM},
  { name: "Hi Rummy", img: "https://i.ibb.co/TB6kdjch/logo-15.png", bonusLow: 8, bonusHigh: 88, min: 109 , url: TELEGRAM},
  { name: "Jaiho Win", img: "https://i.ibb.co/8n00h0L1/logo-16.png", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Ind Rummy", img: "https://i.ibb.co/0y4qBLXH/logo-17.png", bonusLow: 13, bonusHigh: 67, min: 100 , url: TELEGRAM},
  { name: "Ind Slots", img: "https://i.ibb.co/qLFb2hwk/logo-19.png", bonusLow: 11, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "Jaiho Rummy", img: "https://i.ibb.co/GQB7mrK8/logo-23.png", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Jaiho Spin", img: "https://i.ibb.co/fzQ2S4wM/logo-24.png", bonusLow: 11, bonusHigh: 91, min: 100 , url: TELEGRAM},
  { name: "Top Rummy", img: "https://i.ibb.co/wNG83MLx/logo-2.png", bonusLow: 15, bonusHigh: 55, min: 100 , url: TELEGRAM},
  { name: "Slots Spin", img: "https://i.ibb.co/1fqTZhSS/logo-27.png", bonusLow: 7, bonusHigh: 113, min: 100 , url: TELEGRAM},
  { name: "Slots Winner", img: "https://i.ibb.co/Zzn4QH97/logo-25.png", bonusLow: 38, bonusHigh: 78, min: 100 , url: TELEGRAM},
  { name: "Spin 101", img: "https://i.ibb.co/gLkdKNqG/logo-29.png", bonusLow: 8, bonusHigh: 88, min: 100 , url: TELEGRAM},
  { name: "Spin Crush", img: "https://i.ibb.co/211Yrr1v/logo-28.png", bonusLow: 19, bonusHigh: 49, min: 100 , url: TELEGRAM},
  { name: "Spin Winner", img: "https://i.ibb.co/ycPJqxVD/logo-32.png", bonusLow: 13, bonusHigh: 67, min: 100 , url: TELEGRAM},
  { name: "Spin Gold", img: "https://i.ibb.co/20WFWD3y/logo-30.png", bonusLow: 9, bonusHigh: 88, min: 100 , url: TELEGRAM},
  { name: "789 Jackpot", img: "https://i.ibb.co/d4sQ2sgy/logo-33.png", bonusLow: 13, bonusHigh: 33, min: 100 , url: TELEGRAM},
  { name: "567 Slots", img: "https://i.ibb.co/PzjdKb9s/logo-39.png", bonusLow: 7, bonusHigh: 55, min: 100 , url: TELEGRAM},
  { name: "Jaiho Arcade", img: "https://i.ibb.co/8LG0MGfr/logo-21.png", tag: "verified", bonusLow: 7, bonusHigh: 177, min: 100 , url: TELEGRAM},
  { name: "Mbm Bet", img: "https://i.ibb.co/N65Xb8BS/logo-37.png", bonusLow: 7, bonusHigh: 77, min: 100 , url: TELEGRAM},
  { name: "Yono Arcade", img: "https://i.ibb.co/QjQp9CLF/logo-42.png", bonusLow: 7, bonusHigh: 55, min: 100 , url: TELEGRAM},
  { name: "Mqm Bet", img: "https://i.ibb.co/sdRbG20b/789-B8w-UQGR7.png", bonusLow: 15, bonusHigh: 67, min: 100 , url: TELEGRAM},
  { name: "Yono VIP", img: "https://i.ibb.co/MxYnrNKV/logo-40.png", tag: "hb", bonusLow: 8, bonusHigh: 33, min: 100 , url: TELEGRAM},
  { name: "Yono Games", img: "https://i.ibb.co/ycLnwxnH/logo-41.png", bonusLow: 9, bonusHigh: 66, min: 100 , url: TELEGRAM},
  { name: "Yono Rummy", img: "https://i.ibb.co/ycLnwxnH/logo-41.png", bonusLow: 33, bonusHigh: 133, min: 100 , url: TELEGRAM},
  { name: "Diwa Win", img: "https://iili.io/C1pRrGV.png", bonusLow: 10, bonusHigh: 108, min: 109 , url: TELEGRAM},
];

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
    showToast(`Preparing download for ${app.name}...`);
    window.setTimeout(() => window.open(app.url || TELEGRAM, "_blank"), 700);
  };

  const filtered = useMemo(() => {
    if (tab === "upcoming") return [];
    let list = APPS.slice();
    if (tab === "new") list = list.filter((a) => a.category === "new" || a.tag === "new");
    const s = search.toLowerCase().trim();
    if (s) list = list.filter((a) => a.name.toLowerCase().includes(s));
    if (sort === "bonusHigh") list.sort((a, b) => b.bonusHigh - a.bonusHigh);
    else if (sort === "bonusLow") list.sort((a, b) => a.bonusHigh - b.bonusHigh);
    else if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [tab, search, sort]);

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
            {[
              { rank: 1, cls: "gold-rank", name: "Saga Slots", img: "https://i.ibb.co/b55wNKN5/logo-26.png", url: TELEGRAM, chip: "vip", chipText: "VIP" },
              { rank: 2, cls: "silver-rank", name: "Boss Rummy", img: "https://i.ibb.co/XM0ysYV/693b9926245fa.png", url: TELEGRAM, chip: "top", chipText: "TOP" },
              { rank: 3, cls: "bronze-rank", name: "Rumble Rummy", img: "https://i.ibb.co/mr8GyZRw/logo-8.png", url: TELEGRAM, chip: "top", chipText: "TOP" },
            ].map((t) => (
              <div key={t.rank} className={`top3-card ${t.cls}`}>
                <div className="rank">{t.rank}</div>
                <img src={t.img} alt={t.name} />
                <span className={`chip ${t.chip}`}>{t.chipText}</span>
                <h4>{t.name}</h4>
                <div className="bonus">₹100 - ₹500</div>
                <div className="min">Min Withdraw ₹100</div>
                <button className="btn btn-download" onClick={() => downloadApp(t)}>Download</button>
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
                    <img src={app.img} alt={app.name} loading="lazy" onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")} />
                    {tagInfo && <span className={`chip ${tagInfo.cls}`}>{tagInfo.text}</span>}
                    <h5>{app.name}</h5>
                    <div className="bonus-row">Sign Up Bonus</div>
                    <div className="bonus-val">₹{app.bonusLow} - ₹{app.bonusHigh}</div>
                    <div className="min-row">Min. Withdrawal <strong>₹{app.min}</strong></div>
                    <button className="btn btn-download" onClick={() => downloadApp(app)}>Download</button>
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