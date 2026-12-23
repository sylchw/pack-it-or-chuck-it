import { expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);

test("a new player reaches the first item in two taps", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "title");
  await stage.screenshot({ path: "playtest/title.png" });
  await tap(page, 90, 208);
  await expect(stage).toHaveAttribute("data-scene", "pick");
  await stage.screenshot({ path: "playtest/pick.png" });
  await tap(page, 90, 134);
  await expect(stage).toHaveAttribute("data-scene", "play");
  await stage.screenshot({ path: "playtest/coach-1.png" });
});

test("any swipe is accepted during coaching, with no timer", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 208);
  await tap(page, 90, 170);
  await expect(stage).toHaveAttribute("data-scene", "play");
  await page.waitForTimeout(6000);
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (const key of ["ArrowLeft", "ArrowLeft", "ArrowDown"]) {
    await page.keyboard.press(key);
    await page.waitForTimeout(300);
  }
  await expect(stage).toHaveAttribute("data-feedback-count", "3");
});

test("the player is remembered, and Moving Day can be skipped to the dice", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 208);
  await tap(page, 90, 206);
  await expect(stage).toHaveAttribute("data-scene", "play");
  await tap(page, 160, 44);
  await expect(stage).toHaveAttribute("data-scene", "notYet");
  await tap(page, 90, 160);
  await expect(stage).toHaveAttribute("data-scene", "title");
  await tap(page, 90, 236);
  await expect(stage).toHaveAttribute("data-scene", "play");
});

test("skip to the dice works from the very first visit", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await expect(stage).not.toHaveAttribute("data-scene", "title");
});
