import { slugify, type App, type AppStatus, type PopupFrequency } from "./apps-data";

export const DAY_MS = 24 * 60 * 60 * 1000;

export function launchTime(app: Pick<App, "launchAt">): number | null {
  if (!app.launchAt) return null;
  const time = Date.parse(app.launchAt);
  return Number.isFinite(time) ? time : null;
}

/** The status an app has right now: an upcoming app switches by itself once its launch time has passed. */
export function effectiveStatus(app: App, now: number): AppStatus {
  const base: AppStatus =
    app.status ??
    (app.section === "upcoming" ? "upcoming" : app.tag === "new" || app.category === "new" ? "new" : "published");
  if (base !== "upcoming") return base;
  const time = launchTime(app);
  if (time !== null && now >= time) return app.afterLaunch ?? "new";
  return "upcoming";
}

export function isVisible(app: App): boolean {
  return app.hidden !== true;
}

export function isRecommended(app: App): boolean {
  return isVisible(app) && app.recommended === true;
}

export function isInUpcomingSection(app: App, now: number): boolean {
  return isVisible(app) && app.showInUpcoming !== false && effectiveStatus(app, now) === "upcoming";
}

export type PopupKind = "upcoming" | "launch";
export type PopupCandidate = { kind: PopupKind; app: App; key: string };

/** Popups that may show, upcoming apps first. Only one of them is ever shown per visit. */
export function popupCandidates(apps: App[], now: number): PopupCandidate[] {
  const upcoming: PopupCandidate[] = [];
  const launched: PopupCandidate[] = [];
  for (const app of apps) {
    if (!isVisible(app) || app.popup !== true) continue;
    const status = effectiveStatus(app, now);
    if (status === "upcoming") upcoming.push({ kind: "upcoming", app, key: `${slugify(app.name)}:upcoming` });
    else if (status === "new" || status === "latest") launched.push({ kind: "launch", app, key: `${slugify(app.name)}:launch` });
  }
  return [...upcoming, ...launched];
}

export type PopupHistory = { lastSeen: number | null; seenThisSession: boolean; seenThisVisit: boolean };

export function shouldShowPopup(frequency: PopupFrequency | undefined, history: PopupHistory, now: number): boolean {
  if (history.seenThisVisit) return false;
  switch (frequency ?? "session") {
    case "always":
      return true;
    case "session":
      return !history.seenThisSession;
    case "daily":
      return history.lastSeen === null || now - history.lastSeen >= DAY_MS;
    case "once":
      return history.lastSeen === null;
  }
}

export function splitCountdown(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
