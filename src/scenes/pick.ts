import { drawCentered, drawWrapped } from "../font";
import { PALETTE } from "../palette";
import type { Player } from "../player";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

export const PICK_BUTTONS: { id: Player; label: string; rect: Rect; fill: string }[] = [
  { id: "him", label: "Him", rect: { x: 20, y: 120, w: 140, h: 28 }, fill: PALETTE[12] },
  { id: "her", label: "Her", rect: { x: 20, y: 156, w: 140, h: 28 }, fill: PALETTE[14] },
  { id: "judge", label: "Just judge me", rect: { x: 20, y: 192, w: 140, h: 28 }, fill: PALETTE[13] },
];

export function pickScene(on: (p: Player) => void, notice?: string): Scene {
  return {
    name: "pick",
    focusables: () => PICK_BUTTONS.map((b) => b.rect),
    input(e) {
      if (e.type !== "tap") return;
      const b = PICK_BUTTONS.find((x) => inside(x.rect, e.x, e.y));
      if (b) on(b.id);
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, "Who is packing?", 70, PALETTE[7], 1);
      drawCentered(ctx, "Any pairing works.", 84, PALETTE[6], 1);
      for (const b of PICK_BUTTONS) drawButton(ctx, b.rect, b.label, b.fill);
      if (notice) drawWrapped(ctx, notice, 10, 240, 160, PALETTE[14], "center");
    },
  };
}
