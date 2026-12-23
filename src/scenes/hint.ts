import { drawCentered, drawWrapped } from "../font";
import { PALETTE } from "../palette";
import type { Scene } from "./scene";

/** One-screen swipe hint for anyone who has not swiped before. */
export function hintScene(locked: boolean, next: () => void): Scene {
  return {
    name: "hint",
    input(e) {
      if (e.type === "tap" || e.type === "action") next();
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, "HOW TO PLAY", 50, PALETTE[10], 2);
      drawCentered(ctx, "→ Swipe right to pack", 100, PALETTE[11]);
      drawCentered(ctx, "↓ Swipe down to keep", 116, PALETTE[6]);
      drawCentered(ctx, "← Swipe left to chuck", 132, PALETTE[8]);
      drawWrapped(ctx, "Arrow keys and the buttons work too. Be quick.", 10, 156, 160, PALETTE[7], "center");
      if (locked) drawWrapped(ctx, LOCKED_TEXT, 10, 200, 160, PALETTE[14], "center");
      drawCentered(ctx, "Tap to start", 270, PALETTE[7]);
    },
  };
}

export const LOCKED_TEXT = "Your partner has played. Their result is locked until you finish.";
