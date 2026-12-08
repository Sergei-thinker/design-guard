# Real cases

These come from the history of [create-products.com](https://create-products.com/), a site built almost entirely
with Claude Code against its own DESIGN.md. For each case we took the commit an agent made, reviewed it with
`design-review` **before** knowing what the author later fixed, and compared.

The reviewer saw only: DESIGN.md as it was at that commit, the shared CSS, the commit message, the diff,
screenshots at 375px and 1280px, and reference material.

## 1. Rows that don't line up

![Collections block: titles start at different x](img/aligned-rows.jpg)

**Reviewer, must fix #1:** "Titles in the collection rows don't share one left edge. Tags have different widths
(TUTORIAL vs CASE), so the title starts at x≈769 in one row and x≈743 in the next." Fix: a fixed-width tag column
(`grid-template-columns: 88px 1fr`).

**Reviewer, must fix #3:** "Two cards with the same heading 'Digest: best of the week' right after each other."

**What the author shipped next:** exactly these two fixes, in two commits the same afternoon.
A code-only review missed the first one entirely: it is invisible in the diff.

## 2. Header controls in a different order than the sibling site

![Blog header: RU/EN, then theme toggle, then Course](img/header-order.jpg)

**Reviewer, must fix #1:** "Blog header: RU/EN → theme → Course. The school site (sibling PR landing the same
morning) has theme → RU/EN → Course. Controls swap places when users move between sections."

**What the author shipped next:** "theme toggle before RU/EN, like the school and the brand kit".
The reviewer caught it only once it was given the sibling repository's open PR as reference.
With an older reference it missed it. References matter more than the model.

The same PR also moved the whole header to a new visual language. The reviewer did not block that: it filed it
under **DESIGN.md updates → out of date** and wrote the replacement rules.

## 3. The same icon on two neighbouring tiles

![Creator tile and the new check tile both use the magnifier](img/duplicate-icon.jpg)

**Reviewer, must fix #2:** "The new tile reuses the magnifier that the Creator tile right above already uses;
on a phone they stack and the magnifier appears twice in a row." **Must fix #3:** "The new tile is a flat
`cp-card` under two `cp-card--lg` cards and doesn't belong to the pair."

**What the author shipped next:** its own icon for the tile and the `cp-card--lg` style, plus a new DESIGN.md
rule for "wide invitation row". The reviewer missed one part of that fix: the block's position on another page.

## 4. Control: a change nobody fixed later

A header button "Club" added to the site. **Reviewer:** "Nothing blocking." Findings went to Minor
(button 38px vs 40px neighbours, missing UTM) and to DESIGN.md gaps (no rule for secondary header buttons).

## Scorecard

Nine historical changes, seven of which the author later fixed by hand:

| | Code-only review (v1) | Screenshots + top-3 (v2) | + references, three kinds of findings (v3, this repo) |
|---|---|---|---|
| Author's later fixes flagged as must-fix (first 4 cases) | 2 of 6 | 4 of 6 | **5 of 6** |
| All 7 fixed cases: parts of the fix found | — | — | 9 of 11 (7 as must-fix, 2 only in Minor) |
| Findings on an approved page | 11 | 3 | 3 (one control), **0** (the other) |

Where it still fails:
- **Ambiguous rule.** One fix (large tabs) relied on a rule that DESIGN.md described only for another page; the reviewer said the tabs were fine.
- **Noise.** On two cases it raised three "correct but not important" findings the author never acted on. That is what `feedback.md` is for: mark findings accepted or rejected, and the review learns your taste.

- **Run-to-run variance.** Two full end-to-end runs of the packaged skill on case 1 (it found the pages,
  captured and reviewed by itself) each flagged one of the two later fixes as must-fix — a different one each
  time — plus a double divider the author never touched. If a review matters, run it twice or give it the page
  you care about explicitly.

Cost: about 135–160k tokens per review with Claude Sonnet, mostly the screenshots.
