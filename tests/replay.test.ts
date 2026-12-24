import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import type { CodedAction } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { dealTrip } from "../src/rules/deal";
import { drawMovingDay } from "../src/rules/movingDay";
import { replay } from "../src/rules/replay";
import { weighIn } from "../src/rules/scale";

const content = loadContent(`${__dirname}/../packs`);
const sg = content.packs.singapore;

describe("replay from a code", () => {
  it("matches the weigh-in the player saw, for many trips", () => {
    let perfects = 0;
    for (let seed = 0; seed < 400; seed++) {
      const deal = dealTrip(seed, content.core, sg);
      const actions = deal.items.map((_, i) => ((seed + i) % 3) as CodedAction);
      const cards = seed % 4;
      const earned = deal.bonuses.slice(0, cards);
      const packed = deal.items.flatMap((it, index) => (actions[index] === 0 ? [{ index, tenths: it.tenths, cloth: it.cloth }] : []));
      const w = weighIn(deal.trip.bag, packed, earned.map((b) => b.effect));
      const r = replay(content.core, sg, { version: CONTENT_VERSION, pack: "singapore", level: "dice", seed }, { player: "first", actions, bonuses: cards });
      expect(r.perfect).toBe(w.outcome !== "over" && w.perfect);
      expect(r.forgive).toBe(earned.filter((b) => b.effect.kind === "forgive").length);
      if (r.perfect) perfects++;
    }
    expect(perfects).toBeGreaterThan(0);
  });

  it("counts dumped items as packed for the weigh-in", () => {
    const deal = dealTrip(3, content.core, sg);
    const all0 = deal.items.map(() => 0 as CodedAction);
    const all3 = deal.items.map(() => 3 as CodedAction);
    const sc = { version: CONTENT_VERSION, pack: "singapore" as const, level: "dice" as const, seed: 3 };
    expect(replay(content.core, sg, sc, { player: "second", actions: all3, bonuses: 3 })).toEqual(
      replay(content.core, sg, sc, { player: "second", actions: all0, bonuses: 3 }),
    );
  });

  it("gives Moving Day its forgive cards and no perfect pack", () => {
    const sc = { version: CONTENT_VERSION, pack: "singapore" as const, level: "movingDay" as const, seed: 5 };
    expect(drawMovingDay(5, content.core, sg).bonuses).toHaveLength(2);
    expect(replay(content.core, sg, sc, { player: "first", actions: [], bonuses: 2 })).toEqual({ perfect: false, forgive: 2 });
  });
});
