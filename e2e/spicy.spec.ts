import { expect, type Page, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { decodeScenario, encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { dealTrip } from "../src/rules/deal";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H }, storageState: { cookies: [], origins: [] } });

const YES = [90, 176] as const;
const NO = [90, 208] as const;
const SWITCH = [146, 297] as const;

const content = loadContent(`${process.cwd()}/packs`);
let seed = 1;
while (!dealTrip(seed, content.core, content.packs.singapore, true).items.some((i) => i.spicy)) seed++;
const spicyItem = dealTrip(seed, content.core, content.packs.singapore, true).items.find((i) => i.spicy)!;
const spicyCode = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed, spicy: true });

const drawn = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text)))));
      }),
  );

async function toDice(page: Page) {
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", /hint|dice|play/);
  if ((await stage.getAttribute("data-scene")) === "hint") await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", /dice|play/);
}

test("first visit asks the age, then spicy; the title switch and new dice codes follow it", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "age");
  expect(await drawn(page)).toContain("Are you 18 or older?");
  await stage.screenshot({ path: "playtest/spicy-age.png" });
  await tap(page, ...YES);
  await expect(stage).toHaveAttribute("data-scene", "spicyAsk");
  await stage.screenshot({ path: "playtest/spicy-ask.png" });
  await tap(page, ...YES);
  await expect(stage).toHaveAttribute("data-scene", "title");
  expect(await drawn(page)).toContain("Spicy: on");
  await stage.screenshot({ path: "playtest/spicy-title.png" });

  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "title");
  await tap(page, 90, 240);
  await toDice(page);
  const code = (await stage.getAttribute("data-scenario-code"))!;
  const sc = decodeScenario(code);
  expect(sc.ok && sc.scenario.spicy).toBe(true);
  const spicyIds = new Set(content.core.spicy.map((i) => i.id));
  const firstDeck = (await stage.getAttribute("data-deck"))!.split(",");
  expect(firstDeck.some((id) => spicyIds.has(id)), "the first spicy game has a spicy item").toBe(true);

  await page.goto("/");
  await expect(stage).toHaveAttribute("data-scene", "title");
  await tap(page, ...SWITCH);
  expect(await drawn(page)).toContain("Spicy: off");
  await tap(page, 90, 240);
  await toDice(page);
  const off = decodeScenario((await stage.getAttribute("data-scenario-code"))!);
  expect(off.ok && off.scenario.spicy).toBeFalsy();
});

test("answering No keeps spicy off and hides the switch", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "age");
  await tap(page, ...NO);
  await expect(stage).toHaveAttribute("data-scene", "title");
  expect((await drawn(page)).some((t) => t.startsWith("Spicy"))).toBe(false);
  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "title");
});

test("a spicy code on a fresh phone asks the age first; No turns it away", async ({ page }) => {
  await page.goto(`/#${spicyCode}`);
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "age");
  await tap(page, ...NO);
  await expect(stage).toHaveAttribute("data-scene", "message");
  expect((await drawn(page)).join(" ")).toContain("This trip has an 18+ item. Ask for a different code.");
  await stage.screenshot({ path: "playtest/spicy-refused.png" });
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "title");
});

test("a spicy code on a fresh phone plays its spicy item after Yes", async ({ page }) => {
  test.setTimeout(40000);
  await page.goto(`/#${spicyCode}`);
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "age");
  await tap(page, ...YES);
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await expect(stage).toHaveAttribute("data-deck", new RegExp(`\\b${spicyItem.id}\\b`));
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 4000 });
  for (let i = 0; i < 20 && (await stage.getAttribute("data-scene")) === "play"; i++) {
    const names = await drawn(page);
    if (names.includes(spicyItem.name)) {
      await stage.screenshot({ path: "playtest/spicy-item.png" });
      return;
    }
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
  }
  throw new Error(`never saw ${spicyItem.name}`);
});
