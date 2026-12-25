import { expect, type Page, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { dealTrip } from "../src/rules/deal";
import { isRide } from "../src/rules/trip";
import { H, skipScale, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });
const content = loadContent(`${process.cwd()}/packs`);

const drawn = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines.map((x) => x.text))));
      }),
  );

for (const pack of ["singapore", "aussie"] as const) {
  test(`${pack}: a ride trip rolls a car, weighs bags at the boot and dumps at the kerbside`, async ({ page }) => {
    test.setTimeout(60000);
    let seed = 1;
    while (!isRide(dealTrip(seed, content.core, content.packs[pack]).trip.bag)) seed++;
    const code = encodeScenario({ version: CONTENT_VERSION, pack, level: "dice", seed });
    await page.goto(`/#${code}`);
    const stage = page.locator("#stage");
    await expect(stage).toHaveAttribute("data-scene", "hint");
    await tap(page, 90, 200);
    await expect(stage).toHaveAttribute("data-scene", "dice");
    await page.waitForTimeout(1900);
    expect((await drawn(page)).join(" ")).toMatch(/RIDE.*(Small car, 2 bags|Car, 3 bags|Big car, 5 bags)/);
    await stage.screenshot({ path: `playtest/ride-${pack}-dice.png` });
    await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 4000 });
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(280);
      await page.keyboard.press("ArrowRight");
    }
    await expect(stage).toHaveAttribute("data-scene", "scale");
    await page.waitForTimeout(3600);
    const boot = (await drawn(page)).join(" ");
    expect(boot).toContain("THE BOOT");
    expect(boot).toMatch(/Ride takes \d bags/);
    expect(boot).toMatch(/\d+ bags, (LIGHT|HEAVY|BACK-BREAKER)/);
    await stage.screenshot({ path: `playtest/ride-${pack}-boot.png` });
    await skipScale(page);
    if ((await stage.getAttribute("data-scene")) === "floor") {
      expect((await drawn(page)).join(" ")).toContain("KERBSIDE");
      await stage.screenshot({ path: `playtest/ride-${pack}-kerbside.png` });
    }
  });
}

test("the title switches between Singapore and Aussie, and new rolls use the chosen pack", async ({ page }) => {
  await page.goto("/");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "title");
  expect(await drawn(page)).toContain("From: Singapore");
  await tap(page, 90, 297);
  expect(await drawn(page)).toContain("From: Aussie");
  await page.reload();
  await expect(stage).toHaveAttribute("data-scene", "title");
  expect(await drawn(page)).toContain("From: Aussie");
  await stage.screenshot({ path: "playtest/title-aussie.png" });
  await tap(page, 90, 240);
  await expect(stage).toHaveAttribute("data-scene", /hint|dice/);
  if ((await stage.getAttribute("data-scene")) === "hint") await tap(page, 90, 200);
  const faces = content.packs.aussie.destinations.map((d) => d.id);
  await expect(stage).toHaveAttribute("data-trip", new RegExp(`^(${faces.join("|")}),`), { timeout: 4000 });
});
