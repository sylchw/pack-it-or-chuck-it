import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
const BANNED = /\.(png|jpe?g|gif|webp|bmp|ico|svg|avif|tiff?|psd|mp3|wav|ogg|oga|m4a|aac|flac|opus|mid|midi|ttf|otf|woff2?|eot)$/i;

function tracked(): string[] {
  return execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: ROOT, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
}

describe("launch rules", () => {
  it("the repo has no image, audio or font files", () => {
    expect(tracked().filter((f) => BANNED.test(f))).toEqual([]);
  });

  it("source code fetches nothing and loads no outside scripts, styles or fonts", () => {
    const src = tracked().filter((f) => /^(src\/.*\.ts|index\.html)$/.test(f));
    for (const f of src) {
      const text = readFileSync(join(ROOT, f), "utf8");
      expect(text, f).not.toMatch(/\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|navigator\.sendBeacon|importScripts/);
      expect(text, f).not.toMatch(/(src|href)\s*=\s*["']https?:\/\//);
    }
  });
});
