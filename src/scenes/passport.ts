import { drawCentered, drawText, drawWrapped, textWidth } from "../font";
import { PALETTE } from "../palette";
import type { StampDef } from "../stamps";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

const BACK: Rect = { x: 50, y: 303, w: 80, h: 15 };

export function stampCell(i: number): Rect {
  return { x: 4 + (i % 2) * 87, y: 30 + Math.floor(i / 2) * 30, w: 85, h: 29 };
}

/** The passport: every stamp, missing ones as "???" with a dark outline. */
export function passportScene(stamps: StampDef[], owned: Set<string>, back: () => void): Scene {
  return {
    name: "passport",
    focusables: () => [BACK],
    input(e) {
      if (e.type === "tap" && inside(BACK, e.x, e.y)) back();
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[3];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, "PASSPORT", 4, PALETTE[10], 2);
      const got = stamps.filter((s) => owned.has(s.id)).length;
      drawCentered(ctx, `${got} of ${stamps.length}`, 20, PALETTE[7]);
      stamps.forEach((s, i) => {
        const c = stampCell(i);
        const has = owned.has(s.id);
        ctx.fillStyle = has ? PALETTE[7] : PALETTE[1];
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.fillStyle = has ? PALETTE[8] : PALETTE[0];
        ctx.fillRect(c.x + 1, c.y + 1, c.w - 2, 1);
        ctx.fillRect(c.x + 1, c.y + c.h - 2, c.w - 2, 1);
        ctx.fillRect(c.x + 1, c.y + 1, 1, c.h - 2);
        ctx.fillRect(c.x + c.w - 2, c.y + 1, 1, c.h - 2);
        if (has) drawWrapped(ctx, s.name, c.x + 3, c.y + 2, c.w - 6, PALETTE[8], "center");
        else drawText(ctx, "???", c.x + Math.floor((c.w - textWidth("???")) / 2), c.y + 11, PALETTE[5]);
      });
      drawButton(ctx, BACK, "Back", PALETTE[5]);
    },
  };
}
