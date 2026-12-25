import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { dealTrip } from "../src/rules/deal";
import { mulberry32 } from "../src/rules/random";
import { weighIn } from "../src/rules/scale";
import { BAG_FACES, bagLabel, bagLimitKg, packedTenths, rollTrip } from "../src/rules/trip";
import { bagTenths, limitTenths } from "../src/rules/weigh";

const content = loadContent(`${__dirname}/../packs`);
const sg = content.packs.singapore;

describe("backpack only", () => {
  it("is one of the six bag faces", () => {
    expect(BAG_FACES).toEqual([7, "backpack", 20, 20, 20, 30]);
    expect(bagLabel("backpack")).toBe("Backpack only");
    expect(bagLimitKg("backpack")).toBe(7);
    expect(limitTenths("backpack")).toBe(70);
  });

  it("starts with 3.5 kg in it", () => {
    expect(bagTenths("backpack", [])).toBe(35);
  });

  it("squashes clothes to half their weight, rounded down to whole tenths, and leaves other things alone", () => {
    expect(packedTenths("backpack", 15, true)).toBe(7);
    expect(packedTenths("backpack", 40, true)).toBe(20);
    expect(packedTenths("backpack", 15, false)).toBe(15);
    expect(packedTenths(20, 15, true)).toBe(15);
  });

  it("the dice land it about 1 flight in 6", () => {
    const flights = Array.from({ length: 6000 }, (_, s) => rollTrip(mulberry32(s), sg)).filter((t) => !t.destination.tags.includes("ride"));
    const hits = flights.filter((t) => t.bag === "backpack").length;
    expect(hits / flights.length).toBeGreaterThan(0.13);
    expect(hits / flights.length).toBeLessThan(0.2);
  });

  it("deals clothes at half weight on backpack trips, and its trips can pass, be saved or go to the floor", () => {
    const outcomes = new Set<string>();
    let checked = 0;
    for (let seed = 0; seed < 3000 && checked < 300; seed++) {
      const deal = dealTrip(seed, content.core, sg);
      if (deal.trip.bag !== "backpack") continue;
      checked++;
      for (const it of deal.items) {
        const raw = [...content.core.tripItems, ...sg.items].find((x) => x.id === it.id)!;
        expect(it.tenths).toBe(it.cloth ? Math.floor(raw.tenths / 2) : raw.tenths);
      }
      const half = deal.items.filter((_, i) => (i + seed) % 2 === 0).map((it, index) => ({ index, tenths: it.tenths, cloth: it.cloth }));
      outcomes.add(weighIn("backpack", half, deal.bonuses.map((b) => b.effect)).outcome);
    }
    expect(checked).toBe(300);
    expect(outcomes.has("over")).toBe(true);
    expect(outcomes.has("clear") || outcomes.has("saved")).toBe(true);
  });
});
