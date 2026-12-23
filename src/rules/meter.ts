import { MAX_CARDS, METER_BANDS, METER_FULL, STREAK_FROM, STREAK_MS, UNTIMED_MOVING_DAY_ITEMS } from "./constants";
import { isRush, type Level } from "./round";

/** Meter points for a swipe taking `ms`. Time-outs earn nothing. */
export function meterPoints(ms: number, timedOut = false): number {
  if (timedOut) return 0;
  return METER_BANDS.find((b) => ms <= b.withinMs)?.points ?? 0;
}

export interface MeterStep {
  points: number;
  streak: boolean;
  /** 1 or 2. The streak and the rush do not stack. */
  multiplier: number;
  /** True when this swipe filled the meter and earned a card. */
  card: boolean;
  /** How many swipes in a row have been quick, for the rising note. */
  quickRun: number;
}

/** Tracks the bonus meter, streaks and cards earned over one run. */
export class Meter {
  value = 0;
  cards = 0;
  private quick = 0;

  constructor(
    readonly level: Level,
    readonly count: number,
  ) {}

  get full(): number {
    return METER_FULL[this.level];
  }

  get maxCards(): number {
    return MAX_CARDS[this.level];
  }

  get streak(): boolean {
    return this.quick >= STREAK_FROM;
  }

  swipe(index: number, ms: number, timedOut = false): MeterStep {
    const counts = !(this.level === "movingDay" && index < UNTIMED_MOVING_DAY_ITEMS);
    this.quick = counts && !timedOut && ms <= STREAK_MS ? this.quick + 1 : 0;
    const streak = this.streak;
    const multiplier = streak || isRush(this.level, index, this.count) ? 2 : 1;
    const points = counts ? meterPoints(ms, timedOut) * multiplier : 0;
    let card = false;
    if (this.cards < this.maxCards) {
      this.value += points;
      if (this.value >= this.full) {
        this.cards++;
        this.value = 0;
        card = true;
      }
    }
    return { points, streak, multiplier, card, quickRun: this.quick };
  }
}
