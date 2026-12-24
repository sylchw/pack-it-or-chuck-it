import { drawSprite } from "./art/draw";
import { drawCentered, drawWrapped, textWidth } from "./font";
import { PALETTE } from "./palette";

export const CARD_W = 1080;
export const CARD_H = 1920;
const SCALE = CARD_W / 180;

export interface ShareCardView {
  /** "MY BAG" for one player, "ALIKE" for a comparison. */
  heading: string;
  /** The biggest text: the bag's fate, or the similarity such as "72%". */
  big: string;
  label: string;
  /** Up to three item pictures. */
  items: string[];
  facts: string;
  argument: string;
  address: string;
}

/** Draws the card on the 180×320 stage grid; the caller scales it to 1080×1920. */
export function drawShareCard(ctx: CanvasRenderingContext2D, v: ShareCardView): void {
  ctx.fillStyle = PALETTE[1];
  ctx.fillRect(0, 0, 180, 320);
  drawCentered(ctx, "PACK IT", 10, PALETTE[11], 2);
  drawCentered(ctx, "or CHUCK IT", 28, PALETTE[8], 2);

  drawCentered(ctx, v.heading, 58, PALETTE[10], 2);
  const bigScale = [6, 5, 4, 3, 2].find((s) => textWidth(v.big) * s <= 172) ?? 2;
  drawCentered(ctx, v.big, 78, PALETTE[10], bigScale);
  drawWrapped(ctx, v.label, 6, 124, 168, PALETTE[7], "center");

  const shown = v.items.slice(0, 3);
  shown.forEach((id, i) => drawSprite(ctx, id, Math.round(90 - (shown.length * 40) / 2 + i * 40 + 4), 146, 2));
  drawCentered(ctx, v.facts, 184, PALETTE[6]);

  const top = 198;
  ctx.fillStyle = PALETTE[5];
  ctx.fillRect(6, top, 168, 296 - top);
  drawWrapped(ctx, v.argument, 10, top + 4, 160, PALETTE[7], "center");

  drawCentered(ctx, v.address, 306, PALETTE[10]);
}

/** Renders the card to a 1080×1920 canvas with sharp pixels. */
export function renderShareCard(v: ShareCardView): HTMLCanvasElement {
  const small = document.createElement("canvas");
  small.width = 180;
  small.height = 320;
  drawShareCard(small.getContext("2d")!, v);
  const big = document.createElement("canvas");
  big.width = CARD_W;
  big.height = CARD_H;
  const ctx = big.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(SCALE, SCALE);
  ctx.drawImage(small, 0, 0);
  return big;
}

export type SaveOutcome = "shared" | "downloaded" | "cancelled" | "failed";

/** Shares the picture where the phone supports files, otherwise downloads it. */
export async function saveShareCard(v: ShareCardView, fileName: string): Promise<SaveOutcome> {
  const canvas = renderShareCard(v);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return "failed";
  const file = new File([blob], fileName, { type: "image/png" });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Pack It or Chuck It" });
      return "shared";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return "downloaded";
}
