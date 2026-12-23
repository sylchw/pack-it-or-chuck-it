import { drawCentered, drawText, drawWrapped, textWidth } from "../font";
import { PALETTE } from "../palette";
import { SCENARIO_LEN } from "../rules/codes";
import type { Layout } from "../stage";
import { drawButton, inside, type Rect } from "../ui";
import type { Scene } from "./scene";

const FIELD: Rect = { x: 20, y: 110, w: 140, h: 24 };
const GO: Rect = { x: 20, y: 200, w: 140, h: 24 };
const BACK: Rect = { x: 50, y: 232, w: 80, h: 16 };

/**
 * Typed code entry. A transparent text input sits over the field so phones open their keyboard;
 * the stage draws what was typed in the pixel font.
 */
export function codeScene(
  parent: HTMLElement,
  layout: () => Layout,
  submit: (code: string) => string | null,
  back: () => void,
): Scene {
  let error: string | null = null;
  const el = document.createElement("input");
  el.id = "code-input";
  el.autocomplete = "off";
  el.autocapitalize = "characters";
  el.spellcheck = false;
  el.maxLength = 40;
  el.setAttribute("aria-label", "Enter a code");
  Object.assign(el.style, { position: "absolute", opacity: "0", border: "0", padding: "0", fontSize: "16px" });
  parent.appendChild(el);
  const place = () => {
    const l = layout();
    const k = l.scale / l.dpr;
    Object.assign(el.style, {
      left: `${l.left + FIELD.x * k}px`,
      top: `${l.top + FIELD.y * k}px`,
      width: `${FIELD.w * k}px`,
      height: `${FIELD.h * k}px`,
    });
  };
  place();
  window.addEventListener("resize", place);
  const go = () => {
    error = submit(el.value);
  };
  el.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") go();
    if (e.key === "Escape") back();
  });
  el.addEventListener("input", () => (error = null));
  setTimeout(() => el.focus(), 0);

  return {
    name: "code",
    input(e) {
      if (e.type !== "tap") return;
      if (inside(GO, e.x, e.y)) go();
      else if (inside(BACK, e.x, e.y)) back();
      else if (inside(FIELD, e.x, e.y)) el.focus();
    },
    leave() {
      window.removeEventListener("resize", place);
      el.remove();
    },
    draw(ctx, now) {
      ctx.fillStyle = PALETTE[1];
      ctx.fillRect(0, 0, 180, 320);
      drawCentered(ctx, "ENTER A CODE", 60, PALETTE[10], 2);
      drawCentered(ctx, `${SCENARIO_LEN} letters and numbers`, 84, PALETTE[6]);
      ctx.fillStyle = PALETTE[0];
      ctx.fillRect(FIELD.x, FIELD.y, FIELD.w, FIELD.h);
      const shown = el.value.toUpperCase().slice(-11);
      const x = FIELD.x + Math.floor((FIELD.w - textWidth(shown) * 2) / 2);
      drawText(ctx, shown, x, FIELD.y + 5, PALETTE[7], 2);
      if (document.activeElement === el && Math.floor(now / 500) % 2 === 0) {
        ctx.fillStyle = PALETTE[10];
        ctx.fillRect(x + textWidth(shown) * 2 + 2, FIELD.y + 4, 2, 16);
      }
      if (error) drawWrapped(ctx, error, 10, 144, 160, PALETTE[8], "center");
      drawButton(ctx, GO, "Play this code", PALETTE[3]);
      drawButton(ctx, BACK, "Back", PALETTE[5]);
    },
  };
}
