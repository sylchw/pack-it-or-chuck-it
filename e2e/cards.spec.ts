import { type Browser, expect, test } from "@playwright/test";
import { encodeScenario } from "../src/rules/codes";
import { CARD_POP_MS, CONTENT_VERSION } from "../src/rules/constants";
import { H, tap, W } from "./helpers";
import { loadContent } from "../src/content/load";
import { effectLine } from "../src/rules/cardText";

test.use({ viewport: { width: W, height: H } });

async function openCode(browser: Browser, code: string) {
  const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
  await page.goto(`/#${code}`);
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  return { page, stage };
}

test("two players with the same code are offered the same cards, and quick swipes earn one", async ({ browser }) => {
  test.setTimeout(60000);
  const code = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed: 9090 });
  const a = await openCode(browser, code);
  const b = await openCode(browser, code);
  const offered = await a.stage.getAttribute("data-offered");
  expect(offered!.split(",")).toHaveLength(3);
  expect(await b.stage.getAttribute("data-offered")).toBe(offered);

  for (let i = 0; i < 20 && (await a.stage.getAttribute("data-scene")) === "dice"; i++) {
    await tap(a.page, 90, 100);
    await a.page.waitForTimeout(150);
  }
  await expect(a.stage).toHaveAttribute("data-scene", "play");
  for (let i = 0; i < 8; i++) {
    await a.page.waitForTimeout(300);
    await a.page.keyboard.press("ArrowRight");
    if (await a.stage.getAttribute("data-cards-earned")) break;
  }
  await expect(a.stage).toHaveAttribute("data-cards-earned", offered!.split(",")[0]);
  await a.page.waitForTimeout(150);
  const shown = await a.page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );
  expect(shown).toContain("BONUS CARD");
  const sg = loadContent(`${process.cwd()}/packs`).packs.singapore;
  const card = sg.bonuses.find((x) => x.id === offered!.split(",")[0])!;
  expect(shown.join(" ")).toContain(effectLine(card.effect).split(" ").slice(0, 2).join(" "));
  for (const b of sg.bonuses) expect(effectLine(b.effect)).not.toMatch(/\d/);
  await a.stage.screenshot({ path: "playtest/bonus-card.png" });
});

test("the card pop-up takes 0.8 s or less", () => {
  expect(CARD_POP_MS).toBeLessThanOrEqual(800);
});
