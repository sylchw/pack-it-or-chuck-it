import { expect, test } from "@playwright/test";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

test("the taxi rush is announced on the 16th trip item, and its timer is 2.5 s", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "dice"; i++) {
    await tap(page, 90, 100);
    await page.waitForTimeout(150);
  }
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (let i = 0; i < 15; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press("ArrowRight");
  }
  await expect(stage).toHaveAttribute("data-rush", "15");
  await page.waitForTimeout(100);
  const drawn = await page.evaluate(
    () =>
      new Promise<{ text: string; y: number; h: number }[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string; y: number; h: number }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines)));
      }),
  );
  const banner = drawn.filter((l) => l.text === "TAXI RUSH!" || "Taxi downstairs! Meter running!".includes(l.text));
  expect(banner.length).toBeGreaterThanOrEqual(2);
  for (const l of banner) expect(l.y + l.h, l.text).toBeLessThanOrEqual(80);
  await stage.screenshot({ path: "playtest/taxi-rush.png" });
  const before = Number((await stage.getAttribute("data-timeouts")) ?? "0");
  await page.waitForTimeout(2700);
  await expect(stage).toHaveAttribute("data-feedback-count", "16");
  expect(before).toBe(0);
});

test("Moving Day's rush starts on the 10th item", async ({ page }) => {
  await page.goto("/?seed=8");
  const stage = page.locator("#stage");
  for (let i = 0; i < 9; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press("ArrowLeft");
  }
  await expect(stage).toHaveAttribute("data-rush", "9");
});
