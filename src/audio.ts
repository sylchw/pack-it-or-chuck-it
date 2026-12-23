import type { Action } from "./rules/scoring";
import { loadSetting, saveSetting } from "./settings";

let ctx: AudioContext | null = null;
let muted = loadSetting("muted") === "1";
let played = 0;
let last = "";

export function isMuted(): boolean {
  return muted;
}

export function setMuted(m: boolean): void {
  muted = m;
  saveSetting("muted", m ? "1" : "0");
}

/** Call from a user gesture. Browsers only allow sound after the first tap. */
export function unlockAudio(): void {
  if (ctx || typeof AudioContext === "undefined") return;
  // Automated test browsers stay silent; which sound would play is still recorded.
  if (navigator.webdriver) return;
  ctx = new AudioContext();
}

export function soundsPlayed(): number {
  return played;
}

export function lastSound(): string {
  return last;
}

function tone(freq: number, endFreq: number, ms: number, type: OscillatorType, gain = 0.25): void {
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(endFreq, t + ms / 1000);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + ms / 1000 + 0.02);
}

function noise(ms: number, from: number, to: number, gain = 0.3): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.ceil((ctx.sampleRate * ms) / 1000);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let s = 12345;
  for (let i = 0; i < len; i++) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    d[i] = (s / 0x3fffffff - 1) * (1 - i / len);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + ms / 1000);
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

/** PACK thuds into the bag, KEEP clunks onto the shelf, THROW splashes into the bin. */
export function playAction(action: Action): void {
  momentsHeard.add("swipe");
  played++;
  last = action;
  if (muted || !ctx) return;
  if (action === "PACK") {
    tone(140, 50, 160, "sine", 0.5);
    noise(60, 400, 200, 0.2);
  } else if (action === "KEEP") {
    tone(520, 380, 70, "square", 0.12);
    tone(260, 200, 120, "triangle", 0.25);
  } else {
    noise(300, 2500, 500, 0.35);
    tone(700, 200, 200, "sine", 0.1);
  }
}

export function buzz(ms = 15): void {
  if (!muted && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(ms);
}

/** A short note that rises with each quick swipe in a row. */
export function playStreakNote(run: number): void {
  momentsHeard.add("streak");
  if (muted || !ctx) return;
  const f = 440 * Math.pow(2, Math.min(run, 12) / 12);
  tone(f, f * 1.01, 90, "square", 0.08);
}

/** Bonus card earned. */
export function playCard(): void {
  momentsHeard.add("card");
  played++;
  last = "CARD";
  if (muted || !ctx) return;
  tone(660, 990, 120, "square", 0.12);
  tone(990, 1320, 160, "triangle", 0.1);
}

/** Scale sounds: the thump, a ticking climb, a card chime, then the result. */
export function playScale(phase: string, outcome: "clear" | "saved" | "over"): void {
  momentsHeard.add("scale");
  played++;
  last = `SCALE:${phase}`;
  if (muted || !ctx) return;
  if (phase === "climb") {
    tone(90, 40, 220, "sine", 0.5);
    noise(80, 300, 150, 0.25);
  } else if (phase === "wobble") tone(300, 320, 300, "triangle", 0.08);
  else if (phase.startsWith("card")) tone(880, 1320, 160, "square", 0.1);
  else if (phase === "verdict") {
    if (outcome === "over") tone(200, 80, 500, "sawtooth", 0.15);
    else {
      tone(523, 784, 180, "square", 0.12);
      tone(784, 1046, 260, "triangle", 0.1);
    }
  }
}

/** Taxi rush horn. */
export function playRush(): void {
  momentsHeard.add("rush");
  if (muted || !ctx) return;
  tone(330, 330, 140, "square", 0.12);
  setTimeout(() => tone(330, 330, 200, "square", 0.12), 180);
}

/** Score reveal: ticks while scores count, a flip for forgive cards, the biggest slam for the gap. */
export function playReveal(step: string): void {
  momentsHeard.add("reveal");
  if (muted || !ctx) return;
  if (step === "him" || step === "her") tone(step === "him" ? 300 : 360, step === "him" ? 600 : 720, 900, "square", 0.05);
  else if (step === "forgive") tone(600, 900, 150, "triangle", 0.12);
  else if (step === "gap") {
    tone(70, 30, 600, "sawtooth", 0.4);
    noise(400, 800, 100, 0.5);
    tone(140, 60, 500, "square", 0.2);
  } else if (step === "title") noise(120, 2000, 800, 0.25);
}

/** Every moment that has a sound, recorded even while muted so tests can check coverage. */
export const momentsHeard = new Set<string>();

function moment(name: string): boolean {
  momentsHeard.add(name);
  return !muted && !!ctx;
}

/** A gold item appears: a bright shimmer. */
export function playGold(): void {
  if (!moment("gold")) return;
  [1046, 1318, 1568, 2093].forEach((f, i) => setTimeout(() => tone(f, f, 90, "triangle", 0.07), i * 60));
}

/** The airport floor opens: a murmuring queue and a zip. */
export function playFloor(): void {
  if (!moment("floor")) return;
  noise(500, 600, 300, 0.15);
  tone(900, 300, 250, "sawtooth", 0.05);
}

/** A new passport stamp: a thump and a ding. */
export function playStamp(): void {
  if (!moment("stamp")) return;
  tone(120, 60, 120, "sine", 0.4);
  setTimeout(() => tone(1568, 1568, 300, "triangle", 0.12), 120);
}

let music: { timer: ReturnType<typeof setTimeout>; step: number; fast: boolean } | null = null;
const BASS = [110, 110, 165, 147, 110, 110, 196, 165];
const LEAD = [440, 0, 523, 0, 587, 523, 440, 0];

/** Simple looping music for a run. It plays half again as fast during the rush. */
export function startMusic(): void {
  stopMusic();
  momentsHeard.add("music");
  music = { timer: setTimeout(() => undefined, 0), step: 0, fast: false };
  const tick = () => {
    if (!music) return;
    if (!muted && ctx) {
      const s = music.step % BASS.length;
      tone(BASS[s], BASS[s], 140, "triangle", 0.08);
      if (LEAD[s]) tone(LEAD[s], LEAD[s], 90, "square", 0.025);
    }
    music.step++;
    music.timer = setTimeout(tick, music.fast ? 160 : 240);
  };
  tick();
}

export function setMusicFast(fast: boolean): void {
  if (music) {
    if (fast && !music.fast) momentsHeard.add("music-fast");
    music.fast = fast;
  }
}

export function stopMusic(): void {
  if (music) clearTimeout(music.timer);
  music = null;
}
