import { describe, expect, it } from "vitest";
import { bestAction } from "../src/rules/scoring";
import { groupOf } from "../src/rules/values";

describe("simulated choices", () => {
  it("packs a trip need, keeps a home need, and chucks a want", () => {
    expect(bestAction(8, false)).toBe("PACK");
    expect(bestAction(8, true)).toBe("KEEP");
    expect(bestAction(0, false)).toBe("THROW");
    expect(bestAction(-6, true)).toBe("THROW");
  });

  it("groups items by home, split, agreed need and agreed want", () => {
    expect(groupOf(true, { need: 8, split: true })).toBe("home");
    expect(groupOf(false, { need: 8, split: true })).toBe("split");
    expect(groupOf(false, { need: 8, split: false })).toBe("both");
    expect(groupOf(false, { need: 0, split: false })).toBe("want");
  });
});
