import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { mulberry32 } from "../src/rules/random";
import { isRide, rollTrip } from "../src/rules/trip";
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
      expect(new Set(t.map((x) => x.destination.id)).size).toBe(8);
      expect(new Set(t.map((x) => x.lengthFace))).toEqual(new Set([0, 1]));
      const flights = t.filter((x) => !isRide(x.bag));
      const rides = t.filter((x) => isRide(x.bag));
      expect(new Set(flights.map((x) => x.bag))).toEqual(new Set([7, "backpack", 20, 30]));
      expect(new Set(rides.map((x) => x.bag))).toEqual(new Set(["car_small", "car", "car_xl"]));
      for (const x of t) expect(isRide(x.bag), x.destination.id).toBe(x.destination.tags.includes("ride"));
      const sevens = flights.filter((x) => x.bag === 7).length / flights.length;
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
    expect(tripValues(coat, ["hot"])).toEqual({ need: -10, split: false });
    expect(tripValues(coat, ["cold"])).toEqual({ need: 10, split: false });
    expect(tripValues(passport, ["cold", "domestic"])).toEqual({ need: -4, split: false });
    expect(tripValues(outfits, ["long"])).toEqual({ need: 10, split: true });
    expect(tripValues(outfits, ["short"])).toEqual({ need: 8, split: true });
    const twoMatch = { ...coat, overrides: [{ tag: "cold" as const, need: 2, split: false }, { tag: "short" as const, need: 4, split: true }] };
    expect(tripValues(twoMatch, ["cold", "short"])).toEqual({ need: 4, split: true });
  });
});
