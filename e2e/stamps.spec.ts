import { expect, type Page, test } from "@playwright/test";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

async function moving(page: Page) {
  const stage = page.locator("#stage");
  await tap(page, 90, 208);
  if ((await stage.getAttribute("data-scene")) === "pick") await tap(page, 90, 134);
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  }
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  return stage;
}

test("stamps are earned, noticed on the results screen and survive a reload", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  const stage = await moving(page);
  const fresh = (await stage.getAttribute("data-stamps-new"))!.split(",");
  expect(fresh[0]).toMatch(/^verdict_/);
  await expect(stage).toHaveAttribute("data-toast", new RegExp(`(New stamp|${fresh.length} new stamps): .*\\. ${fresh.length} of 18$`));
  await stage.screenshot({ path: "playtest/stamp-notice.png" });

  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "title");
  await tap(page, 90, 278);
  await expect(stage).toHaveAttribute("data-scene", "passport");
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );
  expect(lines).toContain(`${fresh.length} of 18`);
  expect(lines.filter((l) => l === "???")).toHaveLength(18 - fresh.length);
  await stage.screenshot({ path: "playtest/passport.png" });
});

test("the game still works with browser storage turned off", async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    const deny = () => {
      throw new DOMException("denied", "SecurityError");
    };
    Object.defineProperty(window, "localStorage", { get: deny, configurable: true });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("#stage")).toHaveAttribute("data-scene", "age");
  await tap(page, 90, 208);
  await moving(page);
  expect(errors).toEqual([]);
});
