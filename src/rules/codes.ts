import { CONTENT_VERSION } from "./constants";

export const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
export const SCENARIO_LEN = 7;
/** Seeds are 23 bits; the 24th bit is the spicy flag. */
export const MAX_SEED = 0x7fffff;
export const RESULT_LEN = 10;
export const RESULT_ACTIONS = 20;

export const PACK_CODES = ["none", "singapore", "aussie"] as const;
export type PackCode = (typeof PACK_CODES)[number];

export interface Scenario {
  version: number;
  pack: PackCode;
  level: "movingDay" | "dice";
  seed: number;
  /** The trip may deal one 18+ item (section 0). */
  spicy?: boolean;
}

/** 0 PACK, 1 KEEP, 2 THROW, 3 packed then dumped. */
export type CodedAction = 0 | 1 | 2 | 3;
export type CodedPlayer = "none" | "first" | "second";
const PLAYERS: CodedPlayer[] = ["none", "first", "second"];

export interface Result {
  player: CodedPlayer;
  actions: CodedAction[];
  bonuses: number;
}

export type DecodeError = "format" | "checksum" | "version";

export const ERROR_TEXT: Record<DecodeError, string> = {
  format: "That code doesn't look right. Check it and try again.",
  checksum: "That code doesn't look right. Check it and try again.",
  version: "This code is from an older version. Roll a new one.",
};

/** Upper case, O read as 0, I and L read as 1, spaces and dashes dropped. */
export function normalise(code: string): string {
  return code.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
}

function toChars(value: bigint, len: number): string {
  let s = "";
  for (let i = len - 1; i >= 0; i--) s += ALPHABET[Number((value >> BigInt(i * 5)) & 31n)];
  return s;
}

function fromChars(s: string): bigint | null {
  let v = 0n;
  for (const ch of s) {
    const d = ALPHABET.indexOf(ch);
    if (d < 0) return null;
    v = (v << 5n) | BigInt(d);
  }
  return v;
}

/**
 * Weighted sum of the data split into the 5-bit digits it occupies in the code, with odd weights.
 * A digit shared with checksum bits counts only its data bits.
 */
function checksum(data: bigint, dataBits: number, checkBits: number, extra: number[] = []): number {
  const totalBits = dataBits + checkBits;
  const digits: number[] = [...extra];
  for (let hi = totalBits; hi > checkBits; hi -= 5) {
    const lo = Math.max(hi - 5, checkBits);
    const width = hi - lo;
    digits.push(Number((data >> BigInt(lo - checkBits)) & ((1n << BigInt(width)) - 1n)));
  }
  let sum = 0;
  digits.forEach((d, i) => (sum += (2 * i + 1) * d));
  return sum & ((1 << checkBits) - 1);
}

export function encodeScenario(s: Scenario): string {
  const pack = PACK_CODES.indexOf(s.pack);
  if (pack < 0 || s.version < 0 || s.version > 15 || s.seed < 0 || s.seed > MAX_SEED) throw new Error("scenario out of range");
  const data =
    (BigInt(s.version) << 27n) |
    (BigInt(pack) << 25n) |
    (BigInt(s.level === "dice" ? 1 : 0) << 24n) |
    (BigInt(s.spicy ? 1 : 0) << 23n) |
    BigInt(s.seed);
  return toChars((data << 4n) | BigInt(checksum(data, 31, 4)), SCENARIO_LEN);
}

export function decodeScenario(code: string): { ok: true; scenario: Scenario } | { ok: false; error: DecodeError } {
  const c = normalise(code);
  const v = c.length === SCENARIO_LEN ? fromChars(c) : null;
  if (v === null) return { ok: false, error: "format" };
  const data = v >> 4n;
  if (Number(v & 15n) !== checksum(data, 31, 4)) return { ok: false, error: "checksum" };
  const version = Number(data >> 27n);
  if (version !== CONTENT_VERSION) return { ok: false, error: "version" };
  const pack = PACK_CODES[Number((data >> 25n) & 3n)];
  if (!pack) return { ok: false, error: "format" };
  return {
    ok: true,
    scenario: {
      version,
      pack,
      level: (data >> 24n) & 1n ? "dice" : "movingDay",
      seed: Number(data & BigInt(MAX_SEED)),
      ...(((data >> 23n) & 1n) === 1n ? { spicy: true } : {}),
    },
  };
}

function scenarioDigits(scenarioCode: string): number[] {
  return [...normalise(scenarioCode)].map((ch) => ALPHABET.indexOf(ch));
}

export function encodeResult(scenarioCode: string, r: Result): string {
  if (r.actions.length > RESULT_ACTIONS || r.bonuses < 0 || r.bonuses > 3) throw new Error("result out of range");
  let data = BigInt(PLAYERS.indexOf(r.player));
  for (let i = 0; i < RESULT_ACTIONS; i++) data = (data << 2n) | BigInt(r.actions[i] ?? 0);
  data = (data << 2n) | BigInt(r.bonuses);
  return toChars((data << 6n) | BigInt(checksum(data, 44, 6, scenarioDigits(scenarioCode))), RESULT_LEN);
}

export function decodeResult(
  scenarioCode: string,
  code: string,
  count = RESULT_ACTIONS,
): { ok: true; result: Result } | { ok: false; error: DecodeError } {
  const c = normalise(code);
  const v = c.length === RESULT_LEN ? fromChars(c) : null;
  if (v === null) return { ok: false, error: "format" };
  const data = v >> 6n;
  if (Number(v & 63n) !== checksum(data, 44, 6, scenarioDigits(scenarioCode))) return { ok: false, error: "checksum" };
  const player = PLAYERS[Number(data >> 42n)];
  if (!player) return { ok: false, error: "format" };
  const actions: CodedAction[] = [];
  for (let i = 0; i < count; i++) actions.push(Number((data >> BigInt(40 - 2 * i)) & 3n) as CodedAction);
  return { ok: true, result: { player, actions, bonuses: Number(data & 3n) } };
}
