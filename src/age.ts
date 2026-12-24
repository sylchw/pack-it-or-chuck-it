import { loadSetting, saveSetting } from "./settings";

/** True once this phone has answered the age question. */
export const ageAsked = (): boolean => loadSetting("adult") !== null;
export const isAdult = (): boolean => loadSetting("adult") === "yes";
export const spicyOn = (): boolean => isAdult() && loadSetting("spicy") === "1";

export function setAdult(yes: boolean): void {
  saveSetting("adult", yes ? "yes" : "no");
  if (!yes) saveSetting("spicy", "0");
}

export function setSpicy(on: boolean): void {
  saveSetting("spicy", on && isAdult() ? "1" : "0");
}

export const SPICY_REFUSED = "This trip has an 18+ item. Ask for a different code.";
