import { type Browser, expect, type Page, test } from "@playwright/test";
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { loadContent } from "../src/content/load";
import { decodeScenario, encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { dealTrip } from "../src/rules/deal";
import { floorCell } from "../src/scenes/floor";
import { H, tap, W } from "./helpers";
import { ORIGIN } from "./origin";

const content = loadContent(`${process.cwd()}/packs`);
const SEEDS = [11, 4242, 777777, 0x2bcdef, 31337];

async function freshPage(browser: Browser, shared: ShareData[] = []) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  await ctx.addInitScript(() => {
    const w = window as unknown as { __shared: ShareData[] };
    w.__shared = [];
    Object.defineProperty(navigator, "share", { value: async (d: ShareData) => void w.__shared.push(d), configurable: true });
  });
  void shared;
  return ctx.newPage();
}

async function through(page: Page, keys: (i: number) => string, name: string) {
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await page.waitForTimeout(500);
  await stage.screenshot({ path: `playtest/phase3-${name}-1-dice.png` });
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "dice"; i++) {
    await tap(page, 90, 100);
    await page.waitForTimeout(150);
  }
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(keys(i));
    if (i === 10) await stage.screenshot({ path: `playtest/phase3-${name}-2-trip.png` });
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 6000 });
  await page.waitForTimeout(700);
  await stage.screenshot({ path: `playtest/phase3-${name}-3-scale.png` });
  await tap(page, 90, 200);
  if ((await stage.getAttribute("data-weigh-in"))!.startsWith("over")) {
    await expect(stage).toHaveAttribute("data-scene", "floor");
    await page.waitForTimeout(300);
    for (let slot = 0; slot < 20 && (await stage.getAttribute("data-scene")) === "floor"; slot++) {
      const c = floorCell(slot);
      await tap(page, c.x + 20, c.y + 18);
      await page.waitForTimeout(150);
    }
  }
  await expect(stage).not.toHaveAttribute("data-scene", /floor|scale/, { timeout: 12000 });
}

test.use({ viewport: { width: W, height: H } });

test("the same codes deal the same 20 items in the same order in this browser", async ({ page, browserName }) => {
  const seen: Record<string, string> = {};
  for (const seed of SEEDS) {
    const code = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed });
    await page.goto(`/#${code}`);
    await page.reload();
    await tap(page, 90, 134);
    const stage = page.locator("#stage");
    if ((await stage.getAttribute("data-scene")) === "hint") await tap(page, 90, 200);
    await expect(stage).toHaveAttribute("data-scene", "dice");
    const deck = (await stage.getAttribute("data-deck"))!;
    expect(deck).toBe(dealTrip(seed, content.core, content.packs.singapore).items.map((i) => i.id).join(","));
    seen[code] = `${await stage.getAttribute("data-trip")}|${deck}`;
  }
  mkdirSync("playtest", { recursive: true });
  writeFileSync(`playtest/deals-${browserName}.json`, JSON.stringify(seen, null, 1));
  const other = `playtest/deals-${browserName === "webkit" ? "chromium" : "webkit"}.json`;
  if (existsSync(other)) {
    const theirs = JSON.parse(readFileSync(other, "utf8")) as Record<string, string>;
    for (const code of Object.keys(seen)) if (code in theirs) expect(theirs[code], code).toBe(seen[code]);
  }
});

test("roll, scale, floor, results and head-to-head", async ({ browser }) => {
  test.setTimeout(120000);
  const first = await freshPage(browser);
  await first.goto("/");
  await tap(first, 90, 236);
  await tap(first, 90, 134);
  await tap(first, 90, 200);
  await through(first, () => "ArrowRight", "first");
  const s1 = first.locator("#stage");
  await expect(s1).toHaveAttribute("data-scene", "results");
  await expect(s1).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  await s1.screenshot({ path: "playtest/phase3-first-4-results.png" });
  await tap(first, 90, 284);
  await expect(s1).toHaveAttribute("data-share-outcome", "shared");
  const link = await first.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared.at(-1)!.url!);
  const trip = await s1.getAttribute("data-trip");

  const second = await freshPage(browser);
  await second.goto(link);
  const s2 = second.locator("#stage");
  await expect(s2).toHaveAttribute("data-scene", "hint");
  await tap(second, 90, 200);
  await expect(s2).toHaveAttribute("data-trip", trip!);
  await through(second, (i) => (i % 2 ? "ArrowLeft" : "ArrowDown"), "second");
  await expect(s2).toHaveAttribute("data-scene", "headToHead");
  await expect(s2).toHaveAttribute("data-labels", "Them,You");
  await s2.screenshot({ path: "playtest/phase3-second-5-head-to-head.png" });
});

test("redesign: an adult's spicy trip, opened on a fresh phone, reaches the comparison in under 3 minutes", async ({ browser }) => {
  test.setTimeout(180000);
  const adult = { cookies: [], origins: [{ origin: ORIGIN, localStorage: [{ name: "pic.adult", value: "yes" }, { name: "pic.spicy", value: "1" }] }] };
  const share = async (ctx: Awaited<ReturnType<Browser["newContext"]>>) =>
    ctx.addInitScript(() => {
      const w = window as unknown as { __shared: ShareData[] };
      w.__shared = [];
      Object.defineProperty(navigator, "share", { value: async (d: ShareData) => void w.__shared.push(d), configurable: true });
    });
  const firstCtx = await browser.newContext({ viewport: { width: W, height: H }, storageState: adult });
  await share(firstCtx);
  const first = await firstCtx.newPage();
  await first.goto("/");
  const s1 = first.locator("#stage");
  await expect(s1).toHaveAttribute("data-scene", "title");
  await tap(first, 90, 236);
  await tap(first, 90, 200);
  const code = decodeScenario((await s1.getAttribute("data-scenario-code"))!);
  expect(code.ok && code.scenario.spicy).toBe(true);
  await through(first, () => "ArrowRight", "spicy-first");
  await expect(s1).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  expect(await s1.getAttribute("data-similarity")).toBeNull();
  await tap(first, 90, 284);
  await expect(s1).toHaveAttribute("data-share-outcome", "shared");
  const link = await first.evaluate(() => (window as unknown as { __shared: ShareData[] }).__shared.at(-1)!.url!);

  const freshCtx = await browser.newContext({ viewport: { width: W, height: H }, storageState: { cookies: [], origins: [] } });
  const second = await freshCtx.newPage();
  const t0 = Date.now();
  await second.goto(link);
  const s2 = second.locator("#stage");
  await expect(s2).toHaveAttribute("data-scene", "age");
  await tap(second, 90, 176);
  await expect(s2).toHaveAttribute("data-scene", "hint");
  await tap(second, 90, 200);
  await through(second, (i) => (i % 2 ? "ArrowLeft" : "ArrowDown"), "spicy-second");
  await expect(s2).toHaveAttribute("data-scene", "headToHead");
  const seconds = (Date.now() - t0) / 1000;
  console.log(`Fresh phone, spicy link to comparison: ${seconds.toFixed(0)} s`);
  expect(seconds).toBeLessThan(180);
  expect(Number(await s2.getAttribute("data-similarity"))).toBeGreaterThanOrEqual(0);
  await expect(s2).toHaveAttribute("data-labels", "Them,You");
  const text = await second.evaluate(
    () =>
      new Promise<string>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text).join(" "))));
      }),
  );
  expect(text).toContain("HOW ALIKE YOU PACK");
  expect(text).not.toMatch(/\b(HIM|HER|he|she|judge|score)\b/i);
  await s2.screenshot({ path: "playtest/phase3-spicy-comparison.png" });
});
