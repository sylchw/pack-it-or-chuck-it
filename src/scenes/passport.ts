import { drawCentered, drawText, LINE_H, textWidth, wrap } from "../font";
import { PALETTE } from "../palette";
import type { StampDef } from "../stamps";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

const BACK: Rect = { x: 50, y: 303, w: 80, h: 15 };

export function stampCell(i: number): Rect {
  return { x: 4 + (i % 2) * 87, y: 28 + Math.floor(i / 2) * 27, w: 85, h: 26 };
}

export const STAMP_LINE_H = 8;

/** A stamp name wrapped to sit inside the cell's border. */
export function stampLines(name: string): string[] {
  return wrap(name, 79);
}

/** The passport: every stamp, missing ones as "???" with a dark outline. Tap a "???" for its clue. */
export function passportScene(stamps: StampDef[], owned: Set<string>, back: () => void, report: (k: string, v: string) => void = () => undefined): Scene {
  let clue: string | null = null;
  const cells = stamps.map((_, i) => stampCell(i));
  return {
    name: "passport",
    focusables: () => [...cells, BACK],
    input(e) {
      if (e.type !== "tap") return;
      if (clue !== null) {
        clue = null;
        report("clue", "");
        return;
      }
      if (inside(BACK, e.x, e.y)) return back();
      const i = cells.findIndex((c) => inside(c, e.x, e.y));
      if (i >= 0 && !owned.has(stamps[i].id)) {
        clue = stamps[i].how;
        report("clue", stamps[i].id);
      }
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[3];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, "PASSPORT", 4, PALETTE[10], 2);
      const got = stamps.filter((s) => owned.has(s.id)).length;
      drawCentered(ctx, `${got} of ${stamps.length}`, 20, PALETTE[7]);
      stamps.forEach((s, i) => {
        const c = cells[i];
        const has = owned.has(s.id);
        ctx.fillStyle = has ? PALETTE[7] : PALETTE[1];
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.fillStyle = has ? PALETTE[8] : PALETTE[0];
        ctx.fillRect(c.x + 1, c.y + 1, c.w - 2, 1);
        ctx.fillRect(c.x + 1, c.y + c.h - 2, c.w - 2, 1);
        ctx.fillRect(c.x + 1, c.y + 1, 1, c.h - 2);
        ctx.fillRect(c.x + c.w - 2, c.y + 1, 1, c.h - 2);
        if (has) stampLines(s.name).forEach((ln, k) => drawText(ctx, ln, c.x + Math.floor((c.w - textWidth(ln)) / 2), c.y + 4 + k * STAMP_LINE_H, PALETTE[8]));
        else drawText(ctx, "???", c.x + Math.floor((c.w - textWidth("???")) / 2), c.y + 11, PALETTE[5]);
      });
      drawButton(ctx, BACK, "Back", PALETTE[5]);
      if (clue !== null) {
        const lines = clueLines(clue);
        const h = 22 + lines.length * LINE_H;
        const y = 150 - Math.floor(h / 2);
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(10, y, 160, h);
        ctx.fillStyle = PALETTE[10];
        ctx.fillRect(12, y + 2, 156, h - 4);
        drawCentered(ctx, "HOW TO EARN IT", y + 5, PALETTE[1]);
        lines.forEach((ln, k) => drawCentered(ctx, ln, y + 16 + k * LINE_H, PALETTE[1]));
      }
    },
  };
}

/** A clue wrapped to fit its panel. */
export function clueLines(how: string): string[] {
  return wrap(how, 148);
}
