import { expect, type Page } from "@playwright/test";
import { computeLayout } from "../src/stage";

export const W = 390;
export const H = 844;
const l = computeLayout(W, H, 1);

export const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);

/** From a fresh visit: Skip to the dice, pick Him, pass the hint, land the dice and play 20 items. */
export async function playTrip(page: Page, key: (i: number) => string) {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "dice"; i++) {
    await tap(page, 90, 100);
    await page.waitForTimeout(150);
  }
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(key(i));
  }
  return stage;
}

/** Taps on the scale count only after its guard, then the first tap jumps to the verdict and the next continues. */
export async function skipScale(page: Page) {
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await page.waitForTimeout(850);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 6000 });
  await tap(page, 90, 200);
  await expect(stage).not.toHaveAttribute("data-scene", "scale");
  if ((await stage.getAttribute("data-scene")) === "floor") await page.waitForTimeout(300);
}

/** The second player sees their own results first; the main button opens the comparison. */
export async function openComparison(page: Page, tapAt: (x: number, y: number) => Promise<unknown> = (x, y) => tap(page, x, y)) {
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "results", { timeout: 15000 });
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  await stage.screenshot({ path: "playtest/second-player-results.png" });
  await tapAt(90, 285);
  await expect(stage).toHaveAttribute("data-scene", "headToHead");
}
