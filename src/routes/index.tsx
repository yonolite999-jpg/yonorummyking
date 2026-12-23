import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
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
  type App,
  type Genre,
} from "@/lib/apps-data";

const directorySearchSchema = z.object({
  tab: fallback(z.string(), "all").default("all"),
  q: fallback(z.string(), "").default(""),
  genre: fallback(z.string(), "all").default("all"),
});

const EMPTY_SETTINGS = {
  appOverrides: {},
  addedApps: [],
  appOrder: [],
  cardTheme: "photo" as const,
};

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(directorySearchSchema),
  loader: async () => {
    try {
      return await getAppSettings();
    } catch {
      return EMPTY_SETTINGS;
    }
  },
  head: () => ({
    meta: [
      { title: "YONO GAMES EMPIRE — Discover Free-to-Play Games" },
      { name: "description", content: "Explore age-appropriate free-to-play games in the YONO GAMES EMPIRE directory. No betting, deposits, or cash-reward listings." },
      { property: "og:title", content: "YONO GAMES EMPIRE — Discover Free-to-Play Games" },
      { property: "og:description", content: "Explore age-appropriate free-to-play games in the YONO GAMES EMPIRE directory. No betting, deposits, or cash-reward listings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  pendingComponent: () => <div className="directory-loading" role="status">Loading the game directory…</div>,
  component: Index,
});

type CatalogTab = "all" | "new" | "upcoming";
type CardTheme = "photo" | "classic";
const CARD_THEME_KEY = "yge_card_theme";
const BROWSE_GENRES: Genre[] = ["Arcade", "Puzzle", "Strategy", "Casual", "Board & Card", "Other"];

function Index() {
  const settings = Route.useLoaderData();
  const { tab: requestedTab, q, genre } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [cardTheme, setCardTheme] = useState<CardTheme>(settings.cardTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [statsPlaying, setStatsPlaying] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [apps, setApps] = useState<App[]>(() => applyOrder(
    applyAppOverrides([...settings.addedApps, ...DEFAULT_APPS], settings.appOverrides),
    settings.appOrder,
  ));

  const tab: CatalogTab = requestedTab === "new" || requestedTab === "upcoming" ? requestedTab : "all";
  const updateSearch = (patch: Partial<{ tab: string; q: string; genre: string }>) => {
    void navigate({ search: (previous) => ({ ...previous, ...patch }), replace: true });
  };

  useEffect(() => {
    setStatsPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const refresh = () => {
      const savedTheme = window.localStorage.getItem(CARD_THEME_KEY);
      if (savedTheme === "photo" || savedTheme === "classic") setCardTheme(savedTheme);
      const combined = applyAppOverrides([...loadAddedApps(), ...DEFAULT_APPS], loadOverrides(OVERRIDES_KEY));
      setApps(applyOrder(combined, loadOrder()));
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("yge:overrides-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("yge:overrides-changed", refresh);
    };
  }, []);

  const approvedApps = useMemo(() => apps.filter((app) => app.approvedFreeToPlay === true), [apps]);
  const newCount = approvedApps.filter((app) => app.tag === "new" || app.category === "new").length;
  const upcomingCount = approvedApps.filter((app) => app.section === "upcoming").length;
  const filtered = useMemo(() => {
    let list = approvedApps.slice();
    if (tab === "new") list = list.filter((app) => app.tag === "new" || app.category === "new");
    else if (tab === "upcoming") list = list.filter((app) => app.section === "upcoming");
    else list = list.filter((app) => app.section !== "upcoming");
    if (genre !== "all") list = list.filter((app) => app.genre === genre);
    const searchTerm = q.trim().toLowerCase();
    if (searchTerm) list = list.filter((app) => `${app.name} ${app.desc ?? ""} ${app.genre ?? ""}`.toLowerCase().includes(searchTerm));
    return list;
  }, [approvedApps, tab, genre, q]);

  const faqItems = [
    {
      question: "What kind of games are listed here?",
      answer: "Only games explicitly approved in the directory as age-appropriate and free to play appear in the public catalog.",
    },
    {
      question: "Does this directory list betting or cash rewards?",
      answer: "No. The directory excludes betting, deposits, and cash-reward listings. Each public game must be confirmed against that rule in the admin panel.",
    },
    {
      question: "How do I find a game?",
      answer: "Search by a game name or description, browse a release tab, or narrow the list by category. Your selection is reflected in the page address so it can be shared.",
    },
    {
      question: "Where do the game details and links come from?",
      answer: "Each listing’s title, icon, category, description, and destination link are entered and maintained by the directory owner.",
    },
  ];

  return (
    <div className="directory-home">
      <header className="header">
        <div className="container header-inner">
          <a href="#home" className="brand" onClick={() => setMenuOpen(false)}>
            <img src="/logo.jpg" alt="YONO GAMES EMPIRE" className="brand-logo" width="48" height="48" />
            <div className="brand-text"><h1>YONO GAMES <span>EMPIRE</span></h1><p>Play for fun. Find your next game.</p></div>
          </a>
          <nav className={`nav-menu${menuOpen ? " open" : ""}`} aria-label="Main navigation">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#apps" onClick={() => setMenuOpen(false)}>Games</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <a href="#community" onClick={() => setMenuOpen(false)}>Community</a>
          </nav>
          <div className="header-actions">
            <a className="header-telegram" href={TELEGRAM} target="_blank" rel="noopener noreferrer">Join Telegram</a>
            <button className="menu-toggle" onClick={() => setMenuOpen((isOpen) => !isOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero directory-hero" id="home">
          <div className="hero-bg" aria-hidden="true"></div>
          <div className="container hero-inner">
            <div className="hero-content">
              <div className="hero-badge"><span className="dot"></span> FREE-TO-PLAY GAME DIRECTORY</div>
              <h2 className="hero-title">Play for fun.<br />Discover something <span className="gold-text">new.</span></h2>
              <p className="hero-sub">A clear, curated place to explore age-appropriate games—without betting, deposits, or cash-reward listings.</p>
              <div className="hero-cta">
                <a href="#apps" className="btn btn-gold">Explore games <span aria-hidden="true">↘</span></a>
                <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Join our Telegram</a>
              </div>
              <p className="hero-note"><span aria-hidden="true">✓</span> Every public listing is explicitly approved for this directory.</p>
            </div>
            <div className="hero-visual" aria-label="YONO GAMES EMPIRE logo and game categories">
              <div className="hero-orbit hero-orbit-one" aria-hidden="true"></div>
              <div className="hero-orbit hero-orbit-two" aria-hidden="true"></div>
              <div className="hero-logo-ring"><img src="/logo.jpg" alt="YONO GAMES EMPIRE logo" width="176" height="176" fetchPriority="high" /></div>
              <div className="hero-float hero-float-one"><span aria-hidden="true">✦</span> Arcade</div>
              <div className="hero-float hero-float-two"><span aria-hidden="true">◈</span> Puzzle</div>
              <div className="hero-float hero-float-three"><span aria-hidden="true">⬡</span> Casual</div>
              <div className="hero-float hero-float-four"><span aria-hidden="true">✧</span> Strategy</div>
            </div>
          </div>
        </section>

        <section className="directory-metrics" aria-labelledby="metrics-title">
          <div className="container">
            <div className="metrics-heading">
              <div><span className="eyebrow">A LITTLE MORE PLAY, A LITTLE LESS NOISE</span><h2 id="metrics-title">A directory built around discovery</h2></div>
              <button type="button" className="motion-toggle" onClick={() => setStatsPlaying((playing) => !playing)}>
                {statsPlaying ? "Pause count-up" : "Play count-up"}
              </button>
            </div>
            <div className="metrics-grid">
              <AnimatedMetric value={approvedApps.length} label="Approved games" detail="Free-to-play listings" icon="✦" playing={statsPlaying} />
              <AnimatedMetric value={newCount} label="New games" detail="Recently added" icon="↗" playing={statsPlaying} />
              <AnimatedMetric value={upcomingCount} label="Upcoming games" detail="Marked for later" icon="◷" playing={statsPlaying} />
            </div>
          </div>
        </section>

        <section className="section apps-section" id="apps" data-card-theme={cardTheme}>
          <div className="container">
            <div className="apps-heading">
              <div><span className="eyebrow">THE GAME LIBRARY</span><h2 className="section-title">Find your next favorite</h2><p className="section-sub">Browse only games approved for our free-to-play directory.</p></div>
              <span className="catalog-count">{approvedApps.length} {approvedApps.length === 1 ? "game" : "games"}</span>
            </div>
            <div className="apps-header">
              <div className="tabs" role="tablist" aria-label="Game release filters">
                {(["all", "new", "upcoming"] as const).map((currentTab) => (
                  <button key={currentTab} type="button" role="tab" aria-selected={tab === currentTab} className={`tab${tab === currentTab ? " active" : ""}`} onClick={() => updateSearch({ tab: currentTab })}>
                    {currentTab === "all" ? "All Games" : currentTab === "new" ? "New Games" : "Upcoming"}
                  </button>
                ))}
              </div>
              <div className="filter-bar">
                <label className="search-box"><span className="sr-only">Search games</span><span className="search-icon" aria-hidden="true">⌕</span><input type="search" placeholder="Search games…" value={q} onChange={(event) => updateSearch({ q: event.target.value })} /></label>
                <label className="category-select-wrap"><span className="sr-only">Filter by category</span><select className="sort-select" aria-label="Filter by category" value={genre} onChange={(event) => updateSearch({ genre: event.target.value })}>
                  <option value="all">All categories</option>
                  {BROWSE_GENRES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select></label>
              </div>
            </div>

            {filtered.length > 0 ? (
              <div className="apps-grid">
                {filtered.map((app) => (
                  <article className="app-card" key={app.name}>
                    <Link to="/app/$slug" params={{ slug: slugify(app.name) }} className="app-card-logo" aria-label={`${app.name} details`}>
                      <img src={app.img} alt={`${app.name} game icon`} width="112" height="112" loading="lazy" onError={(event) => { event.currentTarget.src = "/logo.jpg"; }} />
                    </Link>
                    <div className="card-info">
                      <div className="game-card-meta"><span className="game-category">{app.genre ?? "Game"}</span>{(app.tag === "new" || app.category === "new") && <span className="game-new">NEW</span>}</div>
                      <h3><Link to="/app/$slug" params={{ slug: slugify(app.name) }}>{app.name}</Link></h3>
                      <p className="game-description">{app.desc?.trim() || "An approved free-to-play game listing. Explore its details and publisher link."}</p>
                    </div>
                    <div className="card-actions"><Link to="/app/$slug" params={{ slug: slugify(app.name) }} className="btn btn-download app-download-btn">View details <span aria-hidden="true">↗</span></Link></div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state" role="status">
                <div className="empty-emoji" aria-hidden="true">✦</div>
                <h3>{approvedApps.length === 0 ? "Your next favorite starts here" : "No games match those filters"}</h3>
                <p>{approvedApps.length === 0 ? "The public catalog is waiting for age-appropriate, free-to-play game listings to be approved in Admin." : "Try another search or choose a different category."}</p>
                {approvedApps.length > 0 && <button type="button" className="empty-reset" onClick={() => updateSearch({ tab: "all", q: "", genre: "all" })}>Clear filters</button>}
              </div>
            )}
          </div>
        </section>

        <section className="community-section" id="community">
          <div className="container community-inner">
            <div className="community-mark" aria-hidden="true">✦</div>
            <div className="community-text"><span className="eyebrow">PLAY TOGETHER</span><h2>Join the YONO community</h2><p>Follow the Telegram channel for directory updates and community news.</p></div>
            <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="community-join">Join Telegram <span aria-hidden="true">↗</span></a>
          </div>
        </section>

        <section className="section directory-about" id="about">
          <div className="container about-layout">
            <div className="about-intro"><span className="eyebrow">ABOUT THE DIRECTORY</span><h2>Good games.<br /><span className="gold-text">Clear choices.</span></h2><p>YONO GAMES EMPIRE helps people find games by title, category, and description, with a simple path to the information supplied for each listing.</p></div>
            <div className="about-points">
              <article><span aria-hidden="true">01</span><div><h3>Curated for play</h3><p>Listings stay out of public view until the owner confirms they are free to play, age-appropriate, and lawful for the intended audience.</p></div></article>
              <article><span aria-hidden="true">02</span><div><h3>No cash-game promotions</h3><p>The public directory excludes betting, deposits, and cash-reward listings.</p></div></article>
              <article><span aria-hidden="true">03</span><div><h3>Easy to explore</h3><p>Search titles and descriptions, browse new or upcoming games, and filter by category.</p></div></article>
            </div>
          </div>
        </section>

        <section className="section faq-section" id="faq">
          <div className="container faq-layout">
            <div><span className="eyebrow">GOOD TO KNOW</span><h2 className="section-title">Frequently asked questions</h2><p className="section-sub">A few quick notes about the directory.</p></div>
            <div className="faq-list">
              {faqItems.map((item, index) => {
                const expanded = openFaq === index;
                return <article className={`faq-item${expanded ? " is-open" : ""}`} key={item.question}>
                  <h3><button type="button" aria-expanded={expanded} aria-controls={`faq-answer-${index}`} onClick={() => setOpenFaq(expanded ? null : index)}>{item.question}<span aria-hidden="true">{expanded ? "−" : "+"}</span></button></h3>
                  {expanded && <p id={`faq-answer-${index}`}>{item.answer}</p>}
                </article>;
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer directory-footer" id="contact">
        <div className="container footer-inner">
          <div className="footer-col footer-brand-col"><div className="footer-brand"><img src="/logo.jpg" alt="" width="48" height="48" /><div><h2>YONO GAMES EMPIRE</h2><p>Free-to-play game directory</p></div></div><p className="footer-desc">Discover age-appropriate games with clear categories and owner-maintained details.</p></div>
          <div className="footer-col"><h3>Explore</h3><a href="#home">Home</a><a href="#apps">All Games</a><a href="#about">About Us</a><a href="#faq">FAQ</a></div>
          <div className="footer-col"><h3>Community</h3><a href={TELEGRAM} target="_blank" rel="noopener noreferrer">Telegram</a><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="#faq">Content guidelines</a></div>
        </div>
        <div className="footer-bottom"><div className="container"><p>© {new Date().getFullYear()} <strong>YONO GAMES EMPIRE</strong>. Play for fun. Choose age-appropriate games.</p></div></div>
      </footer>
    </div>
  );
}

function AnimatedMetric({ value, label, detail, icon, playing }: { value: number; label: string; detail: string; icon: string; playing: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(value);
      return;
    }
    if (!playing) return;
    const startValue = displayValue;
    const startedAt = performance.now();
    let frame = 0;
    const animate = (now: number) => {
      const progress = Math.min((now - startedAt) / 720, 1);
      setDisplayValue(Math.round(startValue + (value - startValue) * progress));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [visible, value, playing]);

  return <article className="metric-card"><span className="metric-icon" aria-hidden="true">{icon}</span><div><strong ref={ref}>{displayValue.toLocaleString("en-IN")}</strong><span>{label}</span><small>{detail}</small></div></article>;
}
