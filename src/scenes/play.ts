import { drawSprite } from "../art/draw";
import type { Bonus, MovingDayItem } from "../content/types";
import { drawWrapped, LINE_H } from "../font";
import { ActionGate } from "../input";
import { PALETTE } from "../palette";
import { isRush, type Level, Round } from "../rules/round";
import type { Action } from "../rules/scoring";
import { STAGE_W } from "../stage";
import { actionButtonAt, drawActionButtons } from "../ui";
import type { Director, Scene } from "./scene";

export interface RunItem {
  id: string;
  name: string;
  him: number;
  her: number;
  home: boolean;
  gold?: boolean;
  line: MovingDayItem["line"];
}

export interface RunResult {
  level: Level;
  items: RunItem[];
  actions: Action[];
  timedOut: boolean[];
  bonuses: Bonus[];
}

export function playScene(
  director: Director,
  level: Level,
  items: RunItem[],
  bonuses: Bonus[],
  onDone: (r: RunResult) => void,
): Scene {
  const round = new Round(level, items.length);
  const gate = new ActionGate();
  let started = false;

  const next = (now: number) => {
    if (round.done) {
      gate.close();
      onDone({
        level,
        items,
        actions: round.played.map((p) => p.action),
        timedOut: round.played.map((p) => p.timedOut),
        bonuses,
      });
      return;
    }
    gate.open(now);
  };

  const scene: Scene = {
    name: "play",
    update(now) {
      if (!started) {
        started = true;
        round.start(now);
        gate.open(now);
      }
      if (round.tick(now)) next(now);
    },
    input(e, now) {
      if (round.done) return;
      const action = e.type === "action" ? e.action : actionButtonAt(e.x, e.y);
      if (!action || !gate.accepts(now)) return;
      round.act(action, now);
      next(now);
    },
    draw(ctx, now) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawSprite(ctx, "judge_him_pleased", 2, 2);
      drawSprite(ctx, "judge_her_pleased", 146, 2);
      for (let i = 0; i < items.length; i++) {
        ctx.fillStyle = i < round.index ? PALETTE[6] : i === round.index ? PALETTE[10] : PALETTE[5];
        ctx.fillRect(40 + i * 9, 16, 6, 6);
      }
      if (round.done) return;
      const item = items[round.index];
      const d = director.drag();
      const ox = d ? Math.round(d.dx) : 0;
      const oy = d ? Math.max(0, Math.round(d.dy)) : 0;
      drawSprite(ctx, item.id, 58 + ox, 80 + oy, 4);
      drawWrapped(ctx, item.name, 6, 156, STAGE_W - 12, PALETTE[7], "center");
      if (round.limit() !== null) {
        const rush = isRush(level, round.index, items.length);
        const w = Math.round(160 * round.timeLeft(now));
        ctx.fillStyle = PALETTE[5];
        ctx.fillRect(10, 178 + LINE_H, 160, 4);
        ctx.fillStyle = rush ? PALETTE[8] : PALETTE[10];
        ctx.fillRect(10, 178 + LINE_H, w, 4);
      }
      drawActionButtons(ctx);
    },
  };
  return scene;
}
