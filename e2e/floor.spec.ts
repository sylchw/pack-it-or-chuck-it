import { expect, type Page, test } from "@playwright/test";
import { decodeResult } from "../src/rules/codes";
import { floorCell } from "../src/scenes/floor";
import { H, playTrip, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

async function toFloor(page: Page) {
  const stage = await playTrip(page, () => "ArrowRight");
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await tap(page, 90, 200);
  await page.waitForTimeout(100);
  await tap(page, 90, 200);
  const [outcome] = (await stage.getAttribute("data-weigh-in"))!.split(",");
  return { stage, outcome };
}

test("dumped items score as THROW and the shared code reproduces them", async ({ page }) => {
  test.setTimeout(60000);
  const { stage, outcome } = await toFloor(page);
  test.skip(outcome !== "over", "this roll passed the scale");
  await expect(stage).toHaveAttribute("data-scene", "floor");
  await stage.screenshot({ path: "playtest/floor-start.png" });
  for (let slot = 0; slot < 20; slot++) {
    if ((await stage.getAttribute("data-scene")) !== "floor") break;
    const c = floorCell(slot);
    await tap(page, c.x + 20, c.y + 18);
    await page.waitForTimeout(120);
    if (slot === 1) await stage.screenshot({ path: "playtest/floor-dump.png" });
  }
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  const dumped = (await stage.getAttribute("data-floor-dumped"))!.split(",").map(Number);
  expect(dumped.length).toBeGreaterThan(0);
  const [w, limit] = (await stage.getAttribute("data-floor-weight"))!.split(",").map(Number);
  expect(w).toBeLessThanOrEqual(limit);
  const coded = (await stage.getAttribute("data-coded"))!.split(",").map(Number);
  const actions = (await stage.getAttribute("data-actions"))!.split(",");
  for (const i of dumped) {
    expect(coded[i]).toBe(3);
    expect(actions[i]).toBe("THROW");
  }
  const code = (await stage.getAttribute("data-scenario-code"))!;
  const decoded = decodeResult(code, (await stage.getAttribute("data-result-code"))!);
  expect(decoded.ok && decoded.result.actions).toEqual(coded);
});

test("if time runs out, staff remove the heaviest items until the bag is under", async ({ page }) => {
  test.setTimeout(60000);
  const { stage, outcome } = await toFloor(page);
  test.skip(outcome !== "over", "this roll passed the scale");
  await expect(stage).toHaveAttribute("data-scene", "floor");
  await page.waitForTimeout(10300);
  await stage.screenshot({ path: "playtest/floor-staff.png" });
  expect((await stage.getAttribute("data-floor-staff"))!.length).toBeGreaterThan(0);
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  const coded = (await stage.getAttribute("data-coded"))!.split(",").map(Number);
  for (const i of (await stage.getAttribute("data-floor-staff"))!.split(",").map(Number)) expect(coded[i]).toBe(3);
});
