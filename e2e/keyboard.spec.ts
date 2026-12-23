import { expect, type Page, test } from "@playwright/test";
import { W, H } from "./helpers";

test.use({ viewport: { width: W, height: H }, reducedMotion: "reduce" });

async function press(page: Page, key: string, times = 1) {
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    await page.waitForTimeout(120);
  }
}

test("the whole game can be played with the keyboard only", async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "title");
  await press(page, "Tab");
  await page.waitForTimeout(100);
  await stage.screenshot({ path: "playtest/keyboard-title.png" });
  await press(page, "Enter");
  await expect(stage).toHaveAttribute("data-scene", "pick");
  await press(page, "Tab");
  await press(page, "Enter");
  await expect(stage).toHaveAttribute("data-scene", "play");
  const keys = ["ArrowRight", "ArrowLeft", "ArrowDown"];
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(300);
    await page.keyboard.press(keys[i % 3]);
  }
  await expect(stage).toHaveAttribute("data-scene", "results");
  await press(page, "Enter");
  await expect(stage).toHaveAttribute("data-reveal", "done");
  await press(page, "Tab", 2);
  await expect(stage).toHaveAttribute("data-focus", "1");
  await press(page, "Enter");
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 5000 });
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(300);
    await page.keyboard.press(keys[(i + 1) % 3]);
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await page.waitForTimeout(850);
  await press(page, "Enter");
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict");
  await press(page, "Enter");
  await page.waitForTimeout(300);
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "floor"; i++) {
    await press(page, "Tab");
    await press(page, "Enter");
  }
  await expect(stage).toHaveAttribute("data-scene", "results");
  await press(page, "Enter");
  await expect(stage).toHaveAttribute("data-reveal", "done");
  await press(page, "Tab");
  await stage.screenshot({ path: "playtest/keyboard-results.png" });
  expect(errors).toEqual([]);
});
