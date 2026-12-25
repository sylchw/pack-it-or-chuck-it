import { drawCentered, drawText, drawWrapped, textWidth, wrap } from "../font";
import { PALETTE } from "../palette";
import { BAG_FACES, bagLabel, isRide, RIDE_BAGS, RIDE_FACES, type Trip } from "../rules/trip";
import { reducedMotion } from "../ui";
import type { Scene } from "./scene";

export const DICE_MS = 1800;
/** After landing, the trip sentence shows this long before packing starts on its own. */
export const DICE_READ_MS = 1400;
const LAND_AT = [900, 1300, 1700];

export function tripSentence(t: Trip): string {
  if (isRide(t.bag)) return `${t.destination.face} for ${t.lengthLabel}. The ride takes ${RIDE_BAGS[t.bag]} bags.`;
  return t.bag === "backpack" ? `${t.destination.face} for ${t.lengthLabel}, backpack only.` : `${t.destination.face} for ${t.lengthLabel} with a ${t.bag} kg bag.`;
}

/** Three dice tumble and land on the shared roll. There is no way to choose or reroll. */
/** `today` is a label such as "Today's trip, 25 Dec" when this is the shared daily roll. */
export function diceScene(trip: Trip, faces: { where: string[]; length: [string, string] }, goldenLine: string | undefined, next: () => void, today = ""): Scene {
  let startedAt: number | null = null;
  const calm = reducedMotion();
  let landed = false;
  let left = false;
  const go = () => {
    if (left) return;
    left = true;
    next();
  };
  const final = [trip.destination.face, trip.lengthLabel, bagLabel(trip.bag)];
  const bags = isRide(trip.bag) ? RIDE_FACES.map(bagLabel) : BAG_FACES.map(bagLabel);
  const pools = [faces.where, [faces.length[0], faces.length[1]], [...new Set(bags)]];
  const labels = ["WHERE", "HOW LONG", isRide(trip.bag) ? "RIDE" : "BAG"];
  return {
    name: "dice",
    update(now) {
      if (startedAt !== null && now - startedAt >= DICE_MS + DICE_READ_MS) go();
    },
    input(e, now) {
      if (e.type !== "tap" && e.type !== "action") return;
      if (!landed && startedAt !== null) startedAt = now - DICE_MS;
      else if (landed) go();
    },
    draw(ctx, now) {
      if (startedAt === null) startedAt = now;
      const t = now - startedAt;
      landed = t >= DICE_MS;
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      if (today) {
        drawCentered(ctx, "TODAY'S TRIP", 18, PALETTE[9], 2);
        drawCentered(ctx, today.replace("Today's trip, ", ""), 36, PALETTE[7]);
      } else drawCentered(ctx, "ROLL THE DICE", 24, PALETTE[10], 2);
      for (let i = 0; i < 3; i++) {
        const y = 60 + i * 56;
        const done = t >= LAND_AT[i];
        const wobble = done || calm ? 0 : Math.round(Math.sin(t / 40 + i) * 3);
        const gold = done && trip.golden;
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(18 + wobble, y + 2, 144, 44);
        ctx.fillStyle = gold ? PALETTE[10] : PALETTE[7];
        ctx.fillRect(16 + wobble, y, 144, 44);
        drawText(ctx, labels[i], 22 + wobble, y + 4, PALETTE[5]);
        const pool = pools[i];
        const face = done ? final[i] : pool[Math.floor(t / 70 + i * 3) % pool.length];
        const lines = wrap(face, 132);
        lines.slice(0, 2).forEach((ln, k) =>
          drawText(ctx, ln, 16 + wobble + Math.floor((144 - textWidth(ln)) / 2), y + (lines.length > 1 ? 16 : 22) + k * 10, PALETTE[1]),
        );
      }
      if (landed) {
        drawWrapped(ctx, tripSentence(trip), 8, 234, 164, PALETTE[7], "center");
        if (trip.golden) drawWrapped(ctx, goldenLine ?? "Golden roll!", 8, 262, 164, PALETTE[10], "center");
        drawCentered(ctx, "Packing starts...", 296, PALETTE[6]);
      }
    },
  };
}
