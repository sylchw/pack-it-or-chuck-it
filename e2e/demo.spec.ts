import { expect, test } from "@playwright/test";
import { H, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

test("the first three Moving Day items show a hand swiping right, down and left", async ({ page }) => {
  test.setTimeout(30000);
  await page.goto("/?seed=4");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "play");
  const order = ["PACK", "KEEP", "THROW"];
  for (let i = 0; i < 3; i++) {
    await expect(stage).toHaveAttribute("data-demo", order[i]);
    await page.waitForTimeout(450);
    const a = await stage.screenshot();
    await page.waitForTimeout(400);
    const b = await stage.screenshot();
    expect(a.equals(b), `the ${order[i]} demo is not moving`).toBe(false);
    await stage.screenshot({ path: `playtest/demo-${order[i].toLowerCase()}.png` });
    await page.keyboard.press(i === 0 ? "ArrowLeft" : "ArrowRight");
    await page.waitForTimeout(300);
  }
  await expect(stage).toHaveAttribute("data-demo", "none");
  await expect(stage).toHaveAttribute("data-feedback-count", "3");
});

test("after the three taught swipes, a scoring card waits with no timer until the next swipe", async ({ page }) => {
  test.setTimeout(30000);
  await page.goto("/?seed=4");
  const stage = page.locator("#stage");
  for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft"]) {
    await page.waitForTimeout(300);
    await page.keyboard.press(key);
  }
  await expect(stage).toHaveAttribute("data-explain", "on");
  await page.waitForTimeout(6000);
  await expect(stage).toHaveAttribute("data-feedback-count", "3");
  await expect(stage).toHaveAttribute("data-explain", "on");
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );
  expect(lines).toContain("HOW IT WORKS");
  expect(lines.join(" ")).not.toMatch(/\bHIM\b|\bHER\b|judge/i);
  await stage.screenshot({ path: "playtest/scoring-card.png" });
  await page.keyboard.press("ArrowRight");
  await expect(stage).toHaveAttribute("data-feedback-count", "4");
  await expect(stage).toHaveAttribute("data-explain", "done");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the demo holds still but still points the way", async ({ page }) => {
    await page.goto("/?seed=4");
    const stage = page.locator("#stage");
    await expect(stage).toHaveAttribute("data-demo", "PACK");
    await page.waitForTimeout(450);
    const a = await stage.screenshot();
    await page.waitForTimeout(700);
    const b = await stage.screenshot();
    expect(a.equals(b)).toBe(true);
    await stage.screenshot({ path: "playtest/demo-pack-calm.png" });
  });
});

test.describe("on a 360 px phone", () => {
  test.use({ viewport: { width: 360, height: 640 } });
  test("the tutorial card fits the screen", async ({ page }) => {
    test.setTimeout(30000);
    await page.goto("/?seed=4");
    const stage = page.locator("#stage");
    for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft"]) {
      await page.waitForTimeout(300);
      await page.keyboard.press(key);
    }
    await expect(stage).toHaveAttribute("data-explain", "on");
    const box = (await stage.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    const lines = await page.evaluate(
      () =>
        new Promise<{ text: string; x: number; w: number }[]>((r) => {
          const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string; x: number; w: number }[] } }).__textLog;
          t.lines = [];
          t.on = true;
          requestAnimationFrame(() => ((t.on = false), r(t.lines)));
        }),
    );
    expect(lines.map((l) => l.text)).toContain("HOW IT WORKS");
    for (const l of lines) {
      expect(l.x, l.text).toBeGreaterThanOrEqual(0);
      expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
    }
    await stage.screenshot({ path: "playtest/scoring-card-360.png" });
  });
});
