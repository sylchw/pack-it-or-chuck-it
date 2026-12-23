import { expect, test } from "@playwright/test";
import { H, playTrip, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

test("after the last item the bag goes on the scale, settles within 5 s and reports a result", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await playTrip(page, (i) => (i % 2 ? "ArrowLeft" : "ArrowRight"));
  await expect(stage).toHaveAttribute("data-scene", "scale");
  const t0 = Date.now();
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 6000 });
  expect(Date.now() - t0).toBeLessThanOrEqual(5000);
  const [outcome] = (await stage.getAttribute("data-weigh-in"))!.split(",");
  expect(["clear", "saved", "over"]).toContain(outcome);
  await page.waitForTimeout(800);
  await stage.screenshot({ path: `playtest/scale-${outcome}.png` });
  await tap(page, 90, 200);
  await expect(stage).not.toHaveAttribute("data-scene", "scale");
});

test("a tap jumps the scale to the end", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await playTrip(page, () => "ArrowRight");
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await page.waitForTimeout(850);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scale-phase", "verdict", { timeout: 500 });
  await stage.screenshot({ path: "playtest/scale-all-packed.png" });
});
