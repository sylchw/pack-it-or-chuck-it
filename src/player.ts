import { loadSetting, saveSetting } from "./settings";

export function movingDayDone(): boolean {
  return loadSetting("movingDayDone") === "1";
}

export function markMovingDayDone(): void {
  saveSetting("movingDayDone", "1");
}
