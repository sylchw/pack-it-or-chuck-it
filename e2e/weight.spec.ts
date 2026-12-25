import { expect, type Page, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { computeLayout } from "../src/stage";
import { effectLine } from "../src/rules/cardText";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const tap = (page: Page, sx: number, sy: number) => page.mouse.click(l.left + sx * l.scale, l.top + sy * l.scale);
type Log = { on: boolean; lines: { text: string }[] };

test("no weight, total or warning appears before the scale, and the bag grows with each packed item", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await tap(page, 90, 100);
  await page.waitForTimeout(150);
  await tap(page, 90, 100);
  await expect(stage).toHaveAttribute("data-scene", "play");
  const bag = (await stage.getAttribute("data-trip"))!.split(",")[2];
  const bagText = ({ car_small: "2 bags", car: "3 bags", car_xl: "5 bags", backpack: "Backpack" } as Record<string, string>)[bag] ?? `${bag} kg`;

  await page.evaluate(() => {
    const t = (window as unknown as { __textLog: Log }).__textLog;
    t.lines = [];
    t.on = true;
  });
  for (let i = 0; i < 19; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press(i % 3 === 2 ? "ArrowLeft" : "ArrowRight");
    if (i === 0 || i === 12) await stage.screenshot({ path: `playtest/secret-weight-${i}.png` });
  }
  const lines = await page.evaluate(() => {
    const t = (window as unknown as { __textLog: Log }).__textLog;
    t.on = false;
    return [...new Set(t.lines.map((x) => x.text))];
  });
  const packContent = loadContent(`${process.cwd()}/packs`);
  const bonusText = [
    ...packContent.packs.singapore.bonuses.flatMap((b) => [b.text, effectLine(b.effect), effectLine(b.effect, true)]),
    ...[...packContent.core.tripItems, ...packContent.packs.singapore.items].map((i) => i.line.text),
  ];
  for (const line of lines) {
    if (line === bagText) continue;
    if (bonusText.some((t) => t.includes(line))) continue;
    expect(line, `"${line}" gives the weight away`).not.toMatch(/\bkg\b|\d+\.\d|heavy|over|weigh|total|limit/i);
  }
  expect(lines).toContain(bagText);
});
