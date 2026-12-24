import { expect, type Page, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });
const content = loadContent(`${process.cwd()}/packs`);
const lineOf = new Map(
  [...content.core.tripItems, ...content.packs.singapore.items].map((i) => [i.id, i.line.text]),
);

type Line = { text: string; y: number; h: number };

function frame(page: Page) {
  return page.evaluate(
    () =>
      new Promise<Line[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: Line[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines)));
      }),
  );
}

test("a trip shows each item's joke after every swipe and time-out, above the next item", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "title");
  const titleText = (await frame(page)).map((l) => l.text).join(" ");
  expect(titleText).not.toMatch(/\bHIM\b|\bHER\b|Him|Her|judge/);
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  const deck = (await stage.getAttribute("data-deck"))!.split(",");
  for (let i = 0; i < 20; i++) {
    if (i === 6) await page.waitForTimeout(4300);
    else {
      await page.waitForTimeout(300);
      await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
    }
    await expect(stage).toHaveAttribute("data-jokes", String(i + 1), { timeout: 3000 });
    expect(await stage.getAttribute("data-last-joke")).toBe(lineOf.get(deck[i]));
    if (i === 19) break;
    if (i === 14) {
      await expect(stage).toHaveAttribute("data-rush", "15");
      await page.waitForTimeout(850);
    }
    const lines = await frame(page);
    const jokeText = lineOf.get(deck[i])!.replace(/^(HIM|HER): /, "");
    const drawn = lines.filter((l) => l.text.length > 2 && jokeText.includes(l.text) && l.y < 80);
    expect(drawn.length, `joke for item ${i + 1} is not on screen`).toBeGreaterThan(0);
    for (const l of drawn) expect(l.y + l.h, l.text).toBeLessThanOrEqual(80);
    for (const l of lines) expect(l.text, "a weight or score appeared").not.toMatch(/\d+\.\d|^-?\d+$/);
    for (const l of lines) expect(l.text, "a judge appeared").not.toMatch(/\bHIM\b|\bHER\b/);
    if (i !== 6) expect(Number(await stage.getAttribute("data-feedback-ms"))).toBeLessThan(100);
    if (i === 6) await stage.screenshot({ path: "playtest/joke-after-timeout.png" });
    if (i === 3) await stage.screenshot({ path: "playtest/joke-after-swipe.png" });
  }
});
