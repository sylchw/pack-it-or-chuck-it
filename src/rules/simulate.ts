import type { Core, Pack } from "../content/types";
import { type DealtItem, dealTrip } from "./deal";
import { drawMovingDay } from "./movingDay";
import { int, type Rng } from "./random";
import { type Action, ACTIONS, bestAction, gap, score } from "./scoring";
import type { Bag } from "./trip";
import { isOver } from "./weigh";

export type Follow = "him" | "her";

/** Follows the judge's best action 80% of the time, otherwise one of the other two at random. */
export function simAction(rng: Rng, v: number, home: boolean): Action {
  const best = bestAction(v, home);
  if (rng() < 0.8) return best;
  const others = ACTIONS.filter((a) => a !== best);
  return others[int(rng, 2)];
}

export interface SimTrip {
  bag: Bag;
  destination: string;
  floor: boolean;
  gap: number;
  him: number;
  her: number;
}

/** One simulated trip with no bonus cards. On the floor the player dumps what their judge values least per kg. */
export function simTrip(rng: Rng, seed: number, core: Core, pack: Pack, follow: Follow): SimTrip {
  const deal = dealTrip(seed, core, pack);
  const actions: Action[] = deal.items.map((i) => simAction(rng, i[follow], i.home));
  const packed = (): DealtItem[] => deal.items.filter((_, k) => actions[k] === "PACK");
  const floor = isOver(deal.trip.bag, packed());
  if (floor) {
    const order = deal.items
      .map((item, k) => ({ item, k }))
      .filter(({ k }) => actions[k] === "PACK")
      .sort((a, b) => a.item[follow] / a.item.tenths - b.item[follow] / b.item.tenths);
    for (const { k } of order) {
      if (!isOver(deal.trip.bag, packed())) break;
      actions[k] = "THROW";
    }
  }
  const s = score(deal.items.map((item, k) => ({ item, action: actions[k] })));
  return { bag: deal.trip.bag, destination: deal.trip.destination.id, floor, gap: gap(s), him: s.him, her: s.her };
}

export function simMovingDay(rng: Rng, seed: number, core: Core, pack: Pack, follow: Follow): number {
  const deck = drawMovingDay(seed, core, pack).deck;
  const swipes = deck.map((i) => {
    const home = i.tags.includes("home");
    return { item: { him: i.him, her: i.her, home }, action: simAction(rng, i[follow], home) };
  });
  return gap(score(swipes));
}
