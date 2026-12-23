import { type Browser, expect, test } from "@playwright/test";
import { floorCell } from "../src/scenes/floor";
import { computeLayout } from "../src/stage";

async function device(browser: Browser, width: number, height: number, touch = false) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {
    const w = window as unknown as { __shared: ShareData[] };
    w.__shared = [];
    Object.defineProperty(navigator, "share", { value: async (d: ShareData) => void w.__shared.push(d), configurable: true });
  });
  const page = await ctx.newPage();
  const l = computeLayout(width, height, 1);
  const at = (sx: number, sy: number) => ({ x: l.left + sx * l.scale, y: l.top + sy * l.scale });
  return {
    page,
    stage: page.locator("#stage"),
    tap: async (sx: number, sy: number) => {
      const p = at(sx, sy);
      if (touch) await page.touchscreen.tap(p.x, p.y);
      else await page.mouse.click(p.x, p.y);
    },
    swipe: async (dx: number, dy: number) => {
      const p = at(90, 110);
      if (touch) {
        const cdp = await page.context().newCDPSession(page);
        const pt = (x: number, y: number) => [{ x, y, id: 1 }];
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(p.x, p.y) });
        for (let i = 1; i <= 4; i++)
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(p.x + (dx * l.scale * i) / 4, p.y + (dy * l.scale * i) / 4) });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await page.mouse.move(p.x, p.y);
        await page.mouse.down();
        await page.mouse.move(p.x + dx * l.scale, p.y + dy * l.scale, { steps: 5 });
        await page.mouse.up();
      }
    },
  };
}

type Dev = Awaited<ReturnType<typeof device>>;

async function playTripBy(d: Dev, gap = 700, second = false) {
  const moves: [number, number][] = second ? [[0, 50], [50, 0], [-50, 0]] : [
    [50, 0],
    [-50, 0],
    [0, 50],
  ];
  await expect(d.stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  for (let i = 0; i < 20; i++) {
    await d.page.waitForTimeout(gap);
    if ((await d.stage.getAttribute("data-scene")) !== "play") break;
    const [dx, dy] = moves[i % 3];
    await d.swipe(dx, dy);
  }
  await expect(d.stage).toHaveAttribute("data-scene", "scale", { timeout: 10000 });
  await expect(d.stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 6000 });
  await d.page.waitForTimeout(800);
  await d.tap(90, 200);
  for (let slot = 0; slot < 20 && (await d.stage.getAttribute("data-scene")) === "floor"; slot++) {
    const c = floorCell(slot);
    await d.page.waitForTimeout(400);
    await d.tap(c.x + 20, c.y + 18);
  }
}

test("a second player on a 360 px phone goes from the link to the head-to-head in under 3 minutes, by touch", async ({ browser }) => {
  test.setTimeout(240000);
  const first = await device(browser, 1440, 900);
  await first.page.goto("/");
  await first.tap(90, 236);
  await first.tap(90, 134);
  await first.tap(90, 200);
  await playTripBy(first, 400);
  await expect(first.stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  await first.tap(90, 284);
  await expect(first.stage).toHaveAttribute("data-share-outcome", "shared");
  const link = await first.page.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared.at(-1)!.url!);

  const second = await device(browser, 360, 740, true);
  const t0 = Date.now();
  await second.page.goto(link);
  await expect(second.stage).toHaveAttribute("data-scene", "pick");
  await second.page.waitForTimeout(1500);
  await second.tap(90, 170);
  await expect(second.stage).toHaveAttribute("data-scene", "hint");
  await second.page.waitForTimeout(2000);
  await second.tap(90, 200);
  await playTripBy(second, 700, true);
  await expect(second.stage).toHaveAttribute("data-scene", "headToHead", { timeout: 10000 });
  const seconds = (Date.now() - t0) / 1000;
  console.log(`Link to head-to-head: ${seconds.toFixed(0)} s`);
  expect(seconds).toBeLessThan(180);
  await second.stage.screenshot({ path: "playtest/launch-360-head-to-head.png" });
});

for (const [w, h] of [
  [360, 640],
  [1440, 900],
]) {
  test(`plays fully by mouse at ${w}x${h}`, async ({ browser }) => {
    test.setTimeout(120000);
    const d = await device(browser, w, h);
    await d.page.goto("/");
    await d.tap(90, 236);
    await d.tap(90, 134);
    await d.tap(90, 200);
    await playTripBy(d, 400);
    await expect(d.stage).toHaveAttribute("data-scene", "results");
    await expect(d.stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
    await d.stage.screenshot({ path: `playtest/launch-${w}-results.png` });
  });
}

