import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { mulberry32 } from "../src/rules/random";
import { type Follow, pickSpeed, simEverything, simMovingDay, simTrip, simTripFull, type SimTrip } from "../src/rules/simulate";

const content = loadContent(`${__dirname}/../packs`);
const RUNS = 4000;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

function runs(packId: keyof typeof content.packs): SimTrip[] {
  const rng = mulberry32(1000 + packId.length);
  const pack = content.packs[packId];
  const out: SimTrip[] = [];
  for (let n = 0; n < RUNS; n++) {
    const follow: Follow = n % 2 ? "him" : "her";
    out.push(simTrip(rng, (n * 2654435761) & 0xffffff, content.core, pack, follow));
  }
  return out;
}

describe.each(["singapore", "aussie", "aussie_asian"] as const)("balance, no cards: %s", (packId) => {
  const r = runs(packId);
  const report: string[] = [];

  it("7 kg bag averages a gap of 45 or more", () => {
    const g = avg(r.filter((x) => x.bag === 7).map((x) => x.gap));
    report.push(`7 kg ${g.toFixed(1)}`);
    expect(g).toBeGreaterThanOrEqual(45);
  });

  it("20 and 30 kg bags average a gap of 55 or more", () => {
    const g = avg(r.filter((x) => x.bag !== 7).map((x) => x.gap));
    report.push(`20/30 kg ${g.toFixed(1)}`);
    expect(g).toBeGreaterThanOrEqual(55);
  });

  it("every destination averages a gap of 50 or more", () => {
    const pack = content.packs[packId];
    for (const d of pack.destinations) {
      const g = avg(r.filter((x) => x.destination === d.id).map((x) => x.gap));
      report.push(`${d.id} ${g.toFixed(1)}`);
      expect(g, d.id).toBeGreaterThanOrEqual(50);
    }
  });

  it("Moving Day averages a gap of 60 or more", () => {
    const rng = mulberry32(77);
    const gaps = Array.from({ length: RUNS }, (_, n) => simMovingDay(rng, n * 7919, content.core, content.packs[packId], n % 2 ? "him" : "her"));
    const g = avg(gaps);
    report.push(`Moving Day ${g.toFixed(1)}`);
    expect(g).toBeGreaterThanOrEqual(60);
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
  const big = r.filter((x) => x.bag !== 7);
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
