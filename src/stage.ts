export const STAGE_W = 180;
export const STAGE_H = 320;

export interface Layout {
  /** Device pixels per stage pixel. */
  scale: number;
  /** Stage position and size in CSS pixels, aligned to whole device pixels. */
  left: number;
  top: number;
  width: number;
  height: number;
  dpr: number;
}

export function computeLayout(viewW: number, viewH: number, dpr: number): Layout {
  const devW = Math.floor(viewW * dpr);
  const devH = Math.floor(viewH * dpr);
  const scale = Math.max(1, Math.floor(Math.min(devW / STAGE_W, devH / STAGE_H)));
  const w = STAGE_W * scale;
  const h = STAGE_H * scale;
  return {
    scale,
    left: Math.floor((devW - w) / 2) / dpr,
    top: Math.floor((devH - h) / 2) / dpr,
    width: w / dpr,
    height: h / dpr,
    dpr,
  };
}

/** Converts a client (CSS pixel) position to a stage pixel, or null when off the stage. */
export function toStage(clientX: number, clientY: number, layout: Layout): { x: number; y: number } | null {
  const x = Math.floor(((clientX - layout.left) * layout.dpr) / layout.scale);
  const y = Math.floor(((clientY - layout.top) * layout.dpr) / layout.scale);
  if (x < 0 || y < 0 || x >= STAGE_W || y >= STAGE_H) return null;
  return { x, y };
}

export interface Stage {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  layout(): Layout;
}

export function createStage(parent: HTMLElement): Stage {
  const canvas = document.createElement("canvas");
  canvas.width = STAGE_W;
  canvas.height = STAGE_H;
  canvas.id = "stage";
  Object.assign(canvas.style, {
    position: "absolute",
    imageRendering: "pixelated",
    touchAction: "none",
  });
  parent.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available");
  ctx.imageSmoothingEnabled = false;

  let current = computeLayout(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
  const apply = () => {
    current = computeLayout(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
    Object.assign(canvas.style, {
      left: `${current.left}px`,
      top: `${current.top}px`,
      width: `${current.width}px`,
      height: `${current.height}px`,
    });
  };
  apply();
  window.addEventListener("resize", apply);
  canvas.addEventListener("pointerdown", (e) => {
    const p = toStage(e.clientX, e.clientY, current);
    canvas.dataset.lastPointer = p ? `${p.x},${p.y}` : "off";
  });
  return { canvas, ctx, layout: () => current };
}
