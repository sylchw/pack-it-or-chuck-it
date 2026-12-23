import { drawCentered, drawWrapped } from "../font";
import { PALETTE } from "../palette";
import type { Scene } from "./scene";

/** Holding screen for parts of the game that are not built yet. */
export function notYetScene(what: string, back: () => void): Scene {
  return {
    name: "notYet",
    input(e) {
      if (e.type === "tap") back();
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawWrapped(ctx, `${what} are not built yet.`, 6, 140, 168, PALETTE[7], "center");
      drawCentered(ctx, "Tap to go back", 170, PALETTE[6]);
    },
  };
}
