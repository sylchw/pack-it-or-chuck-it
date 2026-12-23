import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });

test("font sheet renders", async ({ page }) => {
  await page.goto("/?font");
  await expect(page.locator("#stage")).toBeVisible();
  await page.locator("#stage").screenshot({ path: "playtest/font-sheet.png" });
});
