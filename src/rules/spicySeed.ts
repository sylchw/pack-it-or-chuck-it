/**
 * Picks a seed for a new spicy roll. When the last spicy game had no spicy item (or there was none yet),
 * keeps drawing seeds until the deal has one, so no two games in a row go without.
 */
export function spicySeed(next: () => number, hasSpicy: (seed: number) => boolean, lastHadSpicy: boolean): number {
  let seed = next();
  if (lastHadSpicy) return seed;
  for (let i = 0; i < 200 && !hasSpicy(seed); i++) seed = next();
  return seed;
}
