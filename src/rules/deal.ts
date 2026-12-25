import { DEAL_GROUPS } from "../content/limits";
import type { Bonus, Core, Line, Pack } from "../content/types";
import { int, mulberry32, type Rng, shuffle } from "./random";
import { packedTenths, rollTrip, type Trip } from "./trip";
import { type Group, groupOf, tripValues } from "./values";

export interface DealtItem {
  id: string;
  name: string;
  tenths: number;
  need: number;
  split: boolean;
  home: boolean;
  cloth: boolean;
  gold: boolean;
  group: Group;
  line: Line;
  spicy?: boolean;
}

export interface Deal {
  trip: Trip;
  items: DealtItem[];
  bonuses: Bonus[];
}

const GROUP_ORDER: Group[] = ["home", "both", "split", "want"];
export const BONUS_OFFERED = 3;

function pick<T>(rng: Rng, xs: T[], n: number): T[] {
  return shuffle(rng, xs).slice(0, n);
}

/** A spicy code's trip has a spicy item 1 time in this many. */
export const SPICY_ONE_IN = 3;

/** Rolls the trip and deals its 20 items. Draw order is fixed: changing it breaks old codes. */
export function dealTrip(seed: number, core: Core, pack: Pack, spicy = false): Deal {
  const rng = mulberry32(seed);
  const trip = rollTrip(rng, pack);
  const groups: Record<Group, DealtItem[]> = { home: [], both: [], split: [], want: [] };
  for (const item of [...core.tripItems, ...pack.items]) {
    const v = tripValues(item, trip.tags);
    const home = item.tags.includes("home");
    const group = groupOf(home, v);
    groups[group].push({
      id: item.id,
      name: item.name,
      tenths: packedTenths(trip.bag, item.tenths, item.tags.includes("cloth")),
      need: v.need,
      split: v.split,
      home,
      cloth: item.tags.includes("cloth"),
      gold: false,
      group,
      line: item.line,
    });
  }
  const dealt = GROUP_ORDER.flatMap((g) => pick(rng, groups[g], DEAL_GROUPS[g]));
  const items = shuffle(rng, dealt);

  const split = items.filter((i) => i.group === "split");
  const gold = trip.golden ? pick(rng, split, 4) : [split[int(rng, split.length)]];
  for (const g of gold) g.gold = true;

  const bonuses = pick(rng, pack.bonuses, BONUS_OFFERED);
  // Drawn last, so a trip without a spicy item deals exactly like a plain code.
  // A spicy trip always has one adult toy, and half the time one other spicy item too.
  if (spicy && core.spicy.length && int(rng, SPICY_ONE_IN) === 0) {
    const wants = shuffle(rng, items.flatMap((it, i) => (it.group === "want" ? [i] : [])));
    const toys = core.spicy.filter((x) => x.tags.includes("toy"));
    const others = core.spicy.filter((x) => !x.tags.includes("toy"));
    const picks = [toys[int(rng, toys.length)], ...(rng() < 0.5 ? [others[int(rng, others.length)]] : [])];
    picks.forEach((s, k) => {
      if (k >= wants.length) return;
      const cloth = s.tags.includes("cloth");
      const v = tripValues(s, trip.tags);
      const tenths = packedTenths(trip.bag, s.tenths, cloth);
      items[wants[k]] = { id: s.id, name: s.name, tenths, need: v.need, split: false, home: false, cloth, gold: false, group: "want", line: s.line, spicy: true };
    });
  }
  return { trip, items, bonuses };
}
