import { describe, expect, it } from "vitest";
import { itemTime, Round } from "../src/rules/round";

describe("itemTime", () => {
  it("has no limit on the first 3 Moving Day items, 5 s after, 2.5 s in the rush", () => {
    expect([0, 1, 2, 3, 8, 9, 10, 11].map((i) => itemTime("movingDay", i, 12))).toEqual([
      null, null, null, 5000, 5000, 2500, 2500, 2500,
    ]);
    expect([0, 14, 15, 19].map((i) => itemTime("trip", i, 20))).toEqual([4000, 4000, 2500, 2500]);
  });
});

describe("Round", () => {
  it("completes with a mix of swipes and time-outs", () => {
    const r = new Round("movingDay", 8);
    let now = 0;
    r.start(now);
    expect(r.tick((now += 60000))).toBeNull();
    r.act("PACK", now);
    r.act("THROW", (now += 800));
    r.act("KEEP", (now += 900));
    expect(r.tick((now += 4999))).toBeNull();
    expect(r.tick((now += 1))).toMatchObject({ action: "KEEP", timedOut: true });
    r.act("THROW", (now += 300));
    expect(r.tick((now += 2499))).toBeNull();
    expect(r.tick((now += 1))).toMatchObject({ action: "KEEP", timedOut: true });
    r.act("PACK", (now += 400));
    r.act("PACK", (now += 400));
    expect(r.done).toBe(true);
    expect(r.played.map((p) => (p.timedOut ? "timeout" : p.action))).toEqual([
      "PACK", "THROW", "KEEP", "timeout", "THROW", "timeout", "PACK", "PACK",
    ]);
    expect(r.act("PACK", now)).toBeNull();
  });

  it("reports the time left", () => {
    const r = new Round("trip", 20);
    r.start(1000);
    expect(r.timeLeft(1000)).toBe(1);
    expect(r.timeLeft(3000)).toBe(0.5);
    expect(r.timeLeft(9000)).toBe(0);
  });
});
