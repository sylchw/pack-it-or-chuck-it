import { describe, expect, it } from "vitest";
import { computeLayout, STAGE_H, STAGE_W, toStage } from "../src/stage";

describe("computeLayout", () => {
  it.each([
    [360, 640, 1, 2],
    [360, 800, 3, 6],
    [390, 844, 3, 6],
    [1440, 900, 1, 2],
    [1440, 900, 2, 5],
    [100, 100, 1, 1],
  ])("%ix%i at dpr %i uses scale %i", (w, h, dpr, scale) => {
    expect(computeLayout(w, h, dpr).scale).toBe(scale);
  });

  it("centres on whole device pixels", () => {
    const l = computeLayout(390, 844, 3);
    expect((l.left * 3) % 1).toBe(0);
    expect((l.top * 3) % 1).toBe(0);
    expect(l.left * 2 + l.width).toBeCloseTo(390, 0);
  });
});

describe("toStage", () => {
  const l = computeLayout(1440, 900, 1);
  it("maps corners", () => {
    expect(toStage(l.left, l.top, l)).toEqual({ x: 0, y: 0 });
    expect(toStage(l.left + l.width - 0.01, l.top + l.height - 0.01, l)).toEqual({ x: STAGE_W - 1, y: STAGE_H - 1 });
  });
  it("returns null off the stage", () => {
    expect(toStage(l.left - 1, l.top, l)).toBeNull();
    expect(toStage(l.left, l.top + l.height, l)).toBeNull();
  });
});
