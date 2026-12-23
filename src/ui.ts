import { drawText, textWidth } from "./font";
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
  const w = Math.min(176, textWidth(text) + 12);
  const r: Rect = { x: Math.floor((180 - w) / 2), y: 250, w, h: 18 };
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(r.x, r.y, r.w, r.h);
  drawText(ctx, text, r.x + 6, r.y + 5, PALETTE[10]);
}
