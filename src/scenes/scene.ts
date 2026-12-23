import type { InputEvent } from "../input";

export interface Scene {
  readonly name: string;
  update?(now: number): void;
  draw(ctx: CanvasRenderingContext2D, now: number): void;
  input?(e: InputEvent, now: number): void;
  /** Called when another scene replaces this one. */
  leave?(): void;
}

export interface Director {
  go(scene: Scene): void;
  /** Current drag offset in stage pixels, for items that follow the finger. */
  drag(): { dx: number; dy: number } | null;
  /** Exposes state on the canvas for automated tests. */
  report(key: string, value: string): void;
  /** Shows a short notice over the current screen. */
  toast(text: string): void;
}
