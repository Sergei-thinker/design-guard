---
name: design-md
description: Write or update the project's DESIGN.md — the design system in plain language that AI agents follow when they build UI and that the design-review skill checks against. Derives it from the code that ships (tokens, shared CSS, components), from screenshots of the live site, and from Figma if available. Use when a project has no DESIGN.md, when the user asks to document the design system, or when design-review proposes DESIGN.md updates.
---

# Write DESIGN.md

DESIGN.md is a short document an agent reads before it builds a page. It has to answer: what exists,
what to reuse, what is forbidden. Derive it from what ships, not from intentions. Start from
`templates/DESIGN.template.md` next to this file.

## Sources, in order of trust

1. **Code that ships**: the tokens file (CSS variables, Tailwind theme), shared component CSS or component
   library, the layout (header, footer, navigation source of truth). Read them fully.
2. **The live site**: screenshot 3–5 representative pages at 375px and 1280px (use
   `../design-review/scripts/capture.mjs`). Note repeated patterns: card types, section headers, buttons,
   tags, lists, forms, first screens.
3. **Figma**, if the user gives a file or the Figma tools are connected: variables, components, styles.
   Where Figma and code disagree, write down what the code does and list the difference as an open question.
4. **The user**: ask only what the sources can't answer, in one batch: the brand's character in a few
   words; the one main call to action; what they never want to see.

## Writing rules

- Plain language, concrete values. "Card: surface background, radius 24, padding 24 (32 from 640px)" —
  not "cards should feel friendly".
- Every component gets one line: class or component name, what it is, its key values. If two things look
  alike, say which one to use when.
- Name the single source of truth for each shared part (tokens file, header component, nav config) and
  where copies live, if the site spans several repositories.
- A "Do / Don't" section with the rules a reviewer can check on a screenshot: borders, shadows,
  gradients, raw hex colours, number of main buttons per screen, icon and image rules.
- A "How to change the design system" section: where to edit, what to sync, what to update in this file.
- Keep it under ~200 lines. Link to longer specs instead of pasting them.

## Updating an existing DESIGN.md

When design-review proposes updates, apply them only after the user agrees. Keep the existing structure,
replace the outdated line instead of adding a contradicting one, and put the date of the change next to
rules that settled a debate ("decided 2026-12-05").
