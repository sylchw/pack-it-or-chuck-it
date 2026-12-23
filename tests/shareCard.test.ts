import { describe, expect, it } from "vitest";
import { textLog } from "../src/font";
import { drawShareCard, type ShareCardView } from "../src/shareCard";

function draw(v: ShareCardView) {
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  const ctx = { fillStyle: "", fillRect: (x: number, y: number, w: number, h: number) => rects.push({ x, y, w, h }) } as unknown as CanvasRenderingContext2D;
  textLog.lines = [];
  textLog.on = true;
  drawShareCard(ctx, v);
  textLog.on = false;
  return { rects, lines: [...textLog.lines] };
}

const longest = "Matching couple outfit. PLAYER 1: dumped it. PLAYER 2: packed it.";

describe("share card", () => {
  it.each<ShareCardView>([
    { heading: "THE GAP", gap: 186, label: "Cannot be left alone with a bag", rows: [{ name: "", him: -100, her: 100 }], argument: "5 just-in-case outfits. HIM: In case of what?", address: "packitorchuckit.example" },
    { heading: "COUPLE GAP", gap: 99, label: "Separate suitcases", rows: [{ name: "HIM", him: -88, her: 64 }, { name: "HER", him: 12, her: -100 }], argument: longest, address: "packitorchuckit.example" },
  ])("shows the gap, both scores, one argument and the address ($heading)", (v) => {
    const { rects, lines } = draw(v);
    const text = lines.map((l) => l.text);
    expect(text).toContain(String(v.gap));
    for (const r of v.rows) {
      expect(text).toContain(String(r.him));
      expect(text).toContain(String(r.her));
    }
    expect(lines.filter((l) => v.argument.includes(l.text) && l.text.length > 3).map((l) => l.text).join(" ")).toBe(
      v.argument.replace(/\s+/g, " "),
    );
    expect(text).toContain(v.address);
    for (const r of rects) expect(r.x >= 0 && r.y >= 0 && r.x + r.w <= 180 && r.y + r.h <= 320).toBe(true);
    for (const l of lines) {
      expect(l.x, l.text).toBeGreaterThanOrEqual(0);
      expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
    }
    const gapLine = lines.find((l) => l.text === String(v.gap))!;
    expect(gapLine.scale).toBe(6);
    for (const r of v.rows) expect(lines.find((l) => l.text === String(r.him))!.scale).toBeGreaterThanOrEqual(2);
  });
});
