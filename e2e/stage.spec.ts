import { expect, test } from "@playwright/test";
import { decodePng } from "./png";
import { PALETTE } from "../src/palette";
import { computeLayout, STAGE_H, STAGE_W } from "../src/stage";
import { patternIndex } from "../src/testPattern";

const sizes = [
  { width: 360, height: 740, dpr: 3 },
  { width: 390, height: 844, dpr: 3 },
  { width: 1440, height: 900, dpr: 1 },
  { width: 1440, height: 900, dpr: 2 },
];

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

for (const s of sizes) {
  test.describe(`${s.width}x${s.height} @${s.dpr}x`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr });

    test("test pattern is sharp", async ({ page }) => {
      await page.goto("/?pattern");
      await page.waitForLoadState("networkidle");
      const shot = decodePng(await page.screenshot());
      const pixels = { w: shot.width, d: shot.data };
      const layout = computeLayout(s.width, s.height, s.dpr);
      expect(pixels.w).toBe(Math.floor(s.width * s.dpr));
      const ox = Math.round(layout.left * s.dpr);
      const oy = Math.round(layout.top * s.dpr);
      let bad = 0;
      for (let dy = 0; dy < STAGE_H * layout.scale; dy++) {
        for (let dx = 0; dx < STAGE_W * layout.scale; dx++) {
          const want = rgb(PALETTE[patternIndex(Math.floor(dx / layout.scale), Math.floor(dy / layout.scale))]);
          const i = ((oy + dy) * pixels.w + ox + dx) * 4;
          if (Math.abs(pixels.d[i] - want[0]) + Math.abs(pixels.d[i + 1] - want[1]) + Math.abs(pixels.d[i + 2] - want[2]) > 6) bad++;
        }
      }
      expect(bad).toBe(0);
    });

    test("pointer maps to stage pixels", async ({ page }) => {
      await page.goto("/?pattern");
      const l = computeLayout(s.width, s.height, s.dpr);
      const px = (sx: number, sy: number) => ({
        x: l.left + ((sx + 0.5) * l.scale) / s.dpr,
        y: l.top + ((sy + 0.5) * l.scale) / s.dpr,
      });
      for (const [sx, sy] of [[0, 0], [90, 160], [179, 319]]) {
        const p = px(sx, sy);
        await page.mouse.click(p.x, p.y);
        await expect(page.locator("#stage")).toHaveAttribute("data-last-pointer", `${sx},${sy}`);
      }
    });
  });
}
