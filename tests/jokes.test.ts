import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { textWidth } from "../src/font";
import { JOKE_W, jokeBox } from "../src/scenes/play";

const content = loadContent(`${__dirname}/../packs`);
const lines = [
  ...content.core.tripItems,
  ...content.core.movingDay,
  ...content.core.spicy,
  ...Object.values(content.packs).flatMap((p) => [...p.items, ...p.movingDay]),
].map((i) => i.line.text);

describe("swipe jokes", () => {
  it("every item's joke fits its bubble above the item and below the judges", () => {
    for (const t of lines) {
      const b = jokeBox(t);
      expect(b.y, t).toBeGreaterThanOrEqual(44);
      expect(b.y + b.h, t).toBeLessThanOrEqual(80);
      for (const ln of b.lines) expect(textWidth(ln), t).toBeLessThanOrEqual(JOKE_W - 8);
    }
  });
});
