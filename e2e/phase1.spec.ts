import { expect, type Page, test } from "@playwright/test";
import { loadContent } from "../src/content/load";
import { computeLayout } from "../src/stage";

const sg = loadContent(`${process.cwd()}/packs`).packs.singapore;

const sizes = [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
];

async function onScreen(page: Page): Promise<string[]> {
  return page.evaluate(
    () =>
      new Promise<string[]>((r) => {
        const t = (window as unknown as { __textLog: { on: boolean; lines: { text: string }[] } }).__textLog;
        t.lines = [];
        t.on = true;
        requestAnimationFrame(() => requestAnimationFrame(() => ((t.on = false), r(t.lines.map((l) => l.text)))));
      }),
  );
}

for (const s of sizes) {
  test.describe(`Phase 1 playthrough, ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height } });

    test("title to results with every input method", async ({ page }) => {
      test.setTimeout(60000);
      const errors: string[] = [];
      const outside: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("request", (r) => {
        if (!r.url().startsWith("http://127.0.0.1:5173/")) outside.push(r.url());
      });

      const l = computeLayout(s.width, s.height, 1);
      const pt = (sx: number, sy: number) => ({ x: l.left + sx * l.scale, y: l.top + sy * l.scale });
      const tap = async (sx: number, sy: number) => {
        const p = pt(sx, sy);
        await page.mouse.click(p.x, p.y);
      };
      const drag = async (dx: number, dy: number) => {
        const p = pt(90, 110);
        await page.mouse.move(p.x, p.y);
        await page.mouse.down();
        await page.mouse.move(p.x + dx * l.scale, p.y + dy * l.scale, { steps: 6 });
        await page.mouse.up();
      };
      const shot = (step: string) => page.locator("#stage").screenshot({ path: `playtest/phase1-${s.name}-${step}.png` });
      const stage = page.locator("#stage");

      await page.goto("/");
      await expect(stage).toHaveAttribute("data-scene", "title");
      await shot("1-title");
      await tap(90, 208);
      await expect(stage).toHaveAttribute("data-scene", "pick");
      await shot("2-pick");
      await tap(90, 134);
      await expect(stage).toHaveAttribute("data-scene", "play");
      await shot("3-first-item");

      const inputs: (() => Promise<unknown>)[] = [
        () => drag(50, 0),
        () => drag(0, 50),
        () => drag(-50, 0),
        () => page.keyboard.press("ArrowRight"),
        () => page.keyboard.press("ArrowDown"),
        () => page.keyboard.press("ArrowLeft"),
        () => tap(148, 304),
        () => tap(90, 304),
        () => tap(32, 304),
        () => page.keyboard.press("ArrowRight"),
        () => drag(-50, 0),
        () => tap(148, 304),
      ];
      for (const [i, act] of inputs.entries()) {
        await page.waitForTimeout(300);
        await act();
        await expect(stage).toHaveAttribute("data-feedback-count", String(i + 1));
        expect(Number(await stage.getAttribute("data-feedback-ms"))).toBeLessThan(100);
        if (i === 5) await shot("4-mid-run");
      }

      await expect(stage).toHaveAttribute("data-scene", "results");

      await expect(stage).toHaveAttribute("data-reveal", "done", { timeout: 8000 });
      await expect(stage).toHaveAttribute("data-actions", "PACK,KEEP,THROW,PACK,KEEP,THROW,PACK,KEEP,THROW,PACK,THROW,PACK");
      await page.waitForTimeout(100);
      await shot("5-results");
      const text = await onScreen(page);
      expect(Object.values(sg.verdicts).some((v) => text.join(" ").includes(v.split(" ")[0]))).toBe(true);
      for (const t of ["HIM", "HER", "THE GAP", "Send to partner", "Roll again", "Save card"]) expect(text).toContain(t);
      expect(text).toContain(await stage.getAttribute("data-gap"));

      expect(errors).toEqual([]);
      expect(outside).toEqual([]);
    });
  });
}
