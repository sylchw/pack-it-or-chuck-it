import { readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { decodePng } from "./png";
import { H, tap, W } from "./helpers";
import { HOST } from "./origin";

test.use({ viewport: { width: W, height: H } });

test("Save card downloads a 1080x1920 picture of the result", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/?seed=21");
  const stage = page.locator("#stage");
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  }
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 10000 });
  const download = page.waitForEvent("download");
  await tap(page, 132, 305);
  const file = await download;
  const path = "playtest/share-card.png";
  await file.saveAs(path);
  const png = decodePng(readFileSync(path));
  expect([png.width, png.height]).toEqual([1080, 1920]);
  const view = JSON.parse((await stage.getAttribute("data-card-view"))!);
  expect(view.address).toBe(HOST);
  expect(view.argument.length).toBeGreaterThan(0);
  await expect(stage).toHaveAttribute("data-card-outcome", "downloaded");
  writeFileSync("playtest/share-card-view.json", JSON.stringify(view, null, 1));
});
