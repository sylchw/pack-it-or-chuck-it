import { loadSetting, saveSetting } from "./settings";

export type Player = "him" | "her" | "judge";

export const PLAYER_LABEL: Record<Player, string> = { him: "Him", her: "Her", judge: "Just judge me" };

export function savedPlayer(): Player | null {
  const p = loadSetting("player");
  return p === "him" || p === "her" || p === "judge" ? p : null;
}

export function savePlayer(p: Player): void {
  saveSetting("player", p);
}

export function movingDayDone(): boolean {
  return loadSetting("movingDayDone") === "1";
}

export function markMovingDayDone(): void {
  saveSetting("movingDayDone", "1");
}
