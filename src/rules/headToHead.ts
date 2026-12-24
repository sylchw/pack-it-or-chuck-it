import type { CodedAction, Result } from "./codes";

export interface ComparedItem {
  id: string;
  name: string;
  gold?: boolean;
  line: { text: string };
}

const VERB: Record<CodedAction, string> = { 0: "packed", 1: "kept", 2: "chucked", 3: "chucked" };
/** A dumped item counts as THROW. */
const FINAL: Record<CodedAction, 0 | 1 | 2> = { 0: 0, 1: 1, 2: 2, 3: 2 };

export type SimilarityLabel = "Pack separately" | "Healthy debate" | "Same wavelength" | "Same suitcase";

export function similarityLabel(pct: number): SimilarityLabel {
  if (pct < 40) return "Pack separately";
  if (pct < 60) return "Healthy debate";
  if (pct < 80) return "Same wavelength";
  return "Same suitcase";
}

/** 1 for the same final action, ½ when one of them kept it, 0 for packed against chucked. */
export function agreement(a: CodedAction, b: CodedAction): number {
  const x = FINAL[a];
  const y = FINAL[b];
  if (x === y) return 1;
  return x === 1 || y === 1 ? 0.5 : 0;
}

export interface Argument {
  id: string;
  name: string;
  /** "Golf clubs. You: packed. Them: chucked." */
  text: string;
  joke: string;
  loss: number;
}

export interface Comparison {
  similarity: number;
  label: SimilarityLabel;
  bothPacked: number;
  bothChucked: number;
  /** Up to five, smallest disagreement first so the worst flips last. */
  arguments: Argument[];
  /** Who is shown as You and Them, in the order of the two results. */
  labels: ["You" | "Them", "You" | "Them"];
}

/**
 * Compares two results for the same deal. `you` is 0 when the viewer packed first
 * (the sent-back link) and 1 when the viewer is the second player.
 * Each forgive card turns that player's biggest remaining disagreement into a match.
 */
export function compare(items: ComparedItem[], a: Result, b: Result, you: 0 | 1, forgive: [number, number] = [0, 0]): Comparison {
  const labels: Comparison["labels"] = you === 0 ? ["You", "Them"] : ["Them", "You"];
  const rows = items.map((item, i) => {
    const xa = a.actions[i] ?? 1;
    const xb = b.actions[i] ?? 1;
    const w = item.gold ? 2 : 1;
    return { i, item, xa, xb, w, got: agreement(xa, xb) * w };
  });
  const total = rows.reduce((s, r) => s + r.w, 0);
  const byLoss = rows.filter((r) => r.got < r.w).sort((p, q) => q.w - q.got - (p.w - p.got) || p.i - q.i);
  for (const r of byLoss.slice(0, forgive[0] + forgive[1])) r.got = r.w;
  const points = rows.reduce((s, r) => s + r.got, 0);
  const similarity = total === 0 ? 100 : Math.round((100 * points) / total);
  const say = (r: (typeof rows)[number]) => {
    const mine = you === 0 ? r.xa : r.xb;
    const theirs = you === 0 ? r.xb : r.xa;
    return `${r.item.name}. You: ${VERB[mine]}. Them: ${VERB[theirs]}.`;
  };
  const args = rows
    .filter((r) => r.got < r.w)
    .sort((p, q) => q.w - q.got - (p.w - p.got) || p.i - q.i)
    .slice(0, 5)
    .map((r) => ({ id: r.item.id, name: r.item.name, text: say(r), joke: r.item.line.text, loss: r.w - r.got }))
    .reverse();
  return {
    similarity,
    label: similarityLabel(similarity),
    bothPacked: rows.filter((r) => FINAL[r.xa] === 0 && FINAL[r.xb] === 0).length,
    bothChucked: rows.filter((r) => FINAL[r.xa] === 2 && FINAL[r.xb] === 2).length,
    arguments: args,
    labels,
  };
}
