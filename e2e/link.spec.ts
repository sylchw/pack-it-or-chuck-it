import { expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);

type Log = { on: boolean; lines: { text: string; scale: number }[] };

async function play(page: Page, keys: string[]) {
  for (const k of keys) {
    await page.waitForTimeout(280);
    await page.keyboard.press(k);
  }
}

const twelve = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowDown"];

test("opening a partner's link: pick, hint, the same scenario, and their result stays hidden", async ({ browser }) => {
  test.setTimeout(60000);
  const first = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  await first.goto("/?seed=4242");
  await play(first, twelve);
  const stage1 = first.locator("#stage");
  await expect(stage1).toHaveAttribute("data-scene", "results");
  await expect(stage1).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  const link = (await stage1.getAttribute("data-link"))!;
  const deck1 = await stage1.getAttribute("data-deck");
  expect(link).toMatch(/^#[0-9A-Z]{7}-[0-9A-Z]{10}$/);

  const second = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  await second.goto(`/${link}`);
  const stage2 = second.locator("#stage");
  await expect(stage2).toHaveAttribute("data-scene", "pick");
  await second.evaluate(() => {
    const t = (window as unknown as { __textLog: Log }).__textLog;
    t.lines = [];
    t.on = true;
  });
  await second.waitForTimeout(100);
  await second.locator("#stage").screenshot({ path: "playtest/link-pick.png" });
  await tap(second, 90, 170);
  await expect(stage2).toHaveAttribute("data-scene", "hint");
  await second.locator("#stage").screenshot({ path: "playtest/link-hint.png" });
  await tap(second, 90, 200);
  await expect(stage2).toHaveAttribute("data-scene", "play");
  expect(await stage2.getAttribute("data-deck")).toBe(deck1);

  await play(second, twelve.slice(0, 11));
  const before = await second.evaluate(() => {
    const t = (window as unknown as { __textLog: Log }).__textLog;
    t.on = false;
    return t.lines;
  });
  const texts = before.map((x) => x.text).join(" ");
  expect(texts).toContain("Your partner has played.");
  expect(texts).toContain("locked until you finish.");
  for (const x of before) {
    expect(/^-?\d+$/.test(x.text), `a bare number "${x.text}" was on screen`).toBe(false);
    expect(x.text).not.toMatch(/THE GAP|HIM \d|HER \d|% like/);
  }
  await play(second, twelve.slice(11));
  await expect(stage2).not.toHaveAttribute("data-scene", "play");
});

test("a returning player skips the hint, and a bad link explains itself", async ({ page }) => {
  await page.goto("/?seed=5");
  await play(page, ["ArrowRight"]);
  const code = await page.locator("#stage").getAttribute("data-scenario-code");
  await page.goto(`/#${code}`);
  await page.reload();
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "pick");
  await tap(page, 90, 134);
  await expect(stage).toHaveAttribute("data-scene", "play");

  const bad = code!.slice(0, 6) + (code![6] === "Z" ? "Y" : "Z");
  await page.goto(`/#${bad}`);
  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "message");
});

test("the second player sees the head-to-head and flips the arguments one at a time", async ({ browser }) => {
  test.setTimeout(60000);
  const first = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  await first.goto("/");
  await tap(first, 90, 208);
  await tap(first, 90, 134);
  await play(first, Array(12).fill("ArrowRight"));
  await expect(first.locator("#stage")).toHaveAttribute("data-scene", "results");
  await expect(first.locator("#stage")).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  const link = (await first.locator("#stage").getAttribute("data-link"))!;

  const second = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  await second.goto(`/${link}`);
  const stage = second.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "pick");
  await tap(second, 90, 170);
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await tap(second, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play");
  await play(second, Array(12).fill("ArrowLeft"));
  await expect(stage).toHaveAttribute("data-scene", "headToHead");
  await expect(stage).toHaveAttribute("data-labels", "HIM,HER");
  await expect(stage).toHaveAttribute("data-arguments", "5");
  await stage.screenshot({ path: "playtest/h2h-closed.png" });
  for (let i = 1; i <= 5; i++) {
    await tap(second, 90, 140);
    await expect(stage).toHaveAttribute("data-flipped", String(i));
  }
  await stage.screenshot({ path: "playtest/h2h-open.png" });
  expect(Number(await stage.getAttribute("data-couple-gap"))).toBeGreaterThan(50);
});

test("the first player opens the link sent back and sees the same head-to-head without replaying", async ({ browser }) => {
  test.setTimeout(60000);
  const firstCtx = await browser.newContext({ viewport: { width: W, height: H } });
  const first = await firstCtx.newPage();
  await first.goto("/");
  await tap(first, 90, 208);
  await tap(first, 90, 170);
  await play(first, twelve);
  await expect(first.locator("#stage")).toHaveAttribute("data-scene", "results");
  await expect(first.locator("#stage")).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  const link = (await first.locator("#stage").getAttribute("data-link"))!;

  const second = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  await second.goto(`/${link}`);
  const s2 = second.locator("#stage");
  await expect(s2).toHaveAttribute("data-scene", "pick");
  await tap(second, 90, 134);
  await expect(s2).toHaveAttribute("data-scene", "hint");
  await tap(second, 90, 200);
  await play(second, [...twelve].reverse());
  await expect(s2).toHaveAttribute("data-scene", "headToHead");
  const back = (await s2.getAttribute("data-link"))!;
  expect(back).toMatch(/^#[0-9A-Z]{7}-[0-9A-Z]{10}-[0-9A-Z]{10}$/);
  const want = {
    gap: await s2.getAttribute("data-couple-gap"),
    labels: await s2.getAttribute("data-labels"),
    args: await s2.getAttribute("data-arguments"),
  };

  const again = await firstCtx.newPage();
  await again.goto(`/${back}`);
  const s1 = again.locator("#stage");
  await expect(s1).toHaveAttribute("data-scene", "headToHead");
  expect(await s1.getAttribute("data-couple-gap")).toBe(want.gap);
  expect(await s1.getAttribute("data-labels")).toBe(want.labels);
  expect(await s1.getAttribute("data-arguments")).toBe(want.args);
  expect(want.labels).toBe("HER,HIM");
  await s1.screenshot({ path: "playtest/h2h-sent-back.png" });
});
