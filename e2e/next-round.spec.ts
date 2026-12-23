import { expect, test } from "@playwright/test";
import { H, playTrip, tap, W } from "./helpers";
import { floorCell } from "../src/scenes/floor";

test.use({ viewport: { width: W, height: H } });

test("the first item of the next round appears within 5 s of tapping Roll again", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await playTrip(page, (i) => (i % 3 ? "ArrowLeft" : "ArrowRight"));
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await tap(page, 90, 200);
  await page.waitForTimeout(100);
  await tap(page, 90, 200);
  if ((await stage.getAttribute("data-scene")) === "floor")
    for (let slot = 0; slot < 20 && (await stage.getAttribute("data-scene")) === "floor"; slot++) {
      const c = floorCell(slot);
      await tap(page, c.x + 20, c.y + 18);
      await page.waitForTimeout(120);
    }
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  const firstDeck = await stage.getAttribute("data-deck");

  const t0 = Date.now();
  await tap(page, 46, 305);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  const ms = Date.now() - t0;
  console.log(`Roll again to first item: ${ms} ms`);
  expect(ms).toBeLessThanOrEqual(5000);
  expect(await stage.getAttribute("data-deck")).not.toBe(firstDeck);
});
