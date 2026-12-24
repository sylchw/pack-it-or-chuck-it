import { DEAL_GROUPS } from "../content/limits";
import type { Bonus, Core, Line, Pack } from "../content/types";
import { int, mulberry32, type Rng, shuffle } from "./random";
import { packedTenths, rollTrip, type Trip } from "./trip";
import { type Group, groupOf, tripValues } from "./values";

export interface DealtItem {
  id: string;
  name: string;
  tenths: number;
  him: number;
  her: number;
  home: boolean;
  cloth: boolean;
  gold: boolean;
  group: Group;
  line: Line;
}

export interface Deal {
  trip: Trip;
  items: DealtItem[];
  bonuses: Bonus[];
}

const GROUP_ORDER: Group[] = ["home", "both", "hers", "his", "want"];
export const BONUS_OFFERED = 3;

function pick<T>(rng: Rng, xs: T[], n: number): T[] {
  return shuffle(rng, xs).slice(0, n);
}

/** Rolls the trip and deals its 20 items. Draw order is fixed: changing it breaks old codes. */
export function dealTrip(seed: number, core: Core, pack: Pack): Deal {
  const rng = mulberry32(seed);
  const trip = rollTrip(rng, pack);
  const groups: Record<Group, DealtItem[]> = { home: [], both: [], hers: [], his: [], want: [] };
  for (const item of [...core.tripItems, ...pack.items]) {
    const v = tripValues(item, trip.tags);
    const home = item.tags.includes("home");
    const group = groupOf(home, v.him, v.her);
    groups[group].push({
      id: item.id,
      name: item.name,
      tenths: packedTenths(trip.bag, item.tenths, item.tags.includes("cloth")),
      him: v.him,
      her: v.her,
      home,
      cloth: item.tags.includes("cloth"),
      gold: false,
      group,
      line: item.line,
    });
  }
  const dealt = GROUP_ORDER.flatMap((g) => pick(rng, groups[g], DEAL_GROUPS[g]));
  const items = shuffle(rng, dealt);

  const hers = items.filter((i) => i.group === "hers");
  const his = items.filter((i) => i.group === "his");
  const gold = trip.golden ? [...pick(rng, hers, 2), ...pick(rng, his, 2)] : [[...hers, ...his][int(rng, hers.length + his.length)]];
  for (const g of gold) g.gold = true;

  const bonuses = pick(rng, pack.bonuses, BONUS_OFFERED);
  return { trip, items, bonuses };
}
