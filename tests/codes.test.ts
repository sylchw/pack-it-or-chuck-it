import { describe, expect, it } from "vitest";
import { loadContent } from "../src/content/load";
import { runItem } from "../src/game";
import {
  ALPHABET,
  type CodedAction,
  decodeResult,
  decodeScenario,
  encodeResult,
  encodeScenario,
  normalise,
  type Scenario,
} from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";
import { drawMovingDay } from "../src/rules/movingDay";
import { mulberry32, int } from "../src/rules/random";
import { type Action, score } from "../src/rules/scoring";

const content = loadContent(`${__dirname}/../packs`);
const ACT: Action[] = ["PACK", "KEEP", "THROW", "THROW"];

function scoreFrom(sc: Scenario, actions: CodedAction[]) {
  const deck = drawMovingDay(sc.seed, content.core, content.packs.singapore).deck.map(runItem);
  return score(deck.map((item, i) => ({ item, action: ACT[actions[i]] })));
}

describe("scenario code", () => {
  it("is 7 characters of Crockford base32", () => {
    const c = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 0x2bcdef });
    expect(c).toMatch(/^[0-9A-HJKMNP-TV-Z]{7}$/);
    expect(decodeScenario(c)).toEqual({
      ok: true,
      scenario: { version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 0x2bcdef },
    });
  });

  it("accepts lower case and reads O as 0, I and L as 1", () => {
    const sc: Scenario = { version: CONTENT_VERSION, pack: "aussie", level: "dice", seed: 4242 };
    const c = encodeScenario(sc);
    const messy = c.toLowerCase().replace(/0/g, "o").replace(/1/g, "l");
    expect(normalise(messy)).toBe(c);
    expect(decodeScenario(messy)).toEqual({ ok: true, scenario: sc });
  });

  it("reports an older version and a bad checksum", () => {
    const old = encodeScenario({ version: CONTENT_VERSION + 1, pack: "singapore", level: "dice", seed: 1 });
    expect(decodeScenario(old)).toEqual({ ok: false, error: "version" });
    const c = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed: 1 });
    const bad = c.slice(0, 3) + (c[3] === "A" ? "B" : "A") + c.slice(4);
    expect(decodeScenario(bad)).toEqual({ ok: false, error: "checksum" });
    expect(decodeScenario("ABC")).toEqual({ ok: false, error: "format" });
    expect(decodeScenario("ABCDEFU")).toEqual({ ok: false, error: "format" });
  });

  it("catches at least 90% of single-character mistakes", () => {
    const rng = mulberry32(2026);
    let caught = 0;
    let total = 0;
    for (let n = 0; n < 1000; n++) {
      const c = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: n % 2 ? "dice" : "movingDay", seed: int(rng, 0x800000) });
      for (let i = 0; i < c.length; i++)
        for (const ch of ALPHABET) {
          if (ch === c[i]) continue;
          total++;
          if (!decodeScenario(c.slice(0, i) + ch + c.slice(i + 1)).ok) caught++;
        }
    }
    console.log(`single-character mistakes caught: ${((100 * caught) / total).toFixed(1)}%`);
    expect(caught / total).toBeGreaterThanOrEqual(0.9);
  });
});

describe("result code", () => {
  it("is 10 characters", () => {
    const sc = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 9 });
    expect(encodeResult(sc, { player: "her", actions: [0, 1, 2, 3], bonuses: 2 })).toMatch(/^[0-9A-HJKMNP-TV-Z]{10}$/);
  });

  it("1,000 random runs survive a round trip with the same scores", () => {
    const rng = mulberry32(7);
    for (let n = 0; n < 1000; n++) {
      const sc: Scenario = { version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: int(rng, 0x800000) };
      const actions = Array.from({ length: 12 }, () => int(rng, 3) as CodedAction);
      const player = (["judge", "him", "her"] as const)[int(rng, 3)];
      const bonuses = int(rng, 3);
      const sCode = encodeScenario(sc);
      const rCode = encodeResult(sCode, { player, actions, bonuses });
      const back = decodeScenario(sCode);
      const res = decodeResult(sCode, rCode, 12);
      expect(back.ok && res.ok).toBe(true);
      if (!back.ok || !res.ok) return;
      expect(res.result).toEqual({ player, actions, bonuses });
      expect(scoreFrom(back.scenario, res.result.actions)).toEqual(scoreFrom(sc, actions));
    }
  });

  it("keeps all 20 actions including packed-then-dumped", () => {
    const sc = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed: 5 });
    const actions = Array.from({ length: 20 }, (_, i) => (i % 4) as CodedAction);
    const r = decodeResult(sc, encodeResult(sc, { player: "him", actions, bonuses: 3 }));
    expect(r).toEqual({ ok: true, result: { player: "him", actions, bonuses: 3 } });
  });

  it("checksum covers the scenario code too", () => {
    const a = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 100 });
    const b = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 101 });
    const r = encodeResult(a, { player: "him", actions: [0, 0, 1], bonuses: 0 });
    expect(decodeResult(a, r).ok).toBe(true);
    expect(decodeResult(b, r)).toEqual({ ok: false, error: "checksum" });
  });
});

describe("codes v2", () => {
  it("carries the spicy flag and a 23-bit seed", () => {
    for (const seed of [0, 1, 0x7fffff, 0x2bcdef]) {
      const sc: Scenario = { version: CONTENT_VERSION, pack: "singapore", level: "dice", seed, spicy: true };
      expect(decodeScenario(encodeScenario(sc))).toEqual({ ok: true, scenario: sc });
      const plain = { ...sc, spicy: undefined };
      delete plain.spicy;
      expect(decodeScenario(encodeScenario(plain))).toEqual({ ok: true, scenario: plain });
    }
    expect(() => encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "dice", seed: 0x800000 })).toThrow();
  });

  it("refuses a code made before the redesign", () => {
    const v1 = encodeScenario({ version: 1, pack: "singapore", level: "dice", seed: 4242 });
    expect(decodeScenario(v1)).toEqual({ ok: false, error: "version" });
  });

  it("1,000 random spicy codes round-trip", () => {
    const rng = mulberry32(99);
    for (let n = 0; n < 1000; n++) {
      const sc: Scenario = { version: CONTENT_VERSION, pack: "aussie", level: "dice", seed: int(rng, 0x800000), spicy: true };
      expect(decodeScenario(encodeScenario(sc))).toEqual({ ok: true, scenario: sc });
    }
  });
});
