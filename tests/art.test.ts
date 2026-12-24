import { describe, expect, it } from "vitest";
import { hasPicture } from "../src/art/draw";
import { SPRITES } from "../src/art/draw";

describe("sprites", () => {
  it("are 16×16 items or 32×32 judges using palette indexes", () => {
    for (const [id, rows] of Object.entries(SPRITES)) {
      const size = id.startsWith("judge_") ? 32 : 16;
      expect(rows.length, id).toBe(size);
      for (const r of rows) {
        expect(r.length, id).toBe(size);
        expect(/^[0-9a-f.]+$/.test(r), id).toBe(true);
      }
    }
  });

  it("cover the 8 shared Moving Day items and three faces per judge", () => {
    for (const id of ["l1_documents", "l1_sheets", "l1_pillows", "l1_gamingpc", "l1_cables", "l1_mattress", "l1_phonebox", "l1_teddy"])
      expect(hasPicture(id), id).toBe(true);
    for (const w of ["him", "her"])
      for (const f of ["pleased", "shocked", "disgusted"]) expect(hasPicture(`judge_${w}_${f}`)).toBe(true);
  });
});

describe("pack pictures", () => {
  it("every Singapore trip item and Moving Day item has a picture", async () => {
    const { loadContent } = await import("../src/content/load");
    const sg = loadContent(`${__dirname}/../packs`).packs.singapore;
    const missing = [...sg.items, ...sg.movingDay].map((i) => i.id).filter((id) => !hasPicture(id));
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
