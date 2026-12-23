import { expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true });

const layout = computeLayout(W, H, 1);
const at = (sx: number, sy: number) => ({ x: layout.left + (sx * layout.scale), y: layout.top + (sy * layout.scale) });
const stage = (page: Page) => page.locator("#stage");

async function expectAction(page: Page, text: string) {
  await expect(stage(page)).toHaveAttribute("data-last-action", text);
  await page.waitForTimeout(300);
}

const moves: [string, number, number][] = [
  ["PACK", 60, 0],
  ["KEEP", 0, 60],
  ["THROW", -60, 0],
];

test.beforeEach(async ({ page }) => {
  await page.goto("/?controls");
  await page.waitForTimeout(300);
});

test("arrow keys", async ({ page }) => {
  for (const [key, action] of [["ArrowRight", "PACK"], ["ArrowDown", "KEEP"], ["ArrowLeft", "THROW"]]) {
    await page.keyboard.press(key);
    await expectAction(page, `${action} key`);
  }
});

test("mouse drag", async ({ page }) => {
  for (const [action, dx, dy] of moves) {
    const p = at(90, 150);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.mouse.move(p.x + dx * layout.scale * 0.5, p.y + dy * layout.scale * 0.5, { steps: 4 });
    await page.mouse.move(p.x + dx * layout.scale, p.y + dy * layout.scale, { steps: 4 });
    await page.mouse.up();
    await expectAction(page, `${action} swipe`);
  }
});

test("touch swipe", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  for (const [action, dx, dy] of moves) {
    const p = at(90, 150);
    const point = (x: number, y: number) => [{ x, y, id: 1 }];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: point(p.x, p.y) });
    for (let i = 1; i <= 5; i++)
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: point(p.x + (dx * layout.scale * i) / 5, p.y + (dy * layout.scale * i) / 5),
      });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expectAction(page, `${action} swipe`);
  }
});

test("buttons", async ({ page }) => {
  for (const [action, sx] of [["PACK", 148], ["KEEP", 90], ["THROW", 32]] as const) {
    const p = at(sx, 304);
    await page.mouse.click(p.x, p.y);
    await expectAction(page, `${action} button`);
  }
});

test("250 ms guard drops a double swipe", async ({ page }) => {
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect(stage(page)).toHaveAttribute("data-last-action", "PACK key");
  await page.waitForTimeout(100);
  await expect(stage(page)).toHaveAttribute("data-accepted", "1");
});
