import { describe, expect, it } from "vitest";
import { classifySwipe } from "../src/input";
import { DEMO_LOOP_MS, demoPose } from "../src/scenes/demo";
import type { Action } from "../src/rules/scoring";

describe("tutorial swipe demo", () => {
  it.each<Action>(["PACK", "KEEP", "THROW"])("the hand traces a %s swipe", (action) => {
    const end = demoPose(action, DEMO_LOOP_MS * 0.7);
    expect(classifySwipe(end.hx, end.hy)).toBe(action);
    expect(classifySwipe(end.ix * 3, end.iy * 3)).toBe(action);
  });

  it("starts at the item, moves, then lifts before looping", () => {
    expect(demoPose("PACK", 0)).toMatchObject({ hx: 0, hy: 0, visible: true });
    expect(demoPose("PACK", DEMO_LOOP_MS * 0.4).hx).toBeGreaterThan(0);
    expect(demoPose("PACK", DEMO_LOOP_MS * 0.9).visible).toBe(false);
    expect(demoPose("PACK", DEMO_LOOP_MS)).toEqual(demoPose("PACK", 0));
  });

  it("holds still when the device asks for reduced motion", () => {
    const a = demoPose("KEEP", 100, true);
    expect(demoPose("KEEP", 900, true)).toEqual(a);
    expect(classifySwipe(a.hx, a.hy)).toBe("KEEP");
  });
});
