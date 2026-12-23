import { describe, expect, it } from "vitest";
import { coachLine } from "../src/rules/coaching";

describe("coachLine", () => {
  it("teaches one thing at a time", () => {
    const lines = Array.from({ length: 12 }, (_, i) => coachLine(i, 12, "RUSH"));
    expect(lines.slice(0, 3)).toEqual(["Swipe right to pack", "down to leave at mum's", "left to chuck"]);
    expect(new Set(lines.slice(3, 9))).toEqual(new Set(["Be quick. Quick swipes fill the meter."]));
    expect(lines.slice(9)).toEqual(["RUSH", "RUSH", "RUSH"]);
  });
});
