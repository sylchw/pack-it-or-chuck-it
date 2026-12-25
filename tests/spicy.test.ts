import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { PACK_IDS } from "../src/content/limits";
import { dealTrip } from "../src/rules/deal";
import { drawMovingDay } from "../src/rules/movingDay";

const content = loadContent(`${__dirname}/../packs`);
const spicyIds = new Set(content.core.spicy.map((i) => i.id));

describe("spicy deals", () => {
  it.each(PACK_IDS)("%s: never deals a spicy item without the flag", (id) => {
    for (let seed = 0; seed < 2000; seed++)
      expect(dealTrip(seed, content.core, content.packs[id]).items.some((i) => spicyIds.has(i.id) || i.spicy)).toBe(false);
  });

  it("Moving Day never has a spicy item", () => {
    for (let seed = 0; seed < 500; seed++)
      for (const id of PACK_IDS) expect(drawMovingDay(seed, content.core, content.packs[id]).deck.some((i) => spicyIds.has(i.id))).toBe(false);
  });

  it.each(PACK_IDS)("%s: about 1 spicy trip in 3 has spicy items, always at least one adult toy, only in place of wants", (id) => {
    const pack = content.packs[id];
    const toys = new Set(content.core.spicy.filter((x) => x.tags.includes("toy")).map((x) => x.id));
    const n = 3000;
    let hits = 0;
    let pairs = 0;
    for (let seed = 0; seed < n; seed++) {
      const plain = dealTrip(seed, content.core, pack);
      const hot = dealTrip(seed, content.core, pack, true);
      expect(hot.trip).toEqual(plain.trip);
      expect(hot.bonuses).toEqual(plain.bonuses);
      const changed = hot.items.flatMap((it, i) => (it.id !== plain.items[i].id ? [i] : []));
      expect(changed.length).toBeLessThanOrEqual(2);
      if (!changed.length) continue;
      hits++;
      if (changed.length === 2) pairs++;
      for (const i of changed) {
        expect(plain.items[i].group).toBe("want");
        expect(hot.items[i].spicy).toBe(true);
        expect(spicyIds.has(hot.items[i].id)).toBe(true);
        expect(hot.items[i].gold).toBe(false);
      }
      expect(changed.filter((i) => toys.has(hot.items[i].id)).length, `seed ${seed}`).toBeGreaterThanOrEqual(1);
    }
    expect(hits / n).toBeGreaterThan(0.29);
    expect(hits / n).toBeLessThan(0.38);
    expect(pairs / hits).toBeGreaterThan(0.4);
    expect(pairs / hits).toBeLessThan(0.6);
  });

  it("every spicy item can be dealt", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 4000; seed++) for (const i of dealTrip(seed, content.core, content.packs.singapore, true).items) if (i.spicy) seen.add(i.id);
    expect([...seen].sort()).toEqual([...spicyIds].sort());
  });

  it("no spicy name or line is explicit, branded or gendered", () => {
    const banned = /\b(sex|sexy|naked|nude|porn|he|she|him|her|husband|wife)\b/i;
    for (const i of content.core.spicy) {
      expect(banned.test(i.name), i.id).toBe(false);
      expect(banned.test(i.line.text), i.id).toBe(false);
    }
  });
});

describe("spicy rolls on a phone with spicy on", () => {
  it("the first game has a spicy item and no two games in a row go without, in every pack", async () => {
    const { spicySeed } = await import("../src/rules/spicySeed");
    const { mulberry32 } = await import("../src/rules/random");
    for (const id of PACK_IDS) {
      const pack = content.packs[id];
      const has = (seed: number) => dealTrip(seed, content.core, pack, true).items.some((i) => i.spicy);
      let total = 0;
      let games = 0;
      for (let player = 0; player < 200; player++) {
        const rng = mulberry32(player + 1);
        const next = () => Math.floor(rng() * 0x800000);
        let last = false;
        for (let g = 0; g < 10; g++) {
          const seed = spicySeed(next, has, g === 0 ? false : last);
          const now = has(seed);
          if (g === 0) expect(now, `${id} player ${player} first game`).toBe(true);
          if (g > 0) expect(now || last, `${id} player ${player} game ${g}`).toBe(true);
          last = now;
          total += now ? 1 : 0;
          games++;
        }
      }
      expect(total / games).toBeGreaterThanOrEqual(0.5);
    }
  });
});
