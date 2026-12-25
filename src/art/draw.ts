import { PALETTE } from "../palette.ts";
import { CORE_SPRITES_1 } from "./core1.ts";
import { CORE_SPRITES_2 } from "./core2.ts";
import { CORE_SPRITES_3 } from "./core3.ts";
import { CORE_SPRITES_4 } from "./core4.ts";
import { AUSSIE_SPRITES } from "./aussie.ts";
import { SINGAPORE_SPRITES_2 } from "./singapore2.ts";
import { SINGAPORE_SPRITES } from "./singapore.ts";
import { SPICY_SPRITES } from "./spicy.ts";
import { SPRITES as BASE_SPRITES } from "./sprites.ts";

export const SPRITES: Record<string, readonly string[]> = { ...BASE_SPRITES, ...CORE_SPRITES_1, ...CORE_SPRITES_2, ...CORE_SPRITES_3, ...CORE_SPRITES_4, ...SINGAPORE_SPRITES, ...SINGAPORE_SPRITES_2, ...AUSSIE_SPRITES, ...SPICY_SPRITES };

/** Ids whose picture is shared with another id. */
export const PICTURE_ALIAS: Record<string, string> = {
  l1_gamingpc: "gamingpc",
  l1_teddy: "teddy",
  l1_cables: "cables",
};

export function pictureId(id: string): string {
  return PICTURE_ALIAS[id] ?? id;
}

export function hasPicture(id: string): boolean {
  return pictureId(id) in SPRITES;
}

export function drawSprite(ctx: CanvasRenderingContext2D, id: string, x: number, y: number, scale = 1): void {
  const rows = SPRITES[pictureId(id)];
  if (!rows) {
    drawPlaceholder(ctx, x, y, 16 * scale);
    return;
  }
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === ".") continue;
      ctx.fillStyle = PALETTE[parseInt(ch, 16)];
      ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  }
}

/** Magenta and black checks with a cross, so a missing picture is obvious. */
export function drawPlaceholder(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  const cell = Math.max(1, Math.floor(size / 8));
  for (let j = 0; j < size; j += cell)
    for (let i = 0; i < size; i += cell) {
      ctx.fillStyle = ((i + j) / cell) % 2 === 0 ? PALETTE[14] : PALETTE[0];
      ctx.fillRect(x + i, y + j, cell, cell);
    }
  ctx.fillStyle = PALETTE[7];
  for (let k = 0; k < size; k++) {
    ctx.fillRect(x + k, y + k, 1, 1);
    ctx.fillRect(x + size - 1 - k, y + k, 1, 1);
  }
}
