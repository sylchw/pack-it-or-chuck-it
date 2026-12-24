import { drawCentered, drawWrapped, wrap } from "../font";
import { PALETTE } from "../palette";
import type { Comparison } from "../rules/headToHead";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

export type HeadToHeadButton = "back" | "again" | "save" | "home";

export const H2H_BUTTONS: { id: HeadToHeadButton; label: string; rect: Rect; fill: string }[] = [
  { id: "back", label: "Send it back", rect: { x: 4, y: 278, w: 172, h: 18 }, fill: PALETTE[3] },
  { id: "again", label: "Roll again", rect: { x: 4, y: 299, w: 76, h: 18 }, fill: PALETTE[12] },
  { id: "save", label: "Save card", rect: { x: 84, y: 299, w: 60, h: 18 }, fill: PALETTE[13] },
  { id: "home", label: "Home", rect: { x: 148, y: 299, w: 28, h: 18 }, fill: PALETTE[5] },
];

export const CARD_Y = 84;
export const CARD_H = 38;
const LINE = 9;

export function bothLine(v: Comparison): string {
  return `Both packed ${v.bothPacked}, chucked ${v.bothChucked}.`;
}

/** The lines of a flipped card: the swipes, then the joke, at most four lines. */
export function cardLines(a: Comparison["arguments"][number]): string[] {
  return [...wrap(a.text, 168), ...wrap(a.joke, 168)].slice(0, 4);
}

export function drawHeadToHead(ctx: CanvasRenderingContext2D, v: Comparison, flipped: number, showBack: boolean): void {
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, 180, 320);
  drawCentered(ctx, "HOW ALIKE YOU PACK", 3, PALETTE[10]);
  drawCentered(ctx, `${v.similarity}%`, 14, PALETTE[10], 5);
  drawCentered(ctx, v.label, 54, PALETTE[7]);
  drawCentered(ctx, bothLine(v), 68, PALETTE[6]);

  if (v.arguments.length === 0) drawWrapped(ctx, "You swiped everything the same way. Suspicious.", 6, CARD_Y + 20, 168, PALETTE[6], "center");
  v.arguments.forEach((a, i) => {
    const y = CARD_Y + i * CARD_H;
    ctx.fillStyle = i < flipped ? PALETTE[5] : PALETTE[13];
    ctx.fillRect(2, y, 176, CARD_H - 2);
    if (i < flipped) {
      const lines = cardLines(a);
      const split = wrap(a.text, 168).length;
      lines.forEach((ln, k) => drawCentered(ctx, ln, y + 1 + k * LINE, k < split ? PALETTE[7] : PALETTE[12]));
    } else drawCentered(ctx, i === flipped ? "Tap to flip" : "?", y + 14, PALETTE[7]);
  });

  for (const b of H2H_BUTTONS) if (b.id !== "back" || showBack) drawButton(ctx, b.rect, b.label, b.fill);
}

export function headToHeadScene(
  v: Comparison,
  showBack: boolean,
  on: (b: HeadToHeadButton) => void,
  report: (flipped: number) => void,
): Scene {
  let flipped = 0;
  return {
    name: "headToHead",
    focusables: () => [{ x: 2, y: CARD_Y, w: 176, h: 5 * CARD_H }, ...H2H_BUTTONS.filter((b) => b.id !== "back" || showBack).map((b) => b.rect)],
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
