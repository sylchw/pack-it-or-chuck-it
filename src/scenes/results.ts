import { drawSprite } from "../art/draw";
import type { Pack } from "../content/types";
import { drawCentered, drawText, drawWrapped, LINE_H, textWidth, wrap } from "../font";
import { PALETTE } from "../palette";
import { gap, mostArgued, packLike, score, verdict, type Action } from "../rules/scoring";
import { drawButton, inside, type Rect, reducedMotion } from "../ui";
import type { RunResult } from "./play";
import type { Scene } from "./scene";

export type ResultsButton = "send" | "again" | "save" | "home";

export const RESULTS_BUTTONS: { id: ResultsButton; label: string; rect: Rect; fill: string }[] = [
  { id: "send", label: "Send to partner", rect: { x: 4, y: 276, w: 172, h: 18 }, fill: PALETTE[3] },
  { id: "again", label: "Roll again", rect: { x: 4, y: 297, w: 76, h: 18 }, fill: PALETTE[12] },
  { id: "save", label: "Save card", rect: { x: 84, y: 297, w: 60, h: 18 }, fill: PALETTE[13] },
  { id: "home", label: "Home", rect: { x: 148, y: 297, w: 28, h: 18 }, fill: PALETTE[5] },
];

const SWIPE_ARROW: Record<Action, string> = { PACK: "→", KEEP: "↓", THROW: "←" };
const JUDGE_INK = { HIM: PALETTE[12], HER: PALETTE[14] } as const;

export interface ResultsView {
  title: string;
  him: number;
  her: number;
  /** Scores before forgive cards flip, for the reveal. */
  himBefore: number;
  herBefore: number;
  forgive: string[];
  gap: number;
  packLine: string | null;
  argued: { id: string; name: string; action: Action; line: string; judge: "HIM" | "HER" }[];
}

export function resultsView(r: RunResult, pack?: Pack, perfect = false): ResultsView {
  const swipes = r.items.map((item, i) => ({ item, action: r.actions[i] }));
  const forgive = r.bonuses.slice(0, r.cards).filter((b) => b.effect.kind === "forgive");
  const before = score(swipes, { cards: r.cards, perfect });
  const s = score(swipes, { cards: r.cards, perfect, forgive: forgive.length });
  const like = packLike(swipes);
  const rule = verdict(s);
  return {
    title: pack?.verdicts[rule] ?? rule,
    him: s.him,
    her: s.her,
    himBefore: before.him,
    herBefore: before.her,
    forgive: forgive.map((b) => b.text),
    gap: gap(s),
    packLine: like ? `You pack ${like.pct}% like ${like.judge}.` : null,
    argued: mostArgued(swipes).map((i) => {
      const it = r.items[i];
      return { id: it.id, name: it.name, action: r.actions[i], line: `${it.line.judge}: ${it.line.text}`, judge: it.line.judge };
    }),
  };
}

export interface RevealState {
  him: number;
  her: number;
  showGap: boolean;
  showTitle: boolean;
  shake: number;
  /** Forgive card text being flipped, if any. */
  flipping: string | null;
  full: boolean;
}

export const REVEAL = { him: 1200, her: 1200, forgive: 700, gap: 700, title: 500 } as const;

export function revealDuration(v: ResultsView): number {
  return REVEAL.him + REVEAL.her + (v.forgive.length ? REVEAL.forgive : 0) + REVEAL.gap + REVEAL.title;
}

/** Where the reveal is at `t` ms. */
export function revealAt(v: ResultsView, t: number): RevealState {
  const ease = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 2);
  const a = REVEAL.him;
  const b = a + REVEAL.her;
  const c = b + (v.forgive.length ? REVEAL.forgive : 0);
  const d = c + REVEAL.gap;
  const e = d + REVEAL.title;
  const fp = c > b ? ease((t - b) / (c - b)) : 1;
  const him = t < a ? Math.round(v.himBefore * ease(t / a)) : Math.round(v.himBefore + (v.him - v.himBefore) * fp);
  const her = t < a ? 0 : t < b ? Math.round(v.herBefore * ease((t - a) / REVEAL.her)) : Math.round(v.herBefore + (v.her - v.herBefore) * fp);
  return {
    him: him || 0,
    her: her || 0,
    showGap: t >= c,
    showTitle: t >= d,
    shake: t >= c && t < c + 250 && !reducedMotion() ? Math.round(Math.sin(t / 15) * 3) : 0,
    flipping: t >= b && t < c ? v.forgive.join(" + ") : null,
    full: t >= e,
  };
}

const DONE: RevealState = { him: 0, her: 0, showGap: true, showTitle: true, shake: 0, flipping: null, full: true };

export function drawResults(ctx: CanvasRenderingContext2D, v: ResultsView, code?: string, state?: RevealState): void {
  const s = state ?? { ...DONE, him: v.him, her: v.her };
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, 180, 320);
  ctx.save();
  ctx.translate(s.shake, 0);

  if (s.showTitle) {
    const titleLines = wrap(v.title, 168);
    titleLines.forEach((l, i) => drawCentered(ctx, l, 4 + i * LINE_H, PALETTE[10]));
  }

  const face = (n: number) => (n >= 30 ? "pleased" : n >= 0 ? "shocked" : "disgusted");
  drawSprite(ctx, `judge_him_${face(s.him)}`, 4, 26);
  drawSprite(ctx, `judge_her_${face(s.her)}`, 144, 26);
  drawText(ctx, "HIM", 40, 30, JUDGE_INK.HIM);
  drawText(ctx, String(s.him), 40, 42, PALETTE[7], 2);
  const herNum = String(s.her);
  drawText(ctx, "HER", 140 - textWidth("HER"), 30, JUDGE_INK.HER);
  drawText(ctx, herNum, 140 - textWidth(herNum) * 2, 42, PALETTE[7], 2);

  if (s.flipping) drawWrapped(ctx, s.flipping, 10, 90, 160, PALETTE[10], "center");
  if (s.showGap) {
    drawCentered(ctx, "THE GAP", 64, PALETTE[10], 2);
    drawCentered(ctx, String(v.gap), 82, PALETTE[10], 4);
  }
  ctx.restore();
  if (!s.full) {
    drawCentered(ctx, "Tap to skip", 304, PALETTE[5]);
    return;
  }
  if (v.packLine) drawCentered(ctx, v.packLine, 116, PALETTE[7]);

  v.argued.forEach((a, i) => {
    const y = 130 + i * 48;
    ctx.fillStyle = PALETTE[5];
    ctx.fillRect(2, y - 2, 176, 45);
    drawSprite(ctx, a.id, 11, y, 1);
    drawCentered(ctx, a.action, y + 19, PALETTE[7], 1, 38);
    drawCentered(ctx, SWIPE_ARROW[a.action], y + 29, PALETTE[7], 1, 38);
    drawText(ctx, a.name, 40, y, PALETTE[7]);
    drawWrapped(ctx, a.line, 40, y + LINE_H, 136, JUDGE_INK[a.judge]);
  });

  for (const b of RESULTS_BUTTONS) drawButton(ctx, b.rect, b.id === "send" && code ? "" : b.label, b.fill);
  if (code) {
    const send = RESULTS_BUTTONS[0].rect;
    drawText(ctx, "Send to partner", send.x + 6, send.y + 5, PALETTE[7]);
    drawText(ctx, code, send.x + send.w - 6 - textWidth(code), send.y + 5, PALETTE[10]);
  }
}

export function resultsScene(
  r: RunResult,
  pack: Pack | undefined,
  code: string,
  on: (b: ResultsButton) => void,
  perfect = false,
  onStep: (step: string) => void = () => undefined,
): Scene {
  const view = resultsView(r, pack, perfect);
  const total = revealDuration(view);
  let at: number | null = null;
  let lastStep = "";
  const step = (s: RevealState) => (s.full ? "done" : s.showTitle ? "title" : s.showGap ? "gap" : s.flipping ? "forgive" : s.her !== 0 ? "her" : "him");
  return {
    name: "results",
    focusables: () => RESULTS_BUTTONS.map((b) => b.rect),
    input(e, now) {
      if (e.type !== "tap" || at === null) return;
      if (now - at < total) {
        at = now - total;
        return;
      }
      const b = RESULTS_BUTTONS.find((x) => inside(x.rect, e.x, e.y));
      if (b) on(b.id);
    },
    draw(ctx, now) {
      if (at === null) at = now;
      const s = revealAt(view, now - at);
      const st = step(s);
      if (st !== lastStep) {
        lastStep = st;
        onStep(st);
      }
      drawResults(ctx, view, code, s);
    },
  };
}
