import { describe, expect, it } from "vitest";
import type { App } from "./apps-data";
import { DAY_MS, effectiveStatus, popupCandidates, shouldShowPopup, splitCountdown } from "./promo";

const base: App = { name: "Rush Gala", img: "", bonusLow: 0, bonusHigh: 0, min: 100 };
const launch = Date.parse("2027-01-10T10:00:00Z");

describe("automatic launch status", () => {
  it("stays upcoming until the launch time", () => {
    expect(
      effectiveStatus(
        { ...base, status: "upcoming", launchAt: "2027-01-10T10:00:00Z" },
        launch - 1,
      ),
    ).toBe("upcoming");
  });
  it("switches to the configured status when the countdown reaches zero", () => {
    const app: App = {
      ...base,
      status: "upcoming",
      launchAt: "2027-01-10T10:00:00Z",
      afterLaunch: "published",
    };
    expect(effectiveStatus(app, launch)).toBe("published");
    expect(effectiveStatus({ ...app, afterLaunch: "latest" }, launch + 5)).toBe("latest");
  });
});

describe("popup selection", () => {
  it("only offers enabled, visible apps and puts upcoming apps first", () => {
    const apps: App[] = [
      { ...base, name: "New One", status: "new", popup: true },
      { ...base, name: "Soon", status: "upcoming", popup: true },
      { ...base, name: "Off", status: "upcoming", popup: false },
      { ...base, name: "Hidden", status: "upcoming", popup: true, hidden: true },
      { ...base, name: "Old", status: "published", popup: true },
    ];
    expect(popupCandidates(apps, 0).map((c) => `${c.app.name}:${c.kind}`)).toEqual([
      "Soon:upcoming",
      "New One:launch",
    ]);
  });
});

describe("popup frequency", () => {
  const fresh = { lastSeen: null, seenThisSession: false, seenThisVisit: false };
  it("never repeats within the same visit", () => {
    expect(shouldShowPopup("always", { ...fresh, seenThisVisit: true }, 0)).toBe(false);
  });
  it("shows once per session by default", () => {
    expect(shouldShowPopup(undefined, fresh, 0)).toBe(true);
    expect(shouldShowPopup(undefined, { ...fresh, seenThisSession: true }, 0)).toBe(false);
  });
  it("waits a full day for the daily setting", () => {
    expect(shouldShowPopup("daily", { ...fresh, lastSeen: 1000 }, 1000 + DAY_MS - 1)).toBe(false);
    expect(shouldShowPopup("daily", { ...fresh, lastSeen: 1000 }, 1000 + DAY_MS)).toBe(true);
  });
  it("shows only one time ever for the once setting", () => {
    expect(shouldShowPopup("once", { ...fresh, lastSeen: 5 }, 5 + 10 * DAY_MS)).toBe(false);
  });
});

describe("countdown", () => {
  it("splits the remaining time and stops at zero", () => {
    expect(splitCountdown(((1 * 24 + 20) * 60 + 27) * 60_000 + 15_000, 0)).toEqual({
      days: 1,
      hours: 20,
      minutes: 27,
      seconds: 15,
    });
    expect(splitCountdown(0, 5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
});
