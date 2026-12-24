import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog } from "../src/font";
import { runItem } from "../src/game";
import { drawResults, INVITE, RESULTS_BUTTONS, resultsView, talkingPoints } from "../src/scenes/results";
import type { RunItem, RunResult } from "../src/scenes/play";
import type { Action } from "../src/rules/scoring";

const content = loadContent(`${__dirname}/../packs`);
const sg = content.packs.singapore;

function fakeCtx() {
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  return {
    rects,
    ctx: { fillStyle: "", fillRect: (x: number, y: number, w: number, h: number) => rects.push({ x, y, w, h }) } as unknown as CanvasRenderingContext2D,
  };
}

/** Moving Day items with the longest names and lines, to stress the layout. */
function worstItems(): RunItem[] {
  const all = [...content.core.movingDay, ...Object.values(content.packs).flatMap((p) => p.movingDay)].map(runItem);
  return all.sort((a, b) => b.line.text.length + b.name.length - (a.line.text.length + a.name.length)).slice(0, 12);
}

const run = (actions: Action[], items = worstItems()): RunResult => ({
  level: "movingDay",
  items,
  actions,
  timedOut: actions.map(() => false),
  bonuses: [],
  cards: 0,
  bestQuick: 0,
});

function render(r: RunResult, fate?: Parameters<typeof resultsView>[2]) {
  const view = resultsView(r, sg, fate);
  const { ctx, rects } = fakeCtx();
  textLog.lines = [];
  textLog.on = true;
  drawResults(ctx, view, "K7P2M4Q");
  textLog.on = false;
  return { view, rects, lines: [...textLog.lines] };
}

const mixed: Action[] = ["PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP"];

describe("solo results", () => {
  it.each([["all pack", Array(12).fill("PACK")], ["all chuck", Array(12).fill("THROW")], ["mixed", mixed]])(
    "nothing is cut off (%s)",
    (_, actions) => {
      const { rects, lines } = render(run(actions as Action[]), { outcome: "over" });
      for (const r of rects) expect(r.x >= 0 && r.y >= 0 && r.x + r.w <= 180 && r.y + r.h <= 320).toBe(true);
      for (const l of lines) expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
      const picks = lines.filter((l) => l.y >= 64 && l.y < 216);
      for (const l of picks) expect(l.y + l.h, l.text).toBeLessThanOrEqual(214);
    },
  );

  it("shows no score, gap, percentage or judge", () => {
    const { lines } = render(run(mixed), { outcome: "clear" });
    for (const l of lines) {
      expect(l.text).not.toMatch(/%|\bGAP\b|\bHIM\b|\bHER\b|score/i);
      if (/^-?\d+$/.test(l.text)) throw new Error(`bare number on screen: ${l.text}`);
    }
  });

  it("shows the bag's fate, the counts, three swipes with jokes, the invite and Send to a friend first", () => {
    const { view, lines } = render(run(mixed), { outcome: "saved", perfect: true });
    const texts = lines.map((l) => l.text);
    expect(view.fate).toBe("PERFECT");
    expect(texts).toContain("PERFECT");
    expect(texts).toContain("PACKED 4  KEPT 4  CHUCKED 4");
    expect(view.picks).toHaveLength(3);
    for (const p of view.picks) expect(texts).toContain(p.name);
    expect(texts.join(" ")).toContain(INVITE.slice(0, 20));
    expect(RESULTS_BUTTONS[0]).toMatchObject({ id: "send", label: "Send to a friend" });
    expect(texts).toContain("K7P2M4Q");
  });

  it("names each fate", () => {
    expect(resultsView(run(mixed), sg).fate).toBe("DONE");
    expect(resultsView(run(mixed), sg, { outcome: "clear" })).toMatchObject({ fate: "CLEAR", fateLine: sg.moments.clear, good: true });
    expect(resultsView(run(mixed), sg, { outcome: "over" })).toMatchObject({ fate: "OVER", fateLine: sg.moments.over, good: false });
  });

  it("picks three of the player's own swipes without using the hidden style values", () => {
    const items = worstItems();
    const r = run(mixed, items);
    const top = talkingPoints(r);
    expect(top).toHaveLength(3);
    expect(new Set(top.map((i) => r.actions[i])).size).toBe(Math.min(3, new Set(r.actions).size));
    const flipped = items.map((it) => ({ ...it, him: -it.him, her: 10 - it.her }));
    expect(talkingPoints(run(mixed, flipped))).toEqual(top);
  });
});
