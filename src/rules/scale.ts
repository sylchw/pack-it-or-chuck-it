import type { BonusEffect } from "../content/types";
import type { Bag } from "./trip";
import { bagTenths, limitTenths } from "./weigh";

export interface PackedItem {
  index: number;
  tenths: number;
  cloth: boolean;
}

export type ScaleOutcome = "clear" | "saved" | "over";

export interface CardPlay {
  card: number;
  effect: BonusEffect;
  /** Item whose weight no longer counts, for pocket and wear. */
  item?: number;
  tenthsAfter: number;
  limitAfter: number;
}

export interface WeighIn {
  outcome: ScaleOutcome;
  perfect: boolean;
  /** Settled weight before any card. */
  startTenths: number;
  tenths: number;
  limit: number;
  plays: CardPlay[];
  /** Items that weigh nothing after cards, by deal index. */
  weightless: number[];
  overTenths: number;
}

function heaviest(items: PackedItem[], ok: (i: PackedItem) => boolean, skip: Set<number>): PackedItem | undefined {
  return items.filter((i) => ok(i) && !skip.has(i.index)).sort((a, b) => b.tenths - a.tenths || a.index - b.index)[0];
}

/**
 * Settles the bag, then plays weight cards one at a time in the order earned, stopping once it passes.
 * `forgive` cards are not played here.
 */
export function weighIn(bag: Bag, packed: PackedItem[], cards: BonusEffect[]): WeighIn {
  const skip = new Set<number>();
  const counted = () => packed.filter((i) => !skip.has(i.index));
  let allowance = 0;
  const startTenths = bagTenths(bag, packed);
  const plays: CardPlay[] = [];
  const over = () => bagTenths(bag, counted()) > limitTenths(bag, allowance);
  cards.forEach((effect, card) => {
    if (!over() || effect.kind === "forgive") return;
    let item: number | undefined;
    if (effect.kind === "allowance") allowance += effect.kg;
    else {
      const pick = heaviest(packed, effect.kind === "pocket" ? (i) => i.tenths <= 10 : (i) => i.cloth, skip);
      if (!pick) return;
      skip.add(pick.index);
      item = pick.index;
    }
    plays.push({ card, effect, item, tenthsAfter: bagTenths(bag, counted()), limitAfter: limitTenths(bag, allowance) });
  });
  const tenths = bagTenths(bag, counted());
  const limit = limitTenths(bag, allowance);
  const passes = tenths <= limit;
  return {
    outcome: !passes ? "over" : plays.length > 0 ? "saved" : "clear",
    perfect: passes && limit - tenths < 10,
    startTenths,
    tenths,
    limit,
    plays,
    weightless: [...skip],
    overTenths: Math.max(0, tenths - limit),
  };
}

/** Staff remove the heaviest items until the bag is under the limit. Returns the deal indexes removed. */
export function staffRemove(bag: Bag, packed: PackedItem[], weightless: number[], limit: number): number[] {
  const gone = new Set(weightless);
  const left = () => packed.filter((i) => !gone.has(i.index));
  const removed: number[] = [];
  while (bagTenths(bag, left()) > limit) {
    const h = heaviest(left(), () => true, new Set());
    if (!h) break;
    gone.add(h.index);
    removed.push(h.index);
  }
  return removed;
}
