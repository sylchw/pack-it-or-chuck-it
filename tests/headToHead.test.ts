import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog, textWidth } from "../src/font";
import { runItem } from "../src/game";
import type { CodedAction, Result } from "../src/rules/codes";
import { agreement, compare, similarityLabel } from "../src/rules/headToHead";
import { drawMovingDay } from "../src/rules/movingDay";
import { bothLine, CARD_H, CARD_Y, cardLines, drawHeadToHead } from "../src/scenes/headToHead";

const content = loadContent(`${__dirname}/../packs`);
const items = drawMovingDay(11, content.core, content.packs.singapore).deck.map(runItem);
const r = (actions: CodedAction[], bonuses = 0): Result => ({ player: "judge", actions, bonuses });
const all = (a: CodedAction) => Array(12).fill(a) as CodedAction[];
const mixed = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2] as CodedAction[];

describe("agreement", () => {
  it("scores 1 for the same swipe, ½ with a keep, 0 for pack against chuck, and a dump as chuck", () => {
    expect(agreement(0, 0)).toBe(1);
    expect(agreement(2, 3)).toBe(1);
    expect(agreement(0, 1)).toBe(0.5);
    expect(agreement(1, 3)).toBe(0.5);
    expect(agreement(0, 2)).toBe(0);
    expect(agreement(3, 0)).toBe(0);
  });
});

describe("similarity labels", () => {
  it.each([
    [0, "Pack separately"],
    [39, "Pack separately"],
    [40, "Healthy debate"],
    [59, "Healthy debate"],
    [60, "Same wavelength"],
    [79, "Same wavelength"],
    [80, "Same suitcase"],
    [100, "Same suitcase"],
  ])("%i%% is %s", (pct, label) => expect(similarityLabel(pct)).toBe(label));
});

describe("compare", () => {
  it("is 100% for the same swipes and 0% for packing against chucking everything", () => {
    expect(compare(items, r(mixed), r(mixed), 1)).toMatchObject({ similarity: 100, label: "Same suitcase", arguments: [] });
    expect(compare(items, r(all(0)), r(all(2)), 1)).toMatchObject({ similarity: 0, label: "Pack separately", bothPacked: 0, bothChucked: 0 });
    expect(compare(items, r(all(0)), r(all(1)), 1).similarity).toBe(50);
  });

  it("counts gold items twice", () => {
    const gold = items.map((it, i) => ({ ...it, gold: i === 0 }));
    const a = r(all(0));
    const b = r([2, ...Array(11).fill(0)] as CodedAction[]);
    expect(compare(items, a, b, 1).similarity).toBe(Math.round((100 * 11) / 12));
    expect(compare(gold, a, b, 1).similarity).toBe(Math.round((100 * 11) / 13));
  });

  it("counts what both packed and both chucked", () => {
    const v = compare(items, r(mixed), r(all(0)), 1);
    expect(v.bothPacked).toBe(4);
    expect(v.bothChucked).toBe(0);
  });

  it("lists up to five disagreements, worst last, and names You and Them from the viewer's side", () => {
    const second = compare(items, r(all(0)), r(mixed), 1);
    expect(second.labels).toEqual(["Them", "You"]);
    expect(second.arguments).toHaveLength(5);
    const losses = second.arguments.map((x) => x.loss);
    expect([...losses].sort((p, q) => p - q)).toEqual(losses);
    expect(second.arguments.at(-1)!.text).toMatch(/You: chucked\. Them: packed\.$/);
    const first = compare(items, r(all(0)), r(mixed), 0);
    expect(first.labels).toEqual(["You", "Them"]);
    expect(first.arguments.at(-1)!.text).toMatch(/You: packed\. Them: chucked\.$/);
  });

  it("forgive cards turn the biggest disagreements into matches", () => {
    const base = compare(items, r(all(0)), r(all(2)), 1);
    const one = compare(items, r(all(0)), r(all(2)), 1, [1, 0]);
    const three = compare(items, r(all(0)), r(all(2)), 1, [1, 2]);
    expect(one.similarity).toBe(Math.round(100 / 12));
    expect(three.similarity).toBe(Math.round(300 / 12));
    expect(base.similarity).toBe(0);
  });
});

describe("comparison screen", () => {
  it("fits every card on the stage with the longest names and jokes", () => {
    const long = [...content.core.movingDay, ...Object.values(content.packs).flatMap((p) => p.movingDay)]
      .map(runItem)
      .sort((a, b) => b.name.length + b.line.text.length - a.name.length - a.line.text.length)
      .slice(0, 12);
    const v = compare(long, r(all(0)), r(all(2)), 1);
    for (const a of v.arguments) expect(cardLines(a).length * 9).toBeLessThanOrEqual(CARD_H - 2);
    const rects: { x: number; y: number; w: number; h: number }[] = [];
    const ctx = { fillStyle: "", fillRect: (x: number, y: number, w: number, h: number) => rects.push({ x, y, w, h }) } as unknown as CanvasRenderingContext2D;
    textLog.lines = [];
    textLog.on = true;
    drawHeadToHead(ctx, v, 5, true);
    textLog.on = false;
    for (const q of rects) expect(q.x >= 0 && q.y >= 0 && q.x + q.w <= 180 && q.y + q.h <= 320).toBe(true);
    for (const l of textLog.lines) {
      expect(l.x, l.text).toBeGreaterThanOrEqual(0);
      expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
      if (l.y >= CARD_Y && l.y < 276) expect(l.y + l.h, l.text).toBeLessThanOrEqual(276);
      expect(l.text).not.toMatch(/\bHIM\b|\bHER\b/);
    }
    expect(textLog.lines.map((l) => l.text)).toContain(`${v.similarity}%`);
    expect(textWidth(bothLine({ ...v, bothPacked: 20, bothChucked: 20 }))).toBeLessThanOrEqual(180);
  });
});
