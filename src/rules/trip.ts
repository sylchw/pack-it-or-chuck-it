import type { Destination, Pack, TripTag } from "../content/types";
import { type Rng, int } from "./random";
import { lengthTags } from "./values";

export const BAG_FACES = [7, 7, 20, 20, 20, 30] as const;
export type Bag = (typeof BAG_FACES)[number];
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
