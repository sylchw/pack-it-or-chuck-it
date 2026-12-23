import { describe, expect, it } from "vitest";
import { GAME_NAME } from "../src/game";

describe("game", () => {
  it("has a name", () => {
    expect(GAME_NAME).toBe("Pack It or Chuck It");
  });
});
