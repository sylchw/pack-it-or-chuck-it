export type TripTag = "hot" | "cold" | "domestic" | "short" | "long";
export type ItemTag = "cloth" | "home";
export type PackId = "singapore" | "aussie" | "aussie_asian";

export interface Line {
  text: string;
}

/** How much people agree an item is a need, and whether people often disagree about it. */
export interface Value {
  need: number;
  split: boolean;
}

export interface Override extends Value {
  tag: TripTag;
}

export interface TripItem extends Value {
  id: string;
  name: string;
  /** Weight in whole tenths of a kilogram. */
  tenths: number;
  overrides: Override[];
  tags: ItemTag[];
  line: Line;
}

export interface MovingDayItem extends Value {
  id: string;
  name: string;
  tags: ItemTag[];
  line: Line;
}

export interface Destination {
  id: string;
  face: string;
  tags: TripTag[];
  /** Trip lengths in days: [Length A, Length B]. */
  days: [number, number];
  labels: [string, string];
}

export type BonusEffect =
  | { kind: "pocket" }
  | { kind: "wear" }
  | { kind: "allowance"; kg: number }
  | { kind: "forgive" };

export interface Bonus {
  id: string;
  effect: BonusEffect;
  text: string;
}

export interface Stamp {
  id: string;
  name: string;
  how: string;
}

export interface Pack {
  id: PackId;
  setupLine: string;
  actions: { pack: string; keep: string; throw: string };
  movingDay: MovingDayItem[];
  destinations: Destination[];
  items: TripItem[];
  bonuses: Bonus[];
  moments: Record<string, string>;
}

export interface Core {
  tripItems: TripItem[];
  movingDay: MovingDayItem[];
  stamps: Stamp[];
  /** 18+ items from packs/spicy.md, dealt only on spicy codes. */
  spicy: TripItem[];
}

export interface Content {
  core: Core;
  packs: Record<PackId, Pack>;
}
