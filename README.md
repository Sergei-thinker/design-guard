# design-guard

**Your AI agent builds the page. design-guard checks it against your DESIGN.md — like a design lead, from screenshots.**

[Русская версия](README.ru.md)

You wrote a DESIGN.md. Claude Code (or Cursor, or Codex) follows it… mostly. Then a new page ships with titles
that don't line up, a second copy of a block that already exists, a button in a style nobody approved. Linters
don't see it, because the code is "valid". You see it in review, and you ask the agent to fix it again.

design-guard is a Claude Code plugin with two skills:

- **`design-review`** — takes the diff of a branch or PR, screenshots the changed pages at 375px and 1280px,
  compares them with reference pages, and returns:
  - **at most 3 must-fix issues** — what the user sees, where, which DESIGN.md rule, the fix;
  - **Minor** — up to 5 one-liners;
  - **DESIGN.md updates** — where the rules are missing or out of date, with the text to add.
  "Nothing blocking" is a valid answer.
- **`design-md`** — writes or updates DESIGN.md from the code that ships, the live site and Figma.

## Does it work?

Tested on nine real changes from a production site built with Claude Code. The reviewer saw each change before
knowing what the author fixed later. It flagged **5 of 6** later fixes on the first four cases as must-fix and
said **"Nothing blocking"** on a change that needed no fixes. Cases, screenshots and failures:
[examples/](examples/README.md).

## Install

In Claude Code:

```
/plugin marketplace add Sergei-thinker/design-guard
/plugin install design-guard@design-guard
```

Screenshots need Playwright in your project (or globally):

```
npm i -D playwright
npx playwright install chromium
```

Prefer plain files? Copy `skills/design-review` and `skills/design-md` into your project's `.claude/skills/`
(or `~/.claude/skills/`).

## Use

Start your dev server, then ask:

> Review this branch against DESIGN.md

or call the skill directly: `/design-guard:design-review`. No DESIGN.md yet? `/design-guard:design-md`.

The review builds a case folder in `.design-review/<timestamp>/`: DESIGN.md, the diff, the PR description,
screenshots, `capture.json`, references, and `review.md`. Afterwards it asks which findings you accept and
appends them to `.design-review/feedback.md`, so later reviews stop repeating what your team rejects.

### Get better reviews

- **Give it references.** A page of the same type, the same component in a sibling repository, an open PR that
  touches the shared header. This is what turned misses into catches in testing.
- **Say what's deliberate.** If the change introduces a new style on purpose, write it in the PR description.
  The reviewer then files it under "DESIGN.md out of date" instead of blocking you.
- **Keep `feedback.md`.** It is how the review learns your taste.

## The capture script

`skills/design-review/scripts/capture.mjs` works on its own:

```
node skills/design-review/scripts/capture.mjs --out shots --widths 375,1280 http://localhost:4321/ http://localhost:4321/pricing/
```

It hides fixed overlays (cookie banners, chat widgets) but keeps a fixed header, loads lazy images, pauses
animations, splits very tall pages into parts, and writes `capture.json`: what was hidden, which images failed,
and horizontal overflow.

## Status

0.1, an experiment that works on real projects. Issues and examples from your own DESIGN.md are welcome.

Made by [Sergei Durgalian](https://create-products.com/en/) — I build products with AI and teach how to do it.
More free guides and designs for vibe coders: [create-products.com/en](https://create-products.com/en/).

MIT license.
