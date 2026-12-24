import type { Destination, Pack, TripTag } from "../content/types";
import { type Rng, int } from "./random";
import { lengthTags } from "./values";

export const BAG_FACES = [7, "backpack", 20, 20, 20, 30] as const;
export type Bag = (typeof BAG_FACES)[number];

/** Weight limit in kg. Backpack only means one bag under the seat, limited to 7 kg. */
export function bagLimitKg(bag: Bag): number {
  return bag === "backpack" ? 7 : bag;
}

/** "20 kg", or "Backpack only". */
export function bagLabel(bag: Bag): string {
  return bag === "backpack" ? "Backpack only" : `${bag} kg`;
}

/** The vacuum pump squashes clothes in a backpack: they count half, rounded down to whole tenths. */
export function packedTenths(bag: Bag, tenths: number, cloth: boolean): number {
  return bag === "backpack" && cloth ? Math.floor(tenths / 2) : tenths;
}
export const GOLDEN_CHANCE = 0.1;

export interface Trip {
  destination: Destination;
  /** 0 for Length A, 1 for Length B. */
  lengthFace: 0 | 1;
  days: number;
  lengthLabel: string;
  bag: Bag;
  golden: boolean;
  tags: TripTag[];
}

/** Draws destination, length, bag and golden roll, in that order. */
export function rollTrip(rng: Rng, pack: Pack): Trip {
  const destination = pack.destinations[int(rng, pack.destinations.length)];
  const lengthFace = int(rng, 6) < 3 ? 0 : 1;
  const bag = BAG_FACES[int(rng, 6)];
  const golden = rng() < GOLDEN_CHANCE;
  const days = destination.days[lengthFace];
  return {
    destination,
    lengthFace,
    days,
    lengthLabel: destination.labels[lengthFace],
    bag,
    golden,
    tags: [...destination.tags, ...lengthTags(days)],
  };
}
