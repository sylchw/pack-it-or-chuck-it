import { describe, expect, it } from "vitest";
import { staffRemove, weighIn, type PackedItem } from "../src/rules/scale";

const item = (index: number, kg: number, cloth = false): PackedItem => ({ index, tenths: Math.round(kg * 10), cloth });

describe("the scale", () => {
  it("passes exactly on the limit and is a perfect pack", () => {
    // 20 kg bag has 14 kg of basics.
    const w = weighIn(20, [item(0, 4), item(1, 2)], []);
    expect(w).toMatchObject({ outcome: "clear", perfect: true, tenths: 200, limit: 200, overTenths: 0 });
  });

  it("is clear but not perfect 1 kg or more under", () => {
    expect(weighIn(20, [item(0, 5)], [])).toMatchObject({ outcome: "clear", perfect: false, tenths: 190 });
    expect(weighIn(20, [item(0, 5.1)], [])).toMatchObject({ outcome: "clear", perfect: true, tenths: 191 });
  });

  it("just under the limit passes", () => {
    expect(weighIn(7, [item(0, 4.4)], [])).toMatchObject({ outcome: "clear", perfect: true, tenths: 69 });
  });

  it("just over the limit is over by 0.1 kg", () => {
    expect(weighIn(7, [item(0, 4.6)], [])).toMatchObject({ outcome: "over", overTenths: 1 });
  });

  it("adds whole tenths so rounding cannot differ between devices", () => {
    const many = Array.from({ length: 10 }, (_, i) => item(i, 0.1));
    expect(weighIn(7, many, []).tenths).toBe(35);
  });
});

describe("cards at the scale", () => {
  it("pocket makes the heaviest item of 1 kg or less weigh nothing", () => {
    const w = weighIn(7, [item(0, 2.5), item(1, 1), item(2, 1.2), item(3, 0.5)], [{ kind: "pocket" }]);
    expect(w.plays).toEqual([{ card: 0, effect: { kind: "pocket" }, item: 1, tenthsAfter: 67, limitAfter: 70 }]);
    expect(w).toMatchObject({ outcome: "saved", perfect: true });
  });

  it("wear makes the heaviest cloth item weigh nothing", () => {
    const w = weighIn(20, [item(0, 4, true), item(1, 2, true), item(2, 1)], [{ kind: "wear" }]);
    expect(w.plays[0].item).toBe(0);
    expect(w).toMatchObject({ outcome: "saved", tenths: 170 });
  });

  it("allowance raises the limit", () => {
    const w = weighIn(30, [item(0, 8), item(1, 2)], [{ kind: "allowance", kg: 5 }]);
    expect(w).toMatchObject({ outcome: "saved", limit: 350, tenths: 340 });
  });

  it("plays cards one at a time in the order earned and stops once it passes", () => {
    const w = weighIn(7, [item(0, 6), item(1, 1)], [{ kind: "pocket" }, { kind: "allowance", kg: 5 }, { kind: "wear" }]);
    expect(w.plays.map((p) => p.effect.kind)).toEqual(["pocket", "allowance"]);
    expect(w.outcome).toBe("saved");
  });

  it("plays nothing when the bag already passes", () => {
    expect(weighIn(20, [item(0, 1)], [{ kind: "pocket" }]).plays).toEqual([]);
  });

  it("is over when every card still leaves it heavy", () => {
    const w = weighIn(7, [item(0, 7.5)], [{ kind: "pocket" }, { kind: "allowance", kg: 1 }]);
    expect(w).toMatchObject({ outcome: "over", overTenths: 20 });
    expect(w.plays.map((p) => p.effect.kind)).toEqual(["allowance"]);
  });

  it("skips forgive cards at the scale", () => {
    expect(weighIn(7, [item(0, 8.5)], [{ kind: "forgive" }]).plays).toEqual([]);
  });

  it("a saved bag can also be a perfect pack", () => {
    expect(weighIn(7, [item(0, 4.6)], [{ kind: "allowance", kg: 5 }])).toMatchObject({ outcome: "saved", perfect: false });
    expect(weighIn(7, [item(0, 4.6)], [{ kind: "allowance", kg: 1 }])).toMatchObject({ outcome: "saved", perfect: true });
    expect(weighIn(7, [item(0, 4.5), item(1, 0.5)], [{ kind: "pocket" }])).toMatchObject({ outcome: "saved", perfect: true, tenths: 70 });
  });
});

describe("staff on the airport floor", () => {
  it("remove the heaviest items until the bag is under", () => {
    const packed = [item(0, 0.5), item(1, 5), item(2, 1), item(3, 3)];
    expect(staffRemove(7, packed, [], 70)).toEqual([1]);
    expect(staffRemove(7, packed, [], 60)).toEqual([1, 3]);
  });

  it("ignore items that already weigh nothing", () => {
    const packed = [item(0, 5), item(1, 3)];
    expect(staffRemove(7, packed, [0], 70)).toEqual([]);
  });
});

describe("scale timing", () => {
  it("takes 5 seconds or less, even with three cards played", async () => {
    const { scaleDuration } = await import("../src/scenes/scale");
    const w = weighIn(7, [item(0, 8.5), item(1, 1), item(2, 1, true)], [{ kind: "pocket" }, { kind: "wear" }, { kind: "allowance", kg: 1 }]);
    expect(w.plays).toHaveLength(3);
    expect(scaleDuration(w)).toBeLessThanOrEqual(5000);
  });
});
