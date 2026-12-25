import { expect, test } from "@playwright/test";
import { SCALE_TAP_GUARD_MS } from "../src/scenes/scale";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

async function toLastItem(page: import("@playwright/test").Page) {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  }
  return stage;
}

test("swiping on after the last item does not skip the scale", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await toLastItem(page);
  await expect(stage).toHaveAttribute("data-scene", "scale");
  const keys = ["ArrowRight", "ArrowLeft", "ArrowDown"];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press(keys[i % 3]);
    await page.waitForTimeout(150);
    if ((await stage.getAttribute("data-scale-phase")) === "verdict") break;
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 6000 });
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press(keys[i % 3]);
    await page.waitForTimeout(150);
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );
  expect(lines.some((l) => /^\d+\.\d kg$/.test(l))).toBe(true);
  expect(lines.some((l) => /OVER|UNDER|\d+ bags, (LIGHT|HEAVY|BACK-BREAKER)/.test(l))).toBe(true);
  await stage.screenshot({ path: "playtest/scale-after-swipes.png" });
});

test("taps in the first 0.8 s are ignored, a later tap still skips to the verdict", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await toLastItem(page);
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await tap(page, 90, 200);
  await page.waitForTimeout(100);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scale-phase", "climb");
  await page.waitForTimeout(SCALE_TAP_GUARD_MS);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 500 });
});
