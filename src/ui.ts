import { drawText, textWidth, wrap } from "./font";
import { PALETTE } from "./palette";
import type { Action } from "./rules/scoring";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function inside(r: Rect, x: number, y: number): boolean {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

export function drawButton(ctx: CanvasRenderingContext2D, r: Rect, label: string, fill: string, ink = PALETTE[7]): void {
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(r.x, r.y + 1, r.w, r.h);
  ctx.fillStyle = fill;
  ctx.fillRect(r.x, r.y, r.w, r.h - 1);
  drawText(ctx, label, r.x + Math.floor((r.w - textWidth(label)) / 2), r.y + Math.floor((r.h - 8) / 2), ink);
}

export const ACTION_BUTTONS: { action: Action; rect: Rect; arrow: string; fill: string }[] = [
  { action: "THROW", rect: { x: 4, y: 292, w: 56, h: 24 }, arrow: "←", fill: PALETTE[8] },
  { action: "KEEP", rect: { x: 62, y: 292, w: 56, h: 24 }, arrow: "↓", fill: PALETTE[13] },
  { action: "PACK", rect: { x: 120, y: 292, w: 56, h: 24 }, arrow: "→", fill: PALETTE[3] },
];

export function drawActionButtons(ctx: CanvasRenderingContext2D): void {
  for (const b of ACTION_BUTTONS) {
    const label = b.action === "PACK" ? `${b.action} ${b.arrow}` : `${b.arrow} ${b.action}`;
    drawButton(ctx, b.rect, b.action === "KEEP" ? `${b.action} ${b.arrow}` : label, b.fill);
  }
}

export function actionButtonAt(x: number, y: number): Action | null {
  return ACTION_BUTTONS.find((b) => inside(b.rect, x, y))?.action ?? null;
}

export function drawToast(ctx: CanvasRenderingContext2D, text: string): void {
  const lines = wrap(text, 164).slice(0, 5);
  const w = Math.min(176, Math.max(...lines.map(textWidth)) + 12);
  const r: Rect = { x: Math.floor((180 - w) / 2), y: 250 - (lines.length - 1) * 10, w, h: 8 + lines.length * 10 };
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(r.x, r.y, r.w, r.h);
  lines.forEach((ln, i) => drawText(ctx, ln, r.x + Math.floor((w - textWidth(ln)) / 2), r.y + 5 + i * 10, PALETTE[10]));
}

/** A suitcase that gets fatter with every packed item, whatever it weighs. Its bottom centre is at (cx, bottom). */
export function drawBag(ctx: CanvasRenderingContext2D, cx: number, bottom: number, packed: number): void {
  const w = Math.min(46, 24 + packed * 2);
  const h = Math.min(40, 22 + packed);
  const x = Math.round(cx - w / 2);
  const y = bottom - h;
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = PALETTE[4];
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE[9];
  ctx.fillRect(x, y + Math.floor(h / 2), w, 2);
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(cx - 5, y - 5, 10, 2);
  ctx.fillRect(cx - 5, y - 5, 2, 5);
  ctx.fillRect(cx + 3, y - 5, 2, 5);
  ctx.fillRect(x + 2, bottom + 1, 3, 2);
  ctx.fillRect(x + w - 5, bottom + 1, 3, 2);
  if (packed > 8) {
    ctx.fillStyle = PALETTE[6];
    ctx.fillRect(x + w - 6, y - 2, 4, 3);
    ctx.fillRect(x + 3, y - 1, 3, 2);
  }
}

/** A blinking outline with an arrow, so focus never relies on colour alone. */
export function drawFocus(ctx: CanvasRenderingContext2D, r: Rect, now: number): void {
  ctx.fillStyle = Math.floor(now / 400) % 2 ? PALETTE[10] : PALETTE[7];
  ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, 1);
  ctx.fillRect(r.x - 2, r.y + r.h + 1, r.w + 4, 1);
  ctx.fillRect(r.x - 2, r.y - 2, 1, r.h + 4);
  ctx.fillRect(r.x + r.w + 1, r.y - 2, 1, r.h + 4);
  drawText(ctx, "→", Math.max(0, r.x - 8), r.y + Math.floor((r.h - 7) / 2), PALETTE[10]);
}

/** True when the device asks for less motion. */
export function reducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
