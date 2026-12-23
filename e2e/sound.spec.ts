import { expect, test } from "@playwright/test";
import { floorCell } from "../src/scenes/floor";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

const MOMENTS = ["swipe", "streak", "card", "gold", "rush", "music", "music-fast", "scale", "floor", "reveal", "stamp"];

test("every moment in a trip has a sound, and music speeds up in the rush", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(290);
    await page.keyboard.press("ArrowRight");
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await tap(page, 90, 200);
  await page.waitForTimeout(100);
  await tap(page, 90, 200);
  for (let slot = 0; slot < 20 && (await stage.getAttribute("data-scene")) === "floor"; slot++) {
    const c = floorCell(slot);
    await tap(page, c.x + 20, c.y + 18);
    await page.waitForTimeout(120);
  }
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 10000 });
  await page.waitForTimeout(200);
  const heard = await page.evaluate(() => [...(window as unknown as { __moments: Set<string> }).__moments]);
  for (const m of MOMENTS) expect(heard, m).toContain(m);
});
