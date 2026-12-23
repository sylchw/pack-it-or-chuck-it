import type { CodedAction, CodedPlayer, Result } from "./codes";
import { type Action, points, score, type ScoredItem } from "./scoring";

export interface NamedItem extends ScoredItem {
  name: string;
}

export const CODED_ACTION: Record<CodedAction, Action> = { 0: "PACK", 1: "KEEP", 2: "THROW", 3: "THROW" };
const VERB: Record<CodedAction, string> = { 0: "packed it", 1: "kept it", 2: "threw it", 3: "dumped it" };

export type CoupleLabel = "Same brain" | "Healthy debate" | "Separate suitcases" | "Separate flights";

export function coupleLabel(gap: number): CoupleLabel {
  if (gap <= 20) return "Same brain";
  if (gap <= 50) return "Healthy debate";
  if (gap <= 90) return "Separate suitcases";
  return "Separate flights";
}

/** HIM and HER when one player picked each, otherwise PLAYER 1 and PLAYER 2. */
export function playerLabels(a: CodedPlayer, b: CodedPlayer): [string, string] {
  if (a === "him" && b === "her") return ["HIM", "HER"];
  if (a === "her" && b === "him") return ["HER", "HIM"];
  return ["PLAYER 1", "PLAYER 2"];
}

export interface Argument {
  name: string;
  text: string;
  difference: number;
}

export interface HeadToHead {
  labels: [string, string];
  scores: [{ him: number; her: number }, { him: number; her: number }];
  coupleGap: number;
  coupleLabel: CoupleLabel;
  /** Up to five, smallest disagreement first so the worst flips last. */
  arguments: Argument[];
}

function swipes(items: NamedItem[], r: Result) {
  return items.map((item, i) => ({ item, action: CODED_ACTION[r.actions[i] ?? 1] }));
}

export function headToHead(
  items: NamedItem[],
  a: Result,
  b: Result,
  extras: [{ perfect: boolean; forgive: number }, { perfect: boolean; forgive: number }] = [
    { perfect: false, forgive: 0 },
    { perfect: false, forgive: 0 },
  ],
): HeadToHead {
  const sa = score(swipes(items, a), { cards: a.bonuses, ...extras[0] });
  const sb = score(swipes(items, b), { cards: b.bonuses, ...extras[1] });
  // Quick or lucky play (cards, forgive, perfect) must not change how different the couple looks.
  const ra = score(swipes(items, a));
  const rb = score(swipes(items, b));
  const coupleGap = Math.round((Math.abs(ra.baseHim - rb.baseHim) + Math.abs(ra.baseHer - rb.baseHer)) / 2);
  const labels = playerLabels(a.player, b.player);
  const args: Argument[] = [];
  items.forEach((item, i) => {
    const xa = a.actions[i] ?? 1;
    const xb = b.actions[i] ?? 1;
    if (xa === xb) return;
    const m = item.gold ? 2 : 1;
    const pa = CODED_ACTION[xa];
    const pb = CODED_ACTION[xb];
    const difference =
      m * (Math.abs(points(pa, item.him, item.home) - points(pb, item.him, item.home)) + Math.abs(points(pa, item.her, item.home) - points(pb, item.her, item.home)));
    args.push({ name: item.name, text: `${item.name}. ${labels[0]}: ${VERB[xa]}. ${labels[1]}: ${VERB[xb]}.`, difference });
  });
  const top = args
    .map((x, i) => ({ x, i }))
    .sort((p, q) => q.x.difference - p.x.difference || p.i - q.i)
    .slice(0, 5)
    .map((p) => p.x)
    .reverse();
  return {
    labels,
    scores: [
      { him: sa.him, her: sa.her },
      { him: sb.him, her: sb.her },
    ],
    coupleGap,
    coupleLabel: coupleLabel(coupleGap),
    arguments: top,
  };
}
