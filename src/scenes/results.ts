import { drawSprite } from "../art/draw";
import type { Pack } from "../content/types";
import { drawCentered, drawText, drawWrapped, LINE_H, textWidth, wrap } from "../font";
import { PALETTE } from "../palette";
import { gap, mostArgued, packLike, score, verdict, type Action } from "../rules/scoring";
import { drawButton, inside, type Rect } from "../ui";
import type { RunResult } from "./play";
import type { Scene } from "./scene";

export type ResultsButton = "send" | "again" | "save";

export const RESULTS_BUTTONS: { id: ResultsButton; label: string; rect: Rect; fill: string }[] = [
  { id: "send", label: "Send to partner", rect: { x: 4, y: 276, w: 172, h: 18 }, fill: PALETTE[3] },
  { id: "again", label: "Roll again", rect: { x: 4, y: 297, w: 84, h: 18 }, fill: PALETTE[12] },
  { id: "save", label: "Save card", rect: { x: 92, y: 297, w: 84, h: 18 }, fill: PALETTE[13] },
];

const SWIPE_ARROW: Record<Action, string> = { PACK: "→", KEEP: "↓", THROW: "←" };
const JUDGE_INK = { HIM: PALETTE[12], HER: PALETTE[14] } as const;

export interface ResultsView {
  title: string;
  him: number;
  her: number;
  gap: number;
  packLine: string | null;
  argued: { id: string; name: string; action: Action; line: string; judge: "HIM" | "HER" }[];
}

export function resultsView(r: RunResult, pack?: Pack, perfect = false): ResultsView {
  const swipes = r.items.map((item, i) => ({ item, action: r.actions[i] }));
  const s = score(swipes, { cards: r.cards, perfect });
  const like = packLike(swipes);
  const rule = verdict(s);
  return {
    title: pack?.verdicts[rule] ?? rule,
    him: s.him,
    her: s.her,
    gap: gap(s),
    packLine: like ? `You pack ${like.pct}% like ${like.judge}.` : null,
    argued: mostArgued(swipes).map((i) => {
      const it = r.items[i];
      return { id: it.id, name: it.name, action: r.actions[i], line: `${it.line.judge}: ${it.line.text}`, judge: it.line.judge };
    }),
  };
}

export function drawResults(ctx: CanvasRenderingContext2D, v: ResultsView, code?: string): void {
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, 180, 320);

  const titleLines = wrap(v.title, 168);
  titleLines.forEach((l, i) => drawCentered(ctx, l, 4 + i * LINE_H, PALETTE[10]));

  const face = (n: number) => (n >= 0 ? "pleased" : "disgusted");
  drawSprite(ctx, `judge_him_${face(v.him)}`, 4, 26);
  drawSprite(ctx, `judge_her_${face(v.her)}`, 144, 26);
  drawText(ctx, "HIM", 40, 30, JUDGE_INK.HIM);
  drawText(ctx, String(v.him), 40, 42, PALETTE[7], 2);
  const herNum = String(v.her);
  drawText(ctx, "HER", 140 - textWidth("HER"), 30, JUDGE_INK.HER);
  drawText(ctx, herNum, 140 - textWidth(herNum) * 2, 42, PALETTE[7], 2);

  drawCentered(ctx, "THE GAP", 64, PALETTE[10], 2);
  drawCentered(ctx, String(v.gap), 82, PALETTE[10], 4);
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

export function resultsScene(r: RunResult, pack: Pack | undefined, code: string, on: (b: ResultsButton) => void, perfect = false): Scene {
  const view = resultsView(r, pack, perfect);
  return {
    name: "results",
    input(e) {
      if (e.type !== "tap") return;
      const b = RESULTS_BUTTONS.find((x) => inside(x.rect, e.x, e.y));
      if (b) on(b.id);
    },
    draw: (ctx) => drawResults(ctx, view, code),
  };
}
