import { drawCentered, drawText, textWidth } from "../font";
import { PALETTE } from "../palette";
import { type Action, points } from "../rules/scoring";
import type { Rect } from "../ui";

export const SCORING_CARD: Rect = { x: 4, y: 168, w: 172, h: 99 };

export const SCORING_RULES = [
  "PACK what a judge needs.",
  "CHUCK what a judge doesn't.",
  "KEEP is half, win or lose.",
  "Home things: KEEP is best.",
  "GAP: how far apart they are.",
];

export const SCORING_FOOTER = "Swipe the next item to go on";

export interface Example {
  name: string;
  action: Action;
  him: number;
  her: number;
  home: boolean;
}

/** "+" when the judge gained points for that swipe, "-" when they lost. */
export function verdictMarks(e: Example): string {
  const mark = (v: number) => (points(e.action, v, e.home) > 0 ? "+" : "-");
  return `HIM${mark(e.him)} HER${mark(e.her)}`;
}

const VERB: Record<Action, string> = { PACK: "packed", KEEP: "kept", THROW: "chucked" };

function fit(text: string, width: number): string {
  if (textWidth(text) <= width) return text;
  let t = text;
  while (t.length > 1 && textWidth(`${t}.`) > width) t = t.slice(0, -1);
  return `${t.trimEnd()}.`;
}

export function drawScoringCard(ctx: CanvasRenderingContext2D, examples: Example[]): void {
  const r = SCORING_CARD;
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(r.x, r.y, r.w, r.h);
  drawCentered(ctx, "HOW THE JUDGES SCORE", r.y + 2, PALETTE[10]);
  SCORING_RULES.forEach((line, i) => drawText(ctx, line, r.x + 4, r.y + 12 + i * 9, PALETTE[7]));
  examples.slice(0, 3).forEach((e, i) => {
    const y = r.y + 58 + i * 9;
    const marks = verdictMarks(e);
    const mw = textWidth(marks);
    drawText(ctx, fit(`${VERB[e.action]} ${e.name}`, r.w - 12 - mw), r.x + 4, y, PALETTE[6]);
    drawText(ctx, marks, r.x + r.w - 4 - mw, y, PALETTE[11]);
  });
  drawCentered(ctx, SCORING_FOOTER, r.y + r.h - 10, PALETTE[10]);
}
