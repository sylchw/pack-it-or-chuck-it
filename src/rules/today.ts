import { mulberry32 } from "./random";

const SINGAPORE_OFFSET_MS = 8 * 60 * 60 * 1000;

/** The date in Singapore (UTC+8) as a number such as 20270115. */
export function singaporeDate(nowMs: number): number {
  const d = new Date(nowMs + SINGAPORE_OFFSET_MS);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

/** The first 24 bits of the first mulberry32 output, seeded with the date number. */
export function todaySeed(nowMs: number): number {
  return Math.floor(mulberry32(singaporeDate(nowMs))() * 0x1000000);
}
