import { expect, test } from "@playwright/test";
import { encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { computeLayout } from "../src/stage";

// In-app browsers: no share menu, no clipboard, storage that may vanish, and a swipe down that can scroll or close the page.
const APPS = {
  instagram: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.0.40.92",
  tiktok: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_33.8.0 BytedanceWebview/d8a21c6",
};

for (const [app, userAgent] of Object.entries(APPS)) {
  test(`${app} in-app browser: a shared link opens, plays by swipes without scrolling, and the code still reaches the player`, async ({ browser }) => {
    test.setTimeout(60000);
    const W = 390;
    const H = 664;
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, userAgent, hasTouch: true, isMobile: true });
    await ctx.addInitScript(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
      Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
      document.execCommand = () => false;
    });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const code = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 77 });
    await page.goto(`/#${code}`);
    const stage = page.locator("#stage");
    await expect(stage).toHaveAttribute("data-scene", "hint");
    const l = computeLayout(W, H, 1);
    const at = (sx: number, sy: number) => ({ x: l.left + sx * l.scale, y: l.top + sy * l.scale });
    const swipe = async (dx: number, dy: number) => {
      const a = at(90, 110);
      const cdp = await ctx.newCDPSession(page).catch(() => null);
      if (cdp) {
        const pts = (x: number, y: number) => [{ x, y }];
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts(a.x, a.y) });
        for (let k = 1; k <= 6; k++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pts(a.x + (dx * k) / 6, a.y + (dy * k) / 6) });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await page.mouse.move(a.x, a.y);
        await page.mouse.down();
        await page.mouse.move(a.x + dx, a.y + dy, { steps: 6 });
        await page.mouse.up();
      }
    };
    await page.touchscreen.tap(at(90, 200).x, at(90, 200).y);
    await expect(stage).toHaveAttribute("data-scene", "play");
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(300);
      await swipe([120, 0, -120][i % 3], [0, 160, 0][i % 3]);
    }
    await expect(stage).toHaveAttribute("data-scene", "results");
    const acts = (await stage.getAttribute("data-actions"))!.split(",");
    expect(acts.filter((a) => a === "PACK").length).toBeGreaterThanOrEqual(3);
    expect(acts.filter((a) => a === "THROW").length).toBeGreaterThanOrEqual(3);
    expect(await stage.getAttribute("data-timeouts")).toBe("0");
    expect(await page.evaluate(() => [window.scrollX, window.scrollY, document.scrollingElement?.scrollTop ?? 0])).toEqual([0, 0, 0]);
    await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
    const send = at(90, 285);
    await page.touchscreen.tap(send.x, send.y);
    await expect(stage).toHaveAttribute("data-share-outcome", "failed");
    await expect(stage).toHaveAttribute("data-toast", new RegExp(`^Code: ${code}`));
    await stage.screenshot({ path: `playtest/in-app-${app}.png` });
    expect(errors).toEqual([]);
  });
}
