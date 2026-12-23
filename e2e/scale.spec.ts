import { expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);

export async function playTrip(page: Page, key: (i: number) => string) {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await tap(page, 90, 100);
  await page.waitForTimeout(150);
  await tap(page, 90, 100);
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(key(i));
  }
  return stage;
}

test("after the last item the bag goes on the scale, settles within 5 s and reports a result", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await playTrip(page, (i) => (i % 2 ? "ArrowLeft" : "ArrowRight"));
  await expect(stage).toHaveAttribute("data-scene", "scale");
  const t0 = Date.now();
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 6000 });
  expect(Date.now() - t0).toBeLessThanOrEqual(5000);
  const [outcome] = (await stage.getAttribute("data-weigh-in"))!.split(",");
  expect(["clear", "saved", "over"]).toContain(outcome);
  await page.waitForTimeout(800);
  await stage.screenshot({ path: `playtest/scale-${outcome}.png` });
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "results");
});

test("a tap jumps the scale to the end", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await playTrip(page, () => "ArrowRight");
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await page.waitForTimeout(300);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 500 });
  await stage.screenshot({ path: "playtest/scale-all-packed.png" });
});
