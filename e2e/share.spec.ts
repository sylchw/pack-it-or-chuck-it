import { expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";
import { ORIGIN } from "./origin";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);

async function finishRun(page: Page) {
  await page.goto("/?seed=31");
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  }
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  return stage;
}

test("Send to partner uses the share menu where it exists", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __shared: ShareData[] };
    w.__shared = [];
    Object.defineProperty(navigator, "share", { value: async (d: ShareData) => void w.__shared.push(d), configurable: true });
  });
  const stage = await finishRun(page);
  const code = (await stage.getAttribute("data-scenario-code"))!;
  const link = (await stage.getAttribute("data-link"))!;
  await tap(page, 90, 284);
  await expect(stage).toHaveAttribute("data-share-outcome", "shared");
  const shared = await page.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared);
  expect(shared).toHaveLength(1);
  expect(shared[0].url).toBe(`${ORIGIN}/${link}`);
  expect(shared[0].text).toContain(code);
});

test("Send to partner copies the link when there is no share menu, and the code is always visible", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __copied: string[] };
    w.__copied = [];
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t: string) => void w.__copied.push(t) }, configurable: true });
  });
  const stage = await finishRun(page);
  const code = (await stage.getAttribute("data-scenario-code"))!;
  const link = (await stage.getAttribute("data-link"))!;
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text)))));
      }),
  );
  expect(lines).toContain(code);
  expect(code).toHaveLength(7);
  await tap(page, 90, 284);
  await expect(stage).toHaveAttribute("data-share-outcome", "copied");
  await expect(stage).toHaveAttribute("data-toast", "Link copied. Send it!");
  expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)).toEqual([`${ORIGIN}/${link}`]);
  await stage.screenshot({ path: "playtest/send-copied.png" });
});
