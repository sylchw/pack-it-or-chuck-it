import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog } from "../src/font";
import { runItem } from "../src/game";
import type { CodedAction, CodedPlayer, Result } from "../src/rules/codes";
import { coupleLabel, headToHead, playerLabels } from "../src/rules/headToHead";
import { drawMovingDay } from "../src/rules/movingDay";
import { drawHeadToHead } from "../src/scenes/headToHead";

const content = loadContent(`${__dirname}/../packs`);
const items = drawMovingDay(11, content.core, content.packs.singapore).deck.map(runItem);

const r = (player: CodedPlayer, actions: CodedAction[], bonuses = 0): Result => ({ player, actions, bonuses });
const allPack = Array(12).fill(0) as CodedAction[];
const allThrow = Array(12).fill(2) as CodedAction[];
const mixed = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2] as CodedAction[];

describe("couple gap", () => {
  it.each([
    [0, "Same brain"],
    [20, "Same brain"],
    [21, "Healthy debate"],
    [50, "Healthy debate"],
    [51, "Separate suitcases"],
    [90, "Separate suitcases"],
    [91, "Separate flights"],
  ])("%i is %s", (g, label) => expect(coupleLabel(g)).toBe(label));

  it("averages the distance on both judges and ignores card bonuses", () => {
    const h = headToHead(items, r("him", allPack), r("her", allThrow));
    const h2 = headToHead(items, r("him", allPack, 3), r("her", allThrow));
    expect(h2.coupleGap).toBe(h.coupleGap);
    expect(h2.scores[0].him).toBe(h.scores[0].him + 15);
    const h3 = headToHead(items, r("him", allPack, 2), r("her", allThrow, 2), [
      { perfect: true, forgive: 2 },
      { perfect: false, forgive: 2 },
    ]);
    expect(h3.coupleGap).toBe(h.coupleGap);
    const same = headToHead(items, r("him", mixed), r("her", mixed));
    expect(same.coupleGap).toBe(0);
    expect(same.arguments).toEqual([]);
  });
});

describe("labels", () => {
  it.each<[CodedPlayer, CodedPlayer, [string, string]]>([
    ["him", "her", ["HIM", "HER"]],
    ["her", "him", ["HER", "HIM"]],
    ["him", "him", ["PLAYER 1", "PLAYER 2"]],
    ["her", "her", ["PLAYER 1", "PLAYER 2"]],
    ["judge", "her", ["PLAYER 1", "PLAYER 2"]],
    ["judge", "judge", ["PLAYER 1", "PLAYER 2"]],
  ])("%s and %s read as %j", (a, b, labels) => {
    expect(playerLabels(a, b)).toEqual(labels);
    const h = headToHead(items, r(a, allPack), r(b, mixed));
    for (const arg of h.arguments) expect(arg.text).toMatch(new RegExp(`\\. ${labels[0]}: \\w+ it\\. ${labels[1]}: \\w+ it\\.$`));
  });
});

describe("tonight's arguments", () => {
  it("lists up to five differently swiped items, smallest disagreement first", () => {
    const h = headToHead(items, r("him", allPack), r("her", allThrow));
    expect(h.arguments).toHaveLength(5);
    const d = h.arguments.map((a) => a.difference);
    expect([...d].sort((a, b) => a - b)).toEqual(d);
    expect(h.arguments[0].text).toMatch(/HIM: packed it\. HER: threw it\.$/);
  });

  it("fits on the stage for every pairing", () => {
    const rects: { x: number; y: number; w: number; h: number }[] = [];
    const ctx = { fillStyle: "", fillRect: (x: number, y: number, w: number, h: number) => rects.push({ x, y, w, h }) } as unknown as CanvasRenderingContext2D;
    for (const [a, b] of [["him", "her"], ["him", "him"], ["her", "her"], ["judge", "judge"]] as [CodedPlayer, CodedPlayer][]) {
      const h = headToHead(items, r(a, allPack, 3), r(b, allThrow));
      textLog.lines = [];
      textLog.on = true;
      drawHeadToHead(ctx, h, 5, true);
      textLog.on = false;
      for (const l of textLog.lines) expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
      const cards = textLog.lines.filter((l) => l.y >= 120 && l.y < 278);
      for (const l of cards) expect(l.y + l.h).toBeLessThanOrEqual(276);
    }
    for (const q of rects) {
      expect(q.x >= 0 && q.y >= 0 && q.x + q.w <= 180 && q.y + q.h <= 320).toBe(true);
    }
  });
});
