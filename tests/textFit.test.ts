import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { GLYPH_H, textWidth } from "../src/font";
import { STAMP_LINE_H, stampCell, stampLines } from "../src/scenes/passport";
import { RUSH_LINE_H, rushBand } from "../src/scenes/play";
import { stampList } from "../src/stamps";

const content = loadContent(`${__dirname}/../packs`);
const packs = Object.values(content.packs);
const ITEM_Y = 80;

describe("text fits its box", () => {
  it.each(packs.map((p) => [p.id, p]))("every rush line fits its banner above the item (%s)", (_, p) => {
    for (const text of [p.moments.rush_trip, p.moments.rush_home, "Faster!"]) {
      const b = rushBand(text);
      expect(b.y, text).toBeGreaterThanOrEqual(0);
      expect(b.y + b.h, text).toBeLessThanOrEqual(ITEM_Y);
      const lastLine = b.y + 18 + (b.lines.length - 1) * RUSH_LINE_H + GLYPH_H;
      expect(lastLine, text).toBeLessThanOrEqual(b.y + b.h);
      for (const ln of b.lines) expect(textWidth(ln), ln).toBeLessThanOrEqual(168);
    }
  });

  it.each(packs.map((p) => [p.id, p]))("every stamp name fits inside its passport box (%s)", (_, p) => {
    const c = stampCell(0);
    for (const s of stampList(content.core, p)) {
      const lines = stampLines(s.name);
      for (const ln of lines) expect(textWidth(ln), s.name).toBeLessThanOrEqual(c.w - 6);
      const bottom = 4 + (lines.length - 1) * STAMP_LINE_H + GLYPH_H;
      expect(bottom, s.name).toBeLessThanOrEqual(c.h - 2);
    }
  });
});
