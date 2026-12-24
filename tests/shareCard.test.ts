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

const longest = "Matching couple outfit. You: dumped it. Them: packed it. Nobody can ever see these photos.";

describe("share card", () => {
  it.each<ShareCardView>([
    {
      heading: "MY BAG",
      big: "PERFECT",
      label: "Hong Kong with family, 5 days",
      items: ["passport", "golf", "skincare"],
      facts: "PACKED 12  KEPT 4  CHUCKED 4",
      argument: "Golf clubs: So I am the caddy. How alike do we pack?",
      address: "packitorchuckit.example",
    },
    { heading: "ALIKE", big: "100%", label: "Same suitcase", items: [], facts: "Both packed 9. Both chucked 4.", argument: longest, address: "packitorchuckit.example" },
  ])("shows the big result, the label, one argument and the address ($heading)", (v) => {
    const { rects, lines } = draw(v);
    const text = lines.map((l) => l.text);
    expect(text).toContain(v.big);
    expect(text).toContain(v.address);
    expect(lines.filter((l) => v.argument.includes(l.text) && l.text.length > 3).map((l) => l.text).join(" ")).toBe(v.argument);
    for (const r of rects) expect(r.x >= 0 && r.y >= 0 && r.x + r.w <= 180 && r.y + r.h <= 320).toBe(true);
    for (const l of lines) {
      expect(l.x, l.text).toBeGreaterThanOrEqual(0);
      expect(l.x + l.w, l.text).toBeLessThanOrEqual(180);
    }
    const big = lines.find((l) => l.text === v.big)!;
    for (const l of lines) if (l !== big) expect(l.h).toBeLessThanOrEqual(big.h);
  });
});
