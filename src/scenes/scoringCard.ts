import { drawCentered, drawText } from "../font";
import { PALETTE } from "../palette";
import type { Rect } from "../ui";

export const SCORING_CARD: Rect = { x: 4, y: 168, w: 172, h: 99 };

export const SCORING_TITLE = "HOW IT WORKS";

export const SCORING_RULES = [
  "No score yet. Pack your way.",
  "The scale weighs your bag at",
  "the end. Quick swipes earn",
  "cards that can save it.",
  "Then send the trip to a",
  "friend to see how alike",
  "you both pack.",
];

export const SCORING_FOOTER = "Swipe the next item to go on";

export function drawScoringCard(ctx: CanvasRenderingContext2D): void {
  const r = SCORING_CARD;
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(r.x, r.y, r.w, r.h);
  drawCentered(ctx, SCORING_TITLE, r.y + 3, PALETTE[10]);
  SCORING_RULES.forEach((line, i) => drawText(ctx, line, r.x + 4, r.y + 14 + i * 10, PALETTE[7]));
  drawCentered(ctx, SCORING_FOOTER, r.y + r.h - 11, PALETTE[10]);
}
