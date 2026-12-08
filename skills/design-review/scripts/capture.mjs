#!/usr/bin/env node
// design-guard capture: full-page screenshots for design review.
//
//   node capture.mjs --out <dir> [--widths 375,1280] [--height 900] [--keep-fixed] <url> [<url> ...]
//
// For each URL and width it writes <dir>/<page>-<width>.png (very tall pages: -part1.png, -part2.png ...)
// and <dir>/capture.json describing what was hidden and which images failed to load.
// Needs Playwright, resolved from the current project or globally:
//   npm i -D playwright && npx playwright install chromium

import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Image viewers for models downscale to ~1600px on the long side, so a 375px-wide page 8000px tall
// becomes unreadable. Split pages into parts no taller than max(1600, 2 × width).
const partHeight = (width) => Math.max(1600, 2 * width);

function parseArgs(argv) {
  const opts = { widths: [375, 1280], height: 900, keepFixed: false, urls: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = argv[++i];
    else if (a === "--widths") opts.widths = argv[++i].split(",").map(Number);
    else if (a === "--height") opts.height = Number(argv[++i]);
    else if (a === "--keep-fixed") opts.keepFixed = true;
    else if (a === "-h" || a === "--help") opts.help = true;
    else opts.urls.push(a);
  }
  return opts;
}

async function loadPlaywright() {
  const tries = [
    () => createRequire(join(process.cwd(), "noop.js")).resolve("playwright"),
    () => createRequire(import.meta.url).resolve("playwright"),
  ];
  for (const t of tries) {
    try {
      return await import(pathToFileURL(t()).href);
    } catch { /* try next */ }
  }
  try {
    return await import("playwright");
  } catch {
    console.error("Playwright not found. Install it in the project:\n  npm i -D playwright && npx playwright install chromium");
    process.exit(2);
  }
}

function pageName(url) {
  const u = new URL(url);
  const path = u.pathname.replace(/^\/|\/$/g, "").replace(/[^a-zA-Z0-9-_]+/g, "_");
  return path || "home";
}

async function capture(page, url, width, height, outDir, keepFixed) {
  await page.setViewportSize({ width, height });
  await page.goto(url, { waitUntil: "load", timeout: 45000 });

  // Load lazy media: switch to eager, then walk the page so observers fire.
  await page.evaluate(() => {
    document.querySelectorAll('img[loading="lazy"], iframe[loading="lazy"]').forEach((el) => { el.loading = "eager"; });
  });
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.floor(height * 0.8)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(120);
  }
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready);

  // Hide overlays that are not part of the design under review: fixed elements,
  // except a full-width bar pinned to the top (a fixed header is part of the design).
  const hidden = await page.evaluate((keep) => {
    const out = [];
    if (!keep) {
      const vw = window.innerWidth;
      for (const el of document.querySelectorAll("body *")) {
        const cs = getComputedStyle(el);
        if (cs.position !== "fixed" || cs.display === "none") continue;
        const r = el.getBoundingClientRect();
        if (r.height === 0 || r.width === 0) continue;
        if (r.top <= 2 && r.width >= vw * 0.8) continue; // fixed header
        out.push((el.id ? "#" + el.id : el.tagName.toLowerCase()) + (el.classList.length ? "." + [...el.classList].slice(0, 3).join(".") : ""));
        el.style.setProperty("display", "none", "important");
      }
    }
    const st = document.createElement("style");
    st.textContent = "*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}html{scrollbar-width:none}::-webkit-scrollbar{display:none}";
    document.head.appendChild(st);
    return out;
  }, keepFixed);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);

  const broken = await page.evaluate(() =>
    [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
  );
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

  const base = join(outDir, `${pageName(url)}-${width}`);
  const files = [];
  const part = partHeight(width);
  if (pageHeight <= part * 1.15) {
    await page.screenshot({ path: `${base}.png`, fullPage: true });
    files.push(`${base}.png`);
  } else {
    for (let y = 0, i = 1; y < pageHeight; y += part, i++) {
      const f = `${base}-part${i}.png`;
      await page.screenshot({ path: f, fullPage: true, clip: { x: 0, y, width, height: Math.min(part, pageHeight - y) } });
      files.push(f);
    }
  }
  // Each part starts at y = (n - 1) × partHeight in page coordinates.
  return { url, width, files, partHeight: files.length > 1 ? part : pageHeight, pageHeight, horizontalOverflowPx: Math.max(0, overflowX), hidden, brokenImages: broken };
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help || !opts.out || opts.urls.length === 0) {
  console.log("Usage: node capture.mjs --out <dir> [--widths 375,1280] [--height 900] [--keep-fixed] <url> [<url> ...]");
  process.exit(opts.help ? 0 : 1);
}
const outDir = resolve(opts.out);
await mkdir(outDir, { recursive: true });

const pw = await loadPlaywright();
const chromium = pw.chromium ?? pw.default?.chromium;
const browser = await chromium.launch();
const context = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: "reduce" });
const page = await context.newPage();
const log = [];
try {
  for (const url of opts.urls) {
    for (const width of opts.widths) {
      try {
        const r = await capture(page, url, width, opts.height, outDir, opts.keepFixed);
        log.push(r);
        console.log(`${url} @${width}: ${r.files.length} file(s), hidden ${r.hidden.length}, broken images ${r.brokenImages.length}`);
      } catch (e) {
        const reason = String(e.message || e).split("\n")[0];
        log.push({ url, width, error: reason });
        console.error(`${url} @${width}: FAILED — ${reason}. Is the dev/preview server running at this address?`);
        process.exitCode = 1;
      }
    }
  }
} finally {
  await writeFile(join(outDir, "capture.json"), JSON.stringify(log, null, 2));
  await browser.close();
}
