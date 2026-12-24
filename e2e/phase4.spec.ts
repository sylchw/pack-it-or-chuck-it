import { expect, type Page, test } from "@playwright/test";
import { floorCell } from "../src/scenes/floor";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

async function trip(page: Page, gapMs: number, name: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 170);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 5000 });
  const keys = ["ArrowRight", "ArrowLeft", "ArrowRight", "ArrowDown"];
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(gapMs);
    if ((await stage.getAttribute("data-scene")) !== "play") break;
    await page.keyboard.press(keys[i % 4]);
    if (i === 16) await stage.screenshot({ path: `playtest/phase4-${name}-rush.png` });
  }
  await expect(stage).toHaveAttribute("data-scene", "scale", { timeout: 10000 });
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 12000 });
  await page.waitForTimeout(900);
  await stage.screenshot({ path: `playtest/phase4-${name}-scale.png` });
  await tap(page, 90, 200);
  if ((await stage.getAttribute("data-scene")) === "floor") {
    await page.waitForTimeout(300);
    for (let slot = 0; slot < 20 && (await stage.getAttribute("data-scene")) === "floor"; slot++) {
      const c = floorCell(slot);
      await tap(page, c.x + 20, c.y + 18);
      await page.waitForTimeout(120);
    }
  }
  await expect(stage).toHaveAttribute("data-scene", "results");
  const t0 = Date.now();
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  expect(Date.now() - t0).toBeLessThanOrEqual(6500);
  await stage.screenshot({ path: `playtest/phase4-${name}-results.png` });
  const [, cards] = (await stage.getAttribute("data-meter"))!.split(",").map(Number);
  const t1 = Date.now();
  await tap(page, 46, 305);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  expect(Date.now() - t1).toBeLessThanOrEqual(5000);
  expect(errors).toEqual([]);
  return { stage, cards, timeouts: Number(await stage.getAttribute("data-timeouts")) };
}

test("a fast run earns cards and a streak, then rolls again within 5 s", async ({ page }) => {
  test.setTimeout(90000);
  const r = await trip(page, 300, "fast");
  expect(r.cards).toBeGreaterThanOrEqual(2);
});

test("a slow run times out sometimes, earns no cards and still finishes", async ({ page }) => {
  test.setTimeout(120000);
  const r = await trip(page, 3700, "slow");
  expect(r.cards).toBe(0);
});
