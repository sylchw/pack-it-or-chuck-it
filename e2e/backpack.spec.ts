import { expect, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { dealTrip } from "../src/rules/deal";
import { H, skipScale, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });
const content = loadContent(`${process.cwd()}/packs`);
let seed = 1;
while (dealTrip(seed, content.core, content.packs.singapore).trip.bag !== "backpack") seed++;
const code = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed });

test("a backpack-only trip lands on the dice, shows the bag and reaches the scale and floor", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto(`/#${code}`);
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "hint");
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "dice");
  await page.waitForTimeout(1900);
  await stage.screenshot({ path: "playtest/backpack-dice.png" });
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 4000 });
  const lines = await page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );
  expect(lines).toContain("Backpack");
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(280);
    await page.keyboard.press("ArrowRight");
  }
  await stage.screenshot({ path: "playtest/backpack-play.png" });
  await skipScale(page);
  await expect(stage).toHaveAttribute("data-scene", "floor");
  await stage.screenshot({ path: "playtest/backpack-floor.png" });
});
