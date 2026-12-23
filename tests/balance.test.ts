import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { mulberry32 } from "../src/rules/random";
import { type Follow, simMovingDay, simTrip, type SimTrip } from "../src/rules/simulate";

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
