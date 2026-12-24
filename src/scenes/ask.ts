import { drawWrapped } from "../font";
import { PALETTE } from "../palette";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

export const ASK_YES: Rect = { x: 30, y: 164, w: 120, h: 24 };
export const ASK_NO: Rect = { x: 30, y: 196, w: 120, h: 24 };

/** A question with two answers, such as the age check. */
export function askScene(name: string, question: string, yes: string, no: string, on: (yes: boolean) => void): Scene {
  return {
    name,
    focusables: () => [ASK_YES, ASK_NO],
    input(e) {
      if (e.type !== "tap") return;
      if (inside(ASK_YES, e.x, e.y)) on(true);
      else if (inside(ASK_NO, e.x, e.y)) on(false);
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawWrapped(ctx, question, 10, 124, 160, PALETTE[7], "center");
      drawButton(ctx, ASK_YES, yes, PALETTE[3]);
      drawButton(ctx, ASK_NO, no, PALETTE[5]);
    },
  };
}
