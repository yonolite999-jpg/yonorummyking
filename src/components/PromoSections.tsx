import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { normalizeWebUrl, slugify, TELEGRAM, type App } from "@/lib/apps-data";
import {
  effectiveStatus,
  isInUpcomingSection,
  isRecommended,
  launchTime,
  popupCandidates,
  shouldShowPopup,
  splitCountdown,
  type PopupCandidate,
} from "@/lib/promo";

/** Current time, ticking every second. Null until the page is running in the browser. */
export function useNow(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function formatLaunchDate(app: App): string | null {
  const time = launchTime(app);
  if (time === null) return null;
  return new Date(time).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export function Countdown({ target, now, variant }: { target: number; now: number | null; variant: "popup" | "light" | "dark" }) {
  const parts = now === null ? null : splitCountdown(target, now);
  const cells: Array<[string, number | undefined]> = [
    ["Days", parts?.days],
    ["Hours", parts?.hours],
    ["Minutes", parts?.minutes],
    ["Seconds", parts?.seconds],
  ];
  const label = parts ? `${parts.days} days ${parts.hours} hours ${parts.minutes} minutes left` : "Countdown";
  return (
    <div className={`promo-count promo-count-${variant}`} role="timer" aria-label={label}>
      {cells.map(([name, value]) => (
        <div className="promo-count-cell" key={name}>
          <strong>{value === undefined ? "--" : pad(value)}</strong>
          <span>{name}</span>
        </div>
      ))}
    </div>
  );
}

function logoFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.src = "/logo.jpg";
}

function Carousel({ label, className, children }: { label: string; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: direction * Math.max(240, el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <div className="promo-carousel">
      <button type="button" className="promo-arrow promo-arrow-prev" aria-label={`Previous ${label}`} onClick={() => scroll(-1)}>‹</button>
      <div className={`promo-track ${className}`} ref={ref} role="list" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <button type="button" className="promo-arrow promo-arrow-next" aria-label={`Next ${label}`} onClick={() => scroll(1)}>›</button>
    </div>
  );
}

export function RecommendedSection({ apps, now }: { apps: App[]; now: number | null }) {
  const list = apps.filter(isRecommended);
  if (!list.length) return null;
  const at = now ?? 0;
  return (
    <section className="reco-section" id="recommended" aria-labelledby="reco-title">
      <div className="container">
        <h2 className="reco-title" id="reco-title"><span className="reco-star" aria-hidden="true">⭐</span> Recommended by our experts</h2>
        <Carousel label="Recommended apps" className="reco-track">
          {list.map((app) => {
            const status = effectiveStatus(app, at);
            const time = launchTime(app);
            const date = formatLaunchDate(app);
            const upcoming = status === "upcoming";
            return (
              <article className="reco-card" role="listitem" key={app.name}>
                {upcoming && <span className="reco-badge reco-badge-upcoming">UPCOMING</span>}
                {(status === "new" || status === "latest") && <span className="reco-badge reco-badge-new">{status === "latest" ? "LATEST" : "NEW"}</span>}
                <div className="reco-logo"><img src={app.img} alt={`${app.name} logo`} width="150" height="150" loading="lazy" onError={logoFallback} /></div>
                <h3>{app.name}</h3>
                {app.bonusHigh > 0 && <p className="reco-bonus"><span aria-hidden="true">🎁</span> {app.bonusLow}–{app.bonusHigh}</p>}
                {app.desc && <p className="reco-desc">{app.desc}</p>}
                {upcoming ? (
                  <div className="reco-launch">
                    <span className="reco-launch-label"><span aria-hidden="true">⏳</span> {time !== null && app.countdown !== false ? "LAUNCHING IN" : "COMING SOON"}</span>
                    {time !== null && app.countdown !== false && <Countdown target={time} now={now} variant="light" />}
                    {date && <small>Launch: {date}</small>}
                  </div>
                ) : (
                  <>
                    {date && status !== "published" && <p className="reco-date">Launched {date}</p>}
                    <Link to="/app/$slug" params={{ slug: slugify(app.name) }} className="reco-cta"><span aria-hidden="true">▶</span> Play Now</Link>
                  </>
                )}
              </article>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}

export function UpcomingSection({ apps, now }: { apps: App[]; now: number | null }) {
  const at = now ?? 0;
  const list = apps.filter((app) => isInUpcomingSection(app, at));
  if (!list.length) return null;
  return (
    <section className="upc-section" id="upcoming" aria-labelledby="upc-title">
      <div className="container">
        <h2 className="upc-title" id="upc-title"><span aria-hidden="true">🚀</span> Upcoming Applications</h2>
        <Carousel label="Upcoming applications" className="upc-track">
          {list.map((app) => {
            const time = launchTime(app);
            const date = formatLaunchDate(app);
            const telegram = app.telegramUrl ? normalizeWebUrl(app.telegramUrl) : undefined;
            return (
              <article className="upc-card" role="listitem" key={app.name}>
                <div className="upc-head">
                  <img src={app.img} alt={`${app.name} logo`} width="72" height="72" loading="lazy" onError={logoFallback} />
                  <div>
                    <span className="upc-badge">UPCOMING</span>
                    <h3>{app.name}</h3>
                  </div>
                </div>
                {app.desc && <p className="upc-desc">{app.desc}</p>}
                {time !== null && app.countdown !== false
                  ? <Countdown target={time} now={now} variant="dark" />
                  : <p className="upc-soon">Coming soon</p>}
                {date && <p className="upc-date">Launch: {date}</p>}
                {telegram && <a className="upc-notify" href={telegram} target="_blank" rel="noopener noreferrer">Get launch updates</a>}
              </article>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}

const SEEN_PREFIX = "yge_popup_seen:";
const seenThisVisit = new Set<string>();

function readHistory(key: string) {
  let lastSeen: number | null = null;
  let seenThisSession = false;
  try {
    const raw = Number(window.localStorage.getItem(SEEN_PREFIX + key));
    if (Number.isFinite(raw) && raw > 0) lastSeen = raw;
    seenThisSession = window.sessionStorage.getItem(SEEN_PREFIX + key) === "1";
  } catch {}
  return { lastSeen, seenThisSession, seenThisVisit: seenThisVisit.has(key) };
}

function markSeen(key: string) {
  seenThisVisit.add(key);
  try {
    window.localStorage.setItem(SEEN_PREFIX + key, String(Date.now()));
    window.sessionStorage.setItem(SEEN_PREFIX + key, "1");
  } catch {}
}

export function PromoPopup({ apps, now }: { apps: App[]; now: number | null }) {
  const [active, setActive] = useState<PopupCandidate | null>(null);
  const [closing, setClosing] = useState(false);
  const decided = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Only one popup per visit, whichever app it is for.
    if (decided.current || seenThisVisit.size > 0) return;
    const current = Date.now();
    const pick = popupCandidates(apps, current).find((c) => shouldShowPopup(c.app.popupFrequency, readHistory(c.key), current));
    if (!pick) return;
    const id = window.setTimeout(() => {
      decided.current = true;
      markSeen(pick.key);
      setActive(pick);
    }, 900);
    return () => window.clearTimeout(id);
  }, [apps]);

  const close = () => {
    setClosing(true);
    window.setTimeout(() => { setActive(null); setClosing(false); }, 220);
  };

  useEffect(() => {
    if (!active) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (!active) return null;
  const { app, kind } = active;
  const time = launchTime(app);
  const date = formatLaunchDate(app);
  const telegram = app.telegramUrl ? normalizeWebUrl(app.telegramUrl) : undefined;
  const site = app.url && app.url !== TELEGRAM ? normalizeWebUrl(app.url) : undefined;
  let siteHost: string | null = null;
  if (site) { try { siteHost = new URL(site).hostname.replace(/^www\./, ""); } catch {} }

  return (
    <div className={`promo-overlay${closing ? " is-closing" : ""}`} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className={`promo-popup promo-popup-${kind}`} role="dialog" aria-modal="true" aria-labelledby="promo-popup-name">
        <button type="button" className="promo-close" aria-label="Close" onClick={close} ref={closeRef}>✕</button>
        <span className="promo-gem promo-gem-top" aria-hidden="true" />
        <span className="promo-gem promo-gem-bottom" aria-hidden="true" />
        {app.popupBg && <div className="promo-art" style={{ backgroundImage: `url(${JSON.stringify(app.popupBg)})` }} aria-hidden="true" />}
        <div className="promo-body">
          {kind === "launch" && <span className="promo-new-badge">NEW LAUNCH</span>}
          <div className="promo-logo"><img src={app.img} alt={`${app.name} logo`} width="112" height="112" onError={logoFallback} /></div>
          <h2 className="promo-name" id="promo-popup-name">{app.name}</h2>

          {kind === "upcoming" ? (
            <>
              <p className="promo-title">{app.popupTitle?.trim() || "COMING SOON"}</p>
              <p className="promo-desc">{app.popupDesc?.trim() || "Get ready — we're launching soon!"}</p>
              {time !== null && app.countdown !== false && <Countdown target={time} now={now} variant="popup" />}
              {date && <p className="promo-date">Launch: {date}</p>}
              <p className="promo-note"><span aria-hidden="true">⬇</span> Download opens after countdown</p>
              {telegram && (
                <>
                  <div className="promo-divider" aria-hidden="true"><span /></div>
                  <p className="promo-join">JOIN BEFORE LAUNCH</p>
                  <p className="promo-join-sub">Follow our Telegram for launch updates</p>
                  <a className="promo-tg" href={telegram} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">➤</span> JOIN TELEGRAM CHANNEL</a>
                </>
              )}
            </>
          ) : (
            <>
              {app.popupTitle?.trim() && <p className="promo-title promo-title-sm">{app.popupTitle.trim()}</p>}
              {date && <p className="promo-date">Launched {date}</p>}
              <p className="promo-desc">{app.popupDesc?.trim() || app.desc?.trim() || `${app.name} is now live. Tap below to see the details.`}</p>
              {site && siteHost && <a className="promo-site" href={site} target="_blank" rel="noopener noreferrer">🌐 {siteHost}</a>}
              <Link to="/app/$slug" params={{ slug: slugify(app.name) }} className="promo-cta" onClick={close}>EXPLORE APP</Link>
              {telegram && <a className="promo-tg promo-tg-sm" href={telegram} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">➤</span> Join Telegram</a>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
