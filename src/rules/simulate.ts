import type { Core, Pack } from "../content/types";
import type { CodedAction, Result } from "./codes";
import { type Deal, type DealtItem, dealTrip } from "./deal";
import { compare } from "./headToHead";
import { drawMovingDay } from "./movingDay";
import { int, type Rng } from "./random";
import { type Action, ACTIONS, bestAction, gap, score } from "./scoring";
import type { Bag } from "./trip";
import { bagTenths, isOver, limitTenths } from "./weigh";
import { Meter } from "./meter";
import { itemTime } from "./round";
import { staffRemove, weighIn } from "./scale";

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

const CODE: Record<Action, CodedAction> = { PACK: 0, KEEP: 1, THROW: 2 };

/** One player's final swipes with no cards; on the floor they dump what their style values least per kg (coded 3). */
export function simSwipes(rng: Rng, deal: Deal, follow: Follow): CodedAction[] {
  const actions: CodedAction[] = deal.items.map((i) => CODE[simAction(rng, i[follow], i.home)]);
  const packed = () => deal.items.filter((_, k) => actions[k] === 0);
  if (!isOver(deal.trip.bag, packed())) return actions;
  const order = deal.items
    .map((item, k) => ({ item, k }))
    .filter(({ k }) => actions[k] === 0)
    .sort((a, b) => a.item[follow] / a.item.tenths - b.item[follow] / b.item.tenths);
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

/** Two simulated players pack the same deal; the comparison screen's similarity. */
export function simPair(rng: Rng, seed: number, core: Core, pack: Pack, a: Follow, b: Follow): SimPair {
  const deal = dealTrip(seed, core, pack);
  const ra: Result = { player: "judge", actions: simSwipes(rng, deal, a), bonuses: 0 };
  const rb: Result = { player: "judge", actions: simSwipes(rng, deal, b), bonuses: 0 };
  return { bag: deal.trip.bag, destination: deal.trip.destination.id, similarity: compare(deal.items, ra, rb, 0).similarity };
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

export interface SimFull extends SimTrip {
  speed: Speed;
  cards: number;
  outcome: "clear" | "saved" | "over";
  perfect: boolean;
}

/** One simulated trip with timing, the meter, bonus cards, the scale and the floor. */
export function simTripFull(rng: Rng, seed: number, core: Core, pack: Pack, follow: Follow, speed: Speed): SimFull {
  const deal = dealTrip(seed, core, pack);
  const meter = new Meter("trip", deal.items.length);
  const actions: Action[] = deal.items.map((item, i) => {
    const ms = swipeMs(rng, speed);
    const limit = itemTime("trip", i, deal.items.length) ?? Infinity;
    const timedOut = ms > limit;
    meter.swipe(i, timedOut ? limit : ms, timedOut);
    return timedOut ? "KEEP" : simAction(rng, item[follow], item.home);
  });
  const earned = deal.bonuses.slice(0, meter.cards);
  const packedItems = () => deal.items.flatMap((it, index) => (actions[index] === "PACK" ? [{ index, tenths: it.tenths, cloth: it.cloth }] : []));
  const w = weighIn(deal.trip.bag, packedItems(), earned.map((b) => b.effect));
  if (w.outcome === "over") {
    const free = new Set(w.weightless);
    const order = packedItems()
      .filter((p) => !free.has(p.index))
      .sort((a, b) => deal.items[a.index][follow] / a.tenths - deal.items[b.index][follow] / b.tenths);
    for (const p of order) {
      if (bagTenths(deal.trip.bag, packedItems().filter((q) => !free.has(q.index))) <= w.limit) break;
      actions[p.index] = "THROW";
    }
  }
  const forgive = earned.filter((b) => b.effect.kind === "forgive").length;
  const s = score(
    deal.items.map((item, k) => ({ item, action: actions[k] })),
    { cards: meter.cards, perfect: w.outcome !== "over" && w.perfect, forgive },
  );
  return {
    bag: deal.trip.bag,
    destination: deal.trip.destination.id,
    floor: w.outcome === "over",
    gap: gap(s),
    him: s.him,
    her: s.her,
    speed,
    cards: meter.cards,
    outcome: w.outcome,
    perfect: w.outcome !== "over" && w.perfect,
  };
}

/** Pack, keep or throw everything, scored as swiped (the design's simulated range assumes no floor). Scores without extras. */
export function simEverything(seed: number, core: Core, pack: Pack, action: Action, staff = false): { him: number; her: number } {
  const deal = dealTrip(seed, core, pack);
  const actions: Action[] = deal.items.map(() => action);
  if (action === "PACK" && staff) {
    const packed = deal.items.map((it, index) => ({ index, tenths: it.tenths, cloth: it.cloth }));
    for (const i of staffRemove(deal.trip.bag, packed, [], limitTenths(deal.trip.bag))) actions[i] = "THROW";
  }
  const s = score(deal.items.map((item, k) => ({ item, action: actions[k] })));
  return { him: s.baseHim, her: s.baseHer };
}
