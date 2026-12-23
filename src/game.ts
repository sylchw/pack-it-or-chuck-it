import content from "virtual:content";
import { lastSound, soundsPlayed, unlockAudio } from "./audio";
import type { MovingDayItem, Pack } from "./content/types";
import { textLog } from "./font";
import { attachInput, type InputEvent } from "./input";
import { markMovingDayDone, movingDayDone, type Player, savedPlayer, savePlayer } from "./player";
import { coachLine } from "./rules/coaching";
import { drawMovingDay } from "./rules/movingDay";
import { notYetScene } from "./scenes/notYet";
import { pickScene } from "./scenes/pick";
import { playScene, type RunItem, type RunResult } from "./scenes/play";
import { resultsScene, resultsView } from "./scenes/results";
import type { Director, Scene } from "./scenes/scene";
import { titleScene } from "./scenes/title";
import type { Stage } from "./stage";

export const GAME_NAME = "Pack It or Chuck It";

export function runItem(i: MovingDayItem): RunItem {
  return { id: i.id, name: i.name, him: i.him, her: i.her, home: i.tags.includes("home"), line: i.line };
}

export function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] & 0xffffff;
}

export interface GameOptions {
  pack?: Pack;
  /** Start Moving Day straight away with this seed, skipping the title. */
  seed?: number;
}

export function startGame(stage: Stage, opts: GameOptions = {}): void {
  let scene: Scene;
  let player: Player | null = savedPlayer();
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

  const title = () =>
    director.go(
      titleScene(movingDayDone(), player, (b) => {
        if (b === "movingDay") withPlayer(() => movingDay(newSeed()));
        else if (b === "dice") dice();
        else pick(title);
      }),
    );

  const pick = (then: () => void) =>
    director.go(
      pickScene((p) => {
        player = p;
        savePlayer(p);
        then();
      }),
    );

  const withPlayer = (then: () => void) => (player ? then() : pick(then));

  const dice = () => {
    markMovingDayDone();
    director.go(notYetScene("The dice", title));
  };

  const movingDay = (seed: number) => {
    const draw = drawMovingDay(seed, content.core, opts.pack);
    const rush = opts.pack?.moments.rush_home ?? "Faster!";
    stage.canvas.dataset.seed = String(seed);
    stage.canvas.dataset.deck = draw.deck.map((i) => i.id).join(",");
    director.go(
      playScene(director, "movingDay", draw.deck.map(runItem), draw.bonuses, done, {
        coach: (i) => coachLine(i, draw.deck.length, rush),
        onSkip: dice,
        setupLine: opts.pack?.setupLine,
        labels: opts.pack?.actions,
      }),
    );
  };

  const done = (r: RunResult) => {
    markMovingDayDone();
    stage.canvas.dataset.actions = r.actions.join(",");
    stage.canvas.dataset.timeouts = String(r.timedOut.filter(Boolean).length);
    director.report("gap", String(resultsView(r, opts.pack).gap));
    director.go(
      resultsScene(r, opts.pack, (b) => {
        if (b === "again") dice();
      }),
    );
  };

  (window as unknown as { __textLog: typeof textLog }).__textLog = textLog;
  if (opts.seed !== undefined) movingDay(opts.seed);
  else title();
  const frame = (now: number) => {
    scene.update?.(now);
    scene.draw(stage.ctx, now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
