import { drawCentered } from "../font";
import { PALETTE } from "../palette";
import type { Action } from "../rules/scoring";
import { ACTION_BUTTONS, type Rect } from "../ui";

/** One loop of the swipe demo: the hand presses, drags the item, lifts and pauses. */
export const DEMO_LOOP_MS = 1600;
const PRESS = 0.15;
const DRAG = 0.65;
const LIFT = 0.8;
/** How far the hand travels, and how far the item follows, in stage pixels. */
export const DEMO_REACH = 44;
const ITEM_FOLLOW = 28;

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

const HAND_SCALE = 3;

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

export const DEMO_WORD: Record<Action, string> = { PACK: "SWIPE RIGHT", KEEP: "SWIPE DOWN", THROW: "SWIPE LEFT" };
const DEMO_VERB: Record<Action, string> = { PACK: "to pack it", KEEP: "to keep it", THROW: "to chuck it" };

/** A right-pointing chunky arrow; rotated for the other directions. */
const BIG_ARROW = [
  "....0.....",
  "....00....",
  "....0a0...",
  "00000aa0..",
  "0aaaaaaa0.",
  "0aaaaaaaa0",
  "0aaaaaaa0.",
  "00000aa0..",
  "....0a0...",
  "....00....",
  "....0.....",
];

function drawBigArrow(ctx: CanvasRenderingContext2D, action: Action, cx: number, cy: number, s: number): void {
  const n = BIG_ARROW.length;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < BIG_ARROW[j].length; i++) {
      const c = BIG_ARROW[j][i];
      if (c === ".") continue;
      // Grid coordinates centred on the arrow, then turned to face the swipe.
      const gx = i - 5;
      const gy = j - 5;
      const [x, y] = action === "PACK" ? [gx, gy] : action === "THROW" ? [-gx, gy] : [-gy, gx];
      ctx.fillStyle = PALETTE[c === "0" ? 0 : 10];
      ctx.fillRect(cx + x * s, cy + y * s, s, s);
    }
}

/** Dims the stage except the given holes, by filling the strips between them. */
export function dimExcept(ctx: CanvasRenderingContext2D, holes: Rect[], w = 180, h = 320): void {
  ctx.fillStyle = "rgba(0, 0, 0, 0.62)";
  const ys = [...new Set([0, h, ...holes.flatMap((r) => [r.y, r.y + r.h])])].filter((y) => y >= 0 && y <= h).sort((a, b) => a - b);
  for (let k = 0; k + 1 < ys.length; k++) {
    const y0 = ys[k];
    const y1 = ys[k + 1];
    const cut = holes.filter((r) => r.y < y1 && r.y + r.h > y0).sort((a, b) => a.x - b.x);
    let x = 0;
    for (const r of cut) {
      if (r.x > x) ctx.fillRect(x, y0, r.x - x, y1 - y0);
      x = Math.max(x, r.x + r.w);
    }
    if (x < w) ctx.fillRect(x, y0, w - x, y1 - y0);
  }
}

/** Spotlight on the item and its button, a big animated arrow, the hand and the swipe written large. */
export function drawDemo(ctx: CanvasRenderingContext2D, action: Action, cx: number, cy: number, t: number, calm = false): void {
  const pose = demoPose(action, t, calm);
  const dir = DEMO_DIR[action];
  const b = ACTION_BUTTONS.find((x) => x.action === action)!.rect;
  const reach = ITEM_FOLLOW + 2;
  const item: Rect = {
    x: cx - 36 + Math.min(0, dir.x) * reach,
    y: cy - 36,
    w: 72 + Math.abs(dir.x) * reach,
    h: 72 + dir.y * reach,
  };
  dimExcept(ctx, [item, { x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 }]);

  drawCentered(ctx, DEMO_WORD[action], 226, PALETTE[10], 2);
  drawCentered(ctx, DEMO_VERB[action], 246, PALETTE[7]);

  // Chevrons stream from the item toward the swipe direction.
  const flow = calm ? 0 : (t % 600) / 600;
  for (let k = 0; k < 2; k++) {
    const s = 44 + (k + flow) * 16;
    drawBigArrow(ctx, action, cx + dir.x * s, cy + dir.y * s, 2);
  }
  if (pose.visible) drawHand(ctx, cx + pose.hx, cy + pose.hy);

  const on = calm || Math.floor(t / 250) % 2 === 0;
  ctx.fillStyle = PALETTE[on ? 10 : 9];
  ctx.fillRect(b.x - 3, b.y - 3, b.w + 6, 3);
  ctx.fillRect(b.x - 3, b.y + b.h, b.w + 6, 3);
  ctx.fillRect(b.x - 3, b.y - 3, 3, b.h + 6);
  ctx.fillRect(b.x + b.w, b.y - 3, 3, b.h + 6);
}
