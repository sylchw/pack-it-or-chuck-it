import { GAME_NAME } from "./game";

const app = document.querySelector<HTMLDivElement>("#app");
if (app) app.textContent = GAME_NAME;
