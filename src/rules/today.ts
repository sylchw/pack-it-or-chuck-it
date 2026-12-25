import { mulberry32 } from "./random";

const SINGAPORE_OFFSET_MS = 8 * 60 * 60 * 1000;

/** The date in Singapore (UTC+8) as a number such as 20270115. */
export function singaporeDate(nowMs: number): number {
  const d = new Date(nowMs + SINGAPORE_OFFSET_MS);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

/** The first 23 bits of the first mulberry32 output, seeded with the date number. */
export function todaySeed(nowMs: number): number {
  return Math.floor(mulberry32(singaporeDate(nowMs))() * 0x800000);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Today's trip, 25 Dec", using the date in Singapore. */
export function todayLabel(nowMs: number): string {
  const d = singaporeDate(nowMs);
  return `Today's trip, ${d % 100} ${MONTHS[Math.floor(d / 100) % 100 - 1]}`;
}

/** What the title button says once today's trip has been played: packed, or how alike once compared. */
export function todayButton(saved: string | null): string {
  if (saved === null || saved === "") return "Today's trip";
  if (saved === "packed") return "Today: packed";
  return saved === "100" ? "Today: twins" : `Today: ${saved}% alike`;
}
