import type { TripItem, TripTag } from "../content/types.ts";

export type Group = "home" | "both" | "hers" | "his" | "want";

/** Item values for a trip, applying overrides in listed order so the last match wins. */
export function tripValues(item: TripItem, tags: readonly TripTag[]): { him: number; her: number } {
  let him = item.him;
  let her = item.her;
  for (const o of item.overrides) {
    if (tags.includes(o.tag)) {
      him = o.him;
      her = o.her;
    }
  }
  return { him, her };
}

export function groupOf(home: boolean, him: number, her: number): Group {
  if (home) return "home";
  if (him > 0 && her > 0) return "both";
  if (her > 0) return "hers";
  if (him > 0) return "his";
  return "want";
}

export function lengthTags(days: number): TripTag[] {
  if (days <= 3) return ["short"];
  if (days >= 10) return ["long"];
  return [];
}
