import { AppSticker } from "@/components/AppSticker";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getAppSettings } from "@/lib/apps-settings.functions";
import {
  DEFAULT_APPS,
  OVERRIDES_KEY,
  TELEGRAM,
  applyAppOverrides,
  findAppBySlug,
  loadAddedApps,
  loadOverrides,
  isDirectDownloadUrl,
  normalizeWebUrl,
  slugify,
  type App,
} from "@/lib/apps-data";
import { effectiveStatus, launchTime } from "@/lib/promo";
import { Countdown, formatLaunchDate, useNow } from "@/components/PromoSections";

export const Route = createFileRoute("/app/$slug")({
  component: AppDetail,
  head: ({ params }) => {
    const app = findAppBySlug(DEFAULT_APPS, params.slug);
    const title = app ? `${app.name} — Download & Bonus | YONOGAMESLITE` : "App — YONOGAMESLITE";
    const desc = app
      ? `Download ${app.name}. Explore its games, ₹${app.bonusLow}–₹${app.bonusHigh} welcome bonus and ₹${app.min} minimum withdrawal.`
      : "Explore app details and direct downloads on YONOGAMESLITE.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(app
          ? [
              { property: "og:image", content: app.img },
              { name: "twitter:image", content: app.img },
            ]
          : []),
      ],
    };
  },
  notFoundComponent: () => (
    <main className="app-detail-page app-detail-missing">
      <h1>App not found</h1>
      <Link to="/" className="detail-primary-action">
        Back to all apps
      </Link>
    </main>
  ),
});

function getAppDescription(app: App) {
  const name = app.name;
  const lower = name.toLowerCase();
  if (lower.includes("rummy")) {
    return `${name} is a card-gaming app made for players who enjoy quick rummy tables and simple mobile play. New users can explore a welcome offer from ₹${app.bonusLow} to ₹${app.bonusHigh}, while withdrawals start from ₹${app.min}. The app brings tournaments, table choices and account tools together in one easy experience.`;
  }
  if (
    lower.includes("slot") ||
    lower.includes("spin") ||
    lower.includes("777") ||
    lower.includes("jackpot")
  ) {
    return `${name} brings colourful slots, spin rounds and quick-play entertainment to mobile. Its current welcome offer ranges from ₹${app.bonusLow} to ₹${app.bonusHigh}, with a minimum withdrawal of ₹${app.min}. The interface is designed for fast game discovery, smooth navigation and easy access to account features.`;
  }
  if (lower.includes("arcade") || lower.includes("game")) {
    return `${name} is a multi-game destination featuring quick arcade-style entertainment and simple mobile controls. Players can explore an introductory offer between ₹${app.bonusLow} and ₹${app.bonusHigh}; the listed minimum withdrawal is ₹${app.min}. Game categories and account options are arranged for quick, convenient access.`;
  }
  if (lower.includes("vip") || lower.includes("club")) {
    return `${name} offers a premium game-club experience with curated titles and member-focused rewards. Its listed new-player offer is ₹${app.bonusLow}–₹${app.bonusHigh}, and withdrawals begin from ₹${app.min}. The app focuses on a polished lobby, straightforward account access and convenient mobile play.`;
  }
  return `${name} is a mobile gaming app with a varied collection of quick-play titles and daily entertainment. New players can check the listed welcome offer of ₹${app.bonusLow}–₹${app.bonusHigh}, with withdrawals starting at ₹${app.min}. Its compact interface keeps games, rewards and account options easy to reach.`;
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v12m0 0 5-5m-5 5-5-5M5 20h14" />
    </svg>
  );
}

function AppDetail() {
  const getCloudSettings = useServerFn(getAppSettings);
  const { slug } = Route.useParams();
  const [app, setApp] = useState<App | undefined>(() => {
    const apps = applyAppOverrides(
      [...loadAddedApps(), ...DEFAULT_APPS],
      loadOverrides(OVERRIDES_KEY),
    );
    return findAppBySlug(apps, slug);
  });
  const [ready, setReady] = useState(() => Boolean(app));
  const [notice, setNotice] = useState<string | null>(null);
  const now = useNow();

  useEffect(() => {
    const refresh = () => {
      const apps = applyAppOverrides(
        [...loadAddedApps(), ...DEFAULT_APPS],
        loadOverrides(OVERRIDES_KEY),
      );
      const found = findAppBySlug(apps, slug);
      setApp(found);
      if (found) setReady(true);
    };
    refresh();
    void getCloudSettings()
      .then((settings) => {
        const apps = applyAppOverrides(
          [...settings.addedApps, ...DEFAULT_APPS],
          settings.appOverrides,
        );
        setApp(findAppBySlug(apps, slug));
      })
      .catch(() => {})
      .finally(() => setReady(true));
    window.addEventListener("storage", refresh);
    window.addEventListener("yge:overrides-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("yge:overrides-changed", refresh);
    };
  }, [slug, getCloudSettings]);

  if (!ready) return <div className="app-detail-page" />;
  if (!app || app.hidden === true) throw notFound();
  const upcoming = effectiveStatus(app, now ?? Date.now()) === "upcoming";
  const launchAt = launchTime(app);
  const launchDate = formatLaunchDate(app);
  const appTelegram = (app.telegramUrl && normalizeWebUrl(app.telegramUrl)) || TELEGRAM;

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2200);
  };

  const copyPage = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showNotice("Page link copied");
    } catch {
      showNotice("Could not copy the link");
    }
  };

  const sharePage = async () => {
    if (navigator.share) {
      await navigator
        .share({ title: app.name, text: `Check out ${app.name}`, url: window.location.href })
        .catch(() => undefined);
      return;
    }
    await copyPage();
  };

  const downloadUrl = isDirectDownloadUrl(app.url) ? normalizeWebUrl(app.url) : undefined;

  return (
    <main className="app-detail-page">
      <div className="detail-shell">
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to="/">Apps</Link>
          <span>›</span>
          <strong>{app.name}</strong>
        </nav>

        <section className="detail-identity">
          <div className="detail-logo-wrap">
            <img
              src={app.img}
              alt={`${app.name} logo`}
              onError={(event) => {
                event.currentTarget.src = "/logo.jpg";
              }}
            />
            <span>APP</span>
            <AppSticker tag={app.tag} />
          </div>
          <div className="detail-heading">
            <h1>{app.name}</h1>
            <p>Mobile gaming app</p>
            <div className="detail-tools">
              <button type="button" onClick={sharePage} aria-label={`Share ${app.name}`}>
                ↗ <span>Share</span>
              </button>
              <button type="button" onClick={copyPage} aria-label={`Copy ${app.name} page link`}>
                ▣ <span>Copy</span>
              </button>
            </div>
          </div>
        </section>

        <section className="detail-status" aria-label="App availability">
          <div>
            <span className="detail-live-dot" />
            <div>
              <strong>{upcoming ? "COMING SOON" : "AVAILABLE NOW"}</strong>
              <small>
                {upcoming && launchDate ? `Launch: ${launchDate}` : "Download link status"}
              </small>
            </div>
          </div>
          <div className="detail-rating">
            <small>USER RATING</small>
            <strong>★ 4.9</strong>
          </div>
        </section>

        <section className="detail-facts">
          <article>
            <small>WELCOME BONUS</small>
            <strong>
              ₹{app.bonusLow}–₹{app.bonusHigh}
            </strong>
          </article>
          <article>
            <small>MIN. WITHDRAWAL</small>
            <strong>₹{app.min}</strong>
          </article>
        </section>

        <section className="detail-actions">
          {upcoming ? (
            <div className="detail-upcoming">
              <strong>Launching soon</strong>
              {launchAt !== null && app.countdown !== false && (
                <Countdown target={launchAt} now={now} variant="dark" />
              )}
              <small>Download opens after the countdown.</small>
            </div>
          ) : downloadUrl ? (
            <a
              className="detail-primary-action"
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <DownloadIcon /> Download {app.name}
            </a>
          ) : (
            <button
              type="button"
              className="detail-primary-action is-disabled"
              onClick={() => showNotice(`Download link for ${app.name} is not available yet.`)}
            >
              <DownloadIcon /> Download unavailable
            </button>
          )}
          <a
            className="detail-telegram-action"
            href={appTelegram}
            target="_blank"
            rel="noopener noreferrer"
          >
            ✦ Join Telegram Channel
          </a>
        </section>

        <section className="detail-about">
          <span className="detail-section-label">ABOUT THE APP</span>
          <h2>Discover {app.name}</h2>
          <p>{getAppDescription(app)}</p>
          <div className="detail-feature-grid">
            <div>
              <span>✓</span>
              <p>
                <strong>Quick access</strong>
                <small>Simple mobile navigation</small>
              </p>
            </div>
            <div>
              <span>✓</span>
              <p>
                <strong>Flexible games</strong>
                <small>Multiple play choices</small>
              </p>
            </div>
            <div>
              <span>✓</span>
              <p>
                <strong>Clear rewards</strong>
                <small>Offer details at a glance</small>
              </p>
            </div>
            <div>
              <span>✓</span>
              <p>
                <strong>Mobile ready</strong>
                <small>Made for phone screens</small>
              </p>
            </div>
          </div>
          <p className="detail-disclaimer">
            18+ only. Games may involve financial risk. Review the app's terms and play responsibly.
          </p>
        </section>
      </div>

      {notice && (
        <div className="detail-toast" role="status">
          {notice}
        </div>
      )}
    </main>
  );
}

export { slugify };
