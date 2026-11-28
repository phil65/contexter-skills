---
name: contexter-svg
description: >-
  Design, edit, and visually verify vector graphics (/images/*.svg) in
  Contexter using strict coordinate grids, /icons Iconify paths, safe portable
  SVG rules, and the `render` tool. Use when creating or modifying SVG icons,
  logos, badges, or illustrations in a Contexter workspace.
---

# Contexter Vector Graphics (`/images/*.svg`)

Vector graphics live under `/images/<name>.svg` and are validated as XML on
every write. Contexter displays them safely (stripped of scripts and external
network references) and lets the user inspect/nudge shapes directly.

## Authoring Rules

1. **Valid SVG root**: always include `xmlns="http://www.w3.org/2000/svg"` and
   an explicit `viewBox="0 0 W H"` (plus `width`/`height` for default size),
   with `>= 24px` outer padding so strokes and shadows never clip.
2. **Plan on a coordinate grid**: compute element positions, card widths, and
   vertical pitch systematically before writing markup; leave 15–20% extra
   horizontal margin around `<text>` so system font differences don't clip.
3. **Self-contained & safe**:
   - **No `<script>`**, no `on*` event handlers, no `<foreignObject>`, no
     external `@import` fonts or `http(s)://` images (they are stripped and
     won't render).
   - Use system font stacks (`-apple-system, BlinkMacSystemFont, "Segoe UI",
     Roboto, sans-serif` and `ui-monospace, Menlo, monospace`).
4. **Clean structure for later edits**: group logical parts with `<g id="...">`
   so small follow-up changes can use `edit` on one element instead of
   rewriting the file.
5. **Reuse Iconify icons from `/icons/`**:
   - Search with `/icons/search/<words>.txt` and read `/icons/<set>/<name>.svg`.
   - Copy the path data into a `<g data-icon="set:name" transform="translate(x, y) scale(s)">`
     with color on the group (not a nested `<svg>`), and check the set's
     `/icons/<set>/README.md` for its license.
6. **Animated SVGs (when requested)**:
   - Prefix `<defs>` IDs, reuse shared `<path id="...">` across `<use>` and
     `<mpath>`, use **negative** `begin` offsets on `<animateMotion>` so
     moving dots start mid-flight, set `pathLength="1"` for stroke-draw
     animations, and include `@media (prefers-reduced-motion: reduce)`.

## Mandatory Render Loop

After **every** change to `/images/<name>.svg`, call `render` on the file and
inspect the returned PNG before replying — check text clipping, contrast,
alignment, and edge padding, then fix with targeted `edit` calls.
