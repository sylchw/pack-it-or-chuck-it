import { drawText, drawWrapped, glyphChars, LINE_H } from "./font";
import { PALETTE } from "./palette";
import { STAGE_H, STAGE_W } from "./stage";

export function drawFontSheet(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  const chars = glyphChars().join("");
  let y = 6;
  for (let i = 0; i < chars.length; i += 28) {
    drawText(ctx, chars.slice(i, i + 28), 6, y, PALETTE[7]);
    y += LINE_H;
  }
  y += LINE_H;
  drawText(ctx, "Empty suitcase in a suitcase", 6, y, PALETTE[10]);
  y += LINE_H * 2;
  drawWrapped(ctx, "HIM: Cannot sleep without it. Don't tell anyone.", 6, y, STAGE_W - 12, PALETTE[12]);
}
