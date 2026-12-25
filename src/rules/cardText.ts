import type { BonusEffect } from "../content/types";

/** What a bonus card does, in plain words, with no numbers. */
export function effectLine(e: BonusEffect, ride = false): string {
  if (e.kind === "pocket") return "One small item weighs nothing";
  if (e.kind === "wear") return "Your heaviest clothes weigh nothing";
  if (e.kind === "allowance") return ride ? "Room for more bags" : "A higher weight limit";
  return "Hides your biggest disagreement";
}
