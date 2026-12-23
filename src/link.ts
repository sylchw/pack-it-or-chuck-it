import { decodeResult, decodeScenario, type DecodeError, ERROR_TEXT, normalise, type Result, type Scenario } from "./rules/codes";

export interface Link {
  scenarioCode: string;
  scenario: Scenario;
  /** Results already in the link, in the order they were played. */
  results: Result[];
}

/** Reads `#SCENARIO`, `#SCENARIO-FIRST` or `#SCENARIO-FIRST-SECOND`. */
export function parseLink(hash: string, count?: number): { ok: true; link: Link } | { ok: false; error: DecodeError; message: string } | null {
  const raw = hash.replace(/^#/, "").trim();
  if (!raw) return null;
  const [s, ...rest] = raw.split("-");
  const sc = decodeScenario(s);
  if (!sc.ok) return { ok: false, error: sc.error, message: ERROR_TEXT[sc.error] };
  const results: Result[] = [];
  for (const r of rest.slice(0, 2)) {
    const d = decodeResult(s, r, count);
    if (!d.ok) return { ok: false, error: d.error, message: ERROR_TEXT[d.error] };
    results.push(d.result);
  }
  return { ok: true, link: { scenarioCode: normalise(s), scenario: sc.scenario, results } };
}

export function linkHash(scenarioCode: string, ...resultCodes: string[]): string {
  return `#${[scenarioCode, ...resultCodes].join("-")}`;
}
