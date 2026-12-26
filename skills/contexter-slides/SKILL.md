---
name: contexter-slides
description: >-
  Author and refine Contexter Marp slide decks (/files/*.slides.md) with
  live ![[embeds]], clean visual pacing, layouts, speaker notes, and
  transitions. Use when building or editing presentations in Contexter.
---

# Contexter Slide Decks (`/files/*.slides.md`)

Any Markdown file ending in `.slides.md` opens in Contexter's Marp slide
editor and presenter.

## Frontmatter & Deck Controls

```markdown
---
marp: true
theme: default        # default | gaia | uncover
brand: acme           # only with a brand file acme.brand.yml in the workspace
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
- Split image layout: `![bg right:40%](url)` or `![bg left:45%](url)`, with a
  web address: a workspace file can't be a background, and `![](pic.svg)`
  stays empty. Put it on the slide with `![[pic.svg]]` (below).

## Brand

Before a new deck, look for a brand (`find /files -name '*.brand.yml'`). If
there is one, set `brand: <name>` (the file's name without `.brand.yml`; the
README's `brand:` names the default of several): colors, fonts and the logo
come from it, over the `theme:`, so don't set those in `style:`. `class: invert`
gives the brand's dark slides, `<!-- _class: no-logo -->` a slide without logo.
More: the `contexter-brand` skill.

## Custom Themes

A theme is a `.css` file in the workspace that starts with `/* @theme name */`
(usually `@import "default";` then overrides for `section`, headings, lists,
tables, `section.lead`, `section::after` for page numbers). A deck uses it with
`theme: name` in its frontmatter; the theme files of the deck's place are found
by name. Slides are 1280 × 720 px. `url()` only loads `data:` URLs and the theme
font hosts. Check a theme by rendering a deck that uses it.

## Live Workspace Embeds

Embed workspace documents, collections (`.collection`, drawn as a Markdown table
of the first table view's visible columns, up to 8 rows with `+N more`),
diagrams, SVGs, or drawings directly on a slide by putting `![[name]]` on its
own line:

```markdown
## Architecture

![[overview/architecture.mmd]]
```

Prefer live embeds over copying diagrams or tables into the deck so updates in
`/files/` flow into the slides automatically. File types that can't be drawn on
slides show only as their name, and `render` warns about them.

## Slide Hygiene (Avoid Overflow & Clutter)

- **One idea per slide**: aim for at most 3–5 concise bullets (<= 12 words each)
  or one focused diagram/table. Overloaded slides clip at the bottom of 16:9.
- **Vary slide rhythm**: alternate lead headlines, 2-column / split-image
  slides, focused diagram embeds, and compact comparison tables instead of
  repeating identical bullet lists.
- **Surgical updates**: use `edit_file` (or `edit` over MCP) on the specific
  slide section rather than rewriting the whole deck.

## Visual Verification (Mandatory)

After creating or editing any `*.slides.md` file, call the `render` tool on it
(e.g. `render({ path: "/files/pitch.slides.md" })`). It draws the deck as the
slides view shows it (real theme, fonts, embeds and diagrams):

1. Inspect the contact sheet (every slide, numbered) for pacing, visual rhythm,
   and whitespace balance. To inspect dense slides at full size, **batch up to
   4 slides per call with a range** (`render({ path, page: "2-5" })`) rather
   than calling `render` once per slide.
2. Fix every **warning**: content *cut off* (split the slide, tighten bullets,
   or replace dense prose with a diagram/table), content running into the
   *bottom margin*, a code block or table *wider than the slide*. Re-run
   `render` until none are left (cap visual polish at 2–3 passes).
3. Pictures from the web don't load in `render` ("Not loaded here"); they do in
   the slides view.
