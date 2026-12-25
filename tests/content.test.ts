import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { ContentError, crossCheck } from "../src/content/parse";

const PACKS = join(__dirname, "..", "packs");

function brokenCopy(file: string, from: string, to: string): string {
  const dir = mkdtempSync(join(tmpdir(), "packs-"));
  cpSync(PACKS, dir, { recursive: true });
  const text = readFileSync(join(dir, file), "utf8");
  if (!text.includes(from)) throw new Error(`test setup: "${from}" not in ${file}`);
  writeFileSync(join(dir, file), text.replace(from, to));
  return dir;
}

function problems(dir: string): string {
  try {
    loadContent(dir);
  } catch (e) {
    if (e instanceof ContentError) return e.message;
    throw e;
  }
  throw new Error("expected loadContent to fail");
}

describe("content loader", () => {
  const content = loadContent(PACKS);

  it("loads the core, spicy and pack files", () => {
    expect(content.core.tripItems.length).toBe(74);
    expect(content.core.movingDay.length).toBe(8);
    expect(content.core.stamps.length).toBe(7);
    expect(Object.keys(content.packs).sort()).toEqual(["aussie", "singapore"]);
    for (const p of Object.values(content.packs)) {
      expect(p.movingDay).toHaveLength(4);
      expect(p.destinations).toHaveLength(8);
      expect(p.bonuses).toHaveLength(6);
      expect(p.items.length).toBeGreaterThan(0);
    }
  });

  it("reads values, weights, overrides, tags and lines", () => {
    const passport = content.core.tripItems.find((i) => i.id === "passport")!;
    expect(passport).toMatchObject({ tenths: 1, need: 10, split: false, overrides: [{ tag: "domestic", need: -4, split: false }] });
    expect(passport.line).toEqual({ text: "I thought you had it." });
    const sg = content.packs.singapore;
    expect(sg.setupLine).toBe("BTO keys collected! Pack up your room at mum's.");
    expect(sg.actions).toEqual({ pack: "Bring to new flat", keep: "Leave at mum's", throw: "Chuck it" });
    expect(sg.destinations.find((d) => d.id === "japan")).toMatchObject({ tags: ["cold"], days: [7, 14] });
    expect(sg.bonuses.find((b) => b.id === "noweigh")!.effect).toEqual({ kind: "allowance", kg: 7 });
    expect(content.core.tripItems.find((i) => i.id === "gamingpc")!.tags).toEqual(["home"]);
  });

  it("no item name or joke mentions a gender (task 7.7)", () => {
    const banned = /\b(he|she|him|her|his|hers|husband|wife)\b/i;
    const all = [
      ...content.core.tripItems,
      ...content.core.movingDay,
      ...content.core.spicy,
      ...Object.values(content.packs).flatMap((p) => [...p.items, ...p.movingDay]),
    ];
    const hits = all.filter((i) => banned.test(i.name) || banned.test(i.line.text)).map((i) => i.id);
    expect(hits).toEqual([]);
  });

  it.each([
    ["singapore.md", "| golf | Golf clubs | 9.0 | 8 |", "| golf | Golf clubs | 9.0 | 7 |", "golf", "even"],
    ["core_items.md", "| passport | Passport |", "| passport | Passport for the whole family |", "passport", "22"],
    ["core_items.md", "| | I thought you had it. |", "| | I thought you had it. I really really thought you had it. |", "passport", "54"],
    ["core_items.md", "| charger | Phone charger |", "| passport | Phone charger |", "passport", "more than once"],
    ["core_items.md", "| 0.2 | 10 | | | | Someone always borrows one by day two. |", "| 0.2 | 10 | | | | |", "charger", "line is missing"],
    ["core_items.md", "| 0.2 | 10 | | | | Someone always", "| 0.2 | 10 | maybe | | | Someone always", "charger", "split"],
    ["spicy.md", "| sp_oil | Massage oil | 0.3 | -2 |", "| sp_oil | Massage oil | 0.3 | 2 |", "sp_oil", "0 or below"],
    ["spicy.md", "| sp_dice | Naughty dice |", "| passport | Naughty dice |", "passport", "core trip item"],
    ["core_items.md", "| coat | Big warm coat | 4.0 |", "| coat | Big warm coat | heavy |", "coat", "kg"],
    ["core_items.md", "| cold 10 |", "| snowy 10 |", "coat", "snowy"],
    ["core_items.md", "| cold 10 |", "| cold 8/10 |", "coat", "cold 8 split"],
    ["singapore.md", "| pocket | pocket |", "| pocket | pickpocket |", "Bonus items, pocket", "effect"],
  ])("a broken %s fails naming the item (%s)", (file, from, to, id, hint) => {
    const msg = problems(brokenCopy(file, from, to));
    expect(msg).toContain(file);
    expect(msg).toContain(id);
    expect(msg).toContain(hint);
  });

  it("fails when a group is too small to deal from", () => {
    const noHome = <T extends { tags: string[] }>(xs: T[]) => xs.filter((x) => !x.tags.includes("home"));
    const core = { ...content.core, tripItems: noHome(content.core.tripItems) };
    const pack = { ...content.packs.singapore, items: noHome(content.packs.singapore.items) };
    const msg = crossCheck(core, pack, "packs/singapore.md").join("\n");
    expect(msg).toContain('Dice, batam 2 days: group "home" has 0 items, needs at least 2');
  });

});

describe("active pack", () => {
  it("is read from tasks.md", async () => {
    const { readActivePack } = await import("../src/content/plugin");
    expect(readActivePack(join(__dirname, "..", "tasks.md"))).toBe("singapore");
    const dir = mkdtempSync(join(tmpdir(), "tasks-"));
    writeFileSync(join(dir, "tasks.md"), "```\nACTIVE_PACK: bogus\n```\n");
    expect(() => readActivePack(join(dir, "tasks.md"))).toThrow(/bogus/);
    writeFileSync(join(dir, "tasks.md"), "```\nACTIVE_PACK:\n```\n");
    expect(readActivePack(join(dir, "tasks.md"))).toBeNull();
  });
});

describe("Singapore Moving Day", () => {
  it("deals 12 items, all with pictures", async () => {
    const { drawMovingDay } = await import("../src/rules/movingDay");
    const { hasPicture } = await import("../src/art/draw");
    const content = loadContent(PACKS);
    const d = drawMovingDay(5, content.core, content.packs.singapore);
    expect(d.deck).toHaveLength(12);
    for (const i of d.deck) expect(hasPicture(i.id), i.id).toBe(true);
  });
});
