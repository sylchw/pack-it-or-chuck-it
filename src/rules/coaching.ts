import { RUSH_ITEMS, UNTIMED_MOVING_DAY_ITEMS } from "./constants";

const FIRST = ["Swipe right to pack", "down to leave at mum's", "left to chuck"];

/** The Moving Day hint for the item at `index` of `count`. */
export function coachLine(index: number, count: number, rushLine: string): string {
  if (index < UNTIMED_MOVING_DAY_ITEMS) return FIRST[index];
  if (index >= count - RUSH_ITEMS.movingDay) return rushLine;
  return "Be quick. Quick swipes fill the meter.";
}
