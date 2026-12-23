import { beforeEach, describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog } from "../src/font";
import { passportScene, stampCell } from "../src/scenes/passport";
import { earnStamps, ownedStamps, roundStamps, stampList } from "../src/stamps";

const content = loadContent(`${__dirname}/../packs`);

class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

describe("passport stamps", () => {
  beforeEach(() => {
    (globalThis as unknown as { localStorage: MemoryStorage }).localStorage = new MemoryStorage();
  });

  it("has 18 stamps in every pack: 6 destinations, 5 verdicts, 7 special", () => {
    for (const p of Object.values(content.packs)) {
      const s = stampList(content.core, p);
      expect(s).toHaveLength(18);
      expect(new Set(s.map((x) => x.id)).size).toBe(18);
    }
  });

  it("awards stamps from what happened in a round", () => {
    expect(
      roundStamps({ level: "trip", destination: "bali", verdict: "HIS", bag: 7, outcome: "saved", perfect: true, playerDumps: 0, golden: true, bestQuickRun: 9, threwPassport: true, domestic: false }).sort(),
    ).toEqual(["dest_bali", "golden", "light_traveller", "no_passport", "on_fire", "perfect_pack", "saved", "verdict_HIS"].sort());
    expect(roundStamps({ level: "trip", destination: "batam", verdict: "CHAOS", bag: 20, outcome: "over", playerDumps: 4, bestQuickRun: 2, threwPassport: true, domestic: true })).toEqual([
      "verdict_CHAOS",
      "dest_batam",
      "bin_donor",
    ]);
    expect(roundStamps({ level: "movingDay", verdict: "MIDDLE", bestQuickRun: 3 })).toEqual(["verdict_MIDDLE"]);
  });

  it("are saved by id, survive a reload and are only new once", () => {
    expect(earnStamps("singapore", ["verdict_HIS", "golden"])).toEqual(["verdict_HIS", "golden"]);
    expect(earnStamps("singapore", ["golden", "saved"])).toEqual(["saved"]);
    expect([...ownedStamps("singapore")].sort()).toEqual(["golden", "saved", "verdict_HIS"]);
    expect(ownedStamps("aussie").size).toBe(0);
  });

  it("still work when the browser refuses to save", () => {
    (globalThis as unknown as { localStorage: unknown }).localStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    const memory = ownedStamps("singapore");
    expect(earnStamps("singapore", ["golden"], memory)).toEqual(["golden"]);
    expect(earnStamps("singapore", ["golden"], memory)).toEqual([]);
  });

  it("every stamp name fits its cell on the passport page", () => {
    const ctx = { fillStyle: "", fillRect: () => undefined } as unknown as CanvasRenderingContext2D;
    for (const p of Object.values(content.packs)) {
      const list = stampList(content.core, p);
      textLog.lines = [];
      textLog.on = true;
      passportScene(list, new Set(list.map((s) => s.id)), () => undefined).draw(ctx, 0);
      textLog.on = false;
      list.forEach((s, i) => {
        const c = stampCell(i);
        const inCell = textLog.lines.filter((l) => l.y >= c.y && l.y < c.y + c.h && l.x >= c.x && l.x < c.x + c.w);
        expect(inCell.length, s.name).toBeGreaterThan(0);
        for (const l of inCell) {
          expect(l.x + l.w, s.name).toBeLessThanOrEqual(c.x + c.w);
          expect(l.y + l.h, s.name).toBeLessThanOrEqual(c.y + c.h);
        }
      });
    }
  });
});

describe("stamp notice", () => {
  it("fits in the three toast lines for the longest stamp name in every pack", async () => {
    const { wrap } = await import("../src/font");
    for (const p of Object.values(content.packs)) {
      const longest = stampList(content.core, p).reduce((a, b) => (b.name.length > a.name.length ? b : a));
      const text = `18 new stamps: ${longest.name}. 18 of 18`;
      expect(wrap(text, 164).length, text).toBeLessThanOrEqual(3);
    }
  });
});
