import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textWidth } from "../src/font";

const content = loadContent(`${__dirname}/../packs`);

describe("trip line", () => {
  it("every destination and length in all three packs fits on one line of the stage", () => {
    for (const p of Object.values(content.packs))
      for (const d of p.destinations)
        for (const label of d.labels) {
          const line = `${d.face}, ${label}`;
          expect(textWidth(line), line).toBeLessThanOrEqual(176);
          expect(line, line).not.toMatch(/kg|\d+\.\d/);
        }
  });
});
