import { beforeEach, describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog } from "../src/font";
import { passportScene, stampCell } from "../src/scenes/passport";
import { comparisonStamps, earnStamps, ownedStamps, roundStamps, stampList } from "../src/stamps";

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

  it("has 20 stamps in every pack: 8 destinations, 5 similarity, 7 special", () => {
    for (const p of Object.values(content.packs)) {
      const s = stampList(content.core, p);
      expect(s).toHaveLength(20);
      expect(new Set(s.map((x) => x.id)).size).toBe(20);
      expect(s.filter((x) => x.id.startsWith("alike_")).map((x) => x.name)).toEqual(["Pack separately", "Healthy debate", "Same wavelength", "Same suitcase", "Twins"]);
    }
  });

  it("awards stamps from what happened in a round", () => {
    expect(
      roundStamps({ level: "trip", destination: "bali", bag: 7, outcome: "saved", perfect: true, playerDumps: 0, golden: true, bestQuickRun: 9, threwPassport: true, domestic: false }).sort(),
    ).toEqual(["dest_bali", "golden", "light_traveller", "no_passport", "on_fire", "perfect_pack", "saved"].sort());
    expect(roundStamps({ level: "trip", destination: "batam", bag: 20, outcome: "over", playerDumps: 4, bestQuickRun: 2, threwPassport: true, domestic: true })).toEqual([
      "dest_batam",
      "bin_donor",
    ]);
    expect(roundStamps({ level: "trip", destination: "bali", bag: "backpack", outcome: "clear", bestQuickRun: 0 })).toContain("light_traveller");
    expect(roundStamps({ level: "movingDay", bestQuickRun: 3 })).toEqual([]);
  });

  it("awards a similarity stamp on the comparison, and Twins at 100%", () => {
    expect(comparisonStamps(0)).toEqual(["alike_separate"]);
    expect(comparisonStamps(39)).toEqual(["alike_separate"]);
    expect(comparisonStamps(40)).toEqual(["alike_debate"]);
    expect(comparisonStamps(60)).toEqual(["alike_wavelength"]);
    expect(comparisonStamps(80)).toEqual(["alike_suitcase"]);
    expect(comparisonStamps(99)).toEqual(["alike_suitcase"]);
    expect(comparisonStamps(100)).toEqual(["alike_suitcase", "alike_twins"]);
  });

  it("every stamp in every pack can be earned", () => {
    const earnable = new Set<string>([
      ...[0, 50, 70, 100].flatMap(comparisonStamps),
      ...roundStamps({ level: "trip", bag: 7, outcome: "saved", perfect: true, playerDumps: 4, golden: true, bestQuickRun: 9, threwPassport: true, domestic: false }),
    ]);
    for (const p of Object.values(content.packs)) {
      for (const d of p.destinations) for (const id of roundStamps({ level: "trip", destination: d.id, bestQuickRun: 0 })) earnable.add(id);
      expect(stampList(content.core, p).filter((s) => !earnable.has(s.id)).map((s) => s.id)).toEqual([]);
    }
  });

  it("are saved by id, survive a reload and are only new once", () => {
    expect(earnStamps("singapore", ["alike_debate", "golden"])).toEqual(["alike_debate", "golden"]);
    expect(earnStamps("singapore", ["golden", "saved"])).toEqual(["saved"]);
    expect([...ownedStamps("singapore")].sort()).toEqual(["alike_debate", "golden", "saved"]);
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
      const text = `20 new stamps: ${longest.name}. 20 of 20`;
      expect(wrap(text, 164).length, text).toBeLessThanOrEqual(3);
    }
  });
});

describe("stamp clues (task 5.18)", () => {
  it("every stamp has a clue that fits its panel and never names a locked stamp", async () => {
    const { clueLines } = await import("../src/scenes/passport");
    const { textWidth } = await import("../src/font");
    for (const p of Object.values(content.packs))
      for (const s of stampList(content.core, p)) {
        expect(s.how.length, s.id).toBeGreaterThan(8);
        expect(s.how, s.id).not.toBe("Get this verdict");
        if (s.id.startsWith("dest_")) expect(s.how.toLowerCase(), s.id).not.toContain(s.name.toLowerCase());
        const lines = clueLines(s.how);
        expect(lines.length, s.id).toBeLessThanOrEqual(4);
        for (const l of lines) expect(textWidth(l), l).toBeLessThanOrEqual(148);
      }
  });

  it("tapping a locked stamp shows its clue, tapping again closes it, and owned stamps show no clue", () => {
    const p = content.packs.singapore;
    const list = stampList(content.core, p);
    const reports: [string, string][] = [];
    const scene = passportScene(list, new Set([list[1].id]), () => undefined, (k, v) => reports.push([k, v]));
    const ctx = { fillStyle: "", fillRect: () => undefined } as unknown as CanvasRenderingContext2D;
    const tapCell = (i: number) => {
      const c = stampCell(i);
      scene.input?.({ type: "tap", x: c.x + 10, y: c.y + 10 }, 0);
    };
    tapCell(1);
    expect(reports).toEqual([]);
    tapCell(0);
    expect(reports.at(-1)).toEqual(["clue", list[0].id]);
    textLog.lines = [];
    textLog.on = true;
    scene.draw(ctx, 0);
    textLog.on = false;
    const shown = textLog.lines.map((l) => l.text);
    expect(shown).toContain("HOW TO EARN IT");
    expect(shown).not.toContain(list[0].name);
    tapCell(5);
    expect(reports.at(-1)).toEqual(["clue", ""]);
    expect(scene.focusables!().length).toBe(list.length + 1);
  });
});
