import { describe, expect, it } from "vitest";
import { Meter, meterPoints } from "../src/rules/meter";

describe("meterPoints", () => {
  it.each([
    [0, 10],
    [1200, 10],
    [1201, 6],
    [2200, 6],
    [2201, 3],
    [3500, 3],
    [3501, 0],
  ])("%i ms earns %i", (ms, pts) => expect(meterPoints(ms)).toBe(pts));

  it("gives nothing for a time-out", () => {
    expect(meterPoints(100, true)).toBe(0);
  });
});

describe("Meter", () => {
  it("starts a streak on the 3rd quick swipe in a row and breaks it on a slower one", () => {
    const m = new Meter("trip", 20);
    expect(m.swipe(0, 500).streak).toBe(false);
    expect(m.swipe(1, 500).streak).toBe(false);
    const third = m.swipe(2, 500);
    expect(third).toMatchObject({ streak: true, multiplier: 2, points: 20, quickRun: 3 });
    expect(m.swipe(3, 500).quickRun).toBe(4);
    const slow = m.swipe(4, 1500);
    expect(slow).toMatchObject({ streak: false, multiplier: 1, points: 6, quickRun: 0 });
    expect(m.swipe(5, 500).streak).toBe(false);
  });

  it("doubles in the rush without stacking with a streak", () => {
    const m = new Meter("trip", 20);
    for (let i = 0; i < 14; i++) m.swipe(i, 3000);
    expect(m.swipe(15, 2000)).toMatchObject({ multiplier: 2, points: 12 });
    m.swipe(16, 500);
    m.swipe(17, 500);
    expect(m.swipe(18, 500)).toMatchObject({ streak: true, multiplier: 2, points: 20 });
  });

  it("awards a card when full at 80 on trips, then empties", () => {
    const m = new Meter("trip", 20);
    const steps = Array.from({ length: 8 }, (_, i) => m.swipe(i, 1000));
    expect(steps.filter((s) => s.card)).toHaveLength(1);
    expect(m.cards).toBe(1);
  });

  it("stops at 3 cards on trips and 2 in Moving Day", () => {
    const trip = new Meter("trip", 20);
    for (let i = 0; i < 20; i++) trip.swipe(i, 300);
    expect(trip.cards).toBe(3);
    const md = new Meter("movingDay", 12);
    for (let i = 0; i < 12; i++) md.swipe(i, 300);
    expect(md.cards).toBe(2);
  });

  it("fills at 50 in Moving Day and ignores the first 3 items", () => {
    const md = new Meter("movingDay", 12);
    for (let i = 0; i < 3; i++) expect(md.swipe(i, 300).points).toBe(0);
    expect(md.swipe(3, 300).points).toBe(10);
    expect(md.swipe(4, 300).points).toBe(10);
    expect(md.swipe(5, 300)).toMatchObject({ streak: true, points: 20 });
    expect(md.swipe(6, 300)).toMatchObject({ card: true });
  });

  it("time-outs break a streak and earn nothing", () => {
    const m = new Meter("trip", 20);
    m.swipe(0, 300);
    m.swipe(1, 300);
    m.swipe(2, 300);
    expect(m.swipe(3, 4000, true)).toMatchObject({ points: 0, streak: false });
  });
});
