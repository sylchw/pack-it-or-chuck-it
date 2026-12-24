import { buzz, isMuted, playAction, playCard, playGold, playRush, playStreakNote, setMuted, setMusicFast, startMusic, stopMusic } from "../audio";
import { drawSprite } from "../art/draw";
import type { Bonus, MovingDayItem } from "../content/types";
import { drawCentered, drawText, drawWrapped, LINE_H, textWidth, wrap } from "../font";
import { ActionGate } from "../input";
import { PALETTE } from "../palette";
import { CARD_POP_MS, REACTION_MS, RUSH_ANNOUNCE_MS, STREAK_FROM } from "../rules/constants";
import { Meter } from "../rules/meter";
import { type Face, faceFor } from "../rules/reaction";
import { isRush, type Level, Round } from "../rules/round";
import type { Action } from "../rules/scoring";
import { STAGE_W } from "../stage";
import { actionButtonAt, drawActionButtons, drawBag, drawButton, inside, type Rect, reducedMotion } from "../ui";
import { demoPose, drawDemo } from "./demo";
import { drawScoringCard } from "./scoringCard";
import type { Director, Scene } from "./scene";

export interface RunItem {
  id: string;
  name: string;
  him: number;
  her: number;
  home: boolean;
  gold?: boolean;
  line: MovingDayItem["line"];
}

export interface RunResult {
  level: Level;
  items: RunItem[];
  actions: Action[];
  timedOut: boolean[];
  bonuses: Bonus[];
  /** Bonus cards earned by filling the meter. */
  cards: number;
  /** Longest run of quick swipes. */
  bestQuick: number;
}

const ITEM_X = 58;
const ITEM_Y = 80;
const FLY_MS = 260;
const MUTE: Rect = { x: 70, y: 26, w: 40, h: 11 };

interface Flying {
  id: string;
  action: Action;
  x: number;
  y: number;
  at: number;
}

const FLY_TO: Record<Action, { dx: number; dy: number }> = {
  PACK: { dx: 160, dy: -20 },
  KEEP: { dx: 0, dy: 150 },
  THROW: { dx: -160, dy: 40 },
};

export interface PlayOptions {
  /** Hint shown under the timer for the item at an index. */
  coach?: (index: number) => string;
  /** The swipe to demonstrate on screen for the item at an index, if any. */
  demo?: (index: number) => Action | null;
  /** The item index that waits, untimed, behind the scoring card until its first swipe. */
  explainAt?: number;
  onSkip?: () => void;
  /** Shown above the item for the first three items. */
  setupLine?: string;
  /** What each action means in this pack, shown above the buttons. */
  labels?: { pack: string; keep: string; throw: string };
  /** The pack's `streak` moment line. */
  streakLine?: string;
  /** The pack's `rush_trip` line, shown during the rush on trips. */
  rushLine?: string;
  /** The bag type, shown on trips. Its weight stays secret. */
  bag?: number;
  /** Where and how long, such as "Korea in winter, 10 days". */
  tripLine?: string;
}

export const SKIP: Rect = { x: 144, y: 38, w: 34, h: 13 };

export const RUSH_LINE_H = 9;
/** The trip line sits between the item name and the timer bar. */
export const TRIP_LINE_Y = 177;
/** How long a swipe's joke stays up if the next swipe does not replace it first. */
export const JOKE_MS = 1500;
export const JOKE_W = 164;

/** The joke bubble sits just above the item, with a tail towards the judge who says it. */
export function jokeBox(text: string): { y: number; h: number; lines: string[] } {
  const lines = wrap(text, JOKE_W - 8);
  const h = 6 + lines.length * RUSH_LINE_H;
  return { y: ITEM_Y - 1 - h, h, lines };
}

export function drawJoke(ctx: CanvasRenderingContext2D, judge: "HIM" | "HER", text: string): void {
  const b = jokeBox(text);
  const x = 8;
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(x - 1, b.y - 1, JOKE_W + 2, b.h + 2);
  ctx.fillStyle = PALETTE[7];
  ctx.fillRect(x, b.y, JOKE_W, b.h);
  const tailX = judge === "HIM" ? 40 : 136;
  for (let k = 0; k < 5; k++) {
    ctx.fillStyle = PALETTE[0];
    ctx.fillRect(tailX - k - 1, b.y - 1 - k, k * 2 + 3, 1);
    ctx.fillStyle = PALETTE[7];
    ctx.fillRect(tailX - k, b.y - k, k * 2 + 1, 1);
  }
  const ink = judge === "HIM" ? PALETTE[1] : PALETTE[2];
  b.lines.forEach((ln, i) => drawCentered(ctx, ln, b.y + 3 + i * RUSH_LINE_H, ink, 1, 180));
}

/** The rush banner grows upwards from just above the item so its text never covers the item. */
export function rushBand(text: string): { y: number; h: number; lines: string[] } {
  const lines = wrap(text, 168);
  const h = 18 + lines.length * RUSH_LINE_H;
  return { y: ITEM_Y - 1 - h, h, lines };
}

export function playScene(
  director: Director,
  level: Level,
  items: RunItem[],
  bonuses: Bonus[],
  onDone: (r: RunResult) => void,
  opts: PlayOptions = {},
): Scene {
  const round = new Round(level, items.length);
  const meter = new Meter(level, items.length);
  const gate = new ActionGate();
  let started = false;
  let flying: Flying | null = null;
  let faces: { him: Face; her: Face; until: number } | null = null;
  let feedbackFrom: number | null = null;
  let feedbackCount = 0;
  let finishAt: number | null = null;
  let explained = false;
  const explaining = () => opts.explainAt === round.index && !explained && !round.done;
  let demoIndex = -1;
  let demoAt = 0;
  const calm = reducedMotion();
  let joke: { judge: "HIM" | "HER"; text: string; until: number } | null = null;
  let jokeCount = 0;
  let streakUntil = 0;
  let bestQuick = 0;
  let rushUntil = 0;
  let cardUntil = 0;

  const finish = () => {
    gate.close();
    stopMusic();
    onDone({
      level,
      items,
      actions: round.played.map((p) => p.action),
      timedOut: round.played.map((p) => p.timedOut),
      bonuses,
      cards: meter.cards,
      bestQuick,
    });
  };

  /** Sounds for the item now showing: a shimmer for gold, faster music in the rush. */
  const announce = () => {
    if (round.done) return;
    setMusicFast(isRush(level, round.index, items.length));
    if (items[round.index].gold) playGold();
  };

  const scoreMeter = (now: number) => {
    if (!round.done && isRush(level, round.index, items.length) && rushUntil === 0) {
      rushUntil = now + RUSH_ANNOUNCE_MS;
      playRush();
      director.report("rush", String(round.index));
    }
    const p = round.played[round.played.length - 1];
    const step = meter.swipe(round.played.length - 1, p.ms, p.timedOut);
    bestQuick = Math.max(bestQuick, step.quickRun);
    if (step.quickRun >= 2) playStreakNote(step.quickRun);
    if (step.streak && step.quickRun === STREAK_FROM) streakUntil = now + 1000;
    if (step.card) {
      playCard();
      cardUntil = now + CARD_POP_MS;
      director.report("cardsEarned", bonuses.slice(0, meter.cards).map((b) => b.id).join(","));
    }
    director.report("meter", `${meter.value},${meter.cards},${step.streak ? 1 : 0}`);
  };

  const react = (item: RunItem, action: Action, now: number, x: number, y: number) => {
    flying = { id: item.id, action, x, y, at: now };
    faces = { him: faceFor(action, item.him, item.home), her: faceFor(action, item.her, item.home), until: now + REACTION_MS };
    joke = { judge: item.line.judge, text: item.line.text, until: now + JOKE_MS };
    jokeCount++;
    director.report("jokes", String(jokeCount));
    director.report("lastJoke", `${item.line.judge}: ${item.line.text}`);
    playAction(action);
    buzz();
    feedbackFrom = now;
  };

  const scene: Scene = {
    name: "play",
    focusables: () => (opts.onSkip ? [SKIP, MUTE] : [MUTE]),
    update(now) {
      if (!started) {
        started = true;
        round.start(now);
        gate.open(now);
        startMusic();
        announce();
      }
      const item = items[round.index];
      director.report("explain", explaining() ? "on" : explained ? "done" : "off");
      const p = explaining() ? null : round.tick(now);
      if (p) {
        react(item, "KEEP", now, ITEM_X, ITEM_Y);
        scoreMeter(now);
        announce();
        if (round.done) finishAt = now + REACTION_MS;
        else gate.open(now);
      }
      if (finishAt !== null && now >= finishAt) {
        finishAt = null;
        finish();
      }
    },
    input(e, now) {
      if (e.type === "tap" && inside(MUTE, e.x, e.y)) {
        setMuted(!isMuted());
        return;
      }
      if (e.type === "tap" && opts.onSkip && inside(SKIP, e.x, e.y)) {
        gate.close();
        stopMusic();
        opts.onSkip();
        return;
      }
      if (round.done) return;
      const action = e.type === "action" ? e.action : e.type === "tap" ? actionButtonAt(e.x, e.y) : null;
      if (!action || !gate.accepts(now)) return;
      const item = items[round.index];
      const d = e.type === "action" && e.via === "swipe" ? e.drag : undefined;
      if (explaining()) explained = true;
      round.act(action, now);
      react(item, action, now, ITEM_X + (d?.dx ?? 0), ITEM_Y + Math.max(0, d?.dy ?? 0));
      scoreMeter(now);
      announce();
      if (round.done) {
        gate.close();
        finishAt = now + REACTION_MS;
      } else gate.open(now);
    },
    draw(ctx, now) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      const f = faces && now < faces.until ? faces : null;
      drawSprite(ctx, `judge_him_${f?.him ?? "pleased"}`, 2, 2);
      drawSprite(ctx, `judge_her_${f?.her ?? "pleased"}`, 146, 2);
      const step = Math.min(9, Math.floor(100 / items.length));
      for (let i = 0; i < items.length; i++) {
        ctx.fillStyle = i < round.index ? PALETTE[6] : i === round.index ? PALETTE[10] : PALETTE[5];
        ctx.fillRect(40 + i * step, 14, step - 2, 6);
      }
      const muteLabel = isMuted() ? "MUTED" : "SOUND";
      drawText(ctx, muteLabel, MUTE.x + Math.floor((MUTE.w - textWidth(muteLabel)) / 2), MUTE.y + 2, PALETTE[6]);
      if (opts.bag) {
        const packed = round.played.filter((p) => p.action === "PACK").length;
        drawBag(ctx, 28, 128, packed);
        drawCentered(ctx, `${opts.bag} kg`, 132, PALETTE[7], 1, 56);
      }
      if (opts.tripLine) drawCentered(ctx, opts.tripLine, TRIP_LINE_Y, PALETTE[6]);

      if (!round.done) {
        const item = items[round.index];
        const d = director.drag();
        const pop = flying ? Math.min(1, (now - flying.at) / 120) : 1;
        const size = Math.round(16 * (3 + pop));
        const off = Math.round((64 - size) / 2);
        const demo = opts.demo?.(round.index) ?? null;
        if (round.index !== demoIndex) {
          demoIndex = round.index;
          demoAt = now;
          director.report("demo", demo ?? "none");
        }
        const pose = demo && !d && pop >= 1 ? demoPose(demo, now - demoAt, calm) : null;
        if (pop >= 1)
          drawSprite(ctx, item.id, ITEM_X + Math.round(d?.dx ?? pose?.ix ?? 0), ITEM_Y + Math.max(0, Math.round(d?.dy ?? pose?.iy ?? 0)), 4);
        else drawSprite(ctx, item.id, ITEM_X + off, ITEM_Y + off, 3);
        drawWrapped(ctx, item.name, 6, 156, STAGE_W - 12, PALETTE[7], "center");
        if (item.gold) {
          const sweep = Math.floor(now / 60) % 90;
          ctx.fillStyle = PALETTE[10];
          for (let k = 0; k < 6; k++) {
            const sx = ITEM_X - 10 + ((sweep + k * 15) % 84);
            const sy = ITEM_Y - 4 + ((k * 23 + Math.floor(now / 90)) % 72);
            ctx.fillRect(sx, sy, 2, 2);
          }
          ctx.fillRect(ITEM_X - 4, ITEM_Y - 4, 72, 1);
          ctx.fillRect(ITEM_X - 4, ITEM_Y + 67, 72, 1);
          ctx.fillRect(ITEM_X - 4, ITEM_Y - 4, 1, 72);
          ctx.fillRect(ITEM_X + 67, ITEM_Y - 4, 1, 72);
          drawCentered(ctx, "COUNTS DOUBLE", 167, PALETTE[10]);
        }
        if (round.limit() !== null && !explaining()) {
          const rush = isRush(level, round.index, items.length);
          if (rush && opts.rushLine && now >= rushUntil) drawWrapped(ctx, opts.rushLine, 10, 206, 160, PALETTE[8], "center");
          ctx.fillStyle = PALETTE[5];
          ctx.fillRect(10, 178 + LINE_H, 160, 4);
          ctx.fillStyle = rush ? PALETTE[8] : PALETTE[10];
          ctx.fillRect(10, 178 + LINE_H, Math.round(160 * round.timeLeft(now)), 4);
        }
        if (opts.coach) drawWrapped(ctx, opts.coach(round.index), 10, 206, 160, PALETTE[10], "center");
        ctx.fillStyle = PALETTE[5];
        ctx.fillRect(40, 196, 130, 3);
        ctx.fillStyle = meter.streak ? PALETTE[9] : PALETTE[11];
        ctx.fillRect(40, 196, Math.round((130 * meter.value) / meter.full), 3);
        drawText(ctx, "BONUS", 6, 194, PALETTE[6]);
        for (let c = 0; c < meter.maxCards; c++) {
          const earned = c < meter.cards;
          ctx.fillStyle = PALETTE[0];
          ctx.fillRect(3 + c * 10, 37, 9, 11);
          ctx.fillStyle = earned ? PALETTE[10] : PALETTE[5];
          ctx.fillRect(4 + c * 10, 38, 7, 9);
          if (earned) {
            ctx.fillStyle = PALETTE[9];
            ctx.fillRect(6 + c * 10, 40, 3, 1);
            ctx.fillRect(6 + c * 10, 43, 3, 1);
          }
        }
      }
      if (flying) {
        const t = (now - flying.at) / FLY_MS;
        if (t >= 1) flying = null;
        else {
          const to = FLY_TO[flying.action];
          const e = t * t;
          drawSprite(ctx, flying.id, Math.round(flying.x + to.dx * e), Math.round(flying.y + to.dy * e - 30 * Math.sin(t * Math.PI) * (flying.action === "KEEP" ? 0 : 1)), 4);
        }
      }
      if (now < streakUntil) drawWrapped(ctx, opts.streakLine ?? "On fire!", 6, 232, 168, PALETTE[9], "center");
      if (now < cardUntil) {
        const card = bonuses[meter.cards - 1];
        const k = Math.min(1, (now - (cardUntil - CARD_POP_MS)) / 120);
        const h = Math.round(40 * k);
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(10, 262 - h, 160, h + 2);
        ctx.fillStyle = PALETTE[10];
        ctx.fillRect(12, 264 - h, 156, h - 2);
        if (k >= 1) {
          drawCentered(ctx, "BONUS CARD", 226, PALETTE[1]);
          drawWrapped(ctx, card?.text ?? "Bonus!", 16, 237, 148, PALETTE[1], "center");
        }
      }
      if (now < rushUntil) {
        const text = (level === "trip" ? opts.rushLine : opts.coach?.(round.index)) ?? "Faster!";
        const band = rushBand(text);
        ctx.fillStyle = PALETTE[0];
        ctx.fillRect(0, band.y, 180, band.h);
        drawCentered(ctx, level === "trip" ? "TAXI RUSH!" : "RUSH!", band.y + 2, PALETTE[10], 2);
        band.lines.forEach((ln, i) => drawCentered(ctx, ln, band.y + 18 + i * RUSH_LINE_H, PALETTE[7]));
      }
      const showJoke = joke !== null && now < joke.until && now >= rushUntil;
      if (showJoke && joke) drawJoke(ctx, joke.judge, joke.text);
      else if (opts.setupLine && round.index < 3 && now >= rushUntil) drawWrapped(ctx, opts.setupLine, 6, 56, 168, PALETTE[6], "center");
      if (opts.labels) {
        const cols: [string, number][] = [
          [opts.labels.throw, 4],
          [opts.labels.keep, 62],
          [opts.labels.pack, 120],
        ];
        for (const [label, x] of cols) {
          const lines = wrap(label, 56);
          lines.forEach((ln, i) =>
            drawText(ctx, ln, x + Math.floor((56 - textWidth(ln)) / 2), 290 - (lines.length - i) * 9, PALETTE[6]),
          );
        }
      }
      if (explaining())
        drawScoringCard(
          ctx,
          round.played.slice(0, 3).map((p, i) => ({ name: items[i].name, action: p.action, him: items[i].him, her: items[i].her, home: items[i].home })),
        );
      drawActionButtons(ctx);
      if (!round.done && !director.drag() && !flying) {
        const demo = opts.demo?.(round.index) ?? null;
        if (demo) drawDemo(ctx, demo, ITEM_X + 32, ITEM_Y + 32, now - demoAt, calm);
      }
      if (opts.onSkip) drawButton(ctx, SKIP, "Skip", PALETTE[5]);
      if (feedbackFrom !== null) {
        feedbackCount++;
        director.report("feedbackMs", String(Math.round(performance.now() - feedbackFrom)));
        director.report("feedbackCount", String(feedbackCount));
        director.report("faces", `${f?.him},${f?.her}`);
        feedbackFrom = null;
      }
    },
  };
  return scene;
}
