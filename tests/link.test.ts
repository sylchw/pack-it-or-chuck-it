import { describe, expect, it } from "vitest";
import { linkHash, parseLink } from "../src/link";
import { encodeResult, encodeScenario } from "../src/rules/codes";
import { CONTENT_VERSION } from "../src/rules/constants";

const sc = encodeScenario({ version: CONTENT_VERSION, pack: "singapore", level: "movingDay", seed: 77 });
const first = encodeResult(sc, { player: "first", actions: [0, 1, 2], bonuses: 0 });
const second = encodeResult(sc, { player: "second", actions: [2, 2, 2], bonuses: 1 });

describe("parseLink", () => {
  it("is null with no hash", () => {
    expect(parseLink("")).toBeNull();
    expect(parseLink("#")).toBeNull();
  });

  it("reads a scenario with no, one or two results", () => {
    expect(parseLink(linkHash(sc))).toMatchObject({ ok: true, link: { scenarioCode: sc, results: [] } });
    const one = parseLink(linkHash(sc, first), 3);
    expect(one).toMatchObject({ ok: true, link: { results: [{ player: "first", actions: [0, 1, 2] }] } });
    const two = parseLink(linkHash(sc, first, second), 3);
    expect(two).toMatchObject({ ok: true, link: { results: [{ player: "first" }, { player: "second", bonuses: 1 }] } });
  });

  it("explains a bad code", () => {
    const bad = `#${sc.slice(0, 6)}${sc[6] === "Z" ? "Y" : "Z"}`;
    expect(parseLink(bad)).toEqual({ ok: false, error: "checksum", message: "That code doesn't look right. Check it and try again." });
    const old = encodeScenario({ version: CONTENT_VERSION + 1, pack: "singapore", level: "movingDay", seed: 1 });
    expect(parseLink(`#${old}`)).toMatchObject({ ok: false, message: "This code is from an older version. Roll a new one." });
  });
});
