import { expect, test } from "@playwright/test";
import { tap, W, H } from "./helpers";

test.use({ viewport: { width: W, height: H } });

// Real audio path: pretend not to be automated, route the sound to a silent analyser so nothing plays aloud.
test("sound: the game creates an audio context and plays tones on swipes, the scale and results", async ({ page }) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    const w = window as unknown as { __audio: { starts: number; peak: number; states: string[] } };
    w.__audio = { starts: 0, peak: 0, states: [] };
    const Real = window.AudioContext;
    class Quiet extends Real {
      constructor() {
        super();
        const out = this.createGain();
        out.gain.value = 0;
        const probe = this.createAnalyser();
        probe.connect(out);
        out.connect(super.destination);
        Object.defineProperty(this, "destination", { get: () => probe });
        const buf = new Float32Array(probe.fftSize);
        setInterval(() => {
          probe.getFloatTimeDomainData(buf);
          for (const v of buf) w.__audio.peak = Math.max(w.__audio.peak, Math.abs(v));
          w.__audio.states.push(this.state);
        }, 30);
      }
    }
    window.AudioContext = Quiet as unknown as typeof AudioContext;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a: [number?]) {
      w.__audio.starts++;
      return start.apply(this, a);
    };
  });
  await page.goto("/?seed=4");
  const stage = page.locator("#stage");
  await expect(stage).toHaveAttribute("data-scene", "play");
  for (const key of ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight"]) {
    await page.waitForTimeout(300);
    await page.keyboard.press(key);
  }
  await tap(page, 90, 160);
  await page.waitForTimeout(600);
  const a = await page.evaluate(() => (window as unknown as { __audio: { starts: number; peak: number; states: string[] } }).__audio);
  console.log(`oscillators started: ${a.starts}, peak signal: ${a.peak.toFixed(3)}, context: ${a.states.at(-1)}`);
  expect(a.states.at(-1)).toBe("running");
  expect(a.starts).toBeGreaterThan(5);
  expect(a.peak).toBeGreaterThan(0.01);
});
