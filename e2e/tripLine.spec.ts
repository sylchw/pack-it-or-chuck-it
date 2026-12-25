import { expect, type Page, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { H, playTrip, skipScale, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });
const sg = loadContent(`${process.cwd()}/packs`).packs.singapore;

function frame(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ text: string; x: number; w: number }[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string; x: number; w: number }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => ((t.on = false), r(t.lines)));
      }),
  );
}

test("the destination and length stay on screen during the swipes and on the airport floor", async ({ page }) => {
  test.setTimeout(60000);
  const stage = await playTrip(page, () => "ArrowRight");
  const [destId, days] = (await stage.getAttribute("data-trip"))!.split(",");
  const d = sg.destinations.find((x) => x.id === destId)!;
  const line = `${d.face}, ${d.labels[d.days.indexOf(Number(days))]}`;
  await skipScale(page);
  if ((await stage.getAttribute("data-scene")) !== "floor") test.skip(true, "this roll passed the scale");
  const onFloor = await frame(page);
  expect(onFloor.map((l) => l.text)).toContain(line);
  await stage.screenshot({ path: "playtest/trip-line-floor.png" });
});

test("the trip line shows on every swipe of a trip", async ({ page }) => {
  test.setTimeout(60000);
  await page.goto("/");
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  const [destId, days, bag] = (await stage.getAttribute("data-trip"))!.split(",");
  const d = sg.destinations.find((x) => x.id === destId)!;
  const line = `${d.face}, ${d.labels[d.days.indexOf(Number(days))]}`;
  for (let i = 0; i < 19; i++) {
    const texts = (await frame(page)).map((l) => l.text);
    expect(texts).toContain(line);
    const ride: Record<string, string> = { car_small: "2 bags", car: "3 bags", car_xl: "5 bags" };
    expect(texts).toContain(bag === "backpack" ? "Backpack" : ride[bag] ?? `${bag} kg`);
    await page.waitForTimeout(280);
    await page.keyboard.press("ArrowLeft");
  }
  await stage.screenshot({ path: "playtest/trip-line-play.png" });
});
