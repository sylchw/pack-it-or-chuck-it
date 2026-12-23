import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { drawMovingDay } from "../src/rules/movingDay";
import { mulberry32, shuffle } from "../src/rules/random";

const content = loadContent(`${__dirname}/../packs`);

describe("mulberry32", () => {
  it("matches the published first value for seed 1", () => {
    expect(mulberry32(1)()).toBe(0.6270739405881613);
  });

  it("stays in [0, 1)", () => {
    const r = mulberry32(0xffffff);
    for (let i = 0; i < 10000; i++) {
      const x = r();
      expect(x >= 0 && x < 1).toBe(true);
    }
  });
});

describe("shuffle", () => {
  it("is a permutation", () => {
    const xs = Array.from({ length: 20 }, (_, i) => i);
    expect(shuffle(mulberry32(7), xs).sort((a, b) => a - b)).toEqual(xs);
  });
});

describe("Moving Day draw", () => {
  const ids = (seed: number) => drawMovingDay(seed, content.core, content.packs.singapore).deck.map((i) => i.id);

  it("gives the same order for the same seed", () => {
    expect(ids(12345)).toEqual(ids(12345));
    expect(drawMovingDay(12345, content.core, content.packs.singapore).bonuses.map((b) => b.id)).toEqual(
      drawMovingDay(12345, content.core, content.packs.singapore).bonuses.map((b) => b.id),
    );
  });

  it("gives different orders for different seeds", () => {
    const orders = new Set(Array.from({ length: 50 }, (_, s) => ids(s).join(",")));
    expect(orders.size).toBe(50);
  });

  it("deals all 12 items once, plus the two forgive bonuses", () => {
    const d = drawMovingDay(99, content.core, content.packs.singapore);
    expect(new Set(d.deck.map((i) => i.id)).size).toBe(12);
    expect(d.bonuses.map((b) => b.effect.kind)).toEqual(["forgive", "forgive"]);
  });

  it("runs with just the 8 shared items before a pack is chosen", () => {
    const d = drawMovingDay(99, content.core);
    expect(d.deck).toHaveLength(8);
    expect(d.bonuses).toEqual([]);
  });
});
