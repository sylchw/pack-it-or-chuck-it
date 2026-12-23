import { points, type Action } from "./scoring";

export type Face = "pleased" | "shocked" | "disgusted";

/** How a judge's face reacts to a swipe. */
export function faceFor(action: Action, v: number, home: boolean): Face {
  const p = points(action, v, home);
  if (p > 0) return "pleased";
  if (p <= -5) return "disgusted";
  return "shocked";
}
