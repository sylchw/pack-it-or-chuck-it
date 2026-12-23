import { drawText } from "../font";
import { PALETTE } from "../palette";
import { gap, score } from "../rules/scoring";
import type { RunResult } from "./play";
import type { Scene } from "./scene";

/** Placeholder results until task 1.11. */
export function resultsScene(r: RunResult, onAgain: () => void): Scene {
  const s = score(r.items.map((item, i) => ({ item, action: r.actions[i] })));
  return {
    name: "results",
    input(e) {
      if (e.type === "tap") onAgain();
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawText(ctx, "RESULTS", 6, 6, PALETTE[7]);
      drawText(ctx, `HIM ${s.him}`, 6, 30, PALETTE[12]);
      drawText(ctx, `HER ${s.her}`, 96, 30, PALETTE[14]);
      drawText(ctx, `THE GAP: ${gap(s)}`, 6, 50, PALETTE[10]);
      drawText(ctx, "Tap to play again", 6, 300, PALETTE[6]);
    },
  };
}
