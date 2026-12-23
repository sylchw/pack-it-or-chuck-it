import { drawText } from "./font";
import { ActionGate, attachInput } from "./input";
import { PALETTE } from "./palette";
import type { Stage } from "./stage";
import { actionButtonAt, drawActionButtons } from "./ui";

/** Test page for the controls: shows the last accepted action. */
export function runControlsDemo(stage: Stage): void {
  const gate = new ActionGate();
  let last = "none";
  let count = 0;
  const draw = () => {
    const { ctx } = stage;
    ctx.fillStyle = PALETTE[1];
    ctx.fillRect(0, 0, 180, 320);
    drawText(ctx, "CONTROLS TEST", 6, 6, PALETTE[7]);
    drawText(ctx, `Last: ${last}`, 6, 30, PALETTE[10]);
    drawText(ctx, `Accepted: ${count}`, 6, 42, PALETTE[7]);
    drawActionButtons(ctx);
    stage.canvas.dataset.lastAction = last;
    stage.canvas.dataset.accepted = String(count);
  };
  const accept = (action: string, via: string) => {
    if (!gate.accepts(performance.now())) return;
    last = `${action} ${via}`;
    count++;
    gate.open(performance.now());
    draw();
  };
  attachInput(stage.canvas, stage.layout, (e) => {
    if (e.type === "action") accept(e.action, e.via);
    else if (e.type === "tap") {
      const a = actionButtonAt(e.x, e.y);
      if (a) accept(a, "button");
    }
  });
  gate.open(performance.now());
  draw();
}
