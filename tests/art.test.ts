import { describe, expect, it } from "vitest";
import { hasPicture } from "../src/art/draw";
import { SPRITES } from "../src/art/draw";

describe("sprites", () => {
  it("are 16×16 items using palette indexes, with no judge faces", () => {
    for (const [id, rows] of Object.entries(SPRITES)) {
      expect(id.startsWith("judge_"), id).toBe(false);
      const size = 16;
      expect(rows.length, id).toBe(size);
      for (const r of rows) {
        expect(r.length, id).toBe(size);
        expect(/^[0-9a-f.]+$/.test(r), id).toBe(true);
      }
    }
  });

  it("cover the 8 shared Moving Day items", () => {
    for (const id of ["l1_documents", "l1_sheets", "l1_pillows", "l1_gamingpc", "l1_cables", "l1_mattress", "l1_phonebox", "l1_teddy"])
      expect(hasPicture(id), id).toBe(true);
  });
});

describe("pack pictures", () => {
  it("every trip item and Moving Day item in every pack has a picture", async () => {
    const { loadContent } = await import("../src/content/load");
    const packs = Object.values(loadContent(`${__dirname}/../packs`).packs);
    const missing = packs.flatMap((p) => [...p.items, ...p.movingDay].map((i) => `${p.id}:${i.id}`)).filter((k) => !hasPicture(k.split(":")[1]));
    expect(missing).toEqual([]);
  });

  it("every core trip item has a picture (tasks 3.8 and 3.9)", async () => {
    const { loadContent } = await import("../src/content/load");
    const core = loadContent(`${__dirname}/../packs`).core.tripItems;
    expect(core.map((i) => i.id).filter((id) => !hasPicture(id))).toEqual([]);
  });

  it("every spicy item has a picture (task 7.6)", async () => {
    const { loadContent } = await import("../src/content/load");
    const spicy = loadContent(`${__dirname}/../packs`).core.spicy;
    expect(spicy.length).toBeGreaterThanOrEqual(6);
    expect(spicy.map((i) => i.id).filter((id) => !hasPicture(id))).toEqual([]);
  });
});
