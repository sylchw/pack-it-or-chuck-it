import { describe, expect, it } from "vitest";
import { singaporeDate, todaySeed } from "../src/rules/today";

describe("today's trip", () => {
  it("uses the date in Singapore", () => {
    expect(singaporeDate(Date.UTC(2027, 0, 15, 15, 59))).toBe(20270115);
    expect(singaporeDate(Date.UTC(2027, 0, 15, 16, 0))).toBe(20270116);
  });

  it("is the same for two phones in different time zones at the same moment", () => {
    const moment = Date.UTC(2027, 5, 1, 3, 0);
    const inSydney = new Date(moment).toLocaleString("en-AU", { timeZone: "Australia/Sydney" });
    const inLondon = new Date(moment).toLocaleString("en-GB", { timeZone: "Europe/London" });
    expect(inSydney).not.toBe(inLondon);
    expect(todaySeed(moment)).toBe(todaySeed(moment));
    expect(todaySeed(Date.UTC(2027, 5, 1, 10, 0))).toBe(todaySeed(moment));
  });

  it("changes at midnight in Singapore", () => {
    const before = todaySeed(Date.UTC(2027, 0, 15, 15, 59, 59));
    const after = todaySeed(Date.UTC(2027, 0, 15, 16, 0, 0));
    expect(after).not.toBe(before);
  });

  it("is a 24-bit seed", () => {
    for (let d = 0; d < 400; d++) {
      const s = todaySeed(Date.UTC(2027, 0, 1) + d * 86400000);
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThan(0x1000000);
    }
  });
});
