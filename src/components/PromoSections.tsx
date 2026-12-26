import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { normalizeWebUrl, slugify, TELEGRAM, type App } from "@/lib/apps-data";
import {
  effectiveStatus,
  isRecommended,
  launchTime,
  popupCandidates,
  shouldShowPopup,
  splitCountdown,
  type PopupCandidate,
} from "@/lib/promo";
import { AppSticker } from "@/components/AppSticker";
import launchFrame from "@/assets/launch-frame.webp.asset.json";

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
  return new Date(time).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function Countdown({
  target,
  now,
  variant,
}: {
  target: number;
  now: number | null;
  variant: "popup" | "light" | "dark";
}) {
  const parts = now === null ? null : splitCountdown(target, now);
  const cells: Array<[string, number | undefined]> = [
    ["Days", parts?.days],
    ["Hours", parts?.hours],
    ["Minutes", parts?.minutes],
    ["Seconds", parts?.seconds],
  ];
  const label = parts
    ? `${parts.days} days ${parts.hours} hours ${parts.minutes} minutes left`
    : "Countdown";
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

function Carousel({
  label,
  className,
  resetKey,
  children,
}: {
  label: string;
  className: string;
  resetKey: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // When the first card changes (settings loaded, an app launched), start again from the first card.
  useEffect(() => {
    if (ref.current) ref.current.scrollLeft = 0;
  }, [resetKey]);
  const scroll = (direction: 1 | -1) => {
    const el = ref.current;
    if (el)
      el.scrollBy({ left: direction * Math.max(240, el.clientWidth * 0.8), behavior: "smooth" });
  };
  return (
    <div className="promo-carousel">
      <button
        type="button"
        className="promo-arrow promo-arrow-prev"
        aria-label={`Previous ${label}`}
        onClick={() => scroll(-1)}
      >
        ‹
      </button>
      <div
        className={`promo-track ${className}`}
        ref={ref}
        role="list"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>
      <button
        type="button"
        className="promo-arrow promo-arrow-next"
        aria-label={`Next ${label}`}
        onClick={() => scroll(1)}
      >
        ›
      </button>
    </div>
  );
}

export function RecommendedSection({ apps, now }: { apps: App[]; now: number | null }) {
  const at = now ?? 0;
  // Upcoming apps come first, then apps the admin marked as recommended, then every other visible app.
  const rank = (app: App) =>
    effectiveStatus(app, at) === "upcoming" ? 0 : isRecommended(app) ? 1 : 2;
  const list = apps
    .map((app, index) => ({ app, index }))
    .sort((a, b) => rank(a.app) - rank(b.app) || a.index - b.index)
    .map((item) => item.app);
  if (!list.length) return null;
  return (
    <section className="reco-section" id="recommended" aria-labelledby="reco-title">
      <div className="container">
        <h2 className="reco-title" id="reco-title">
          <span className="reco-star" aria-hidden="true">
            ⭐
          </span>{" "}
          Recommended by our experts
        </h2>
        <Carousel label="Recommended apps" className="reco-track" resetKey={list[0]?.name ?? ""}>
          {list.map((app) => {
            const status = effectiveStatus(app, at);
            const time = launchTime(app);
            const date = formatLaunchDate(app);
            const upcoming = status === "upcoming";
            return (
              <article className="reco-card" role="listitem" key={app.name}>
                {upcoming && <span className="reco-badge reco-badge-upcoming">UPCOMING</span>}
                {(status === "new" || status === "latest") && (
                  <span className="reco-badge reco-badge-new">
                    {status === "latest" ? "LATEST" : "NEW"}
                  </span>
                )}
                <div className="reco-logo">
                  <img
                    src={app.img}
                    alt={`${app.name} logo`}
                    width="110"
                    height="110"
                    loading="lazy"
                    onError={logoFallback}
                  />
                  {status === "published" && <AppSticker tag={app.tag} />}
                </div>
                <h3>{app.name}</h3>
                {app.bonusHigh > 0 && (
                  <p className="reco-bonus">
                    <span aria-hidden="true">🎁</span> {app.bonusLow}–{app.bonusHigh}
                  </p>
                )}
                {app.desc && <p className="reco-desc">{app.desc}</p>}
                {upcoming ? (
                  <div className="reco-launch">
                    <span className="reco-launch-label">
                      <span aria-hidden="true">⏳</span>{" "}
                      {time !== null && app.countdown !== false ? "LAUNCHING IN" : "COMING SOON"}
                    </span>
                    {time !== null && app.countdown !== false && (
                      <Countdown target={time} now={now} variant="light" />
                    )}
                    {date && <small>Launch: {date}</small>}
                  </div>
                ) : (
                  <>
                    {date && status !== "published" && <p className="reco-date">Launched {date}</p>}
                    <Link to="/app/$slug" params={{ slug: slugify(app.name) }} className="reco-cta">
                      <span aria-hidden="true">▶</span> Play Now
                    </Link>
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
    const pick = popupCandidates(apps, current).find((c) =>
      shouldShowPopup(c.app.popupFrequency, readHistory(c.key), current),
    );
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
    window.setTimeout(() => {
      setActive(null);
      setClosing(false);
    }, 220);
  };

  useEffect(() => {
    if (!active) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (!active) return null;
  const { app, kind } = active;
  const time = launchTime(app);
  const date = formatLaunchDate(app);
  const ownTelegram = app.telegramUrl ? normalizeWebUrl(app.telegramUrl) : undefined;
  // The Coming Soon banner always invites visitors to Telegram: the app's own channel, or the site's.
  const telegram = ownTelegram ?? TELEGRAM;
  const site = app.url && app.url !== TELEGRAM ? normalizeWebUrl(app.url) : undefined;
  let siteHost: string | null = null;
  if (site) {
    try {
      siteHost = new URL(site).hostname.replace(/^www\./, "");
    } catch {}
  }

  return (
    <div
      className={`promo-overlay${closing ? " is-closing" : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className={`promo-popup promo-popup-${kind}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-popup-name"
      >
        <img
          className={`promo-frame${app.popupBg ? " promo-frame-custom" : ""}`}
          src={app.popupBg || launchFrame.url}
          alt=""
          width="1056"
          height="1504"
          decoding="async"
        />
        <button
          type="button"
          className="promo-close"
          aria-label="Close"
          onClick={close}
          ref={closeRef}
        >
          ✕
        </button>
        <div className="promo-body">
          {kind === "launch" && <span className="promo-new-badge">NEW LAUNCH</span>}
          <div className="promo-logo">
            <img
              src={app.img}
              alt={`${app.name} logo`}
              width="112"
              height="112"
              onError={logoFallback}
            />
          </div>
          <h2 className="promo-name" id="promo-popup-name">
            {app.name}
          </h2>

          {kind === "upcoming" ? (
            <>
              <p className="promo-title">{app.popupTitle?.trim() || "WE'RE LAUNCHING SOON!"}</p>
              <p className="promo-desc">{app.popupDesc?.trim() || "Get Ready to Play & Win"}</p>
              {time !== null && app.countdown !== false && (
                <Countdown target={time} now={now} variant="popup" />
              )}
              <p className="promo-note">
                <span className="promo-note-icon" aria-hidden="true">
                  ↓
                </span>{" "}
                Download opens after countdown
              </p>
              <div className="promo-divider" aria-hidden="true">
                <span />
              </div>
              <p className="promo-join">JOIN BEFORE LAUNCH</p>
              <p className="promo-join-sub">
                Follow our Telegram for launch updates &amp; exclusive rewards
              </p>
              <a className="promo-tg" href={telegram} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.9 3.3 2.9 10.7c-.9.4-.9 1.2 0 1.5l4.8 1.5 1.9 5.8c.2.6.9.8 1.4.4l2.7-2.3 4.7 3.5c.6.4 1.4.1 1.6-.6l3.3-15.8c.2-1-.6-1.7-1.4-1.4ZM9.9 14.4l8-7.2-6.2 8.2-.3 3.3-1.5-4.3Z"
                  />
                </svg>
                JOIN TELEGRAM CHANNEL
              </a>
            </>
          ) : (
            <>
              {app.popupTitle?.trim() && (
                <p className="promo-title promo-title-sm">{app.popupTitle.trim()}</p>
              )}
              {date && <p className="promo-date">Launched {date}</p>}
              <p className="promo-desc">
                {app.popupDesc?.trim() ||
                  app.desc?.trim() ||
                  `${app.name} is now live. Tap below to see the details.`}
              </p>
              {site && siteHost && (
                <a className="promo-site" href={site} target="_blank" rel="noopener noreferrer">
                  🌐 {siteHost}
                </a>
              )}
              <Link
                to="/app/$slug"
                params={{ slug: slugify(app.name) }}
                className="promo-cta"
                onClick={close}
              >
                EXPLORE APP
              </Link>
              {ownTelegram && (
                <a
                  className="promo-tg promo-tg-sm"
                  href={ownTelegram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span aria-hidden="true">➤</span> Join Telegram
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
