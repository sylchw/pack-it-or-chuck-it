import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { mulberry32 } from "../src/rules/random";
import { type Pairing, pickSpeed, simOneWay, simPair, simTripFull } from "../src/rules/simulate";
import { carryRating, isRide } from "../src/rules/trip";

const content = loadContent(`${__dirname}/../packs`);
const RUNS = 4000;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Two simulated players on the same deal, each following their own taste 80% of the time. */
function pairs(packId: keyof typeof content.packs, pairing: Pairing, salt: number) {
  const rng = mulberry32(salt + packId.length);
  return Array.from({ length: RUNS }, (_, n) => simPair(rng, (n * 2654435761 + salt) & 0x7fffff, content.core, content.packs[packId], pairing));
}

describe.each(["singapore", "aussie"] as const)("balance, similarity: %s", (packId) => {
  const opposite = pairs(packId, "opposite", 1000);
  const random = pairs(packId, "random", 3000);
  const shared = pairs(packId, "shared", 2000);
  const report: string[] = [];

  it("two players who disagree on every split item average 35% to 65% in every destination", () => {
    for (const d of content.packs[packId].destinations) {
      const s = avg(opposite.filter((x) => x.destination === d.id).map((x) => x.similarity));
      report.push(`${d.id} ${s.toFixed(0)}%`);
      expect(s, d.id).toBeGreaterThanOrEqual(35);
      expect(s, d.id).toBeLessThanOrEqual(65);
    }
  });

  it("two players with their own random tastes land between the two", () => {
    const s = avg(random.map((x) => x.similarity));
    report.push(`random tastes ${s.toFixed(0)}%`);
    expect(s).toBeGreaterThan(avg(opposite.map((x) => x.similarity)));
    expect(s).toBeLessThan(avg(shared.map((x) => x.similarity)));
  });

  it("two players who share a taste average 75% or more", () => {
    const s = avg(shared.map((x) => x.similarity));
    report.push(`shared taste ${s.toFixed(0)}%`);
    expect(s).toBeGreaterThanOrEqual(75);
  });

  it("swiping everything one way averages below 60% against a real player", () => {
    const rng = mulberry32(9);
    for (const a of ["PACK", "KEEP", "THROW"] as const) {
      const s = avg(Array.from({ length: 600 }, (_, n) => simOneWay(rng, (n * 40503 + 11) & 0x7fffff, content.core, content.packs[packId], a)));
      report.push(`all ${a} ${s.toFixed(0)}%`);
      expect(s, a).toBeLessThan(60);
    }
    console.log(`${packId}: ${report.join(", ")}`);
  });
});

describe.each(["singapore", "aussie"] as const)("balance, with cards: %s", (packId) => {
  const pack = content.packs[packId];
  const rng = mulberry32(5000 + packId.length);
  const r = Array.from({ length: RUNS }, (_, n) =>
    simTripFull(rng, (n * 2246822519 + 7) & 0xffffff, content.core, pack, pickSpeed(rng)),
  );
  const share = (xs: { outcome: string }[], o: string) => xs.filter((x) => x.outcome === o).length / xs.length;
  const big = r.filter((x) => x.bag === 20 || x.bag === 30);
  const backpack = r.filter((x) => x.bag === "backpack");
  const seven = r.filter((x) => x.bag === 7);
  const report: string[] = [];
  const pct = (x: number) => `${(100 * x).toFixed(0)}%`;

  it("20 and 30 kg bags: clear, saved and airport floor are each 20% to 45%", () => {
    for (const o of ["clear", "saved", "over"]) {
      const s = share(big, o);
      report.push(`20/30 ${o} ${pct(s)}`);
      expect(s, o).toBeGreaterThanOrEqual(0.2);
      expect(s, o).toBeLessThanOrEqual(0.45);
    }
  });

  it("ride trips: kerbside 20% to 50%, and every carry rating happens", () => {
    const rides = r.filter((x) => isRide(x.bag));
    const s = share(rides, "over");
    report.push(`ride kerbside ${pct(s)}`);
    expect(rides.length).toBeGreaterThan(RUNS / 10);
    expect(s).toBeGreaterThanOrEqual(0.2);
    expect(s).toBeLessThanOrEqual(0.5);
    const ratings = new Set(rides.map((x) => carryRating(x.tenths)));
    expect([...ratings].sort()).toEqual(["Back-breaker", "Heavy", "Light"]);
  });

  it("backpack only: airport floor 35% to 65%", () => {
    const s = share(backpack, "over");
    report.push(`backpack floor ${pct(s)}`);
    expect(backpack.length).toBeGreaterThan(RUNS / 10);
    expect(s).toBeGreaterThanOrEqual(0.35);
    expect(s).toBeLessThanOrEqual(0.65);
  });

  it("7 kg bag: airport floor 35% to 60%", () => {
    const s = share(seven, "over");
    report.push(`7 kg floor ${pct(s)}`);
    expect(s).toBeGreaterThanOrEqual(0.35);
    expect(s).toBeLessThanOrEqual(0.6);
  });

  it("perfect pack 8% to 25%", () => {
    const s = r.filter((x) => x.perfect).length / r.length;
    report.push(`perfect ${pct(s)}`);
    expect(s).toBeGreaterThanOrEqual(0.08);
    expect(s).toBeLessThanOrEqual(0.25);
  });

  it("each speed earns more bonus cards than the one before", () => {
    const by = (sp: string) => avg(r.filter((x) => x.speed === sp).map((x) => x.cards));
    const [slow, average, fast] = [by("slow"), by("average"), by("fast")];
    report.push(`cards ${slow.toFixed(1)}/${average.toFixed(1)}/${fast.toFixed(1)}`);
    expect(average).toBeGreaterThan(slow);
    expect(fast).toBeGreaterThan(average);
    console.log(`${packId} with cards: ${report.join(", ")}`);
  });

});
