import { INPUT_GUARD_MS } from "./rules/constants";
import type { Action } from "./rules/scoring";
import { type Layout, toStage } from "./stage";

export type InputEvent =
  | { type: "action"; action: Action; via: "swipe" | "key" | "button"; drag?: Drag }
  | { type: "tap"; x: number; y: number }
  | { type: "key"; key: string; shift: boolean };

/** Keys that move focus or press the focused button. */
export const NAV_KEYS = new Set(["Tab", "Enter", " ", "ArrowUp", "Escape"]);

/** Minimum swipe distance in stage pixels. */
export const SWIPE_MIN = 14;

/** Classifies a drag in stage pixels. Up and short drags are not actions. */
export function classifySwipe(dx: number, dy: number): Action | null {
  if (Math.hypot(dx, dy) < SWIPE_MIN) return null;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? "PACK" : "THROW";
  return dy > 0 ? "KEEP" : null;
}

export const KEY_ACTIONS: Record<string, Action> = {
  ArrowRight: "PACK",
  ArrowDown: "KEEP",
  ArrowLeft: "THROW",
};

/** Ignores actions for the first `guardMs` after each item appears. */
export class ActionGate {
  private openAt = Number.POSITIVE_INFINITY;
  constructor(public guardMs = INPUT_GUARD_MS) {}
  open(now: number): void {
    this.openAt = now + this.guardMs;
  }
  close(): void {
    this.openAt = Number.POSITIVE_INFINITY;
  }
  accepts(now: number): boolean {
    return now >= this.openAt;
  }
}

export interface Drag {
  dx: number;
  dy: number;
}

export interface Input {
  /** Current drag offset in stage pixels while a finger or mouse is down. */
  drag(): Drag | null;
  dispose(): void;
}

export function attachInput(
  canvas: HTMLCanvasElement,
  layout: () => Layout,
  emit: (e: InputEvent) => void,
): Input {
  let start: { id: number; x: number; y: number; cx: number; cy: number } | null = null;
  let current: Drag | null = null;

  const stagePos = (e: PointerEvent) => {
    const l = layout();
    return { x: ((e.clientX - l.left) * l.dpr) / l.scale, y: ((e.clientY - l.top) * l.dpr) / l.scale };
  };

  const down = (e: PointerEvent) => {
    if (start) return;
    const p = stagePos(e);
    start = { id: e.pointerId, x: p.x, y: p.y, cx: e.clientX, cy: e.clientY };
    current = { dx: 0, dy: 0 };
    canvas.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const move = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    const p = stagePos(e);
    current = { dx: p.x - start.x, dy: p.y - start.y };
  };
  const up = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    const p = stagePos(e);
    const dx = p.x - start.x;
    const dy = p.y - start.y;
    const s = start;
    start = null;
    current = null;
    const action = classifySwipe(dx, dy);
    if (action) emit({ type: "action", action, via: "swipe", drag: { dx, dy } });
    else if (Math.hypot(dx, dy) < SWIPE_MIN) {
      const t = toStage(s.cx, s.cy, layout());
      if (t) emit({ type: "tap", x: t.x, y: t.y });
    }
  };
  const cancel = () => {
    start = null;
    current = null;
  };
  const key = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (NAV_KEYS.has(e.key)) {
      e.preventDefault();
      emit({ type: "key", key: e.key, shift: e.shiftKey });
    }
    const action = KEY_ACTIONS[e.key];
    if (!action) return;
    e.preventDefault();
    if (!e.repeat) emit({ type: "action", action, via: "key" });
  };

  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);
  window.addEventListener("keydown", key);
  return {
    drag: () => current,
    dispose() {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
    },
  };
}
