import { type Browser, expect, test } from "@playwright/test";
import { encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { todaySeed } from "../src/rules/today";
import { H, tap, W } from "./helpers";

async function phone(browser: Browser, timezoneId: string) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, timezoneId })).newPage();
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 48, 258);
  await expect(stage).toHaveAttribute("data-scene", "pick");
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  return { page, stage };
}

test("today's trip is the same for two phones in different time zones", async ({ browser }) => {
  const sydney = await phone(browser, "Australia/Sydney");
  const london = await phone(browser, "Europe/London");
  const code = await sydney.stage.getAttribute("data-scenario-code");
  expect(await london.stage.getAttribute("data-scenario-code")).toBe(code);
  expect(await london.stage.getAttribute("data-deck")).toBe(await sydney.stage.getAttribute("data-deck"));
  const now = Date.now();
  const expected = [now - 5000, now + 5000].map((t) => encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed: todaySeed(t) }));
  expect(expected).toContain(code);
  await sydney.page.waitForTimeout(1900);
  await sydney.stage.screenshot({ path: "playtest/todays-trip.png" });
});
