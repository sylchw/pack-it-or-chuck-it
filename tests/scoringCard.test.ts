import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textLog } from "../src/font";
import { runItem } from "../src/game";
import { drawScoringCard, SCORING_CARD, verdictMarks } from "../src/scenes/scoringCard";

const content = loadContent(`${__dirname}/../packs`);
const all = [...content.core.movingDay, ...Object.values(content.packs).flatMap((p) => p.movingDay)].map(runItem);

describe("scoring card", () => {
  it("marks each judge + for points gained and - for points lost", () => {
    const straightener = { name: "Hair straightener", him: -8, her: 8, home: false };
    expect(verdictMarks({ ...straightener, action: "PACK" })).toBe("HIM- HER+");
    expect(verdictMarks({ ...straightener, action: "THROW" })).toBe("HIM+ HER-");
    const teddy = { name: "Childhood teddy", him: -4, her: 10, home: true };
    expect(verdictMarks({ ...teddy, action: "KEEP" })).toBe("HIM- HER+");
  });

  it("fits inside its panel with the longest Moving Day names, and shows no numbers", () => {
    const ctx = { fillStyle: "", fillRect: () => undefined } as unknown as CanvasRenderingContext2D;
    const longest = [...all].sort((a, b) => b.name.length - a.name.length).slice(0, 3);
    textLog.lines = [];
    textLog.on = true;
    drawScoringCard(
      ctx,
      longest.map((i, k) => ({ name: i.name, action: (["PACK", "KEEP", "THROW"] as const)[k], him: i.him, her: i.her, home: i.home })),
    );
    textLog.on = false;
    const r = SCORING_CARD;
    for (const l of textLog.lines) {
      expect(l.x, l.text).toBeGreaterThanOrEqual(r.x);
      expect(l.x + l.w, l.text).toBeLessThanOrEqual(r.x + r.w);
      expect(l.y + l.h, l.text).toBeLessThanOrEqual(r.y + r.h);
      if (!/^(packed|kept|chucked) /.test(l.text)) expect(l.text, l.text).not.toMatch(/\d/);
    }
    expect(textLog.lines.map((l) => l.text)).toContain("HOW THE JUDGES SCORE");
  });
});
