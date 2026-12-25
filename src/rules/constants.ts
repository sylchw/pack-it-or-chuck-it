// Tunable numbers from game_design.md.

/** Goes up by 1 whenever items, values or dealing change after launch. */
export const CONTENT_VERSION = 4;

export const INPUT_GUARD_MS = 250;

export const ITEM_TIME_MS = { trip: 4000, movingDay: 5000, rush: 2500 } as const;
export const UNTIMED_MOVING_DAY_ITEMS = 3;
export const RUSH_ITEMS = { trip: 5, movingDay: 3 } as const;

export const METER_BANDS: readonly { withinMs: number; points: number }[] = [
  { withinMs: 1200, points: 10 },
  { withinMs: 2200, points: 6 },
  { withinMs: 3500, points: 3 },
];
export const STREAK_FROM = 3;
export const STREAK_MS = 1200;
export const METER_FULL = { trip: 80, movingDay: 50 } as const;
export const MAX_CARDS = { trip: 3, movingDay: 2 } as const;

export const REACTION_MS = 400;
export const RUSH_ANNOUNCE_MS = 800;
export const CARD_POP_MS = 800;

/** Weight already in each bag, in tenths of a kilogram ("the boring basics"). */
export const BAG_BASICS_TENTHS: Record<7 | 20 | 30 | "backpack" | "car_small" | "car" | "car_xl", number> = { 7: 25, 20: 140, 30: 240, backpack: 35, car_small: 55, car: 85, car_xl: 140 };
export const FLOOR_MS = 10000;
