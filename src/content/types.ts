export type Judge = "HIM" | "HER";
export type TripTag = "hot" | "cold" | "domestic" | "short" | "long";
export type ItemTag = "cloth" | "home";
export type PackId = "singapore" | "aussie" | "aussie_asian";
export type VerdictRule = "BALANCED" | "CHAOS" | "HIS" | "HERS" | "MIDDLE";

export interface Line {
  judge: Judge;
  text: string;
}

export interface Override {
  tag: TripTag;
  him: number;
  her: number;
}

export interface TripItem {
  id: string;
  name: string;
  /** Weight in whole tenths of a kilogram. */
  tenths: number;
  him: number;
  her: number;
  overrides: Override[];
  tags: ItemTag[];
  line: Line;
}

export interface MovingDayItem {
  id: string;
  name: string;
  him: number;
  her: number;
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
  verdicts: Record<VerdictRule, string>;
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
