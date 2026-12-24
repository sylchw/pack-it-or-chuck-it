import { BAG_BASICS_TENTHS } from "./constants";
import { type Bag, bagLimitKg } from "./trip";

export interface Weighed {
  tenths: number;
}

/** Bag weight in tenths of a kilogram, worked out fresh from what is packed. */
export function bagTenths(bag: Bag, packed: readonly Weighed[]): number {
  return BAG_BASICS_TENTHS[bag] + packed.reduce((sum, i) => sum + i.tenths, 0);
}

export function limitTenths(bag: Bag, allowanceKg = 0): number {
  return (bagLimitKg(bag) + allowanceKg) * 10;
}

export function isOver(bag: Bag, packed: readonly Weighed[], allowanceKg = 0): boolean {
  return bagTenths(bag, packed) > limitTenths(bag, allowanceKg);
}

/** Passes with the settled weight less than 1 kg under the limit. */
export function isPerfect(bag: Bag, packed: readonly Weighed[], allowanceKg = 0): boolean {
  const w = bagTenths(bag, packed);
  const limit = limitTenths(bag, allowanceKg);
  return w <= limit && limit - w < 10;
}
