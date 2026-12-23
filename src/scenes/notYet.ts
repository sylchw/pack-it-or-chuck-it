import { drawCentered, drawWrapped } from "../font";
import { PALETTE } from "../palette";
import type { Scene } from "./scene";

/** Holding screen for parts of the game that are not built yet, or a message to read. */
export function notYetScene(what: string, back: () => void, message = false): Scene {
  return {
    name: message ? "message" : "notYet",
    input(e) {
      if (e.type === "tap") back();
    },
    draw(ctx) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawWrapped(ctx, message ? what : `${what} are not built yet.`, 6, 140, 168, PALETTE[7], "center");
      drawCentered(ctx, "Tap to go back", 180, PALETTE[6]);
    },
  };
}
