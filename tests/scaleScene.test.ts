import { describe, expect, it } from "vitest";
import type { Bonus } from "../src/content/types";
import { textLog } from "../src/font";
import { weighIn, type PackedItem } from "../src/rules/scale";
import { scaleDuration, scaleScene } from "../src/scenes/scale";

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
