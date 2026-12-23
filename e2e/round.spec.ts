import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("a Moving Day run completes with swipes and time-outs", async ({ page }) => {
  test.setTimeout(30000);
  await page.goto("/?seed=1");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "play");
  await stage.screenshot({ path: "playtest/round-play.png" });
  const swipe = async (key: string) => {
    await page.waitForTimeout(300);
    await page.keyboard.press(key);
  };
  await swipe("ArrowRight");
  await swipe("ArrowDown");
  await swipe("ArrowLeft");
  await page.waitForTimeout(5200);
  await swipe("ArrowRight");
  await page.waitForTimeout(2700);
  await swipe("ArrowLeft");
  await swipe("ArrowRight");
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-actions", "PACK,KEEP,THROW,KEEP,PACK,KEEP,THROW,PACK");
  await expect(stage).toHaveAttribute("data-timeouts", "2");
  await stage.screenshot({ path: "playtest/round-results.png" });
});
