import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { mulberry32 } from "../src/rules/random";
import { rollTrip } from "../src/rules/trip";
import { tripValues } from "../src/rules/values";

const content = loadContent(`${__dirname}/../packs`);
const packs = Object.values(content.packs);

function trips(pack = content.packs.singapore, n = 5000) {
  return Array.from({ length: n }, (_, seed) => rollTrip(mulberry32(seed), pack));
}

describe("rollTrip", () => {
  it("is the same for the same seed", () => {
    expect(rollTrip(mulberry32(42), content.packs.singapore)).toEqual(rollTrip(mulberry32(42), content.packs.singapore));
  });

  it("lands every destination, both lengths and every bag", () => {
    for (const pack of packs) {
      const t = trips(pack);
      expect(new Set(t.map((x) => x.destination.id)).size).toBe(6);
      expect(new Set(t.map((x) => x.lengthFace))).toEqual(new Set([0, 1]));
      expect(new Set(t.map((x) => x.bag))).toEqual(new Set([7, "backpack", 20, 30]));
      const sevens = t.filter((x) => x.bag === 7).length / t.length;
      expect(sevens).toBeGreaterThan(0.13);
      expect(sevens).toBeLessThan(0.2);
    }
  });

  it("is golden about 1 roll in 10", () => {
    for (const pack of packs) {
      const share = trips(pack).filter((x) => x.golden).length / 5000;
      expect(share).toBeGreaterThan(0.08);
      expect(share).toBeLessThan(0.12);
    }
  });

  it("tags hot, cold and domestic from the destination, short and long from the length", () => {
    const all = packs.flatMap((p) => trips(p, 3000));
    for (const t of all) {
      expect(t.tags.includes("short")).toBe(t.days <= 3);
      expect(t.tags.includes("long")).toBe(t.days >= 10);
      for (const tag of t.destination.tags) expect(t.tags).toContain(tag);
    }
    for (const tag of ["hot", "cold", "domestic", "short", "long"]) expect(all.some((t) => t.tags.includes(tag as never)), tag).toBe(true);
  });

  it("applies overrides for the trip's tags, last match winning", () => {
    const core = content.core.tripItems;
    const coat = core.find((i) => i.id === "coat")!;
    const passport = core.find((i) => i.id === "passport")!;
    const outfits = core.find((i) => i.id === "outfits")!;
    expect(tripValues(coat, ["hot"])).toEqual({ him: -10, her: -10 });
    expect(tripValues(coat, ["cold"])).toEqual({ him: 8, her: 10 });
    expect(tripValues(passport, ["cold", "domestic"])).toEqual({ him: -4, her: -4 });
    expect(tripValues(outfits, ["long"])).toEqual({ him: -8, her: 10 });
    expect(tripValues(outfits, ["short"])).toEqual({ him: -10, her: 8 });
    const twoMatch = { ...coat, overrides: [{ tag: "cold" as const, him: 2, her: 2 }, { tag: "short" as const, him: 4, her: 6 }] };
    expect(tripValues(twoMatch, ["cold", "short"])).toEqual({ him: 4, her: 6 });
  });
});
