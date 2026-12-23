import { expect, type Page, test } from "@playwright/test";
import { computeLayout } from "../src/stage";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);

async function screenText(page: Page): Promise<string> {
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text)))));
      }),
  );
  return lines.join(" ");
}

test("a first-time visitor reaches the dice without playing Moving Day", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "title");
  await tap(page, 90, 236);
  await expect(stage).toHaveAttribute("data-scene", "pick");
  await tap(page, 90, 134);
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await page.waitForTimeout(400);
  await stage.screenshot({ path: "playtest/dice-rolling.png" });
  await page.waitForTimeout(1700);
  const text = await screenText(page);
  expect(text).toMatch(/ for .* with a (7|20|30) kg bag\./);
  await stage.screenshot({ path: "playtest/dice-landed.png" });
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play");
  expect((await stage.getAttribute("data-deck"))!.split(",")).toHaveLength(20);
  await stage.screenshot({ path: "playtest/trip-first-item.png" });
});

test("there is no way to choose or reroll: tapping only skips the tumble, and the code fixes the roll", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  const trip = await stage.getAttribute("data-trip");
  const code = await stage.getAttribute("data-scenario-code");
  for (const y of [70, 130, 190, 250]) {
    await tap(page, 90, y);
    await page.waitForTimeout(120);
  }
  await expect(stage).toHaveAttribute("data-scene", "play");
  expect(await stage.getAttribute("data-trip")).toBe(trip);

  await page.goto(`/#${code}`);
  await page.reload();
  await tap(page, 90, 134);
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  expect(await stage.getAttribute("data-trip")).toBe(trip);
});

test("the Moving Day Skip button goes to the dice", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 208);
  await tap(page, 90, 134);
  await expect(stage).toHaveAttribute("data-scene", "play");
  await tap(page, 160, 44);
  await expect(stage).toHaveAttribute("data-scene", "hint");
});
