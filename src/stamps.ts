import type { Core, Pack, VerdictRule } from "./content/types";
import { VERDICT_RULES } from "./content/limits";
import { loadSetting, saveSetting } from "./settings";

export interface StampDef {
  id: string;
  name: string;
  how: string;
}

/** 6 destinations, 5 verdicts and the 7 special stamps. */
export function stampList(core: Core, pack: Pack): StampDef[] {
  return [
    ...pack.destinations.map((d) => ({ id: `dest_${d.id}`, name: d.face, how: `Roll ${d.face}` })),
    ...VERDICT_RULES.map((v) => ({ id: `verdict_${v}`, name: pack.verdicts[v], how: "Get this verdict" })),
    ...core.stamps.map((s) => ({ id: s.id, name: s.name, how: s.how })),
  ];
}

export interface RoundFacts {
  level: "movingDay" | "trip";
  destination?: string;
  domestic?: boolean;
  verdict: VerdictRule;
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
  const out = [`verdict_${f.verdict}`];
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
