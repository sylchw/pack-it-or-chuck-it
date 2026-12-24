import type { TripItem, TripTag, Value } from "../content/types.ts";

export type Group = "home" | "both" | "split" | "want";

/** Item value for a trip, applying overrides in listed order so the last match wins. */
export function tripValues(item: TripItem, tags: readonly TripTag[]): Value {
  let v: Value = { need: item.need, split: item.split };
  for (const o of item.overrides) if (tags.includes(o.tag)) v = { need: o.need, split: o.split };
  return v;
}

export function groupOf(home: boolean, v: Value): Group {
  if (home) return "home";
  if (v.split) return "split";
  return v.need > 0 ? "both" : "want";
}

export function lengthTags(days: number): TripTag[] {
  if (days <= 3) return ["short"];
  if (days >= 10) return ["long"];
  return [];
}
