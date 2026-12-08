# DESIGN.md — <product name>

<One paragraph: what this design system covers (sites, apps, repositories) and since when.>

Source of truth in code: `<path to tokens>`, `<path to shared CSS / component library>`, `<nav config>`.
Copies live in: `<other repositories, if any>` — never edit the copies.

**Main rule.** Before building a new page or block, read this document and reuse an existing block of the
same purpose. A new block type is added here first.

## 1. Character

<3–5 lines: the feel in plain words, the one main colour accent, what the brand is NOT.>

## 2. Colours

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | | | page background |
| `--surface` | | | tiles, cards |
| `--ink` | | | text, main buttons |
| `--muted` | | | secondary text |
| `--accent` | | | the one accent: main CTA, "important" dot |
| `--line` | | | dividers |

Pages use tokens only — no raw hex in components.

## 3. Type

<Font families, the scale (h1 on phone / tablet / desktop, h2, body, small), weights in use.>

## 4. Shape, grid, motion

<Radii, spacing scale, container width, grid columns and gutter, breakpoints, motion rules.>

## 5. Components

| Component | What it is | Key values |
|---|---|---|
| Card | | |
| Card footer link | | |
| Button (main) | | |
| Button (secondary) | | |
| Tag | | |
| Section label | | |
| List row | | |
| Tabs | | |
| Form field | | |
| First screen of a section | | |
| Header / footer | | |

## 6. Images and icons

<Illustration or 3D style, icon set, sizes, cover ratios, when an image is required.>

## 7. Dark theme

<How it switches, which tokens change, what stays the same.>

## 8. Accessibility

<Contrast, focus ring, active states not by colour alone, minimum tap size, reduced motion.>

## 9. Do / Don't

Do: <…>

Don't: <borders on tiles? shadows? gradients? raw hex? more than one main button per screen? …>

## 10. How to change the design system

1. Edit the source of truth: <paths>.
2. Sync copies: <script or steps>.
3. Release order: <which repository first>.
4. Update this document when roles of colours, components or rules change.
