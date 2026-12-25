import type { Destination, Pack, TripTag } from "../content/types";
import { type Rng, int } from "./random";
import { lengthTags } from "./values";

export const BAG_FACES = [7, "backpack", 20, 20, 20, 30] as const;
/** Trips tagged `ride` go by road or ferry; the limit is how many bags the ride-hail car takes. */
export const RIDE_FACES = ["car_small", "car", "car", "car", "car_xl", "car_xl"] as const;
export type Ride = (typeof RIDE_FACES)[number];
export type Bag = (typeof BAG_FACES)[number] | Ride;

export const RIDE_BAGS: Record<Ride, number> = { car_small: 2, car: 3, car_xl: 5 };
/** Every this many kg packed counts as one more bag for the driver. */
export const KG_PER_BAG = 5;

export function isRide(bag: Bag): bag is Ride {
  return bag === "car_small" || bag === "car" || bag === "car_xl";
}

/** Weight limit in kg. A ride's limit is its bags at KG_PER_BAG each. */
export function bagLimitKg(bag: Bag): number {
  if (isRide(bag)) return RIDE_BAGS[bag] * KG_PER_BAG;
  return bag === "backpack" ? 7 : bag;
}

const RIDE_LABEL: Record<Ride, string> = { car_small: "Small car, 2 bags", car: "Car, 3 bags", car_xl: "Big car, 5 bags" };

/** "20 kg", "Backpack only" or "Car, 3 bags". */
export function bagLabel(bag: Bag): string {
  if (isRide(bag)) return RIDE_LABEL[bag];
  return bag === "backpack" ? "Backpack only" : `${bag} kg`;
}

/** How many bags the driver counts for a packed weight. */
export function bagsFor(tenths: number): number {
  return Math.max(1, Math.ceil(tenths / (KG_PER_BAG * 10)));
}

export type Carry = "Light" | "Heavy" | "Back-breaker";

/** How it feels to carry the bags on a ride trip, from the settled weight. */
export function carryRating(tenths: number): Carry {
  if (tenths <= 100) return "Light";
  if (tenths <= 180) return "Heavy";
  return "Back-breaker";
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
  const face = int(rng, 6);
  const bag: Bag = destination.tags.includes("ride") ? RIDE_FACES[face] : BAG_FACES[face];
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
