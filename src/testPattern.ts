import { PALETTE } from "./palette";
import { STAGE_H, STAGE_W } from "./stage";

/** Colour index of the test pattern at a stage pixel. */
export function patternIndex(x: number, y: number): number {
  if (x === 0 || y === 0 || x === STAGE_W - 1 || y === STAGE_H - 1) return 8;
  if (y < 16) return ((x >> 3) % 16);
  return (x + y) % 2 === 0 ? 7 : 1;
}

export function drawTestPattern(ctx: CanvasRenderingContext2D): void {
  for (let y = 0; y < STAGE_H; y++) {
    for (let x = 0; x < STAGE_W; x++) {
      ctx.fillStyle = PALETTE[patternIndex(x, y)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}
