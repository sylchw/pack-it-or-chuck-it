import { expect, test } from "@playwright/test";

test("dev page shows the game name", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#app")).toHaveText("Pack It or Chuck It");
});
