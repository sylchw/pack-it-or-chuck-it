import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { DEAL_GROUPS } from "../src/content/limits";
import { dealTrip } from "../src/rules/deal";

const content = loadContent(`${__dirname}/../packs`);
const packs = Object.values(content.packs);

describe("dealTrip", () => {
  it("is identical for the same seed", () => {
    const a = dealTrip(123, content.core, content.packs.singapore);
    const b = dealTrip(123, content.core, content.packs.singapore);
    expect(b).toEqual(a);
    expect(dealTrip(124, content.core, content.packs.singapore).items.map((i) => i.id)).not.toEqual(a.items.map((i) => i.id));
  });

  it("deals 20 distinct items in the five groups for every destination and length in all three packs", () => {
    for (const pack of packs) {
      const seen = new Set<string>();
      for (let seed = 0; seed < 3000; seed++) {
        const d = dealTrip(seed, content.core, pack);
        seen.add(`${d.trip.destination.id}:${d.trip.lengthFace}`);
        expect(d.items).toHaveLength(20);
        expect(new Set(d.items.map((i) => i.id)).size).toBe(20);
        for (const [g, n] of Object.entries(DEAL_GROUPS)) expect(d.items.filter((i) => i.group === g).length).toBe(n);
      }
      expect(seen.size, pack.id).toBe(12);
    }
  });

  it("uses the trip's values to group items", () => {
    for (let seed = 0; seed < 500; seed++) {
      const d = dealTrip(seed, content.core, content.packs.singapore);
      const coat = d.items.find((i) => i.id === "coat");
      if (coat) expect(coat.group).toBe(d.trip.tags.includes("cold") ? "both" : "want");
    }
  });

  it("picks 1 gold item from Hers and His, or 2 from each on a golden roll", () => {
    let golden = 0;
    for (let seed = 0; seed < 2000; seed++) {
      const d = dealTrip(seed, content.core, content.packs.singapore);
      const gold = d.items.filter((i) => i.gold);
      if (d.trip.golden) {
        golden++;
        expect(gold.filter((i) => i.group === "hers")).toHaveLength(2);
        expect(gold.filter((i) => i.group === "his")).toHaveLength(2);
      } else {
        expect(gold).toHaveLength(1);
        expect(["hers", "his"]).toContain(gold[0].group);
      }
    }
    expect(golden).toBeGreaterThan(0);
  });

  it("offers 3 of the pack's 6 bonus items in seeded order", () => {
    const d = dealTrip(5, content.core, content.packs.aussie);
    expect(d.bonuses).toHaveLength(3);
    expect(new Set(d.bonuses.map((b) => b.id)).size).toBe(3);
    expect(dealTrip(5, content.core, content.packs.aussie).bonuses).toEqual(d.bonuses);
  });
});
