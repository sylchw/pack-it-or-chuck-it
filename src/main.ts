import content, { activePack } from "virtual:content";
import { runControlsDemo } from "./controlsDemo";
import { drawFontSheet } from "./fontSheet";
import { GAME_NAME, startGame } from "./game";
import { runSheet } from "./sheet";
import { createStage } from "./stage";
import { drawTestPattern } from "./testPattern";

document.title = GAME_NAME;
Object.assign(document.body.style, { margin: "0", overflow: "hidden", background: "#111", overscrollBehavior: "none", touchAction: "none" });
// In-app browsers pull to refresh or close the page on a swipe down that starts outside the canvas.
Object.assign(document.documentElement.style, { overscrollBehavior: "none", overflow: "hidden" });
document.addEventListener("touchmove", (e) => {
  if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
}, { passive: false });
const app = document.querySelector<HTMLDivElement>("#app")!;
Object.assign(app.style, { position: "fixed", inset: "0" });

const stage = createStage(app);
const params = new URLSearchParams(location.search);

if (params.has("pattern")) drawTestPattern(stage.ctx);
else if (params.has("font")) drawFontSheet(stage.ctx);
else if (params.has("sheet")) runSheet(stage);
else if (params.has("controls")) runControlsDemo(stage);
else {
  const seed = params.get("seed");
  const pack = activePack ? content.packs[activePack] : undefined;
  startGame(stage, { pack, hash: location.hash, seed: seed === null ? undefined : Number(seed) & 0x7fffff });
}
