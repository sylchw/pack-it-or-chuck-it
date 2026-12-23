import type { Bonus, Core, MovingDayItem, Pack } from "../content/types";
import { mulberry32, shuffle } from "./random";

export interface MovingDayDraw {
  deck: MovingDayItem[];
  bonuses: Bonus[];
}

/** Moving Day draws only the shuffle, then the bonus items (the pack's two forgive items). */
export function drawMovingDay(seed: number, core: Core, pack?: Pack): MovingDayDraw {
  const rng = mulberry32(seed);
  const deck = shuffle(rng, [...core.movingDay, ...(pack?.movingDay ?? [])]);
  const bonuses = shuffle(rng, pack?.bonuses.filter((b) => b.effect.kind === "forgive") ?? []);
  return { deck, bonuses };
}
