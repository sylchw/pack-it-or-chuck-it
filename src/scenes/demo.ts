import { drawText } from "../font";
import { PALETTE } from "../palette";
import type { Action } from "../rules/scoring";
import { ACTION_BUTTONS } from "../ui";

/** One loop of the swipe demo: the hand presses, drags the item, lifts and pauses. */
export const DEMO_LOOP_MS = 1600;
const PRESS = 0.15;
const DRAG = 0.65;
const LIFT = 0.8;
/** How far the hand travels, and how far the item follows, in stage pixels. */
export const DEMO_REACH = 44;
const ITEM_FOLLOW = 18;

export const DEMO_DIR: Record<Action, { x: number; y: number }> = {
  PACK: { x: 1, y: 0 },
  KEEP: { x: 0, y: 1 },
  THROW: { x: -1, y: 0 },
};

export interface DemoPose {
  /** Hand offset from the item's centre. */
  hx: number;
  hy: number;
  /** Item offset, a little behind the hand. */
  ix: number;
  iy: number;
  /** False while the hand is lifted between loops. */
  visible: boolean;
}

export function demoPose(action: Action, t: number, calm = false): DemoPose {
  const dir = DEMO_DIR[action];
  if (calm) return { hx: dir.x * 20, hy: dir.y * 20, ix: 0, iy: 0, visible: true };
  const p = (t % DEMO_LOOP_MS) / DEMO_LOOP_MS;
  const k = p < PRESS ? 0 : p < DRAG ? (p - PRESS) / (DRAG - PRESS) : 1;
  const ease = 1 - (1 - k) * (1 - k);
  const follow = p < LIFT ? ease : 0;
  return {
    hx: Math.round(dir.x * DEMO_REACH * ease),
    hy: Math.round(dir.y * DEMO_REACH * ease),
    ix: Math.round(dir.x * ITEM_FOLLOW * follow),
    iy: Math.round(dir.y * ITEM_FOLLOW * follow),
    visible: p < LIFT,
  };
}

const HAND = [
  "..00....",
  ".0770...",
  ".0770...",
  ".07700..",
  ".0777000",
  "00777770",
  "07777770",
  "07777770",
  ".0777770",
  "..00000.",
];

const HAND_SCALE = 2;

function drawHand(ctx: CanvasRenderingContext2D, tipX: number, tipY: number): void {
  const x0 = tipX - 2 * HAND_SCALE;
  const y0 = tipY - HAND_SCALE;
  HAND.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === ".") continue;
      ctx.fillStyle = PALETTE[row[i] === "0" ? 0 : 7];
      ctx.fillRect(x0 + i * HAND_SCALE, y0 + j * HAND_SCALE, HAND_SCALE, HAND_SCALE);
    }
  });
}

const ARROW: Record<Action, string> = { PACK: "→", KEEP: "↓", THROW: "←" };

/** The hand, a dotted trail and a blinking outline on the matching button. */
export function drawDemo(ctx: CanvasRenderingContext2D, action: Action, cx: number, cy: number, t: number, calm = false): void {
  const pose = demoPose(action, t, calm);
  const dir = DEMO_DIR[action];
  ctx.fillStyle = PALETTE[10];
  for (let s = 8; s <= DEMO_REACH; s += 8) ctx.fillRect(cx + dir.x * s, cy + dir.y * s, 2, 2);
  drawText(ctx, ARROW[action], cx + dir.x * (DEMO_REACH + 6) - 2, cy + dir.y * (DEMO_REACH + 6) - 3, PALETTE[10]);
  if (pose.visible) drawHand(ctx, cx + pose.hx, cy + pose.hy);
  const b = ACTION_BUTTONS.find((x) => x.action === action)!.rect;
  if (calm || Math.floor(t / 300) % 2 === 0) {
    ctx.fillStyle = PALETTE[10];
    ctx.fillRect(b.x - 2, b.y - 2, b.w + 4, 2);
    ctx.fillRect(b.x - 2, b.y + b.h, b.w + 4, 2);
    ctx.fillRect(b.x - 2, b.y - 2, 2, b.h + 4);
    ctx.fillRect(b.x + b.w, b.y - 2, 2, b.h + 4);
  }
}
