import { expect, type Page, test } from "@playwright/test";
import { encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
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

async function openEntry(page: Page) {
  await page.goto("/");
  await tap(page, 132, 258);
  await expect(page.locator("#stage")).toHaveAttribute("data-scene", "code");
  await expect(page.locator("#code-input")).toBeFocused();
}

const codeFor = (seed: number) => encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed });
let seed = 1;
while (!/0/.test(codeFor(seed)) || !/1/.test(codeFor(seed))) seed++;
const code = codeFor(seed);

test("a typed code works in lower case with O/0 and I/1 mix-ups", async ({ page }) => {
  expect(code).toMatch(/[01]/);
  const messy = code.toLowerCase().replace(/0/g, "o").replace(/1/g, "i");
  await openEntry(page);
  await page.keyboard.type(messy);
  await page.locator("#stage").screenshot({ path: "playtest/code-entry.png" });
  await page.keyboard.press("Enter");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await expect(stage).toHaveAttribute("data-entered-code", code);
  await expect(page.locator("#code-input")).toHaveCount(0);
});

test("a mistyped code says to check it, an old one says to roll a new one", async ({ page }) => {
  await openEntry(page);
  const wrong = code.slice(0, 2) + (code[2] === "X" ? "Y" : "X") + code.slice(3);
  await page.keyboard.type(wrong);
  await tap(page, 90, 212);
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "code");
  expect(await screenText(page)).toContain("Check it and try");
  await page.locator("#stage").screenshot({ path: "playtest/code-error.png" });

  await page.locator("#code-input").fill(encodeScenario({ version: CONTENT_VERSION + 1, pack: "singapore", level: "movingDay", seed: 9 }));
  await tap(page, 90, 212);
  expect(await screenText(page)).toContain("older version");

  await tap(page, 90, 240);
  await expect(stage).toHaveAttribute("data-scene", "title");
});
