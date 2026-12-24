import type { Core, Pack } from "../content/types";
import type { Result, Scenario } from "./codes";
import { dealTrip } from "./deal";
import { drawMovingDay } from "./movingDay";
import { weighIn } from "./scale";

export interface Replay {
  perfect: boolean;
  forgive: number;
}

/**
 * Works out what a result code does not store: a perfect pack and the forgive cards played.
 * Actions 0 and 3 count as packed for the weigh-in.
 */
export function replay(core: Core, pack: Pack | undefined, scenario: Scenario, r: Result): Replay {
  if (scenario.level === "dice" && pack) {
    const deal = dealTrip(scenario.seed, core, pack, scenario.spicy);
    const earned = deal.bonuses.slice(0, r.bonuses);
    const packed = deal.items.flatMap((it, index) => {
      const a = r.actions[index];
      return a === 0 || a === 3 ? [{ index, tenths: it.tenths, cloth: it.cloth }] : [];
    });
    const w = weighIn(deal.trip.bag, packed, earned.map((b) => b.effect));
    return { perfect: w.outcome !== "over" && w.perfect, forgive: earned.filter((b) => b.effect.kind === "forgive").length };
  }
  const earned = drawMovingDay(scenario.seed, core, pack).bonuses.slice(0, r.bonuses);
  return { perfect: false, forgive: earned.filter((b) => b.effect.kind === "forgive").length };
}
