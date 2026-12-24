import { expect, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { SCORING_FOOTER, SCORING_RULES, SCORING_TITLE } from "../src/scenes/scoringCard";
import { REACTION_WORD } from "../src/scenes/play";
import { DEMO_WORD } from "../src/scenes/demo";
import { computeLayout } from "../src/stage";

const W = 390;
const H = 844;
test.use({ viewport: { width: W, height: H } });
const l = computeLayout(W, H, 1);
const at = (sx: number, sy: number) => ({ x: l.left + sx * l.scale, y: l.top + sy * l.scale });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __buzz: number[] };
    w.__buzz = [];
    Object.defineProperty(navigator, "vibrate", { value: (ms: number) => (w.__buzz.push(ms), true), configurable: true });
  });
  await page.goto("/?seed=1");
  await page.waitForTimeout(300);
});

test("every swipe reacts within 100 ms with its own sound, word and a buzz", async ({ page }) => {
  const stage = page.locator("#stage");
  const seen = new Set<string>();
  for (const [i, [key, action]] of [["ArrowRight", "PACK"], ["ArrowDown", "KEEP"], ["ArrowLeft", "THROW"]].entries()) {
    await page.keyboard.press(key);
    await expect(stage).toHaveAttribute("data-feedback-count", String(i + 1));
    const ms = Number(await stage.getAttribute("data-feedback-ms"));
    expect(ms).toBeLessThan(100);
    await expect(stage).toHaveAttribute("data-last-sound", action);
    expect(await stage.getAttribute("data-reaction")).toBe(REACTION_WORD[action as "PACK" | "KEEP" | "THROW"]);
    seen.add(action);
    await page.waitForTimeout(300);
  }
  expect(seen.size).toBe(3);
  expect(await page.evaluate(() => (window as unknown as { __buzz: number[] }).__buzz.length)).toBe(3);
});

test("no numbers show during a run apart from item names", async ({ page }) => {
  const allowed = new Set(["← THROW", "KEEP ↓", "PACK →", "SOUND", "MUTED", "Skip", "BONUS", "Bonus card!", "On fire!", "→", "↓", "←", ...Object.values(REACTION_WORD), ...Object.values(DEMO_WORD), "to pack it", "to keep it", "to chuck it"]);
  const coaching = ["Swipe right to pack", "down to leave at mum's", "left to chuck", "Be quick. Quick swipes fill the meter.", "Faster!"];
  for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowRight"]) {
    await page.evaluate(() => {
      const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
      t.lines = [];
      t.on = true;
    });
    await page.waitForTimeout(150);
    await page.keyboard.press(key);
    await page.waitForTimeout(150);
    const lines = await page.evaluate(() => {
      const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
      t.on = false;
      return t.lines.map((l) => l.text);
    });
    const content = loadContent(`${process.cwd()}/packs`);
    const sg = content.packs.singapore;
    const names = new Set([...content.core.movingDay, ...sg.movingDay].map((i) => i.name));
    const packText = [sg.setupLine, sg.actions.pack, sg.actions.keep, sg.actions.throw, sg.moments.rush_home, sg.moments.streak, "BONUS CARD", ...sg.bonuses.map((b) => b.text), ...[...content.core.movingDay, ...sg.movingDay].map((i) => i.line.text)];
    for (const line of new Set(lines)) {
      if (allowed.has(line) || [...coaching, ...packText, ...SCORING_RULES, SCORING_TITLE, SCORING_FOOTER].some((c) => c.includes(line))) continue;
      expect(line, "a judge appeared").not.toMatch(/\bHIM\b|\bHER\b/);
      const isName = [...names].some((n) => n === line || n.includes(line));
      expect(isName, `unexpected text on screen: "${line}"`).toBe(true);
    }
  }
});

test("mute button toggles and remembers its setting", async ({ page }) => {
  const p = at(90, 31);
  const label = () =>
    page.evaluate(() => {
      const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
      t.lines = [];
      t.on = true;
      return new Promise<string[]>((r) => requestAnimationFrame(() => requestAnimationFrame(() => ((t.on = false), r(t.lines.map((l) => l.text))))));
    });
  expect(await label()).toContain("SOUND");
  await page.mouse.click(p.x, p.y);
  expect(await label()).toContain("MUTED");
  await page.reload();
  await page.waitForTimeout(200);
  expect(await label()).toContain("MUTED");
  await page.mouse.click(p.x, p.y);
  expect(await label()).toContain("SOUND");
});
