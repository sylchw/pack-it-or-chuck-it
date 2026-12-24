import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("a Moving Day run completes with swipes and time-outs", async ({ page }) => {
  test.setTimeout(30000);
  await page.goto("/?seed=1");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "play");
  await stage.screenshot({ path: "playtest/round-play.png" });
  const swipe = async (key: string) => {
    await page.waitForTimeout(300);
    await page.keyboard.press(key);
  };
  await swipe("ArrowRight");
  await swipe("ArrowDown");
  await swipe("ArrowLeft");
  await swipe("ArrowRight");
  await page.waitForTimeout(5200);
  for (let i = 0; i < 4; i++) await swipe("ArrowRight");
  await page.waitForTimeout(2700);
  await swipe("ArrowLeft");
  await swipe("ArrowRight");
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  await expect(stage).toHaveAttribute("data-actions", "PACK,KEEP,THROW,PACK,KEEP,PACK,PACK,PACK,PACK,KEEP,THROW,PACK");
  await expect(stage).toHaveAttribute("data-timeouts", "2");
  await stage.screenshot({ path: "playtest/round-results.png" });
});

test.describe("results at 360 wide", () => {
  test.use({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 3 });
  test("results screen fits", async ({ page }) => {
    await page.goto("/?seed=7");
    const stage = page.locator("#stage");
    for (const key of ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowLeft", "ArrowDown"]) {
      await page.waitForTimeout(280);
      await page.keyboard.press(key);
    }
    await expect(stage).toHaveAttribute("data-scene", "results");
    await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
    await stage.screenshot({ path: "playtest/results-360.png" });
  });
});

test("the Singapore Moving Day deck has 12 items with its setup line and labels", async ({ page }) => {
  await page.goto("/?seed=3");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "play");
  const deck = (await stage.getAttribute("data-deck"))!.split(",");
  expect(deck).toHaveLength(12);
  for (const id of ["l1_armyuniform", "l1_angbao", "l1_fan", "l1_bolster"]) expect(deck).toContain(id);
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => requestAnimationFrame(() => ((t.on = false), r(t.lines.map((l) => l.text)))));
      }),
  );
  const joined = lines.join(" ");
  for (const s of ["BTO keys collected!", "Chuck it", "Leave at", "Bring to"]) expect(joined).toContain(s);
  await stage.screenshot({ path: "playtest/singapore-moving-day.png" });
});
