import { type Browser, expect, type Page, test } from "@playwright/test";
import { encodeResult, encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { computeLayout } from "../src/stage";

const W = 360;
const H = 640;

async function open(browser: Browser, touch: boolean) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  const l = computeLayout(W, H, 1);
  const tap = async (sx: number, sy: number) => {
    const x = l.left + sx * l.scale;
    const y = l.top + sy * l.scale;
    if (touch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  };
  return { page, tap, stage: page.locator("#stage") };
}

async function movingDay(page: Page) {
  await page.goto("/?seed=12");
  const stage = page.locator("#stage");
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  }
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 10000 });
}

for (const touch of [true, false]) {
  test(`Home on results reaches Passport and Today's trip by ${touch ? "touch" : "mouse"}`, async ({ browser }) => {
    test.setTimeout(60000);
    const { page, tap, stage } = await open(browser, touch);
    await movingDay(page);
    await stage.screenshot({ path: `playtest/home-results-${touch ? "touch" : "mouse"}.png` });
    await tap(162, 305);
    await expect(stage).toHaveAttribute("data-scene", "title");
    await tap(90, 278);
    await expect(stage).toHaveAttribute("data-scene", "passport");
    await tap(90, 310);
    await expect(stage).toHaveAttribute("data-scene", "title");
    await tap(48, 258);
    await expect(stage).toHaveAttribute("data-scene", "dice");
  });
}

test("Home on results by keyboard", async ({ browser }) => {
  test.setTimeout(60000);
  const { page, stage } = await open(browser, false);
  await movingDay(page);
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-scene", "title");
  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-scene", "passport");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-clue", /^dest_/);
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-clue", "");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-scene", "title");
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-scene", "dice");
});

test("Home on the head-to-head by touch", async ({ browser }) => {
  const { page, tap, stage } = await open(browser, true);
  const sc = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 12 });
  const a = encodeResult(sc, { player: "first", actions: [0, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 0], bonuses: 0 });
  const b = encodeResult(sc, { player: "second", actions: [2, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 2], bonuses: 0 });
  await page.goto(`/#${sc}-${a}-${b}`);
  await expect(stage).toHaveAttribute("data-scene", "headToHead");
  await stage.screenshot({ path: "playtest/home-h2h.png" });
  await tap(162, 307);
  await expect(stage).toHaveAttribute("data-scene", "title");
  await tap(90, 278);
  await expect(stage).toHaveAttribute("data-scene", "passport");
});
