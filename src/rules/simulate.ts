import type { Core, Pack } from "../content/types";
import type { CodedAction, Result } from "./codes";
import { type Deal, type DealtItem, dealTrip } from "./deal";
import { compare } from "./headToHead";
import { int, type Rng } from "./random";
import { type Action, ACTIONS, bestAction } from "./scoring";
import type { Bag } from "./trip";
import { isOver } from "./weigh";
import { Meter } from "./meter";
import { itemTime } from "./round";
import { weighIn } from "./scale";

/** Follows the player's own best action 80% of the time, otherwise one of the other two at random. */
export function simAction(rng: Rng, v: number, home: boolean): Action {
  const best = bestAction(v, home);
  if (rng() < 0.8) return best;
  const others = ACTIONS.filter((a) => a !== best);
  return others[int(rng, 2)];
}

/** A simulated player's taste: for each split item, whether they are one of the people who want it. */
export type Taste = (id: string) => boolean;

/** Each split item is a coin flip, fixed for this player. */
export function randomTaste(rng: Rng): Taste {
  const seen = new Map<string, boolean>();
  return (id) => {
    if (!seen.has(id)) seen.set(id, rng() < 0.5);
    return seen.get(id)!;
  };
}

/** How much this player wants the item: the agreed Need, or ±Need on a split item. */
export function view(item: Pick<DealtItem, "id" | "need" | "split">, taste: Taste): number {
  return item.split ? (taste(item.id) ? item.need : -item.need) : item.need;
}

const CODE: Record<Action, CodedAction> = { PACK: 0, KEEP: 1, THROW: 2 };

/** One player's final swipes with no cards; on the floor they dump what they value least per kg (coded 3). */
export function simSwipes(rng: Rng, deal: Deal, taste: Taste): CodedAction[] {
  const actions: CodedAction[] = deal.items.map((i) => CODE[simAction(rng, view(i, taste), i.home)]);
  const packed = () => deal.items.filter((_, k) => actions[k] === 0);
  if (!isOver(deal.trip.bag, packed())) return actions;
  const order = deal.items
    .map((item, k) => ({ item, k }))
    .filter(({ k }) => actions[k] === 0)
    .sort((a, b) => view(a.item, taste) / a.item.tenths - view(b.item, taste) / b.item.tenths);
  for (const { k } of order) {
    if (!isOver(deal.trip.bag, packed())) break;
    actions[k] = 3;
  }
  return actions;
}

export interface SimPair {
  bag: Bag;
  destination: string;
  similarity: number;
}

const asResult = (actions: CodedAction[]): Result => ({ player: "none", actions, bonuses: 0 });

/** How a second simulated player's taste relates to the first's. */
export type Pairing = "opposite" | "random" | "shared";

/** Two simulated players pack the same deal. */
export function simPair(rng: Rng, seed: number, core: Core, pack: Pack, pairing: Pairing): SimPair {
  const deal = dealTrip(seed, core, pack);
  const a = randomTaste(rng);
  const b: Taste = pairing === "shared" ? a : pairing === "opposite" ? (id) => !a(id) : randomTaste(rng);
  const similarity = compare(deal.items, asResult(simSwipes(rng, deal, a)), asResult(simSwipes(rng, deal, b)), 0).similarity;
  return { bag: deal.trip.bag, destination: deal.trip.destination.id, similarity };
}

/** Similarity between a player who swipes everything one way and a simulated player. */
export function simOneWay(rng: Rng, seed: number, core: Core, pack: Pack, action: Action): number {
  const deal = dealTrip(seed, core, pack);
  const oneWay = deal.items.map(() => CODE[action]);
  return compare(deal.items, asResult(oneWay), asResult(simSwipes(rng, deal, randomTaste(rng))), 0).similarity;
}

export type Speed = "slow" | "average" | "fast";
export const SPEED_MS: Record<Speed, number> = { slow: 2300, average: 1500, fast: 1000 };

/** Half the players are average, a quarter each slow and fast. */
export function pickSpeed(rng: Rng): Speed {
  const r = rng();
  return r < 0.25 ? "slow" : r < 0.75 ? "average" : "fast";
}

/** A swipe time spread evenly from half to one and a half times the player's speed. */
export function swipeMs(rng: Rng, speed: Speed): number {
  return Math.round(SPEED_MS[speed] * (0.5 + rng()));
}

export interface SimFull {
  bag: Bag;
  destination: string;
  speed: Speed;
  cards: number;
  outcome: "clear" | "saved" | "over";
  perfect: boolean;
  /** Settled weight before any dumping. */
  tenths: number;
}

/** One simulated trip with timing, the meter, bonus cards and the scale. */
export function simTripFull(rng: Rng, seed: number, core: Core, pack: Pack, speed: Speed): SimFull {
  const deal = dealTrip(seed, core, pack);
  const taste = randomTaste(rng);
  const meter = new Meter("trip", deal.items.length);
  const actions: Action[] = deal.items.map((item, i) => {
    const ms = swipeMs(rng, speed);
    const limit = itemTime("trip", i, deal.items.length) ?? Infinity;
    const timedOut = ms > limit;
    meter.swipe(i, timedOut ? limit : ms, timedOut);
    return timedOut ? "KEEP" : simAction(rng, view(item, taste), item.home);
  });
  const earned = deal.bonuses.slice(0, meter.cards);
  const packed = deal.items.flatMap((it, index) => (actions[index] === "PACK" ? [{ index, tenths: it.tenths, cloth: it.cloth }] : []));
  const w = weighIn(deal.trip.bag, packed, earned.map((b) => b.effect));
  return {
    bag: deal.trip.bag,
    destination: deal.trip.destination.id,
    speed,
    cards: meter.cards,
    outcome: w.outcome,
    perfect: w.outcome !== "over" && w.perfect,
    tenths: w.tenths,
  };
}
