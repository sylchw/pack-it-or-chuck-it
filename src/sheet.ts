import content from "virtual:content";
import { drawSprite, hasPicture } from "./art/draw";
import { drawText } from "./font";
import { PALETTE } from "./palette";
import type { Stage } from "./stage";

/** Every picture id the game needs, followed by any extra drawn sprites. */
export function sheetIds(): string[] {
  const ids = [
    ...content.core.movingDay.map((i) => i.id),
    ...["him", "her"].flatMap((w) => ["pleased", "shocked", "disgusted"].map((f) => `judge_${w}_${f}`)),
    ...Object.values(content.packs).flatMap((p) => p.movingDay.map((i) => i.id)),
    ...content.core.tripItems.map((i) => i.id),
    ...Object.values(content.packs).flatMap((p) => p.items.map((i) => i.id)),
  ];
  const seen = new Set<string>();
  return ids.filter((id) => !seen.has(id) && seen.add(id));
}

/** Sprite sheet page: each picture at 2× with its id, paged by tapping. */
export function runSheet(stage: Stage): void {
  const ids = sheetIds();
  const perPage = 8;
  let page = 0;
  const pages = Math.ceil(ids.length / perPage);
  const draw = () => {
    const { ctx } = stage;
    ctx.fillStyle = PALETTE[1];
    ctx.fillRect(0, 0, 180, 320);
    const missing = ids.filter((id) => !hasPicture(id)).length;
    drawText(ctx, `SPRITES ${page + 1}/${pages}`, 4, 4, PALETTE[7]);
    drawText(ctx, `${missing} missing`, 120, 4, missing ? PALETTE[14] : PALETTE[11]);
    ids.slice(page * perPage, (page + 1) * perPage).forEach((id, i) => {
      const x = 4 + (i % 2) * 88;
      const y = 16 + Math.floor(i / 2) * 72;
      const judge = id.startsWith("judge_");
      ctx.fillStyle = PALETTE[5];
      ctx.fillRect(x, y, 84, 48);
      drawSprite(ctx, id, x + 26, y + 8, judge ? 1 : 2);
      const ink = hasPicture(id) ? PALETTE[7] : PALETTE[14];
      drawText(ctx, id.slice(0, 14), x, y + 50, ink);
      if (id.length > 14) drawText(ctx, id.slice(14), x, y + 59, ink);
    });
    drawText(ctx, "Tap for next page", 4, 310, PALETTE[6]);
    stage.canvas.dataset.page = String(page);
    stage.canvas.dataset.pages = String(pages);
    stage.canvas.dataset.missing = ids.filter((id) => !hasPicture(id)).join(",");
  };
  stage.canvas.addEventListener("pointerup", () => {
    page = (page + 1) % pages;
    draw();
  });
  draw();
}
