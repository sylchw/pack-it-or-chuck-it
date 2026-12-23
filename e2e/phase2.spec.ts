import { type Browser, expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";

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
    if (!r.url().startsWith("http://127.0.0.1:5173/")) errors.push(`outside request: ${r.url()}`);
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

const his = ["ArrowRight", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowLeft"];
const hers = ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowRight"];

test("two players: link to head-to-head and back", async ({ browser }) => {
  test.setTimeout(90000);
  const him = await device(browser, 1440, 900);
  const her = await device(browser, 390, 844);

  await him.page.goto("/");
  await him.tap(90, 208);
  await him.tap(90, 134);
  await him.play(his);
  await expect(him.stage).toHaveAttribute("data-scene", "results");
  await expect(him.stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  await him.stage.screenshot({ path: "playtest/phase2-1-him-results.png" });
  await him.tap(90, 284);
  await expect(him.stage).toHaveAttribute("data-share-outcome", "shared");
  const sent = await him.lastShared();
  expect(sent).toMatch(/^http:\/\/127\.0\.0\.1:5173\/#[0-9A-Z]{7}-[0-9A-Z]{10}$/);

  await her.page.goto(sent);
  await expect(her.stage).toHaveAttribute("data-scene", "pick");
  await startLog(her.page);
  await her.stage.screenshot({ path: "playtest/phase2-2-her-pick.png" });
  await her.tap(90, 170);
  await expect(her.stage).toHaveAttribute("data-scene", "hint");
  await her.tap(90, 200);
  await expect(her.stage).toHaveAttribute("data-scene", "play");
  await her.play(hers.slice(0, 11));
  const seen = await stopLog(her.page);
  expect(seen.join(" ")).toContain("Your partner has played.");
  for (const t of seen) expect(t).not.toMatch(/^-?\d+$|THE GAP|COUPLE GAP|% like/);
  await her.play(hers.slice(11));
  await expect(her.stage).toHaveAttribute("data-scene", "headToHead");
  await expect(her.stage).toHaveAttribute("data-labels", "HIM,HER");
  const args = Number(await her.stage.getAttribute("data-arguments"));
  expect(args).toBeGreaterThan(0);
  for (let i = 1; i <= args; i++) {
    await her.tap(90, 140);
    await expect(her.stage).toHaveAttribute("data-flipped", String(i));
  }
  await her.stage.screenshot({ path: "playtest/phase2-3-her-head-to-head.png" });
  const gap = await her.stage.getAttribute("data-couple-gap");
  await her.tap(90, 286);
  await expect(her.stage).toHaveAttribute("data-share-outcome", "shared");
  const back = await her.lastShared();
  expect(back).toMatch(/^http:\/\/127\.0\.0\.1:5173\/#[0-9A-Z]{7}-[0-9A-Z]{10}-[0-9A-Z]{10}$/);

  const himAgain = await him.ctx.newPage();
  await himAgain.goto(back);
  const s = himAgain.locator("#stage");
  await expect(s).toHaveAttribute("data-scene", "headToHead");
  expect(await s.getAttribute("data-couple-gap")).toBe(gap);
  expect(await s.getAttribute("data-labels")).toBe("HIM,HER");
  expect(await s.getAttribute("data-arguments")).toBe(String(args));
  await s.screenshot({ path: "playtest/phase2-4-him-head-to-head.png" });

  expect(him.errors).toEqual([]);
  expect(her.errors).toEqual([]);
});
