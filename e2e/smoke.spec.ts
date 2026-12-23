import { expect, test } from "@playwright/test";

test("dev page shows the stage", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Pack It or Chuck It");
  await expect(page.locator("#stage")).toBeVisible();
});
