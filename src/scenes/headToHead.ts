import { drawCentered, drawText, drawWrapped, textWidth } from "../font";
import { PALETTE } from "../palette";
import type { HeadToHead } from "../rules/headToHead";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

export type HeadToHeadButton = "back" | "again" | "save" | "home";

export const H2H_BUTTONS: { id: HeadToHeadButton; label: string; rect: Rect; fill: string }[] = [
  { id: "back", label: "Send it back", rect: { x: 4, y: 278, w: 172, h: 18 }, fill: PALETTE[3] },
  { id: "again", label: "Roll again", rect: { x: 4, y: 299, w: 76, h: 18 }, fill: PALETTE[12] },
  { id: "save", label: "Save card", rect: { x: 84, y: 299, w: 60, h: 18 }, fill: PALETTE[13] },
  { id: "home", label: "Home", rect: { x: 148, y: 299, w: 28, h: 18 }, fill: PALETTE[5] },
];

const CARD_Y = 120;
const CARD_H = 31;

export function drawHeadToHead(ctx: CanvasRenderingContext2D, v: HeadToHead, flipped: number, showBack: boolean): void {
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, 180, 320);
  drawCentered(ctx, "COUPLE GAP", 4, PALETTE[10], 2);
  drawCentered(ctx, String(v.coupleGap), 22, PALETTE[10], 4);
  drawCentered(ctx, v.coupleLabel, 54, PALETTE[7]);

  drawText(ctx, "JUDGES", 4, 70, PALETTE[6]);
  drawText(ctx, "HIM", 112 - textWidth("HIM"), 70, PALETTE[12]);
  drawText(ctx, "HER", 160 - textWidth("HER"), 70, PALETTE[14]);
  v.scores.forEach((s, i) => {
    const y = 84 + i * 14;
    drawText(ctx, v.labels[i], 4, y, PALETTE[7]);
    const him = String(s.him);
    const her = String(s.her);
    drawText(ctx, him, 112 - textWidth(him), y, PALETTE[7]);
    drawText(ctx, her, 160 - textWidth(her), y, PALETTE[7]);
  });

  if (v.arguments.length === 0) drawWrapped(ctx, "You swiped everything the same way. Suspicious.", 6, CARD_Y + 20, 168, PALETTE[6], "center");
  v.arguments.forEach((a, i) => {
    const y = CARD_Y + i * CARD_H;
    ctx.fillStyle = i < flipped ? PALETTE[5] : PALETTE[13];
    ctx.fillRect(2, y, 176, CARD_H - 2);
    if (i < flipped) drawWrapped(ctx, a.text, 6, y + 3, 168, PALETTE[7]);
    else drawCentered(ctx, i === flipped ? "Tap to flip" : "?", y + 11, PALETTE[7]);
  });

  for (const b of H2H_BUTTONS) if (b.id !== "back" || showBack) drawButton(ctx, b.rect, b.label, b.fill);
}

export function headToHeadScene(
  v: HeadToHead,
  showBack: boolean,
  on: (b: HeadToHeadButton) => void,
  report: (flipped: number) => void,
): Scene {
  let flipped = 0;
  return {
    name: "headToHead",
    focusables: () => [{ x: 2, y: 120, w: 176, h: 154 }, ...H2H_BUTTONS.filter((b) => b.id !== "back" || showBack).map((b) => b.rect)],
    input(e) {
      if (e.type !== "tap") return;
      const b = H2H_BUTTONS.find((x) => inside(x.rect, e.x, e.y) && (x.id !== "back" || showBack));
      if (b) return on(b.id);
      if (flipped < v.arguments.length) {
        flipped++;
        report(flipped);
      }
    },
    draw: (ctx) => drawHeadToHead(ctx, v, flipped, showBack),
  };
}
