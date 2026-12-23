import type { VerdictRule } from "../content/types";

export type Action = "PACK" | "KEEP" | "THROW";
export const ACTIONS: readonly Action[] = ["PACK", "KEEP", "THROW"];

export interface ScoredItem {
  him: number;
  her: number;
  home: boolean;
  gold?: boolean;
}

/** Points one judge gives for one swipe, before gold doubling. */
export function points(action: Action, v: number, home: boolean): number {
  const size = Math.abs(v);
  if (!home) {
    if (v > 0) return action === "PACK" ? v : action === "KEEP" ? -v / 2 : -v;
    return action === "PACK" ? -size : action === "KEEP" ? size / 2 : size;
  }
  if (v > 0) return action === "PACK" ? -v / 2 : action === "KEEP" ? v : -v;
  return action === "PACK" ? -size : action === "KEEP" ? -size / 2 : size;
}

export interface Swipe {
  item: ScoredItem;
  action: Action;
}

export interface Extras {
  cards: number;
  perfect: boolean;
  /** Forgive cards: for each judge, the n swipes that cost the most points count as 0. */
  forgive?: number;
}

export interface JudgeScores {
  him: number;
  her: number;
  /** Scores before the +5 card and +10 perfect extras. */
  baseHim: number;
  baseHer: number;
}

function swipePoints(swipes: Swipe[], judge: "him" | "her"): number[] {
  return swipes.map(({ item, action }) => points(action, item[judge], item.home) * (item.gold ? 2 : 1));
}

/** The losses forgive cards cancel for a judge, worst first. */
export function forgiven(swipes: Swipe[], judge: "him" | "her", forgive: number): number[] {
  return [...swipePoints(swipes, judge)]
    .sort((a, b) => a - b)
    .slice(0, forgive)
    .filter((p) => p < 0);
}

function judgeBase(swipes: Swipe[], judge: "him" | "her", forgive = 0): number {
  const total = swipes.reduce((sum, { item }) => sum + Math.abs(item[judge]) * (item.gold ? 2 : 1), 0);
  const pts = swipePoints(swipes, judge).reduce((a, b) => a + b, 0) - forgiven(swipes, judge, forgive).reduce((a, b) => a + b, 0);
  return total === 0 ? 0 : Math.round((100 * pts) / total);
}

export function score(swipes: Swipe[], extras: Extras = { cards: 0, perfect: false }): JudgeScores {
  const bonus = 5 * extras.cards + (extras.perfect ? 10 : 0);
  const baseHim = judgeBase(swipes, "him", extras.forgive);
  const baseHer = judgeBase(swipes, "her", extras.forgive);
  return { him: baseHim + bonus, her: baseHer + bonus, baseHim, baseHer };
}

export function gap(s: { him: number; her: number }): number {
  return Math.abs(s.him - s.her);
}

/** The action a judge likes most. A value of 0 counts as a want. */
export function bestAction(v: number, home: boolean): Action {
  if (v > 0) return home ? "KEEP" : "PACK";
  return "THROW";
}

/** "You pack N% like JUDGE", or null when no disagreed-on swipe matched either judge. */
export function packLike(swipes: Swipe[]): { judge: "HIM" | "HER"; pct: number } | null {
  let him = 0;
  let her = 0;
  for (const { item, action } of swipes) {
    const bh = bestAction(item.him, item.home);
    const bs = bestAction(item.her, item.home);
    if (bh === bs) continue;
    if (action === bh) him++;
    else if (action === bs) her++;
  }
  if (him + her === 0) return null;
  return him >= her
    ? { judge: "HIM", pct: Math.round((100 * him) / (him + her)) }
    : { judge: "HER", pct: Math.round((100 * her) / (him + her)) };
}

export function verdict(s: { him: number; her: number }): VerdictRule {
  if (s.him >= 50 && s.her >= 50) return "BALANCED";
  if (s.him < 0 && s.her < 0) return "CHAOS";
  if (s.him - s.her >= 40) return "HIS";
  if (s.her - s.him >= 40) return "HERS";
  return "MIDDLE";
}

/** Indexes of the swipes the judges disagree on most, largest first. */
export function mostArgued(swipes: Swipe[], count = 3): number[] {
  return swipes
    .map(({ item, action }, i) => {
      const m = item.gold ? 2 : 1;
      return { i, d: Math.abs(points(action, item.him, item.home) - points(action, item.her, item.home)) * m };
    })
    .sort((a, b) => b.d - a.d || a.i - b.i)
    .slice(0, count)
    .map((x) => x.i);
}
