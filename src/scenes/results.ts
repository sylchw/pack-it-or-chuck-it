import { drawSprite } from "../art/draw";
import type { Pack } from "../content/types";
import { drawCentered, drawText, drawWrapped, LINE_H, textWidth } from "../font";
import { PALETTE } from "../palette";
import type { Action } from "../rules/scoring";
import { drawButton, inside, type Rect } from "../ui";
import type { RunResult } from "./play";
import type { Scene } from "./scene";

export type ResultsButton = "send" | "compare" | "again" | "save" | "home";

export const RESULTS_BUTTONS: { id: ResultsButton; label: string; rect: Rect; fill: string }[] = [
  { id: "send", label: "Send to a friend", rect: { x: 4, y: 276, w: 172, h: 18 }, fill: PALETTE[3] },
  { id: "again", label: "Roll again", rect: { x: 4, y: 297, w: 76, h: 18 }, fill: PALETTE[12] },
  { id: "save", label: "Save card", rect: { x: 84, y: 297, w: 60, h: 18 }, fill: PALETTE[13] },
  { id: "home", label: "Home", rect: { x: 148, y: 297, w: 28, h: 18 }, fill: PALETTE[5] },
];

export const INVITE = "Send this trip to a friend to see how alike you pack.";
/** For the second player: both have packed, so the main button opens the comparison. */
export const COMPARE_INVITE = "You have both packed this trip now.";
export const COMPARE_LABEL = "How alike are we?";

function buttons(compare: boolean): typeof RESULTS_BUTTONS {
  return compare ? [{ ...RESULTS_BUTTONS[0], id: "compare", label: COMPARE_LABEL }, ...RESULTS_BUTTONS.slice(1)] : RESULTS_BUTTONS;
}

const SWIPE_WORD: Record<Action, string> = { PACK: "PACK", KEEP: "KEEP", THROW: "CHUCK" };
const SWIPE_ARROW: Record<Action, string> = { PACK: "→", KEEP: "↓", THROW: "←" };

export type Outcome = "clear" | "saved" | "over";

export interface ResultsView {
  /** "CLEAR", "SAVED", "PERFECT", "OVER" or "DONE" for Moving Day. */
  fate: string;
  fateLine: string;
  good: boolean;
  counts: { packed: number; kept: number; chucked: number };
  picks: { id: string; name: string; action: Action; line: string }[];
}

/** Three of the player's own swipes to talk about: the gold item first, then one of each swipe, in deal order. */
export function talkingPoints(r: RunResult, count = 3): number[] {
  const out: number[] = [];
  const add = (i: number) => i >= 0 && !out.includes(i) && out.length < count && out.push(i);
  add(r.items.findIndex((it) => it.gold));
  for (const a of ["PACK", "THROW", "KEEP"] as const) add(r.actions.indexOf(a));
  for (let i = 0; i < r.items.length; i++) add(i);
  return out;
}

export function resultsView(r: RunResult, pack?: Pack, fate?: { outcome?: Outcome; perfect?: boolean }): ResultsView {
  const count = (a: Action) => r.actions.filter((x) => x === a).length;
  const m = pack?.moments;
  let word = "DONE";
  let line = "Moving Day done!";
  let good = true;
  if (fate?.outcome) {
    word = fate.outcome === "over" ? "OVER" : fate.perfect ? "PERFECT" : fate.outcome.toUpperCase();
    line = (fate.outcome === "over" ? m?.over : fate.perfect ? m?.perfect : fate.outcome === "saved" ? m?.saved : m?.clear) ?? "";
    good = fate.outcome !== "over";
  }
  return {
    fate: word,
    fateLine: line,
    good,
    counts: { packed: count("PACK"), kept: count("KEEP"), chucked: count("THROW") },
    picks: talkingPoints(r).map((i) => ({ id: r.items[i].id, name: r.items[i].name, action: r.actions[i], line: r.items[i].line.text })),
  };
}

export const REVEAL_MS = 600;

export function drawResults(ctx: CanvasRenderingContext2D, v: ResultsView, code?: string, t = REVEAL_MS, compare = false, today = ""): void {
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, 180, 320);
  const k = Math.min(1, t / REVEAL_MS);
  const scale = k < 1 ? 3 : 2;
  drawCentered(ctx, v.fate, 6, v.good ? PALETTE[11] : PALETTE[8], scale);
  if (v.fateLine) drawWrapped(ctx, v.fateLine, 6, 28, 168, PALETTE[7], "center");
  const c = v.counts;
  const counts = `PACKED ${c.packed}  KEPT ${c.kept}  CHUCKED ${c.chucked}`;
  drawCentered(ctx, counts, 52, PALETTE[10]);
  if (k < 1) {
    drawCentered(ctx, "Tap to skip", 304, PALETTE[5]);
    return;
  }
  v.picks.forEach((a, i) => {
    const y = 66 + i * 50;
    ctx.fillStyle = PALETTE[5];
    ctx.fillRect(2, y - 2, 176, 47);
    drawSprite(ctx, a.id, 11, y, 1);
    drawCentered(ctx, SWIPE_WORD[a.action], y + 19, PALETTE[7], 1, 38);
    drawCentered(ctx, SWIPE_ARROW[a.action], y + 29, PALETTE[7], 1, 38);
    drawText(ctx, a.name, 40, y, PALETTE[7]);
    drawWrapped(ctx, a.line, 40, y + LINE_H, 136, PALETTE[12]);
  });
  if (today) drawCentered(ctx, today, 218, PALETTE[9]);
  drawWrapped(ctx, compare ? COMPARE_INVITE : INVITE, 6, today ? 230 : 218, 168, PALETTE[10], "center");
  for (const b of buttons(compare)) drawButton(ctx, b.rect, b.id === "send" && code ? "" : b.label, b.fill);
  if (code && !compare) {
    const send = RESULTS_BUTTONS[0].rect;
    drawText(ctx, "Send to a friend", send.x + 6, send.y + 5, PALETTE[7]);
    drawText(ctx, code, send.x + send.w - 6 - textWidth(code), send.y + 5, PALETTE[10]);
  }
}

export function resultsScene(
  r: RunResult,
  pack: Pack | undefined,
  code: string,
  on: (b: ResultsButton) => void,
  fate?: { outcome?: Outcome; perfect?: boolean },
  onStep: (step: string) => void = () => undefined,
  compare = false,
  today = "",
): Scene {
  const view = resultsView(r, pack, fate);
  const list = buttons(compare);
  let at: number | null = null;
  let last = "";
  return {
    name: "results",
    focusables: () => list.map((b) => b.rect),
    input(e, now) {
      if (e.type !== "tap" || at === null) return;
      if (now - at < REVEAL_MS) {
        at = now - REVEAL_MS;
        return;
      }
      const b = list.find((x) => inside(x.rect, e.x, e.y));
      if (b) on(b.id);
    },
    draw(ctx, now) {
      if (at === null) at = now;
      const t = now - at;
      const step = t >= REVEAL_MS ? "done" : "fate";
      if (step !== last) {
        last = step;
        onStep(step);
      }
      drawResults(ctx, view, code, t, compare, today);
    },
  };
}
