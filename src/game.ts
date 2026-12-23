import content from "virtual:content";
import type { MovingDayItem, Pack } from "./content/types";
import { lastSound, soundsPlayed, unlockAudio } from "./audio";
import { textLog } from "./font";
import { attachInput, type InputEvent } from "./input";
import { drawMovingDay } from "./rules/movingDay";
import { playScene, type RunItem, type RunResult } from "./scenes/play";
import { resultsScene, resultsView } from "./scenes/results";
import type { Director, Scene } from "./scenes/scene";
import type { Stage } from "./stage";

export const GAME_NAME = "Pack It or Chuck It";

export function runItem(i: MovingDayItem): RunItem {
  return { id: i.id, name: i.name, him: i.him, her: i.her, home: i.tags.includes("home"), line: i.line };
}

export function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] & 0xffffff;
}

export function startGame(stage: Stage, opts: { seed?: number; pack?: Pack } = {}): void {
  let scene: Scene;
  const input = attachInput(stage.canvas, stage.layout, (e: InputEvent) => {
    unlockAudio();
    scene.input?.(e, performance.now());
    stage.canvas.dataset.sounds = String(soundsPlayed());
    stage.canvas.dataset.lastSound = lastSound();
  });
  const director: Director = {
    go(s) {
      scene = s;
      stage.canvas.dataset.scene = s.name;
    },
    drag: () => input.drag(),
    report: (k, v) => (stage.canvas.dataset[k] = v),
  };

  const movingDay = (seed: number) => {
    const draw = drawMovingDay(seed, content.core, opts.pack);
    stage.canvas.dataset.seed = String(seed);
    director.go(playScene(director, "movingDay", draw.deck.map(runItem), draw.bonuses, done));
  };
  const done = (r: RunResult) => {
    stage.canvas.dataset.actions = r.actions.join(",");
    stage.canvas.dataset.timeouts = String(r.timedOut.filter(Boolean).length);
    director.report("gap", String(resultsView(r, opts.pack).gap));
    director.go(
      resultsScene(r, opts.pack, (b) => {
        if (b === "again") movingDay(newSeed());
      }),
    );
  };

  (window as unknown as { __textLog: typeof textLog }).__textLog = textLog;
  movingDay(opts.seed ?? newSeed());
  const frame = (now: number) => {
    scene.update?.(now);
    scene.draw(stage.ctx, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
