import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });

test("sprite sheet shows every picture, placeholders for missing ones", async ({ page }) => {
  await page.goto("/?sheet");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-page", "0");
  await stage.screenshot({ path: "playtest/sheet-1.png" });
  const missing = (await stage.getAttribute("data-missing"))!.split(",");
  for (const id of ["l1_documents", "l1_sheets", "l1_pillows", "l1_gamingpc", "l1_cables", "l1_mattress", "l1_phonebox", "l1_teddy"])
    expect(missing).not.toContain(id);
  for (const w of ["him", "her"])
    for (const f of ["pleased", "shocked", "disgusted"]) expect(missing).not.toContain(`judge_${w}_${f}`);
  await stage.click();
  await expect(stage).toHaveAttribute("data-page", "1");
  await stage.screenshot({ path: "playtest/sheet-2.png" });
  await stage.click();
  await stage.screenshot({ path: "playtest/sheet-3.png" });
});
