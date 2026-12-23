import { describe, expect, it } from "vitest";
import { ActionGate, classifySwipe } from "../src/input";
import { actionButtonAt } from "../src/ui";

describe("classifySwipe", () => {
  it.each([
    [40, 5, "PACK"],
    [-40, 5, "THROW"],
    [5, 40, "KEEP"],
    [5, -40, null],
    [6, 6, null],
  ])("dx %i dy %i is %s", (dx, dy, a) => {
    expect(classifySwipe(dx, dy)).toBe(a);
  });
});

describe("ActionGate", () => {
  it("ignores input for 250 ms after each item appears", () => {
    const g = new ActionGate();
    expect(g.accepts(0)).toBe(false);
    g.open(1000);
    expect(g.accepts(1249)).toBe(false);
    expect(g.accepts(1250)).toBe(true);
    g.close();
    expect(g.accepts(5000)).toBe(false);
  });
});

describe("action buttons", () => {
  it("map taps to actions", () => {
    expect(actionButtonAt(20, 300)).toBe("THROW");
    expect(actionButtonAt(90, 300)).toBe("KEEP");
    expect(actionButtonAt(150, 300)).toBe("PACK");
    expect(actionButtonAt(90, 100)).toBeNull();
  });
});
