import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { getPublicDirectory } from "@/lib/apps-settings.functions";
import {
  TELEGRAM,
  isDirectDownloadUrl,
  normalizeWebUrl,
  slugify,
  type PublicGame,
} from "@/lib/apps-data";

export const Route = createFileRoute("/app/$slug")({
  loader: async () => {
    try {
      return await getPublicDirectory();
    } catch {
      return { games: [], cardTheme: "photo" as const };
    }
  },
  pendingComponent: () => <div className="app-detail-page" role="status">Loading game details…</div>,
  component: AppDetail,
  head: ({ params, loaderData }) => {
    const app = loaderData?.games.find((item) => slugify(item.name) === params.slug);
    const title = app ? `${app.name} — Free-to-Play Game | YONO GAMES EMPIRE` : "Game details — YONO GAMES EMPIRE";
    const desc = app?.desc?.trim() || (app ? `Explore ${app.name}, an age-appropriate free-to-play game listed in the YONO GAMES EMPIRE directory.` : "Explore age-appropriate free-to-play game details in the YONO GAMES EMPIRE directory.");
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
    <main className="app-detail-page app-detail-missing">
      <h1>App not found</h1>
      <Link to="/" className="detail-primary-action">Back to all apps</Link>
    </main>
  ),
});

function getAppDescription(app: PublicGame) {
  return app.desc?.trim() || `${app.name} is listed as an age-appropriate, free-to-play game. Explore its category and the game information supplied for this directory.`;
}

function DownloadIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 20h14" /></svg>;
}

function AppDetail() {
  const { slug } = Route.useParams();
  const settings = Route.useLoaderData();
  const app = settings.games.find((item) => slugify(item.name) === slug);
  const [notice, setNotice] = useState<string | null>(null);
  if (!app) throw notFound();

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
      await navigator.share({ title: app.name, text: `Check out ${app.name}`, url: window.location.href }).catch(() => undefined);
      return;
    }
    await copyPage();
  };

  const downloadUrl = isDirectDownloadUrl(app.url) ? normalizeWebUrl(app.url) : undefined;

  return (
    <main className="app-detail-page">
      <div className="detail-shell">
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>›</span><Link to="/">Apps</Link><span>›</span><strong>{app.name}</strong>
        </nav>

        <section className="detail-identity">
          <div className="detail-logo-wrap">
            <img src={app.img} alt={`${app.name} logo`} onError={(event) => { event.currentTarget.src = "/logo.jpg"; }} />
            <span>APP</span>
          </div>
          <div className="detail-heading">
          <h1>{app.name}</h1>
            <p>Free-to-play game listing</p>
            <div className="detail-tools">
              <button type="button" onClick={sharePage} aria-label={`Share ${app.name}`}>↗ <span>Share</span></button>
              <button type="button" onClick={copyPage} aria-label={`Copy ${app.name} page link`}>▣ <span>Copy</span></button>
            </div>
          </div>
        </section>

        <section className="detail-status" aria-label="App availability">
          <div><span className="detail-live-dot" /><div><strong>CURATED LISTING</strong><small>Free-to-play and age-appropriate</small></div></div>
          <div className="detail-rating"><small>CATEGORY</small><strong>{app.genre ?? "Game"}</strong></div>
        </section>

        <section className="detail-facts">
          <article><small>GAME CATEGORY</small><strong>{app.genre ?? "Game"}</strong></article>
          <article><small>PLAY STYLE</small><strong>Free to play</strong></article>
        </section>

        <section className="detail-actions">
          {downloadUrl ? (
            <a className="detail-primary-action" href={downloadUrl} target="_blank" rel="noopener noreferrer"><DownloadIcon /> Visit {app.name}</a>
          ) : (
            <button type="button" className="detail-primary-action is-disabled" onClick={() => showNotice(`A game link for ${app.name} is not available yet.`)}><DownloadIcon /> Game link unavailable</button>
          )}
          <a className="detail-telegram-action" href={TELEGRAM} target="_blank" rel="noopener noreferrer">✦ Join Telegram Channel</a>
        </section>

        <section className="detail-about">
          <span className="detail-section-label">ABOUT THE APP</span>
          <h2>Discover {app.name}</h2>
          <p>{getAppDescription(app)}</p>
          <div className="detail-feature-grid">
            <div><span>✓</span><p><strong>Quick access</strong><small>Simple mobile navigation</small></p></div>
            <div><span>✓</span><p><strong>Explore categories</strong><small>Find games by type</small></p></div>
            <div><span>✓</span><p><strong>Details at a glance</strong><small>Read the listing first</small></p></div>
            <div><span>✓</span><p><strong>Mobile ready</strong><small>Made for phone screens</small></p></div>
          </div>
          <p className="detail-disclaimer">This directory lists free-to-play games only. Check the game publisher’s age guidance and terms before playing.</p>
        </section>
      </div>

      {notice && <div className="detail-toast" role="status">{notice}</div>}
    </main>
  );
}

export { slugify };