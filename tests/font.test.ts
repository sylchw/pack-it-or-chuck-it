import { describe, expect, it } from "vitest";
import { ADVANCE, GLYPH_H, GLYPH_W, glyph, glyphChars, hasGlyph, textWidth, wrap } from "../src/font";
import { STAGE_W } from "../src/stage";
import { packCells } from "./packText";

const TEXT_W = STAGE_W - 12;

describe("font", () => {
  it("has 5x7 glyphs for all printable ASCII", () => {
    for (let c = 32; c < 127; c++) expect(hasGlyph(String.fromCharCode(c)), String.fromCharCode(c)).toBe(true);
    for (const ch of glyphChars()) {
      const g = glyph(ch);
      expect(g.length, ch).toBe(GLYPH_H);
      for (const row of g) expect(row.length, ch).toBe(GLYPH_W);
    }
  });

  it("fits about 30 characters per line", () => {
    expect(Math.floor((STAGE_W + 1) / ADVANCE)).toBe(30);
    expect(textWidth("a".repeat(30))).toBeLessThanOrEqual(STAGE_W);
  });

  it("wraps at spaces and breaks over-long words", () => {
    expect(wrap("one two three", textWidth("one two"))).toEqual(["one two", "three"]);
    expect(wrap("abcdefgh", textWidth("abc"))).toEqual(["abc", "def", "gh"]);
    expect(wrap("a\nb", 100)).toEqual(["a", "b"]);
  });
});

describe("pack text fits the stage", () => {
  const cells = packCells();
  const names = cells.filter((c) => c.column === "Name").map((c) => c.value);
  const lines = cells.filter((c) => /^(Line|Text|Moment)/i.test(c.column)).map((c) => c.value);

  it("found the pack tables", () => {
    expect(names.length).toBeGreaterThan(50);
    expect(lines.length).toBeGreaterThan(50);
  });

  it("every character in packs has a glyph", () => {
    const missing = new Set(cells.flatMap((c) => [...c.value].filter((ch) => !hasGlyph(ch))));
    expect([...missing]).toEqual([]);
  });

  it("every name fits on one line", () => {
    for (const n of names) expect(wrap(n, TEXT_W), n).toHaveLength(1);
  });

  it("every line fits in three lines", () => {
    for (const l of lines) {
      const wrapped = wrap(l, TEXT_W);
      expect(wrapped.length, l).toBeLessThanOrEqual(3);
      for (const w of wrapped) expect(textWidth(w), l).toBeLessThanOrEqual(TEXT_W);
    }
  });
});
