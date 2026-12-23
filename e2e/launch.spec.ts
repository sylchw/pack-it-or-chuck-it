import { expect, test } from "@playwright/test";
import { floorCell } from "../src/scenes/floor";
import { H, tap, W } from "./helpers";

test.use({ viewport: { width: W, height: H } });

test("the running game makes no network requests beyond loading itself", async ({ page, baseURL }) => {
  test.setTimeout(60000);
  const outside: string[] = [];
  const afterLoad: string[] = [];
  let loaded = false;
  page.on("request", (r) => {
    const url = r.url();
    if (url.startsWith("data:") || url.startsWith("blob:")) return;
    if (!url.startsWith(baseURL!)) outside.push(url);
    else if (loaded && !/\/(@vite|@id|node_modules|src)\//.test(new URL(url).pathname)) afterLoad.push(url);
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  loaded = true;
  const stage = page.locator("#stage");
  await tap(page, 90, 236);
  await tap(page, 90, 134);
  await tap(page, 90, 200);
  await expect(stage).toHaveAttribute("data-scene", "play", { timeout: 6000 });
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(260);
    await page.keyboard.press(i % 2 ? "ArrowLeft" : "ArrowRight");
  }
  await expect(stage).toHaveAttribute("data-scene", "scale");
  await tap(page, 90, 200);
  await page.waitForTimeout(100);
  await tap(page, 90, 200);
  if ((await stage.getAttribute("data-scene")) === "floor")
    for (let slot = 0; slot < 20 && (await stage.getAttribute("data-scene")) === "floor"; slot++) {
      const c = floorCell(slot);
      await tap(page, c.x + 20, c.y + 18);
      await page.waitForTimeout(120);
    }
  await expect(stage).toHaveAttribute("data-scene", "results");
  await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
  expect(outside).toEqual([]);
  expect(afterLoad).toEqual([]);
});
