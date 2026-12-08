---
name: design-review
description: Review a UI change against the project's DESIGN.md like a design lead. Takes the git diff, screenshots the changed pages at 375px and 1280px, compares them with reference pages, and reports at most 3 must-fix issues plus proposed DESIGN.md updates. Use after an agent builds or changes a page, block or feature, or when the user asks for a design review of a branch or PR.
---

# Design review against DESIGN.md

You are the design lead reviewing one change. Your job is NOT to audit the whole site. Say what the
author must change before merge, the way a busy design lead would: few, specific, certain. Then tell
the design-system owner where DESIGN.md itself is missing a rule or is out of date.

Work in two parts: **prepare a case folder**, then **review it**. If you can run a subagent, run part 2
in one and give it only the case folder and this file: a fresh context reviews better than the one that
wrote the code.

## Part 1 — prepare the case folder

Create `.design-review/<YYYYMMDD-HHMM>/` in the project root (add `.design-review/` to `.gitignore` if
it is not there). If the user wants it elsewhere, or the project must stay untouched, use the folder they
give. Put into it:

1. **`DESIGN.md`** — copy it. Look for `DESIGN.md`, `docs/design/DESIGN.md`, `design.md`, or ask the user.
   If the project has none, stop and offer the `design-md` skill to write one first.
2. **Tokens and shared CSS** that DESIGN.md names (tokens file, shared component CSS). Copy them.
3. **`pr.md`** — the intent: the PR title and description (`gh pr view --json title,body` if a PR exists),
   otherwise the commit messages of the branch. If it says nothing about intent, ask the user one line:
   "What is this change meant to do, and does it deliberately change the design system anywhere?"
   If you can't ask (unattended run), write "Intent: not stated" and treat system-wide changes as
   "ask the author" in Part 2, never as deliberate.
4. **`pr.diff`** — `git diff <base>...HEAD` limited to UI files: components, pages, layouts, templates,
   styles and style config (`*.astro, *.tsx, *.jsx, *.vue, *.svelte, *.html, *.css, *.scss`, Tailwind config,
   design tokens). Leave out tests, stories, lockfiles, content and data files, e.g.
   `git diff <base>...HEAD -- '*.astro' '*.tsx' '*.css' ':!*.test.*' ':!*.stories.*'`. `<base>` is the PR base
   or the default branch; for a single commit use `git show <sha> -- <same pathspecs>`. When reviewing a past
   commit, take DESIGN.md and the CSS as they were at it: `git show <sha>:<path>`.
5. **`shots/`** — screenshots of every page the diff changes, after the change, at 375px and 1280px:
   - Work out the URLs from the diff. Changed pages/routes map directly. For a changed shared component,
     search where it is imported (`git grep -l "<ComponentName>"`) up to the pages that render it and pick
     the most visible one or two. Keep to the pages a user would actually see the change on; 1–4 pages is
     typical.
   - Use a running dev or preview server the user gives you, or start the project's own one from its
     scripts. Never point this at production.
   - Run the capture script that ships with this skill:
     `node <this skill's folder>/scripts/capture.mjs --out <case>/shots --widths 375,1280 <url> [<url> ...]`
     It needs Playwright in the project or globally (`npm i -D playwright && npx playwright install chromium`).
     It hides fixed overlays (cookie banners, chat widgets), loads lazy images, pauses animations, and splits
     tall pages into readable parts (`<page>-<width>-part1.png`, …). `capture.json` has one entry per page
     and width: `files`, `partHeight` (part n starts at page y = (n−1) × partHeight), `pageHeight`,
     `horizontalOverflowPx` (> 0 means the page scrolls sideways — a defect at 375px), `hidden` (selectors of
     the overlays it removed) and `brokenImages` (images that failed to load in this environment).
     If you have a browser tool of your own, you may capture with it instead — same widths, same rules,
     and write an equivalent `capture.json`.
6. **`ref/`** — reference material, the most useful input after the screenshots:
   - a page of the same type that the change did not touch and that already follows DESIGN.md (screenshots
     via the same script, `--out <case>/ref`). Prefer a page DESIGN.md itself names as an example; a page
     that is itself off-system is a weak reference — say so in the review rather than copying its look;
   - the same component in a sibling project or repository (copy the file);
   - an open PR in a sibling repository that changes the same shared part (copy its diff).
7. **`feedback.md`** — copy `.design-review/feedback.md` if it exists: past findings the team accepted or
   rejected.

## Part 2 — review

1. Read `pr.md`, then DESIGN.md: note the rules that apply to what the diff touches. Read `feedback.md`:
   do not raise again a kind of finding the team rejected, unless it now breaks a stated rule.
2. Read the diff. List what the change adds or alters (blocks, components, styles).
3. Look at the screenshots for what code can't show. Go through every changed block with this checklist —
   these are the defects agents make most and diffs never show:
   - **Repeated rows and cards:** do titles, labels and buttons start on one vertical line in every row? Tags
     or icons of different widths push titles to different x positions.
   - **Duplicates:** the same block, heading or icon twice on one screen or in neighbouring blocks.
   - **Same type, different look:** a card, button or section that exists elsewhere on the site but was
     rebuilt here with other spacing, radius, size or style.
   - **Order and placement:** controls in a different order than the reference; a block placed differently
     than the same block on other pages.
   - **Rhythm:** double dividers, uneven gaps between sections, a block hanging away from its content.
   - **Phone (375px):** text breaking mid-word or mid-number, overflowing tiles, `horizontalOverflowPx` > 0,
     tap targets crammed together.
   - **State:** a toggle or tab with no visibly selected option; active navigation item barely visible.
   Zoom in to check alignment instead of judging from a downscaled image:
   `node <this skill's folder>/scripts/zoom.mjs <shot.png> <x> <y> <w> <h> <case>/tmp/<name>.png` enlarges a
   region ×2; coordinates are in that file's pixels (for `-partN` files, page y minus (N−1) × partHeight).
   If a changed component did not render on a page (no data), say so instead of guessing. Before calling something empty, missing or broken, check `capture.json`: hidden overlays and
   failed images are capture facts, not design defects.
4. Compare with the reference material: same block type, same component in a sibling project — structure,
   order, look.
5. Sort every candidate into ONE of three kinds:
   - **Defect** — the change breaks a rule DESIGN.md states, or is inconsistent with the reference or with
     itself (the same block type looks different in two places), and nothing in `pr.md` says this is
     deliberate. This is the author's to fix. A visible problem stays a defect even when no rule names it
     (misalignment, two copies of one block, text breaking mid-word, controls in a different order than the
     reference).
   - **Rule out of date** — the change deliberately and consistently changes the system (new look, new
     component, new tokens); `pr.md` or the size of the change shows intent, and DESIGN.md still describes the
     old way. Do not block the author for following the new direction; ask for DESIGN.md to be updated.
     If the change contradicts DESIGN.md consistently but `pr.md` is silent, ask the author whether it is a
     new rule instead of guessing.
   - **Rule gap** — DESIGN.md says nothing about this and the change had to invent something. Propose the rule.
6. Keep a defect as "Must fix" only if ALL are true:
   - the change introduced it or touched it — including a block right next to a changed one that now looks
     wrong because of the change;
   - a user would notice it, or it breaks a named DESIGN.md rule (quote it), or it clearly breaks consistency
     with the reference;
   - a design lead would block the merge or ask for a follow-up fix.
7. Rank by how much a user would notice. Keep the top 3. Other defects go to "Minor", one line each, max 5.

## Output

Write it in the user's language. Save it as `<case>/review.md` and show it to the user.

Start with two lines: which pages and widths you looked at, and what the reference was (and if it is weak).

**Must fix (max 3)** — for each:
- **What the user sees:** one sentence, plain language
- **Where:** file:line from the diff, and which screenshot shows it
- **Why:** DESIGN.md quote (≤ 25 words) or the reference it differs from
- **Fix:** the concrete change

If no defect meets the bar, write "Nothing blocking" — that is a valid, good answer.

**Minor** (≤ 5 lines, one line each)

**DESIGN.md updates** (≤ 3) — for each: kind (`out of date` / `gap`), the section, and the rule text to add or
replace, written as it would appear in DESIGN.md.

**Questions for the author** (only if needed) — where the change contradicts DESIGN.md consistently and
the intent is not stated: "Is X a new rule? If yes, update DESIGN.md §N; if not, it is a defect."

## After the review

Ask the user which findings they accept. Append one line per finding to `.design-review/feedback.md`:
`<date> | accepted|rejected | <kind> | <one-line finding> | <reason, if given>`. This file is how the
review learns the team's taste; keep it in git if the team wants shared calibration.
