import { describe, expect, it } from "vitest";
import type { Bonus } from "../src/content/types";
import { textLog } from "../src/font";
import { weighIn, type PackedItem } from "../src/rules/scale";
import { CARD_TOP, scaleDuration, scaleScene, VERDICT_Y } from "../src/scenes/scale";

const ctx = { fillStyle: "", fillRect: () => undefined } as unknown as CanvasRenderingContext2D;
const lines = { clear: "CLEAR LINE", saved: "SAVED LINE", over: "OVER LINE", perfect: "PERFECT LINE" };
const item = (index: number, kg: number, cloth = false): PackedItem => ({ index, tenths: Math.round(kg * 10), cloth });

function endText(packed: PackedItem[], cards: Bonus[], bag: 7 | 20 | 30 = 7): string[] {
  const w = weighIn(bag, packed, cards.map((c) => c.effect));
  const scene = scaleScene(w, packed.length, cards, lines, { 0: "Gaming PC", 1: "Socks" }, () => undefined, () => undefined);
  scene.draw(ctx, 0);
  textLog.lines = [];
  textLog.on = true;
  scene.draw(ctx, scaleDuration(w) + 1);
  textLog.on = false;
  return textLog.lines.map((l) => l.text);
}

const pocket: Bonus = { id: "pocket", effect: { kind: "pocket" }, text: "Into the jacket pocket" };
const wear: Bonus = { id: "wear", effect: { kind: "wear" }, text: "Wear it on the plane" };
const allowance: Bonus = { id: "friend", effect: { kind: "allowance", kg: 5 }, text: "Friend has space" };

describe("cards at the scale, on screen", () => {
  it("pocket rescues the bag and shows the saved line", () => {
    const t = endText([item(0, 4.5), item(1, 0.5)], [pocket]);
    expect(t).toContain("SAVED LINE");
    expect(t.join(" ")).toContain("Into the jacket pocket");
    expect(t.join(" ")).toContain("Socks weighs nothing");
  });

  it("wear rescues the bag and shows the saved line", () => {
    expect(endText([item(0, 2, true), item(1, 4.5)], [wear])).toContain("SAVED LINE");
  });

  it("allowance rescues the bag and shows the saved line", () => {
    const t = endText([item(0, 8.5)], [allowance]);
    expect(t).toContain("SAVED LINE");
    expect(t).toContain("Limit 12.0 kg");
  });

  it("a card is not played while the bag is under, so the clear line shows", () => {
    const t = endText([item(0, 1.5)], [pocket]);
    expect(t).toContain("CLEAR LINE");
    expect(t.join(" ")).not.toContain("jacket pocket");
  });

  it("an unsaved bag shows the over line and the kg over", () => {
    const t = endText([item(0, 7.5)], [pocket]);
    expect(t).toContain("OVER LINE");
    expect(t).toContain("3.0 kg over");
  });
});

describe("bonus cards say what they do (task 5.17)", () => {
  it("every pack card shows its effect when played, above the verdict", async () => {
    const { loadContent } = await import("../src/content/load");
    const { effectLine } = await import("../src/rules/cardText");
    const content = loadContent(`${__dirname}/../packs`);
    for (const p of Object.values(content.packs))
      for (const card of p.bonuses) {
        if (card.effect.kind === "forgive") continue;
        const packed = [item(0, 9, true), item(1, 0.5)];
        const w = weighIn(7, packed, [card.effect]);
        expect(w.plays.length, card.id).toBe(1);
        const scene = scaleScene(w, 2, [card], lines, { 0: "Five just-in-case outfits", 1: "Lucky undies, 3 holes" }, () => undefined, () => undefined);
        scene.draw(ctx, 0);
        textLog.lines = [];
        textLog.on = true;
        scene.draw(ctx, scaleDuration(w) + 1);
        textLog.on = false;
        const all = textLog.lines.map((l) => l.text).join(" ");
        expect(all, card.id).toContain(effectLine(card.effect).split(" ")[0]);
        const cardLines = textLog.lines.filter((l) => l.y >= CARD_TOP && l.y < VERDICT_Y);
        for (const l of cardLines) expect(l.y + l.h, l.text).toBeLessThanOrEqual(VERDICT_Y - 4);
        for (const l of textLog.lines) expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
      }
  });
});
