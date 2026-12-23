import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { PACK_IDS } from "./limits.ts";
import { loadContent } from "./load.ts";
import { PREVIEW_DESCRIPTION, PREVIEW_TITLE, previewPng } from "../build/preview.ts";

const ID = "virtual:content";
const RESOLVED = `\0${ID}`;

/** Reads ACTIVE_PACK from the owner settings block in tasks.md. */
export function readActivePack(tasksFile: string): string | null {
  const m = /^ACTIVE_PACK:[ \t]*(\S*)/m.exec(readFileSync(tasksFile, "utf8"));
  const id = m?.[1] ?? "";
  if (!id) return null;
  if (!(PACK_IDS as readonly string[]).includes(id))
    throw new Error(`tasks.md: ACTIVE_PACK "${id}" must be one of ${PACK_IDS.join(", ")} or empty`);
  return id;
}

/** Serves packs/*.md, checked, and the active pack id as the virtual module "virtual:content". */
export function contentPlugin(dir: string, tasksFile: string): Plugin {
  return {
    name: "pack-content",
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    transformIndexHtml(html) {
      const site = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, "/") : "";
      const tags = [
        `<meta name="description" content="${PREVIEW_DESCRIPTION}" />`,
        `<meta property="og:title" content="${PREVIEW_TITLE}" />`,
        `<meta property="og:description" content="${PREVIEW_DESCRIPTION}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:image" content="${site}preview.png" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ];
      return html.replace("</head>", `    ${tags.join("\n    ")}\n  </head>`);
    },
    configureServer(server) {
      server.middlewares.use("/preview.png", (_req, res) => {
        res.setHeader("Content-Type", "image/png");
        res.end(Buffer.from(previewPng()));
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "preview.png", source: previewPng() });
    },
    load(id) {
      if (id !== RESOLVED) return undefined;
      for (const f of readdirSync(dir)) if (f.endsWith(".md")) this.addWatchFile(join(dir, f));
      this.addWatchFile(tasksFile);
      const content = JSON.stringify(loadContent(dir));
      return `export default ${content};\nexport const activePack = ${JSON.stringify(readActivePack(tasksFile))};`;
    },
  };
}
