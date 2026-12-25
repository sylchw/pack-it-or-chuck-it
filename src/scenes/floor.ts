import { playAction, playFloor } from "../audio";
import { drawSprite } from "../art/draw";
import { drawCentered, drawText, drawWrapped, textWidth } from "../font";
import { PALETTE } from "../palette";
import { FLOOR_MS } from "../rules/constants";
import { type PackedItem, staffRemove } from "../rules/scale";
import { type Bag, isRide } from "../rules/trip";
import { bagTenths } from "../rules/weigh";
import { inside, type Rect } from "../ui";
import { kg } from "./scale";
import type { Scene } from "./scene";

export interface FloorItem extends PackedItem {
  id: string;
  name: string;
}

export interface FloorResult {
  /** Deal indexes the player dumped, in order. */
  dumped: number[];
  /** Deal indexes staff removed when time ran out. */
  staff: number[];
}

const COLS = 4;
const CELL_W = 42;
const CELL_H = 38;
const GRID_X = 6;
const GRID_Y = 62;
/** A dump cannot be undone, so stray taps from the scale are ignored. */
export const FLOOR_TAP_GUARD_MS = 250;

export function floorCell(slot: number): Rect {
  return { x: GRID_X + (slot % COLS) * CELL_W, y: GRID_Y + Math.floor(slot / COLS) * CELL_H, w: CELL_W - 2, h: CELL_H - 2 };
}

/** The airport floor: tap packed items to dump them until the bag is under the limit. */
export function floorScene(
  bag: Bag,
  items: FloorItem[],
  weightless: number[],
  limit: number,
  staffLine: string,
  done: (r: FloorResult) => void,
  report: (k: string, v: string) => void,
  tripLine = "",
): Scene {
  const free = new Set(weightless);
  const dumped: number[] = [];
  let staff: number[] = [];
  let at: number | null = null;
  let endAt: number | null = null;
  let slam: { text: string; at: number } | null = null;
  const counted = () => items.filter((i) => !dumped.includes(i.index) && !staff.includes(i.index) && !free.has(i.index));
  const weight = () => bagTenths(bag, counted());
  const finish = (now: number) => {
    if (endAt === null) endAt = now + 1200;
  };
  report("floorWeight", `${weight()},${limit}`);
  return {
    name: "floor",
    focusables: () => items.flatMap((it, slot) => (dumped.includes(it.index) ? [] : [floorCell(slot)])),
    update(now) {
      if (at === null) {
        at = now;
        playFloor();
      }
      if (endAt === null && now - at >= FLOOR_MS) {
        staff = staffRemove(bag, items, [...free, ...dumped], limit);
        report("floorStaff", staff.join(","));
        finish(now);
      }
      if (endAt !== null && now >= endAt) {
        endAt = Number.POSITIVE_INFINITY;
        done({ dumped, staff });
      }
    },
    input(e, now) {
      if (e.type !== "tap" || endAt !== null) return;
      if (at === null || now - at < FLOOR_TAP_GUARD_MS) return;
      items.forEach((it, slot) => {
        if (dumped.includes(it.index) || !inside(floorCell(slot), e.x, e.y)) return;
        dumped.push(it.index);
        const w = free.has(it.index) ? 0 : it.tenths;
        slam = { text: `${it.name.toUpperCase()} -${kg(w).replace(" kg", " KG")}${w >= 30 ? "!" : ""}`, at: now };
        playAction("THROW");
        report("floorDumped", dumped.join(","));
        report("floorWeight", `${weight()},${limit}`);
        if (weight() <= limit) finish(now);
      });
    },
    draw(ctx, now) {
      if (at === null) at = now;
      ctx.fillStyle = PALETTE[5];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, isRide(bag) ? "KERBSIDE" : "AIRPORT FLOOR", 4, PALETTE[10], 2);
      drawCentered(ctx, tripLine || "Tap things to dump them", 22, PALETTE[7]);
      if (tripLine) drawCentered(ctx, "Tap things to dump them", 54, PALETTE[7]);
      const w = weight();
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(10, 32, 160, 12);
      drawCentered(ctx, `${kg(w)} of ${kg(limit)} ${w > limit ? "OVER" : "OK"}`, 35, w > limit ? PALETTE[14] : PALETTE[11]);
      const left = endAt === null ? Math.max(0, 1 - (now - at) / FLOOR_MS) : 0;
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(10, 48, 160, 4);
      ctx.fillStyle = PALETTE[8];
      ctx.fillRect(10, 48, Math.round(160 * left), 4);

      items.forEach((it, slot) => {
        const c = floorCell(slot);
        const gone = dumped.includes(it.index) || staff.includes(it.index);
        ctx.fillStyle = gone ? PALETTE[1] : PALETTE[6];
        ctx.fillRect(c.x, c.y, c.w, c.h);
        if (!gone) drawSprite(ctx, it.id, c.x + 4, c.y + 2, 2);
        else drawText(ctx, "GONE", c.x + Math.floor((c.w - textWidth("GONE")) / 2), c.y + 15, PALETTE[6]);
      });

      for (let p = 0; p < 9; p++) {
        const x = 8 + p * 19;
        const bob = Math.round(Math.sin(now / 200 + p) * 1);
        ctx.fillStyle = PALETTE[[12, 14, 9, 11, 13, 10, 3, 2, 8][p]];
        ctx.fillRect(x, 300 + bob, 8, 12);
        ctx.fillStyle = PALETTE[15];
        ctx.fillRect(x + 1, 292 + bob, 6, 7);
      }
      if (slam && now - slam.at < 900) {
        const s = Math.min(1, (now - slam.at) / 80);
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(4, 258, 172, 26);
        drawWrapped(ctx, slam.text, 8, 262 - Math.round((1 - s) * 6), 164, PALETTE[10], "center");
      }
      if (staff.length) {
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(4, 258, 172, 26);
        drawWrapped(ctx, staffLine, 8, 262, 164, PALETTE[8], "center");
      }
    },
  };
}
