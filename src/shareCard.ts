import { drawSprite } from "./art/draw";
import { drawCentered, drawWrapped, textWidth, drawText } from "./font";
import { PALETTE } from "./palette";

export const CARD_W = 1080;
export const CARD_H = 1920;
const SCALE = CARD_W / 180;

export interface ShareCardView {
  /** "THE GAP" for one player, "COUPLE GAP" for a head-to-head. */
  heading: string;
  gap: number;
  label: string;
  rows: { name: string; him: number; her: number }[];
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
  drawCentered(ctx, String(v.gap), 78, PALETTE[10], 6);
  drawWrapped(ctx, v.label, 6, 124, 168, PALETTE[7], "center");

  drawSprite(ctx, "judge_him_pleased", 30, 148);
  drawSprite(ctx, "judge_her_pleased", 118, 148);
  drawText(ctx, "HIM", 32, 184, PALETTE[12], 2);
  drawText(ctx, "HER", 120, 184, PALETTE[14], 2);
  v.rows.forEach((r, i) => {
    const y = 202 + i * 18;
    if (v.rows.length > 1) drawText(ctx, r.name.slice(0, 2), 4, y, PALETTE[6], 2);
    const him = String(r.him);
    const her = String(r.her);
    drawText(ctx, him, 48 - Math.floor((textWidth(him) * 2) / 2), y, PALETTE[7], 2);
    drawText(ctx, her, 136 - Math.floor((textWidth(her) * 2) / 2), y, PALETTE[7], 2);
  });

  const top = 202 + v.rows.length * 18 + 6;
  ctx.fillStyle = PALETTE[5];
  ctx.fillRect(6, top, 168, 302 - top - 6);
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
