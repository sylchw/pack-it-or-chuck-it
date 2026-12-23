import content from "virtual:content";
import { GAME_NAME } from "./game";
import { PALETTE } from "./palette";
import { createStage, toStage } from "./stage";
import { runControlsDemo } from "./controlsDemo";
import { drawFontSheet } from "./fontSheet";
import { runSheet } from "./sheet";
import { drawTestPattern } from "./testPattern";

document.title = GAME_NAME;
Object.assign(document.body.style, { margin: "0", overflow: "hidden", background: "#111" });
const app = document.querySelector<HTMLDivElement>("#app")!;
Object.assign(app.style, { position: "fixed", inset: "0" });

const stage = createStage(app);
const params = new URLSearchParams(location.search);

if (params.has("pattern")) {
  drawTestPattern(stage.ctx);
} else if (params.has("font")) {
  drawFontSheet(stage.ctx);
} else if (params.has("sheet")) {
  runSheet(stage);
} else if (params.has("controls")) {
  runControlsDemo(stage);
} else {
  stage.ctx.fillStyle = PALETTE[1];
  stage.ctx.fillRect(0, 0, 180, 320);
}

stage.canvas.addEventListener("pointerdown", (e) => {
  const p = toStage(e.clientX, e.clientY, stage.layout());
  stage.canvas.dataset.lastPointer = p ? `${p.x},${p.y}` : "off";
});

(window as unknown as { __content: typeof content }).__content = content;
