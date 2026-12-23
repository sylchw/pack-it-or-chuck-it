import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog } from "../src/font";
import { runItem } from "../src/game";
import { drawResults, RESULTS_BUTTONS, resultsView } from "../src/scenes/results";
import type { RunItem } from "../src/scenes/play";
import type { Action } from "../src/rules/scoring";

const content = loadContent(`${__dirname}/../packs`);

function fakeCtx() {
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  return {
    rects,
    ctx: {
      fillStyle: "",
      fillRect: (x: number, y: number, w: number, h: number) => rects.push({ x, y, w, h }),
      save: () => undefined,
      restore: () => undefined,
      translate: () => undefined,
    } as unknown as CanvasRenderingContext2D,
  };
}

/** Moving Day items with the longest names and lines, to stress the layout. */
function worstItems(): RunItem[] {
  const all = [...content.core.movingDay, ...Object.values(content.packs).flatMap((p) => p.movingDay)].map(runItem);
  return all.sort((a, b) => b.line.text.length + b.name.length - (a.line.text.length + a.name.length)).slice(0, 12);
}

function render(actions: Action[], items = worstItems(), pack = content.packs.singapore) {
  const view = resultsView({ level: "movingDay", items, actions, timedOut: actions.map(() => false), bonuses: [], cards: 0, bestQuick: 0 }, pack);
  const { ctx, rects } = fakeCtx();
  textLog.lines = [];
  textLog.on = true;
  drawResults(ctx, view, "K7P2M4Q");
  textLog.on = false;
  return { view, rects, lines: [...textLog.lines] };
}

describe("results screen", () => {
  const cases: Action[][] = [
    Array(12).fill("PACK"),
    Array(12).fill("THROW"),
    Array(12).fill("KEEP"),
    ["PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP"],
  ];

  it.each(cases.map((c) => [c.join(",").slice(0, 30), c]))("nothing is cut off (%s)", (_, actions) => {
    const { rects, lines } = render(actions as Action[]);
    for (const r of rects) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(180);
      expect(r.y + r.h).toBeLessThanOrEqual(320);
    }
    for (const l of lines) expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
  });

  it("makes the gap the biggest text", () => {
    const { view, lines } = render(cases[3]);
    const gapLine = lines.find((l) => l.text === String(view.gap) && l.scale === 4)!;
    expect(gapLine).toBeTruthy();
    for (const l of lines) if (l !== gapLine) expect(l.h).toBeLessThan(gapLine.h);
  });

  it("shows the verdict, both scores, three argued swipes with lines, and the three buttons", () => {
    const { view, lines } = render(cases[3]);
    const texts = lines.map((l) => l.text);
    expect(Object.values(content.packs.singapore.verdicts)).toContain(view.title);
    expect(texts).toContain(String(view.him));
    expect(texts).toContain(String(view.her));
    expect(view.argued).toHaveLength(3);
    for (const a of view.argued) expect(texts).toContain(a.name);
    for (const b of RESULTS_BUTTONS) {
      expect(texts).toContain(b.label);
      expect(b.rect.y + b.rect.h).toBeLessThanOrEqual(320);
    }
  });

  it("argued rows do not overlap each other or the buttons", () => {
    const { lines } = render(cases[3]);
    const rows = lines.filter((l) => l.y >= 130 && l.y < 276);
    for (const l of rows) expect(l.y + l.h).toBeLessThanOrEqual(275);
  });
});

describe("score reveal", () => {
  const items = worstItems();
  const actions: Action[] = ["PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP", "PACK", "THROW", "KEEP"];
  const base = { level: "movingDay" as const, items, actions, timedOut: actions.map(() => false), bestQuick: 0 };
  const forgive = content.packs.singapore.bonuses.filter((b) => b.effect.kind === "forgive");

  it("takes 6 seconds or less, even with forgive cards", async () => {
    const { revealDuration } = await import("../src/scenes/results");
    expect(revealDuration(resultsView({ ...base, bonuses: forgive, cards: 2 }, content.packs.singapore))).toBeLessThanOrEqual(6000);
  });

  it("counts HIM, then HER, then flips forgive cards, then slams the gap, then the verdict", async () => {
    const { revealAt, REVEAL } = await import("../src/scenes/results");
    const v = resultsView({ ...base, bonuses: forgive, cards: 2 }, content.packs.singapore);
    expect(v.forgive).toHaveLength(2);
    expect(revealAt(v, 0)).toMatchObject({ him: 0, her: 0, showGap: false });
    expect(revealAt(v, REVEAL.him)).toMatchObject({ him: v.himBefore, her: 0, showGap: false });
    expect(revealAt(v, REVEAL.him + REVEAL.her)).toMatchObject({ him: v.himBefore, her: v.herBefore, flipping: expect.any(String) });
    const gapAt = REVEAL.him + REVEAL.her + REVEAL.forgive;
    expect(revealAt(v, gapAt)).toMatchObject({ him: v.him, her: v.her, showGap: true, showTitle: false });
    expect(revealAt(v, gapAt + REVEAL.gap)).toMatchObject({ showTitle: true, full: false });
    expect(revealAt(v, 6000)).toMatchObject({ him: v.him, her: v.her, full: true });
  });

  it("forgive cards raise both scores", () => {
    const v = resultsView({ ...base, bonuses: forgive, cards: 2 }, content.packs.singapore);
    expect(v.him).toBeGreaterThanOrEqual(v.himBefore);
    expect(v.her).toBeGreaterThanOrEqual(v.herBefore);
    expect(v.him + v.her).toBeGreaterThan(v.himBefore + v.herBefore);
  });

  it("a tap jumps to the end", async () => {
    const { resultsScene } = await import("../src/scenes/results");
    const { ctx } = fakeCtx();
    const steps: string[] = [];
    const scene = resultsScene({ ...base, bonuses: [], cards: 0 }, content.packs.singapore, "K7P2M4Q", () => undefined, false, (s) => steps.push(s));
    scene.draw(ctx, 1000);
    scene.input!({ type: "tap", x: 90, y: 100 }, 1100);
    scene.draw(ctx, 1110);
    expect(steps.at(-1)).toBe("done");
  });
});
