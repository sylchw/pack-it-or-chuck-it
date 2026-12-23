import { ITEM_TIME_MS, RUSH_ITEMS, UNTIMED_MOVING_DAY_ITEMS } from "./constants";
import type { Action } from "./scoring";

export type Level = "movingDay" | "trip";

/** Time allowed for the item at `index` of `count`, or null for no limit. */
export function itemTime(level: Level, index: number, count: number): number | null {
  if (level === "movingDay" && index < UNTIMED_MOVING_DAY_ITEMS) return null;
  if (index >= count - RUSH_ITEMS[level]) return ITEM_TIME_MS.rush;
  return ITEM_TIME_MS[level];
}

export function isRush(level: Level, index: number, count: number): boolean {
  return index >= count - RUSH_ITEMS[level];
}

export interface Played {
  action: Action;
  timedOut: boolean;
  /** Milliseconds from the item appearing to the swipe. */
  ms: number;
}

/** One item at a time. A time-out counts as KEEP. */
export class Round {
  readonly played: Played[] = [];
  private shownAt = 0;

  constructor(
    readonly level: Level,
    readonly count: number,
  ) {}

  get index(): number {
    return this.played.length;
  }

  get done(): boolean {
    return this.index >= this.count;
  }

  start(now: number): void {
    this.shownAt = now;
  }

  limit(): number | null {
    return this.done ? null : itemTime(this.level, this.index, this.count);
  }

  /** Fraction of the current item's time left, 1 when untimed. */
  timeLeft(now: number): number {
    const limit = this.limit();
    if (limit === null) return 1;
    return Math.max(0, 1 - (now - this.shownAt) / limit);
  }

  act(action: Action, now: number): Played | null {
    if (this.done) return null;
    const p = { action, timedOut: false, ms: now - this.shownAt };
    this.played.push(p);
    this.shownAt = now;
    return p;
  }

  /** Records a KEEP when the current item's time has run out. */
  tick(now: number): Played | null {
    const limit = this.limit();
    if (limit === null || now - this.shownAt < limit) return null;
    const p = { action: "KEEP" as Action, timedOut: true, ms: limit };
    this.played.push(p);
    this.shownAt += limit;
    return p;
  }
}
