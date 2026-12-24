export type Action = "PACK" | "KEEP" | "THROW";
export const ACTIONS: readonly Action[] = ["PACK", "KEEP", "THROW"];

/** The action a simulated player picks for an item they value at v. A value of 0 counts as a want. */
export function bestAction(v: number, home: boolean): Action {
  if (v > 0) return home ? "KEEP" : "PACK";
  return "THROW";
}
