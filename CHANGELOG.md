# Changelog

## 0.1.1 — 2026-12-08

- `capture.mjs`: an unreachable URL no longer crashes the run; it is recorded in `capture.json` as `error`
  with a hint to start the dev server, and the other pages are still captured.

## 0.1.0 — 2026-12-08

First public version.

- `design-review` skill: diff + PR intent + screenshots at 375/1280 + references → at most 3 must-fix issues,
  Minor, and DESIGN.md updates (out of date / gap). Learns from `.design-review/feedback.md`.
- `capture.mjs`: Playwright capture that hides fixed overlays, keeps a fixed header, loads lazy images, pauses
  animations, splits tall pages, and writes `capture.json`.
- `design-md` skill and `DESIGN.template.md`: write DESIGN.md from shipped code, the live site and Figma.
- Examples from nine real changes of create-products.com.
