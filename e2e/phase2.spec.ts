import { type Browser, expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";
import { ORIGIN, ORIGIN_RE } from "./origin";
import { openComparison } from "./helpers";

type Log = { on: boolean; lines: { text: string }[] };

async function device(browser: Browser, width: number, height: number) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(() => {
    const w = window as unknown as { __shared: ShareData[] };
    w.__shared = [];
    Object.defineProperty(navigator, "share", { value: async (d: ShareData) => void w.__shared.push(d), configurable: true });
  });
  const page = await ctx.newPage();
  const l = computeLayout(width, height, 1);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (!r.url().startsWith(`${ORIGIN}/`)) errors.push(`outside request: ${r.url()}`);
  });
  return {
    ctx,
    page,
    errors,
    stage: page.locator("#stage"),
    tap: (sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale),
    play: async (keys: string[]) => {
      for (const k of keys) {
        await page.waitForTimeout(280);
        await page.keyboard.press(k);
      }
    },
    lastShared: () => page.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared.at(-1)?.url ?? ""),
  };
}

function startLog(page: Page) {
  return page.evaluate(() => {
    const t = (window as unknown as { __textLog: Log }).__textLog;
    t.lines = [];
    t.on = true;
  });
}

function stopLog(page: Page) {
  return page.evaluate(() => {
    const t = (window as unknown as { __textLog: Log }).__textLog;
    t.on = false;
    return t.lines.map((x) => x.text);
  });
}

const firstSwipes = ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowLeft"];
const secondSwipes = ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight"];

test("two players: link to head-to-head and back", async ({ browser }) => {
  test.setTimeout(90000);
  const first = await device(browser, 1440, 900);
  const second = await device(browser, 390, 844);

  await first.page.goto("/");
  await first.tap(90, 208);
  await first.tap(90, 134);
  await first.play(firstSwipes);
  await expect(first.stage).toHaveAttribute("data-scene", "results");
  await expect(first.stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  await first.stage.screenshot({ path: "playtest/phase2-1-first-results.png" });
  await first.tap(90, 284);
  await expect(first.stage).toHaveAttribute("data-share-outcome", "shared");
  const sent = await first.lastShared();
  expect(sent).toMatch(new RegExp(`^${ORIGIN_RE}/#[0-9A-Z]{7}-[0-9A-Z]{10}$`));

  await second.page.goto(sent);
  await expect(second.stage).toHaveAttribute("data-scene", "hint");
  await startLog(second.page);
  await second.stage.screenshot({ path: "playtest/phase2-2-second-hint.png" });
  await second.tap(90, 200);
  await expect(second.stage).toHaveAttribute("data-scene", "play");
  await second.play(secondSwipes.slice(0, 11));
  const seen = await stopLog(second.page);
  expect(seen.join(" ")).toContain("Your partner has played.");
  for (const t of seen) expect(t).not.toMatch(/^-?\d+$|THE GAP|COUPLE GAP|% like/);
  await second.play(secondSwipes.slice(11));
  await openComparison(second.page, (x, y) => second.tap(x, y));
  await expect(second.stage).toHaveAttribute("data-labels", "Them,You");
  const args = Number(await second.stage.getAttribute("data-arguments"));
  expect(args).toBeGreaterThan(0);
  for (let i = 1; i <= args; i++) {
    await second.tap(90, 140);
    await expect(second.stage).toHaveAttribute("data-flipped", String(i));
  }
  await second.stage.screenshot({ path: "playtest/phase2-3-second-head-to-head.png" });
  const gap = await second.stage.getAttribute("data-similarity");
  await second.tap(90, 286);
  await expect(second.stage).toHaveAttribute("data-share-outcome", "shared");
  const back = await second.lastShared();
  expect(back).toMatch(new RegExp(`^${ORIGIN_RE}/#[0-9A-Z]{7}-[0-9A-Z]{10}-[0-9A-Z]{10}$`));

  const firstAgain = await first.ctx.newPage();
  await firstAgain.goto(back);
  const s = firstAgain.locator("#stage");
  await expect(s).toHaveAttribute("data-scene", "headToHead");
  expect(await s.getAttribute("data-similarity")).toBe(gap);
  expect(await s.getAttribute("data-labels")).toBe("You,Them");
  expect(await s.getAttribute("data-arguments")).toBe(String(args));
  await s.screenshot({ path: "playtest/phase2-4-first-head-to-head.png" });

  expect(first.errors).toEqual([]);
  expect(second.errors).toEqual([]);
});
