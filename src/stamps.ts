import type { Core, Pack } from "./content/types";
import { type SimilarityLabel, similarityLabel } from "./rules/headToHead";
import { loadSetting, saveSetting } from "./settings";

export interface StampDef {
  id: string;
  name: string;
  how: string;
}

/** Earned on the comparison screen: one per similarity label, plus Twins at 100%. */
export const ALIKE_STAMPS: StampDef[] = [
  { id: "alike_separate", name: "Pack separately", how: "Compare at under 40%" },
  { id: "alike_debate", name: "Healthy debate", how: "Compare at 40% to 59%" },
  { id: "alike_wavelength", name: "Same wavelength", how: "Compare at 60% to 79%" },
  { id: "alike_suitcase", name: "Same suitcase", how: "Compare at 80% or more" },
  { id: "alike_twins", name: "Twins", how: "Compare at 100%" },
];

const LABEL_STAMP: Record<SimilarityLabel, string> = {
  "Pack separately": "alike_separate",
  "Healthy debate": "alike_debate",
  "Same wavelength": "alike_wavelength",
  "Same suitcase": "alike_suitcase",
};

export function comparisonStamps(similarity: number): string[] {
  const label = LABEL_STAMP[similarityLabel(similarity)];
  return similarity === 100 ? [label, "alike_twins"] : [label];
}

/** A clue that describes a destination without naming it. */
export function destinationClue(tags: readonly string[]): string {
  const weather = tags.includes("hot") ? "hot " : tags.includes("cold") ? "cold " : "";
  const where = tags.includes("ride") ? "by road or ferry" : tags.includes("domestic") ? "by plane, at home" : "abroad";
  return `Roll a ${weather}trip ${where}`;
}

/** 8 destinations, the 5 similarity stamps and the 7 special stamps. */
export function stampList(core: Core, pack: Pack): StampDef[] {
  return [
    ...pack.destinations.map((d) => ({ id: `dest_${d.id}`, name: d.face, how: destinationClue(d.tags) })),
    ...ALIKE_STAMPS,
    ...core.stamps.map((s) => ({ id: s.id, name: s.name, how: s.how })),
  ];
}

export interface RoundFacts {
  level: "movingDay" | "trip";
  destination?: string;
  domestic?: boolean;
  bag?: number | string;
  outcome?: "clear" | "saved" | "over";
  perfect?: boolean;
  playerDumps?: number;
  golden?: boolean;
  bestQuickRun: number;
  threwPassport?: boolean;
}

/** Stamps a finished round earns, before checking what is already owned. */
export function roundStamps(f: RoundFacts): string[] {
  const out: string[] = [];
  if (f.level === "trip") {
    if (f.destination) out.push(`dest_${f.destination}`);
    if (f.perfect) out.push("perfect_pack");
    if ((f.bag === 7 || f.bag === "backpack") && f.outcome !== "over") out.push("light_traveller");
    if (f.outcome === "saved") out.push("saved");
    if ((f.playerDumps ?? 0) >= 4) out.push("bin_donor");
    if (f.golden) out.push("golden");
    if (f.threwPassport && !f.domestic) out.push("no_passport");
  }
  if (f.bestQuickRun >= 8) out.push("on_fire");
  return out;
}

const key = (pack: string) => `stamps.${pack}`;

export function ownedStamps(pack: string): Set<string> {
  const raw = loadSetting(key(pack));
  return new Set(raw ? raw.split(",").filter(Boolean) : []);
}

/** Adds stamps and returns the ones that are new. Works even when storage is off. */
export function earnStamps(pack: string, ids: string[], memory: Set<string> = ownedStamps(pack)): string[] {
  const fresh = ids.filter((id) => !memory.has(id));
  for (const id of fresh) memory.add(id);
  if (fresh.length) saveSetting(key(pack), [...memory].join(","));
  return fresh;
}
