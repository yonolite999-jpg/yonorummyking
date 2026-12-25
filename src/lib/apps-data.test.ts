import { describe, expect, it } from "vitest";
import { toPublicGame, type App } from "./apps-data";

const approvedGame: App = {
  name: "Sample Puzzle",
  img: "/sample-puzzle.png",
  url: "https://games.example/sample-puzzle",
  bonusLow: 0,
  bonusHigh: 0,
  min: 0,
  genre: "Puzzle",
  desc: "A sample free-to-play puzzle game.",
  approvedFreeToPlay: true,
  freeToPlayConfirmedAt: "2026-12-25T21:00:00.000Z",
};

describe("public free-to-play listings", () => {
  it("keeps games hidden until the owner approves them", () => {
    expect(toPublicGame({ ...approvedGame, approvedFreeToPlay: false })).toBeUndefined();
    const withoutApproval: App = { ...approvedGame };
    delete withoutApproval.approvedFreeToPlay;
    expect(toPublicGame(withoutApproval)).toBeUndefined();
    const withoutReviewStamp: App = { ...approvedGame };
    delete withoutReviewStamp.freeToPlayConfirmedAt;
    expect(toPublicGame(withoutReviewStamp)).toBeUndefined();
  });

  it("does not treat a community invite as a game destination", () => {
    expect(toPublicGame({ ...approvedGame, url: "https://t.me/yono-games" })).toBeUndefined();
    expect(toPublicGame({ ...approvedGame, url: "https://whatsapp.com/channel/example" })).toBeUndefined();
  });

  it("publishes only the approved game's directory details", () => {
    expect(toPublicGame(approvedGame)).toEqual({
      name: "Sample Puzzle",
      img: "/sample-puzzle.png",
      url: "https://games.example/sample-puzzle",
      genre: "Puzzle",
      desc: "A sample free-to-play puzzle game.",
      approvedFreeToPlay: true,
    });
  });
});