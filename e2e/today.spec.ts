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
  await expect(stage).toHaveAttribute("data-scene", "hint");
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

test("today's trip is labelled with the date, its first result is saved, and it clears at midnight in Singapore", async ({ browser }) => {
  test.setTimeout(90000);
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-25T10:00:00+08:00") });
  const stage = page.locator("#stage");
  const text = () =>
    page.evaluate(
      () =>
        new Promise<string>((r) => {
          const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
          t.lines = [];
          t.on = true;
          requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text).join(" | "))));
        }),
    );
  await page.goto("/");
  await expect(stage).toHaveAttribute("data-scene", "title");
  expect(await text()).toContain("Today's trip");
  await tap(page, 48, 258);
  if ((await stage.getAttribute("data-scene")) === "hint") await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  const dice = await text();
  expect(dice).toContain("TODAY'S TRIP");
  expect(dice).toContain("25 Dec");
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "play"; i++) {
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(250);
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await tap(page, 90, 200);
  await page.waitForTimeout(900);
  await tap(page, 90, 200);
  await page.waitForTimeout(300);
  await tap(page, 90, 200);
  if ((await stage.getAttribute("data-scene")) === "floor") {
    await page.clock.runFor(12000);
  }
  await expect(stage).toHaveAttribute("data-scene", "results", { timeout: 15000 });
  await page.clock.runFor(1000);
  expect(await text()).toContain("Today's trip, 25 Dec");
  await stage.screenshot({ path: "playtest/todays-results.png" });

  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "title");
  expect(await text()).toContain("Today: packed");
  await stage.screenshot({ path: "playtest/todays-title.png" });

  await page.clock.setFixedTime(new Date("2026-12-26T00:00:30+08:00"));
  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "title");
  const after = await text();
  expect(after).toContain("Today's trip");
  expect(after).not.toContain("Today: packed");
});
