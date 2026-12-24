import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { mulberry32 } from "../src/rules/random";
import { type Follow, pickSpeed, simEverything, simPair, simTripFull } from "../src/rules/simulate";

const content = loadContent(`${__dirname}/../packs`);
const RUNS = 4000;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Two simulated players on the same deal, each following their own style 80% of the time. */
function pairs(packId: keyof typeof content.packs, a: Follow, b: Follow, salt: number) {
  const rng = mulberry32(salt + packId.length);
  return Array.from({ length: RUNS }, (_, n) => simPair(rng, (n * 2654435761 + salt) & 0x7fffff, content.core, content.packs[packId], a, b));
}

describe.each(["singapore", "aussie", "aussie_asian"] as const)("balance, similarity: %s", (packId) => {
  const mixed = pairs(packId, "him", "her", 1000);
  const sameA = pairs(packId, "him", "him", 2000);
  const sameB = pairs(packId, "her", "her", 3000);
  const report: string[] = [];

  it("a style A and a style B player average 35% to 65% in every destination", () => {
    for (const d of content.packs[packId].destinations) {
      const s = avg(mixed.filter((x) => x.destination === d.id).map((x) => x.similarity));
      report.push(`${d.id} ${s.toFixed(0)}%`);
      expect(s, d.id).toBeGreaterThanOrEqual(35);
      expect(s, d.id).toBeLessThanOrEqual(65);
    }
  });

  it("two players of the same style average 75% or more", () => {
    const a = avg(sameA.map((x) => x.similarity));
    const b = avg(sameB.map((x) => x.similarity));
    report.push(`same A ${a.toFixed(0)}%, same B ${b.toFixed(0)}%`);
    expect(a).toBeGreaterThanOrEqual(75);
    expect(b).toBeGreaterThanOrEqual(75);
    console.log(`${packId}: ${report.join(", ")}`);
  });
});

describe.each(["singapore", "aussie", "aussie_asian"] as const)("balance, with cards: %s", (packId) => {
  const pack = content.packs[packId];
  const rng = mulberry32(5000 + packId.length);
  const r = Array.from({ length: RUNS }, (_, n) =>
    simTripFull(rng, (n * 2246822519 + 7) & 0xffffff, content.core, pack, n % 2 ? "him" : "her", pickSpeed(rng)),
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
  });

  it("packing, keeping or throwing everything averages below 35 with either judge", () => {
    for (const a of ["PACK", "KEEP", "THROW"] as const) {
      const s = Array.from({ length: 600 }, (_, n) => simEverything((n * 40503 + 11) & 0xffffff, content.core, pack, a));
      const him = avg(s.map((x) => x.him));
      const her = avg(s.map((x) => x.her));
      report.push(`all ${a} ${him.toFixed(0)}/${her.toFixed(0)}`);
      expect(him, `${a} HIM`).toBeLessThan(35);
      expect(her, `${a} HER`).toBeLessThan(35);
    }
    const staff = Array.from({ length: 600 }, (_, n) => simEverything((n * 40503 + 11) & 0xffffff, content.core, pack, "PACK", true));
    report.push(`all PACK with staff ${avg(staff.map((x) => x.him)).toFixed(0)}/${avg(staff.map((x) => x.her)).toFixed(0)}`);
    console.log(`${packId} with cards: ${report.join(", ")}`);
  });
});
