import { AppSticker } from "@/components/AppSticker";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { getAppSettings } from "@/lib/apps-settings.functions";
import {
  DEFAULT_APPS,
  TELEGRAM,
  WHATSAPP,
  OVERRIDES_KEY,
  applyAppOverrides,
  applyOrder,
  loadAddedApps,
  loadOverrides,
  loadOrder,
  slugify,
} from "@/lib/apps-data";
import { effectiveStatus, isVisible } from "@/lib/promo";
import { PromoPopup, RecommendedSection, useNow } from "@/components/PromoSections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yonogameslite — Rummy, Slots & Arcade Apps" },
      {
        name: "description",
        content: "Browse YONO rummy, slots and arcade apps with bonuses and direct download links.",
      },
      { property: "og:title", content: "Yonogameslite — Rummy, Slots & Arcade Apps" },
      {
        property: "og:description",
        content: "Browse YONO rummy, slots and arcade apps with bonuses and direct download links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const LANGS = [
  "🇮🇳 English",
  "🇮🇳 हिंदी",
  "🇮🇳 తెలుగు",
  "🇮🇳 தமிழ்",
  "🇮🇳 বাংলা",
  "🇮🇳 मराठी",
  "🇮🇳 ગુજરાતી",
  "🇮🇳 ಕನ್ನಡ",
];
type CardTheme = "classic" | "photo";
const CARD_THEME_KEY = "yge_site_card_theme";

function Index() {
  const getCloudSettings = useServerFn(getAppSettings);
  const [tab, setTab] = useState<"all" | "others" | "upcoming">("all");
  const [cardTheme, setCardTheme] = useState<CardTheme>("photo");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [allApps, setApps] = useState(DEFAULT_APPS);
  const now = useNow();
  // Changes only when an app's launch time passes, so lists are not rebuilt every second.
  const statusKey = allApps.map((a) => effectiveStatus(a, now ?? 0)).join(",");
  const apps = useMemo(() => allApps.filter(isVisible), [allApps]);
  const isUpcoming = useMemo(() => {
    const at = Date.now();
    const names = new Set(
      apps.filter((a) => effectiveStatus(a, at) === "upcoming").map((a) => a.name),
    );
    return (name: string) => names.has(name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apps, statusKey]);
  const liveApps = useMemo(() => apps.filter((a) => !isUpcoming(a.name)), [apps, isUpcoming]);

  useEffect(() => {
    const refresh = () => {
      const overrides = loadOverrides(OVERRIDES_KEY);
      const added = loadAddedApps();
      const ordered = applyOrder(
        applyAppOverrides([...added, ...DEFAULT_APPS], overrides),
        loadOrder(),
      );
      setApps(ordered);
    };
    refresh();
    try {
      const cached = window.localStorage.getItem(CARD_THEME_KEY);
      if (cached === "classic" || cached === "photo") setCardTheme(cached);
    } catch {}
    void getCloudSettings()
      .then((settings) => {
        setCardTheme(settings.cardTheme);
        try {
          window.localStorage.setItem(CARD_THEME_KEY, settings.cardTheme);
        } catch {}
        setApps(
          applyOrder(
            applyAppOverrides([...settings.addedApps, ...DEFAULT_APPS], settings.appOverrides),
            settings.appOrder,
          ),
        );
      })
      .catch(() => {});
    window.addEventListener("storage", refresh);
    window.addEventListener("yge:overrides-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("yge:overrides-changed", refresh);
    };
  }, [getCloudSettings]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const filtered = useMemo(() => {
    if (tab === "upcoming") return apps.filter((a) => isUpcoming(a.name));
    // Apps marked "Others Game" in Admin live in the Other Apps tab instead of All Apps.
    const list = liveApps.filter((a) => (a.section === "others") === (tab === "others"));
    return list;
  }, [tab, apps, liveApps, isUpcoming]);

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <a href="#" className="brand">
            <img src="/logo.jpg" alt="Yonogameslite" className="brand-logo" />
            <div className="brand-text">
              <h1>
                YONOGAMES<span>LITE</span>
              </h1>
            </div>
          </a>
          <nav className={`nav-menu${menuOpen ? " open" : ""}`}>
            <a href="#home" onClick={() => setMenuOpen(false)}>
              Home
            </a>
            <a href="#apps" onClick={() => setMenuOpen(false)}>
              All Apps
            </a>
            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </nav>
          <div className="header-actions">
            <div className="lang-select">
              <select
                onChange={(e) => showToast(`Language set: ${e.target.value}`)}
                defaultValue={LANGS[0]}
              >
                {LANGS.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <button
              className="menu-toggle"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      <section className="hero" id="home">
        <div className="hero-bg"></div>
        <div className="container hero-inner">
          <div className="hero-content">
            <div className="trust-strip">
              <div>
                <strong>10,00,000+</strong>
                <span>Happy Users</span>
              </div>
              <div>
                <strong>₹50 Lakh+</strong>
                <span>Bonus Claimed</span>
              </div>
              <div>
                <strong>100% Safe</strong>
                <span>Verified Apps</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-logo-ring">
              <img src="/logo.jpg" alt="Yonogameslite Logo" />
            </div>
            {liveApps.slice(0, 4).map((app, i) => (
              <Link
                key={app.name}
                to="/app/$slug"
                params={{ slug: slugify(app.name) }}
                className={`floating-app fa-${i + 1}`}
                aria-label={app.name}
              >
                <img
                  src={app.img}
                  alt={app.name}
                  loading="lazy"
                  onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <RecommendedSection apps={apps} now={now} />

      <section className="section apps-section" id="apps" data-card-theme={cardTheme}>
        <div className="container">
          <div className="apps-header">
            <div className="tabs">
              {(["all", "others", "upcoming"] as const).map((t) => (
                <button
                  key={t}
                  className={`tab${tab === t ? " active" : ""}`}
                  onClick={() => setTab(t)}
                >
                  {t === "all" ? "All Apps" : t === "others" ? "Other Apps" : "Upcoming"}
                </button>
              ))}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="apps-grid">
              {filtered.map((app) => (
                <article className="app-card" key={app.name}>
                  <Link
                    to="/app/$slug"
                    params={{ slug: slugify(app.name) }}
                    className="app-card-logo"
                    aria-label={`${app.name} details`}
                  >
                    <img
                      src={app.img}
                      alt={app.name}
                      width="112"
                      height="112"
                      loading="lazy"
                      onError={(e) => ((e.currentTarget as HTMLImageElement).src = "/logo.jpg")}
                    />
                    <AppSticker tag={app.tag} />
                  </Link>
                  <div className="card-info">
                    <h5>
                      <Link to="/app/$slug" params={{ slug: slugify(app.name) }}>
                        {app.name}
                      </Link>
                    </h5>
                    <div className="meta-row">
                      <span className="star">★</span>
                      <span className="rating">4.9</span>
                      <span className="meta-text">
                        ₹{app.bonusLow}–₹{app.bonusHigh} · Min ₹{app.min}
                      </span>
                    </div>
                  </div>
                  <p
                    className="app-guide-btn app-bonus"
                    aria-label={`Bonus ₹${app.bonusLow} to ₹${app.bonusHigh}`}
                  >
                    <span aria-hidden="true">🎁</span> ₹{app.bonusLow}–₹{app.bonusHigh}
                  </p>
                  <div className="card-actions">
                    <Link
                      to="/app/$slug"
                      params={{ slug: slugify(app.name) }}
                      className="btn btn-download app-download-btn"
                    >
                      {isUpcoming(app.name) ? (
                        "Coming soon"
                      ) : (
                        <>
                          <span aria-hidden="true">⬇</span> Download
                        </>
                      )}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ display: "block" }}>
              <div className="empty-emoji">🎰</div>
              <h4>{tab === "upcoming" ? "NO UPCOMING APPS RIGHT NOW!" : "No apps found"}</h4>
              <p>
                {tab === "upcoming"
                  ? "Check back soon for upcoming Yono apps."
                  : tab === "others"
                    ? "Other apps will appear here soon."
                    : "Check back soon for new apps."}
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="community-section">
        <div className="container">
          <div className="community-inner">
            <div className="community-text">
              <h3>
                Join Our <span className="gold-text">YONOGAMESLITE</span> Community
              </h3>
              <p>
                Get instant notifications for new apps, exclusive promo codes, high bonus alerts and
                daily withdrawal tips.
              </p>
            </div>
            <div className="community-buttons">
              <a
                href={TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="comm-btn telegram"
              >
                <div>
                  <span>Join Us on</span>
                  <strong>Telegram</strong>
                </div>
              </a>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="comm-btn whatsapp"
              >
                <div>
                  <span>Join Us on</span>
                  <strong>WhatsApp</strong>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section seo-section" id="about">
        <div className="container">
          <h2 className="seo-title">
            YONOGAMESLITE — Download All Yono Apps ₹55 to ₹500 Bonus & New Yono Rummy
          </h2>
          <p className="seo-lead">
            YONOGAMESLITE is a premium platform where you can find the latest real money gaming apps
            in one place. Users can download apps offering signup bonuses from ₹55 to ₹500 and start
            playing instantly.
          </p>
          <div className="seo-cards">
            <div className="seo-card">
              <h4>Yono Rummy APK</h4>
              <p>
                Yono Rummy is India's most popular Rummy APK. Download and get a bonus every day —
                new players enjoy a special ₹68 sign-up bonus. Smooth gameplay, fast withdrawals,
                and 24/7 support make Yono Rummy the No.1 choice for rummy lovers across India.
              </p>
            </div>
            <div className="seo-card">
              <h4>Yono VIP APK</h4>
              <p>
                Yono VIP is the best earning APK — enjoy bonuses available 24/7. Play Slots, Poker,
                Rummy, and Skill Games exclusively on Yono VIP. Premium gaming with higher rewards
                and lightning-fast payouts.
              </p>
            </div>
            <div className="seo-card">
              <h4>Yono Games APK</h4>
              <p>
                Yono Games APK — India's No.1 Games Top APK. Play Slot Machine games for smooth
                gameplay with fast withdrawals. Get a ₹89 bonus instantly and enjoy a wide range of
                exciting games every day.
              </p>
            </div>
            <div className="seo-card">
              <h4>2026 Yono App List</h4>
              <p>
                Download all Yono Rummy Apps and get ₹500 to ₹1500 Sign Up Bonus with minimum
                withdrawal of ₹100. Includes Yono Rummy, Rummy Ludo, Rummy 77, Hindi 777, OK Rummy,
                Yes Spin, India Slots, Yono 777, Yono Games, 91 Club, Rumble Rummy and more.
              </p>
            </div>
          </div>
          <div className="notice">
            <h4>⚠ Important Notice</h4>
            <p>
              <strong>YONOGAMESLITE</strong> does not run or operate the apps listed here. Rummy
              apps can be addictive and financially risky. Only for <strong>18+</strong>. Please
              read our Disclaimer page and the specific disclaimer for each app.
            </p>
            <p>
              <strong>Alert:</strong> Rummy is banned in Andhra Pradesh, Sikkim, Nagaland, Assam,
              Arunachal Pradesh, Tamil Nadu, Odisha, and Telangana.
            </p>
          </div>
        </div>
      </section>

      <footer className="footer" id="contact">
        <div className="container footer-inner">
          <div className="footer-col">
            <div className="footer-brand">
              <img src="/logo.jpg" alt="Yonogameslite" />
              <div>
                <h4>YONOGAMESLITE</h4>
                <p>Premium Yono Apps Directory</p>
              </div>
            </div>
            <p className="footer-desc">
              Your one-stop destination for all trusted Yono real money apps — Rummy, Slots, Bingo,
              Spin, Arcade with instant sign-up bonuses.
            </p>
          </div>
          <div className="footer-col">
            <h5>Quick Links</h5>
            <a href="#home">Home</a>
            <a href="#apps">All Apps</a>
            <a href="#about">About Us</a>
          </div>
          <div className="footer-col">
            <h5>Legal</h5>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms & Conditions</a>
            <a href="#">Disclaimer</a>
            <a href="#">Contact Us</a>
          </div>
          <div className="footer-col">
            <h5>Follow Us</h5>
            <div className="social-row">
              <a
                href={TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="social telegram"
                aria-label="Telegram"
              >
                TG
              </a>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="social whatsapp"
                aria-label="WhatsApp"
              >
                WA
              </a>
            </div>
            <p className="footer-note">Get instant updates on new apps & bonuses</p>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <p>
              © 2026 <strong>YONOGAMESLITE</strong>. All rights reserved. Play Responsibly · 18+
              Only
            </p>
          </div>
        </div>
      </footer>

      <PromoPopup apps={apps} now={now} />
      <div className={`toast${toast ? " show" : ""}`} id="toast">
        {toast}
      </div>
    </>
  );
}
