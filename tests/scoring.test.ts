import { describe, expect, it } from "vitest";
import { bestAction, gap, mostArgued, packLike, points, score, verdict, type Action } from "../src/rules/scoring";

const straightener = { him: -8, her: 8, home: false };
const teddy = { him: -4, her: 10, home: true };

describe("worked examples", () => {
  it.each<[Action, number, number]>([
    ["PACK", -8, 8],
    ["KEEP", 4, -4],
    ["THROW", 8, -8],
  ])("hair straightener %s gives HIM %i, HER %i", (a, him, her) => {
    expect(points(a, straightener.him, false)).toBe(him);
    expect(points(a, straightener.her, false)).toBe(her);
  });

  it.each<[Action, number, number]>([
    ["PACK", -4, -5],
    ["KEEP", -2, 10],
    ["THROW", 4, -10],
  ])("childhood teddy %s gives HIM %i, HER %i", (a, him, her) => {
    expect(points(a, teddy.him, true)).toBe(him);
    expect(points(a, teddy.her, true)).toBe(her);
  });
});

describe("judge score", () => {
  it("is 100 × points ÷ sum of |v|, rounded", () => {
    // HIM: -8 + -2 = -10 of 12 → -83. HER: 8 + 10 = 18 of 18 → 100.
    const s = score([
      { item: straightener, action: "PACK" },
      { item: teddy, action: "KEEP" },
    ]);
    expect(s).toMatchObject({ him: -83, her: 100 });
    expect(gap(s)).toBe(183);
  });

  it("adds 5 per card and 10 for a perfect pack, leaving the gap alone", () => {
    const swipes = [{ item: straightener, action: "PACK" as Action }];
    const s = score(swipes, { cards: 2, perfect: true });
    expect(s).toEqual({ him: -80, her: 120, baseHim: -100, baseHer: 100 });
    expect(gap(s)).toBe(gap(score(swipes)));
  });

  it("doubles gold items for both judges", () => {
    const passport = { him: 10, her: 10, home: false };
    const plain = score([
      { item: passport, action: "PACK" },
      { item: straightener, action: "PACK" },
    ]);
    const gold = score([
      { item: passport, action: "PACK" },
      { item: { ...straightener, gold: true }, action: "PACK" },
    ]);
    expect(plain).toMatchObject({ him: 11, her: 100 });
    expect(gold).toMatchObject({ him: -23, her: 100 });
  });

  it("is 0 with nothing dealt", () => {
    expect(score([])).toMatchObject({ him: 0, her: 0 });
  });
});

describe("pack like", () => {
  it("counts only items where the judges' best actions differ", () => {
    expect(bestAction(-8, false)).toBe("THROW");
    expect(bestAction(8, false)).toBe("PACK");
    expect(bestAction(10, true)).toBe("KEEP");
    expect(bestAction(0, false)).toBe("THROW");
    const passport = { him: 10, her: 10, home: false };
    const r = packLike([
      { item: passport, action: "PACK" },
      { item: straightener, action: "PACK" },
      { item: straightener, action: "THROW" },
      { item: straightener, action: "THROW" },
      { item: teddy, action: "THROW" },
    ]);
    expect(r).toEqual({ judge: "HIM", pct: 75 });
  });

  it("is left out when no swipe matched either judge", () => {
    expect(packLike([{ item: straightener, action: "KEEP" }])).toBeNull();
  });
});

describe("verdict", () => {
  it.each([
    [50, 50, "BALANCED"],
    [90, 55, "BALANCED"],
    [-1, -1, "CHAOS"],
    [-1, -60, "CHAOS"],
    [60, 20, "HIS"],
    [39, -1, "HIS"],
    [20, 60, "HERS"],
    [-5, 40, "HERS"],
    [-50, -10, "CHAOS"],
    [59, 20, "MIDDLE"],
    [0, -5, "MIDDLE"],
    [49, 49, "MIDDLE"],
  ])("HIM %i, HER %i is %s", (him, her, v) => {
    expect(verdict({ him, her })).toBe(v);
  });
});

describe("most argued", () => {
  it("ranks swipes by the difference between the judges' points", () => {
    const passport = { him: 10, her: 10, home: false };
    expect(
      mostArgued([
        { item: passport, action: "PACK" },
        { item: straightener, action: "KEEP" },
        { item: teddy, action: "THROW" },
        { item: straightener, action: "PACK" },
      ]),
    ).toEqual([3, 2, 1]);
  });
});

describe("forgive cards", () => {
  const passport = { him: 10, her: 10, home: false };
  const swipes = [
    { item: passport, action: "THROW" as Action },
    { item: straightener, action: "PACK" as Action },
    { item: teddy, action: "KEEP" as Action },
  ];

  it("cancel each judge's most costly swipe", () => {
    // HIM: -10, -8, -2 of 22. HER: -10, +8, +10 of 28.
    expect(score(swipes)).toMatchObject({ him: -91, her: 29 });
    expect(score(swipes, { cards: 1, perfect: false, forgive: 1 })).toMatchObject({ him: -45 + 5, her: 64 + 5 });
  });

  it("two cancel the two worst swipes", () => {
    expect(score(swipes, { cards: 2, perfect: false, forgive: 2 })).toMatchObject({ him: -9 + 10, her: 64 + 10 });
  });

  it("never turn a gain into nothing", () => {
    const good = [{ item: passport, action: "PACK" as Action }];
    expect(score(good, { cards: 1, perfect: false, forgive: 1 }).baseHim).toBe(100);
  });
});
