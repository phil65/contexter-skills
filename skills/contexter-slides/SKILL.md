---
name: contexter-slides
description: >-
  Author and refine Contexter Marp slide decks (/documents/*.slides.md) with
  live ![[embeds]], clean visual pacing, layouts, speaker notes, and
  transitions. Use when building or editing presentations in Contexter.
---

# Contexter Slide Decks (`/documents/*.slides.md`)

Any Markdown file ending in `.slides.md` opens in Contexter's Marp slide
editor and presenter.

## Frontmatter & Deck Controls

```markdown
---
marp: true
theme: default        # default | gaia | uncover
paginate: true
footer: "Project Name"
transition: fade      # fade | slide | zoom
---
```

- Start each new slide with `---` on its own line.
- Title/divider slide: add `<!-- _class: lead -->`.
- Per-slide transition: `<!-- _transition: zoom -->` (one slide) or
  `<!-- transition: slide -->` (from this slide onward).
- Speaker notes: HTML comments `<!-- Talk track notes here -->`.
- Incremental bullet reveals: use `*` list items instead of `-`.
- Split image layout: `![bg right:40%](url)` or `![bg left:45%](url)`.

## Live Workspace Embeds

Embed workspace diagrams, tables, or drawings directly on a slide by putting
`![[name]]` on its own line:

```markdown
## Architecture

![[overview/architecture.mmd]]
```

Prefer live embeds over copying diagrams or tables into the deck so updates in
`/diagrams/` or `/collections/` flow into the slides automatically.

## Slide Hygiene (Avoid Overflow & Clutter)

- **One idea per slide**: aim for at most 3–5 concise bullets (<= 12 words each)
  or one focused diagram/table. Overloaded slides clip at the bottom of 16:9.
- **Vary slide rhythm**: alternate lead headlines, 2-column / split-image
  slides, focused diagram embeds, and compact comparison tables instead of
  repeating identical bullet lists.
- **Surgical updates**: use `edit` on the specific slide section rather than
  rewriting the whole deck.

## Visual Verification (Mandatory)

After creating or editing any `*.slides.md` file, call the `render` tool on it
(e.g. `render({ path: "/documents/pitch.slides.md" })`):

1. Inspect the returned 16:9 slide contact sheet for pacing, visual rhythm, and
   whitespace balance.
2. Fix any slide flagged with an **overflow warning** (split it into two slides,
   tighten bullets, or replace dense prose with a diagram/table) and re-run
   `render` before finishing.
