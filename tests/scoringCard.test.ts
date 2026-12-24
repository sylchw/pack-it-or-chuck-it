import { describe, expect, it } from "vitest";
import { textLog } from "../src/font";
import { drawScoringCard, SCORING_CARD } from "../src/scenes/scoringCard";

describe("tutorial card", () => {
  it("fits inside its panel and names no judge, score or number", () => {
    const ctx = { fillStyle: "", fillRect: () => undefined } as unknown as CanvasRenderingContext2D;
    textLog.lines = [];
    textLog.on = true;
    drawScoringCard(ctx);
    textLog.on = false;
    const r = SCORING_CARD;
    expect(textLog.lines.length).toBeGreaterThan(5);
    for (const l of textLog.lines) {
      expect(l.x, l.text).toBeGreaterThanOrEqual(r.x);
      expect(l.x + l.w, l.text).toBeLessThanOrEqual(r.x + r.w);
      expect(l.y + l.h, l.text).toBeLessThanOrEqual(r.y + r.h);
      expect(l.text, l.text).not.toMatch(/\d|\bHIM\b|\bHER\b|judge/i);
    }
  });
});
