import { DEAL_GROUPS, MOMENT_IDS, MOVING_DAY_GROUPS, NAME_MAX, PACK_IDS, TEXT_MAX, VERDICT_RULES } from "./limits.ts";
import { groupOf, lengthTags, tripValues } from "../rules/values.ts";
import type {
  Bonus,
  BonusEffect,
  Content,
  Core,
  Destination,
  ItemTag,
  Judge,
  Line,
  MovingDayItem,
  Override,
  Pack,
  PackId,
  Stamp,
  TripItem,
  TripTag,
  VerdictRule,
} from "./types.ts";

export class ContentError extends Error {
  constructor(public problems: string[]) {
    super(`Pack content has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  }
}

type Row = Record<string, string>;

interface Section {
  heading: string;
  rows: Row[];
  text: string;
}

const TRIP_TAGS: TripTag[] = ["hot", "cold", "domestic", "short", "long"];
const ITEM_TAGS: ItemTag[] = ["cloth", "home"];

function sections(md: string): Section[] {
  const out: Section[] = [{ heading: "", rows: [], text: "" }];
  let header: string[] | null = null;
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      out.push({ heading: line.slice(3).trim(), rows: [], text: "" });
      header = null;
      continue;
    }
    const sec = out[out.length - 1];
    if (!line.startsWith("|")) {
      header = null;
      sec.text += `${raw}\n`;
      continue;
    }
    const cells = line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    if (!header) header = cells;
    else if (!cells.every((c) => /^:?-+:?$/.test(c))) {
      const row: Row = {};
      header.forEach((h, i) => (row[h] = cells[i] ?? ""));
      sec.rows.push(row);
    }
  }
  return out;
}

class Checker {
  problems: string[] = [];
  constructor(private file: string) {}

  fail(where: string, msg: string): void {
    this.problems.push(`${this.file}, ${where}: ${msg}`);
  }

  value(where: string, label: string, raw: string): number {
    const n = Number(raw);
    if (!/^-?\d+$/.test(raw) || n < -10 || n > 10 || n % 2 !== 0)
      this.fail(where, `${label} value "${raw}" must be an even whole number from -10 to 10`);
    return n;
  }

  text(where: string, label: string, raw: string, max: number): string {
    if (!raw) this.fail(where, `${label} is empty`);
    else if (raw.length > max) this.fail(where, `${label} is ${raw.length} characters, the limit is ${max}`);
    return raw;
  }

  line(where: string, raw: string): Line {
    const m = /^(?:(HIM|HER): )?(.+)$/.exec(raw);
    if (!m) {
      this.fail(where, "line is missing");
      return { judge: "HIM", text: raw };
    }
    this.text(where, "line", raw, TEXT_MAX);
    return { judge: (m[1] ?? "HIM") as Judge, text: m[2] };
  }

  id(where: string, raw: string): string {
    if (!/^[a-z0-9_]+$/.test(raw)) this.fail(where, `id "${raw}" must use only a-z, 0-9 and _`);
    return raw;
  }

  itemTags(where: string, raw: string): ItemTag[] {
    const tags = raw ? raw.split(",").map((t) => t.trim()) : [];
    for (const t of tags) if (!ITEM_TAGS.includes(t as ItemTag)) this.fail(where, `unknown tag "${t}"`);
    return tags as ItemTag[];
  }

  tripTags(where: string, raw: string): TripTag[] {
    const tags = raw ? raw.split(",").map((t) => t.trim()) : [];
    for (const t of tags) if (!TRIP_TAGS.includes(t as TripTag)) this.fail(where, `unknown trip tag "${t}"`);
    return tags as TripTag[];
  }

  overrides(where: string, raw: string): Override[] {
    if (!raw) return [];
    return raw.split(",").map((part) => {
      const m = /^([a-z]+) (-?\d+)\/(-?\d+)$/.exec(part.trim());
      if (!m) {
        this.fail(where, `override "${part.trim()}" must look like "cold 8/-4"`);
        return { tag: "hot" as TripTag, him: 0, her: 0 };
      }
      const [tag] = this.tripTags(where, m[1]);
      return { tag, him: this.value(where, "override HIM", m[2]), her: this.value(where, "override HER", m[3]) };
    });
  }

  tenths(where: string, raw: string): number {
    if (!/^\d+(\.\d)?$/.test(raw) || Number(raw) <= 0 || Number(raw) > 30)
      this.fail(where, `kg "${raw}" must be a number above 0 and at most 30, with at most one decimal place`);
    return Math.round(Number(raw) * 10);
  }

  days(where: string, raw: string): number {
    const m = /^(\d+) (day|days|week|weeks)$/.exec(raw);
    if (!m) {
      this.fail(where, `length "${raw}" must look like "3 days" or "2 weeks"`);
      return 1;
    }
    return Number(m[1]) * (m[2].startsWith("week") ? 7 : 1);
  }

  columns(where: string, rows: Row[], cols: string[]): boolean {
    if (rows.length === 0) {
      this.fail(where, "table is missing or empty");
      return false;
    }
    const missing = cols.filter((c) => !(c in rows[0]));
    if (missing.length) this.fail(where, `table is missing column(s) ${missing.join(", ")}`);
    return missing.length === 0;
  }

  unique(where: string, ids: string[]): void {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) this.fail(where, `id "${id}" appears more than once`);
      seen.add(id);
    }
  }
}

function section(c: Checker, secs: Section[], heading: string): Section {
  const s = secs.find((x) => x.heading === heading);
  if (!s) {
    c.fail(heading, "section is missing");
    return { heading, rows: [], text: "" };
  }
  return s;
}

function tripItems(c: Checker, s: Section): TripItem[] {
  if (!c.columns(s.heading, s.rows, ["id", "Name", "kg", "HIM", "HER", "Overrides", "Tags", "Line"])) return [];
  return s.rows.map((r) => {
    const w = `${s.heading}, ${r.id || "(no id)"}`;
    return {
      id: c.id(w, r.id),
      name: c.text(w, "name", r.Name, NAME_MAX),
      tenths: c.tenths(w, r.kg),
      him: c.value(w, "HIM", r.HIM),
      her: c.value(w, "HER", r.HER),
      overrides: c.overrides(w, r.Overrides),
      tags: c.itemTags(w, r.Tags),
      line: c.line(w, r.Line),
    };
  });
}

function movingDayItems(c: Checker, s: Section): MovingDayItem[] {
  if (!c.columns(s.heading, s.rows, ["id", "Name", "HIM", "HER", "Tags", "Line"])) return [];
  return s.rows.map((r) => {
    const w = `${s.heading}, ${r.id || "(no id)"}`;
    return {
      id: c.id(w, r.id),
      name: c.text(w, "name", r.Name, NAME_MAX),
      him: c.value(w, "HIM", r.HIM),
      her: c.value(w, "HER", r.HER),
      tags: c.itemTags(w, r.Tags),
      line: c.line(w, r.Line),
    };
  });
}

function effect(c: Checker, where: string, raw: string): BonusEffect {
  if (raw === "pocket" || raw === "wear" || raw === "forgive") return { kind: raw };
  const m = /^allowance \+(\d+)$/.exec(raw);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 20) return { kind: "allowance", kg: Number(m[1]) };
  c.fail(where, `effect "${raw}" must be pocket, wear, forgive or "allowance +N" with N from 1 to 20`);
  return { kind: "forgive" };
}

export function parseCore(md: string, file = "packs/core_items.md"): { core: Core; problems: string[] } {
  const c = new Checker(file);
  const secs = sections(md);
  const trip = tripItems(c, section(c, secs, "Trip items"));
  const md1 = movingDayItems(c, section(c, secs, "Moving Day shared items (tutorial)"));
  const st = section(c, secs, "Special passport stamps");
  const stamps: Stamp[] = c.columns(st.heading, st.rows, ["id", "Name", "How to earn it"])
    ? st.rows.map((r) => {
        const w = `${st.heading}, ${r.id}`;
        return { id: c.id(w, r.id), name: c.text(w, "name", r.Name, NAME_MAX), how: c.text(w, "how", r["How to earn it"], TEXT_MAX) };
      })
    : [];
  c.unique("Trip items", trip.map((i) => i.id));
  c.unique("Moving Day shared items (tutorial)", md1.map((i) => i.id));
  c.unique("Special passport stamps", stamps.map((s) => s.id));
  if (md1.length !== 8) c.fail("Moving Day shared items (tutorial)", `has ${md1.length} items, expected 8`);
  return { core: { tripItems: trip, movingDay: md1, stamps, spicy: [] }, problems: c.problems };
}

/** Reads packs/spicy.md. Each item must be a want for both styles, so it can take a "want" item's place. */
export function parseSpicy(md: string, core: Core, file = "packs/spicy.md"): { items: TripItem[]; problems: string[] } {
  const c = new Checker(file);
  const items = tripItems(c, section(c, sections(md), "Spicy items"));
  c.unique("Spicy items", items.map((i) => i.id));
  const coreIds = new Set(core.tripItems.map((i) => i.id));
  for (const i of items) {
    const w = `Spicy items, ${i.id}`;
    if (coreIds.has(i.id)) c.fail(w, "id is already used by a core trip item");
    if (i.tags.includes("home")) c.fail(w, "cannot be a home item");
    if (i.him > 0 || i.her > 0) c.fail(w, "HIM and HER must be 0 or below");
    if (i.overrides.length) c.fail(w, "cannot have overrides");
  }
  if (items.length < 6) c.fail("Spicy items", `has ${items.length} items, expected at least 6`);
  return { items, problems: c.problems };
}

export function parsePack(md: string, file: string): { pack: Pack; problems: string[] } {
  const c = new Checker(file);
  const secs = sections(md);
  const idMatch = /`PACK_ID: ([a-z_]+)`/.exec(md);
  const id = (idMatch?.[1] ?? "") as PackId;
  if (!PACK_IDS.includes(id)) c.fail("PACK_ID", `"${idMatch?.[1] ?? ""}" must be one of ${PACK_IDS.join(", ")}`);

  const mdSec = section(c, secs, "Moving Day (tutorial)");
  const setup = /\*\*Setup line:\*\* "(.*)"/.exec(mdSec.text)?.[1] ?? "";
  c.text("Moving Day (tutorial)", "setup line", setup, TEXT_MAX);
  const act = /\*\*PACK\*\* = (.+?)\. \*\*KEEP\*\* = (.+?)\. \*\*THROW\*\* = (.+?)\./.exec(mdSec.text);
  if (!act) c.fail("Moving Day (tutorial)", 'action labels must read "**PACK** = x. **KEEP** = y. **THROW** = z."');
  const actions = { pack: act?.[1] ?? "", keep: act?.[2] ?? "", throw: act?.[3] ?? "" };
  for (const [k, v] of Object.entries(actions)) c.text("Moving Day (tutorial)", `${k.toUpperCase()} label`, v, NAME_MAX);
  const movingDay = movingDayItems(c, mdSec);
  if (movingDay.length !== 4) c.fail("Moving Day (tutorial)", `has ${movingDay.length} items, expected 4`);

  const dSec = section(c, secs, "Dice: where and how long");
  const destinations: Destination[] = c.columns(dSec.heading, dSec.rows, ["id", "Face", "Trip tags", "Length A", "Length B"])
    ? dSec.rows.map((r) => {
        const w = `${dSec.heading}, ${r.id}`;
        return {
          id: c.id(w, r.id),
          face: c.text(w, "face", r.Face, NAME_MAX),
          tags: c.tripTags(w, r["Trip tags"]).filter((t) => {
            if (t === "short" || t === "long") c.fail(w, `trip tag "${t}" comes from the length, not the destination`);
            return true;
          }),
          days: [c.days(w, r["Length A"]), c.days(w, r["Length B"])],
          labels: [r["Length A"], r["Length B"]],
        };
      })
    : [];
  if (destinations.length !== 6) c.fail(dSec.heading, `has ${destinations.length} destinations, expected 6`);

  const items = tripItems(c, section(c, secs, "Pack items"));

  const bSec = section(c, secs, "Bonus items");
  const bonuses: Bonus[] = c.columns(bSec.heading, bSec.rows, ["id", "Effect", "Text"])
    ? bSec.rows.map((r) => {
        const w = `${bSec.heading}, ${r.id}`;
        return { id: c.id(w, r.id), effect: effect(c, w, r.Effect), text: c.text(w, "text", r.Text, TEXT_MAX) };
      })
    : [];
  if (bonuses.length !== 6) c.fail(bSec.heading, `has ${bonuses.length} bonus items, expected 6`);
  const forgives = bonuses.filter((b) => b.effect.kind === "forgive").length;
  if (forgives !== 2) c.fail(bSec.heading, `has ${forgives} forgive items, expected 2`);

  const mSec = section(c, secs, "Moments");
  const moments: Record<string, string> = {};
  if (c.columns(mSec.heading, mSec.rows, ["id", "When", "Text"]))
    for (const r of mSec.rows) moments[r.id] = c.text(`${mSec.heading}, ${r.id}`, "text", r.Text, TEXT_MAX);
  for (const m of MOMENT_IDS) if (!(m in moments)) c.fail(mSec.heading, `moment "${m}" is missing`);

  const vSec = section(c, secs, "Verdict titles");
  const verdicts = {} as Record<VerdictRule, string>;
  if (c.columns(vSec.heading, vSec.rows, ["Rule", "Title"]))
    for (const r of vSec.rows) verdicts[r.Rule as VerdictRule] = c.text(`${vSec.heading}, ${r.Rule}`, "title", r.Title, TEXT_MAX);
  for (const v of VERDICT_RULES) if (!(v in verdicts)) c.fail(vSec.heading, `verdict "${v}" is missing`);

  c.unique("Dice: where and how long", destinations.map((d) => d.id));
  c.unique("Bonus items", bonuses.map((b) => b.id));

  return {
    pack: { id, setupLine: setup, actions, movingDay, destinations, items, bonuses, moments, verdicts },
    problems: c.problems,
  };
}

/** Checks rules that need the core and a pack together. */
export function crossCheck(core: Core, pack: Pack, file: string): string[] {
  const c = new Checker(file);
  const coreIds = new Set(core.tripItems.map((i) => i.id));
  for (const i of pack.items) if (coreIds.has(i.id)) c.fail(`Pack items, ${i.id}`, "id is already used by a core trip item");
  for (const i of pack.items) if (core.spicy.some((s) => s.id === i.id)) c.fail(`Pack items, ${i.id}`, "id is already used by a spicy item");
  const mdIds = new Set(core.movingDay.map((i) => i.id));
  for (const i of pack.movingDay) if (mdIds.has(i.id)) c.fail(`Moving Day (tutorial), ${i.id}`, "id is already used by a core Moving Day item");

  const deck = [...core.movingDay, ...pack.movingDay];
  const md = { both: 0, his: 0, hers: 0 };
  for (const i of deck) {
    const g = groupOf(false, i.him, i.her);
    if (g === "both" || g === "his" || g === "hers") md[g]++;
  }
  for (const [g, n] of Object.entries(MOVING_DAY_GROUPS))
    if (md[g as keyof typeof md] !== n)
      c.fail("Moving Day (tutorial)", `deck has ${md[g as keyof typeof md]} "${g}" items, expected ${n}`);

  const pool = [...core.tripItems, ...pack.items];
  for (const d of pack.destinations) {
    d.days.forEach((days, li) => {
      const tags = [...d.tags, ...lengthTags(days)];
      const count = { home: 0, both: 0, hers: 0, his: 0, want: 0 };
      for (const item of pool) {
        const v = tripValues(item, tags);
        count[groupOf(item.tags.includes("home"), v.him, v.her)]++;
      }
      for (const [g, need] of Object.entries(DEAL_GROUPS))
        if (count[g as keyof typeof count] < need)
          c.fail(
            `Dice, ${d.id} ${d.labels[li]}`,
            `group "${g}" has ${count[g as keyof typeof count]} items, needs at least ${need} to deal`,
          );
    });
  }
  return c.problems;
}

/** Parses and checks all content. Throws ContentError naming every problem. */
export function parseContent(files: { core: string; packs: Record<string, string>; spicy?: string }): Content {
  const problems: string[] = [];
  const { core, problems: cp } = parseCore(files.core);
  problems.push(...cp);
  if (files.spicy !== undefined) {
    const sp = parseSpicy(files.spicy, core);
    problems.push(...sp.problems);
    core.spicy = sp.items;
  }
  const packs = {} as Record<PackId, Pack>;
  for (const [file, md] of Object.entries(files.packs)) {
    const { pack, problems: pp } = parsePack(md, file);
    problems.push(...pp);
    if (pp.length === 0) problems.push(...crossCheck(core, pack, file));
    packs[pack.id] = pack;
  }
  for (const id of PACK_IDS) if (!packs[id]) problems.push(`packs: pack "${id}" is missing`);
  if (problems.length) throw new ContentError(problems);
  return { core, packs };
}
