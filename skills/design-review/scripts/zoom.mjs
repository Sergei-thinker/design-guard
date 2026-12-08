#!/usr/bin/env node
// design-guard zoom: crop a region of a screenshot and enlarge it, so small misalignments become visible.
//
//   node zoom.mjs <screenshot.png> <x> <y> <width> <height> <out.png> [--scale 2]
//
// Coordinates are in the screenshot's pixels. Uses Playwright (same as capture.mjs), no other dependencies.

import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
let scale = 2;
const si = args.indexOf("--scale");
if (si >= 0) { scale = Number(args[si + 1]); args.splice(si, 2); }
if (args.length < 6) {
  console.log("Usage: node zoom.mjs <screenshot.png> <x> <y> <width> <height> <out.png> [--scale 2]");
  process.exit(1);
}
const [src, x, y, w, h, out] = args;

async function loadPlaywright() {
  for (const base of [join(process.cwd(), "noop.js"), import.meta.url]) {
    try { return await import(pathToFileURL(createRequire(base).resolve("playwright")).href); } catch { /* next */ }
  }
  return import("playwright");
}
const pw = await loadPlaywright();
const chromium = pw.chromium ?? pw.default?.chromium;

const data = (await readFile(resolve(src))).toString("base64");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: scale });
await page.setContent(
  `<body style="margin:0;overflow:hidden"><img src="data:image/png;base64,${data}" style="position:absolute;left:${-Number(x)}px;top:${-Number(y)}px;image-rendering:pixelated"></body>`,
);
await page.waitForFunction(() => document.images[0].complete);
await page.screenshot({ path: resolve(out) });
await browser.close();
console.log(`${out}: ${w}×${h} from (${x}, ${y}) at ×${scale}`);
