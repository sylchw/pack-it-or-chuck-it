import { describe, expect, it } from "vitest";
import { drawBag } from "../src/ui";

function bagWidth(packed: number): number {
  const rects: { x: number; w: number }[] = [];
  const ctx = { fillStyle: "", fillRect: (x: number, _y: number, w: number) => rects.push({ x, w }) } as unknown as CanvasRenderingContext2D;
  drawBag(ctx, 28, 128, packed);
  return Math.max(...rects.map((r) => r.x + r.w)) - Math.min(...rects.map((r) => r.x));
}

describe("the bag", () => {
  it("gets fatter with each packed item, whatever it weighs", () => {
    const widths = Array.from({ length: 12 }, (_, n) => bagWidth(n));
    for (let n = 1; n < widths.length; n++) expect(widths[n]).toBeGreaterThan(widths[n - 1]);
  });

  it("depends only on how many items are packed", () => {
    expect(drawBag.length).toBe(4);
  });
});
