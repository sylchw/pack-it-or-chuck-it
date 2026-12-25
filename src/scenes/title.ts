import { drawSprite } from "../art/draw";
import { drawCentered } from "../font";
import { PALETTE } from "../palette";
import { drawButton, inside, type Rect, reducedMotion } from "../ui";
import type { Scene } from "./scene";

export type TitleButton = "movingDay" | "dice" | "spicy" | "pack" | "code" | "passport" | "today";

interface TitleBtn {
  id: TitleButton;
  label: string;
  rect: Rect;
  fill: string;
}

export function titleButtons(diceFirst: boolean, spicy: boolean | null, packLabel = "Singapore", todayLabel = "Today's trip"): TitleBtn[] {
  const big = (y: number): Rect => ({ x: 20, y, w: 140, h: 24 });
  const small = (y: number): Rect => ({ x: 40, y, w: 100, h: 16 });
  const out: TitleBtn[] = diceFirst
    ? [
        { id: "dice", label: "Roll the dice", rect: big(196), fill: PALETTE[3] },
        { id: "movingDay", label: "Moving Day", rect: small(228), fill: PALETTE[13] },
      ]
    : [
        { id: "movingDay", label: "Start: Moving Day", rect: big(196), fill: PALETTE[3] },
        { id: "dice", label: "Skip to the dice", rect: small(228), fill: PALETTE[13] },
      ];
  out.push({ id: "today", label: todayLabel, rect: { x: 4, y: 250, w: 100, h: 16 }, fill: PALETTE[9] });
  out.push({ id: "code", label: "Enter code", rect: { x: 108, y: 250, w: 68, h: 16 }, fill: PALETTE[5] });
  out.push({ id: "passport", label: "Passport", rect: { x: 40, y: 270, w: 100, h: 16 }, fill: PALETTE[3] });
  out.push({ id: "pack", label: `From: ${packLabel}`, rect: spicy === null ? { x: 30, y: 290, w: 120, h: 14 } : { x: 4, y: 290, w: 108, h: 14 }, fill: PALETTE[13] });
  if (spicy !== null) out.push({ id: "spicy", label: `Spicy: ${spicy ? "on" : "off"}`, rect: { x: 116, y: 290, w: 60, h: 14 }, fill: spicy ? PALETTE[8] : PALETTE[5] });
  return out;
}

/** `spicy` is null when this phone has not confirmed 18+, which hides the switch. */
export function titleScene(diceFirst: boolean, spicy: boolean | null, packLabel: string, on: (b: TitleButton) => void, todayLabel = "Today's trip"): Scene {
  const buttons = titleButtons(diceFirst, spicy, packLabel, todayLabel);
  return {
    name: "title",
    focusables: () => buttons.map((b) => b.rect),
    input(e) {
      if (e.type !== "tap") return;
      const b = buttons.find((x) => inside(x.rect, e.x, e.y));
      if (b) on(b.id);
    },
    draw(ctx, now) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, "PACK IT", 40, PALETTE[11], 3);
      drawCentered(ctx, "or", 72, PALETTE[7], 2);
      drawCentered(ctx, "CHUCK IT", 92, PALETTE[8], 3);
      const bob = reducedMotion() ? 0 : Math.round(Math.sin(now / 300) * 2);
      drawSprite(ctx, "passport", 30, 150 + bob, 2);
      drawSprite(ctx, "golf", 74, 144 - bob, 2);
      drawSprite(ctx, "skincare", 118, 150 + bob, 2);
      for (const b of buttons) drawButton(ctx, b.rect, b.label, b.fill);
    },
  };
}
