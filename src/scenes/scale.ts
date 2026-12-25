import type { Bonus } from "../content/types";
import { drawCentered, drawWrapped, LINE_H } from "../font";
import { PALETTE } from "../palette";
import type { WeighIn } from "../rules/scale";
import { effectLine } from "../rules/cardText";
import { type Bag, bagsFor, carryRating, isRide, KG_PER_BAG } from "../rules/trip";
import { drawBag } from "../ui";
import type { Scene } from "./scene";

/** Where the played card's lines start, and where the verdict starts below them. */
export const CARD_TOP = 158;
export const VERDICT_Y = 226;

export const CLIMB_MS = 2200;
export const WOBBLE_MS = 500;
export const CARD_MS = 450;
export const VERDICT_MS = 700;
/** Leftover swipes from the rush must not skip the weigh-in. */
export const SCALE_TAP_GUARD_MS = 800;

export function scaleDuration(w: WeighIn): number {
  return CLIMB_MS + WOBBLE_MS + w.plays.length * CARD_MS + VERDICT_MS;
}

export function kg(tenths: number): string {
  return `${(tenths / 10).toFixed(1)} kg`;
}

/** Shown weight while the number climbs: fast at first, slowing near the limit. */
export function climbing(t: number, w: WeighIn): number {
  const p = Math.min(1, t / CLIMB_MS);
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(w.startTenths * eased);
}

/** Lines for a ride trip, where the driver counts the bags. */
export const RIDE_LINES = {
  clear: "The boot shuts first try.",
  over: "The driver opens the boot and sighs.",
  perfect: "Every bag fits. Not one gap.",
  staff: "The driver is leaving. We'll pick for you.",
};

export interface ScaleLines {
  clear: string;
  saved: string;
  over: string;
  perfect: string;
}

/** The bag on the scale. A tap jumps to the end. */
export function scaleScene(
  w: WeighIn,
  packed: number,
  cards: Bonus[],
  lines: ScaleLines,
  names: Record<number, string>,
  done: () => void,
  onSound: (s: string) => void,
  bag: Bag = 20,
): Scene {
  const ride = isRide(bag);
  let at: number | null = null;
  let finished = false;
  const total = scaleDuration(w);
  let lastPhase = "";
  const phase = (t: number) => {
    if (t < CLIMB_MS) return "climb";
    if (t < CLIMB_MS + WOBBLE_MS) return "wobble";
    const c = Math.floor((t - CLIMB_MS - WOBBLE_MS) / CARD_MS);
    if (c < w.plays.length) return `card${c}`;
    return "verdict";
  };
  return {
    name: "scale",
    input(e, now) {
      if (e.type !== "tap") return;
      if (at === null || now - at < SCALE_TAP_GUARD_MS) return;
      if (now - at < total) at = now - total;
      else if (!finished) {
        finished = true;
        done();
      }
    },
    draw(ctx, now) {
      if (at === null) at = now;
      const t = now - at;
      const ph = phase(t);
      if (ph !== lastPhase) {
        lastPhase = ph;
        onSound(ph);
      }
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, ride ? "THE BOOT" : "THE SCALE", 16, PALETTE[10], 2);

      let shown = w.startTenths;
      let limit = w.plays.length ? w.limit - w.plays.reduce((s, p) => s + (p.effect.kind === "allowance" ? p.effect.kg * 10 : 0), 0) : w.limit;
      if (ph === "climb") shown = climbing(t, w);
      else if (ph === "wobble") shown = w.startTenths + Math.round(Math.sin((t - CLIMB_MS) / 40) * 3 * (1 - (t - CLIMB_MS) / WOBBLE_MS));
      const played = ph.startsWith("card") ? Number(ph.slice(4)) + 1 : ph === "verdict" ? w.plays.length : 0;
      if (played > 0) {
        shown = w.plays[played - 1].tenthsAfter;
        limit = w.plays[played - 1].limitAfter;
      }
      drawCentered(ctx, ride ? `Ride takes ${Math.round(limit / (KG_PER_BAG * 10))} bags` : `Limit ${kg(limit)}`, 40, PALETTE[6]);

      const drop = t < 200 ? Math.round((1 - t / 200) * -30) : 0;
      drawBag(ctx, 90, 100 + drop, packed);
      ctx.fillStyle = PALETTE[6];
      ctx.fillRect(36, 102, 108, 6);
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(38, 108, 104, 30);
      ctx.fillStyle = PALETTE[5];
      ctx.fillRect(40, 110, 100, 26);

      const over = shown > limit;
      drawCentered(ctx, kg(Math.max(0, shown)), 116, over ? PALETTE[8] : PALETTE[11], 2);
      if (ph !== "climb")
        drawCentered(ctx, ride ? `${bagsFor(Math.max(0, shown))} bags, ${carryRating(Math.max(0, shown)).toUpperCase()}` : over ? "OVER" : "UNDER", 142, over ? PALETTE[8] : PALETTE[11]);
      if (played > 0 && w.plays[played - 1]) {
        const p = w.plays[played - 1];
        let y = CARD_TOP + drawWrapped(ctx, cards[p.card]?.text ?? "Bonus card!", 4, CARD_TOP, 172, PALETTE[10], "center") * LINE_H;
        y += drawWrapped(ctx, effectLine(p.effect, ride), 4, y, 172, PALETTE[7], "center") * LINE_H;
        if (p.item !== undefined) drawWrapped(ctx, `${names[p.item] ?? "It"} weighs nothing`, 4, y, 172, PALETTE[6], "center");
      }
      if (ph === "verdict") {
        const y = VERDICT_Y;
        if (w.outcome === "over") {
          drawWrapped(ctx, lines.over, 10, y, 160, PALETTE[8], "center");
          drawCentered(ctx, ride ? `${bagsFor(w.tenths) - bagsFor(w.limit)} too many bags` : `${kg(w.overTenths)} over`, y + 22, PALETTE[8], ride ? 1 : 2);
        } else {
          drawWrapped(ctx, w.outcome === "saved" ? lines.saved : lines.clear, 10, y, 160, PALETTE[11], "center");
          if (w.perfect) drawWrapped(ctx, lines.perfect, 10, y + 22, 160, PALETTE[10], "center");
        }
        if (t >= total) drawCentered(ctx, "Tap to continue", 304, PALETTE[6]);
      }
    },
  };
}
