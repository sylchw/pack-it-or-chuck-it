import { type Browser, expect, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { dealTrip } from "../src/rules/deal";
import { H, tap, W } from "./helpers";

const content = loadContent(`${process.cwd()}/packs`);
let goldenSeed = 1;
while (!dealTrip(goldenSeed, content.core, content.packs.singapore).trip.golden) goldenSeed++;
const deal = dealTrip(goldenSeed, content.core, content.packs.singapore);
const code = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed: goldenSeed });

async function open(browser: Browser, width: number, height: number) {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  await page.goto(`/#${code}`);
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "hint");
  return { page, stage };
}

test("a golden code gives the same 4 gold items on another device", async ({ browser }) => {
  const phone = await open(browser, W, H);
  await tap(phone.page, 90, 134);
  await tap(phone.page, 90, 200);
  await expect(phone.stage).toHaveAttribute("data-scene", "dice");
  const desktop = await open(browser, 1440, 900);
  const gold = (await phone.stage.getAttribute("data-gold"))!.split(",");
  expect(gold).toHaveLength(4);
  expect(gold).toEqual(deal.items.filter((i) => i.gold).map((i) => i.id));
  const l = await desktop.page.evaluate(() => {
    const c = document.querySelector("#stage") as HTMLCanvasElement;
    const r = c.getBoundingClientRect();
    return { x: r.left, y: r.top, s: r.width / 180 };
  });
  await desktop.page.mouse.click(l.x + 90 * l.s, l.y + 134 * l.s);
  await desktop.page.mouse.click(l.x + 90 * l.s, l.y + 200 * l.s);
  await expect(desktop.stage).toHaveAttribute("data-scene", "dice");
  expect((await desktop.stage.getAttribute("data-gold"))!.split(",")).toEqual(gold);
  await phone.page.waitForTimeout(1900);
  await phone.stage.screenshot({ path: "playtest/golden-dice.png" });
});

test("a gold item shimmers and says COUNTS DOUBLE", async ({ browser }) => {
  test.setTimeout(60000);
  const { page, stage } = await open(browser, W, H);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "dice"; i++) {
    await tap(page, 90, 100);
    await page.waitForTimeout(150);
  }
  const first = deal.items.findIndex((i) => i.gold);
  for (let i = 0; i < first; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press("ArrowRight");
  }
  await page.waitForTimeout(300);
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );
  expect(lines).toContain("COUNTS DOUBLE");
  await stage.screenshot({ path: "playtest/gold-item.png" });
});
