import { describe, expect, it } from "vitest";
import { faceFor } from "../src/rules/reaction";

describe("faceFor", () => {
  it("is pleased when the judge gains points, disgusted on big losses, shocked on small ones", () => {
    expect(faceFor("PACK", 8, false)).toBe("pleased");
    expect(faceFor("THROW", 8, false)).toBe("disgusted");
    expect(faceFor("KEEP", 8, false)).toBe("shocked");
    expect(faceFor("KEEP", -4, true)).toBe("shocked");
    expect(faceFor("THROW", -4, true)).toBe("pleased");
  });
});
