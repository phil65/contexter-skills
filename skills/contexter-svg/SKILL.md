---
name: contexter-svg
description: >-
  Design, edit, and visually verify vector graphics (/files/*.svg) in
  Contexter using strict coordinate grids, /icons Iconify paths, safe portable
  SVG rules, and the `render` tool. Use when creating or modifying SVG icons,
  logos, badges, or illustrations in a Contexter workspace.
---

# Contexter Vector Graphics (`/files/*.svg`)

Vector graphics live under `/files/<path>.svg` and are validated as XML on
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
5. **Reuse Iconify icons from `/icons/` (fast 2-call workflow)**:
   - Pick **one** consistent icon set (`lucide` or `tabler` — both permissive ISC/MIT, uniform 24×24 viewBox) and batch all lookups in **1 bash call**:
     ```bash
     cat "/icons/search/lucide laptop.txt" | head -n 5
     cat "/icons/search/lucide refresh.txt" | head -n 5
     cat "/icons/search/lucide cloud.txt" | head -n 5
     ```
   - Read all chosen `/icons/<set>/<name>.svg` files plus `/icons/<set>/README.md` (for license) in **1 second bash call** — do not browse icons one by one across many turns.
   - Copy the path data into `<g data-icon="set:name" transform="translate(x, y) scale(s)">` (not a nested `<svg>`). Replace `currentColor` with an explicit hex color (`stroke="#..."` / `fill="#..."`) so `librsvg`/browsers always render the intended tint reliably.
6. **Animated SVGs (when requested)**:
   - Prefix `<defs>` IDs, reuse shared `<path id="...">` across `<use>` and
     `<mpath>`, use **negative** `begin` offsets on `<animateMotion>` so
     moving dots start mid-flight, set `pathLength="1"` for stroke-draw
     animations, and include `@media (prefers-reduced-motion: reduce)`.

## Generated Pictures (`image generate`)

When bash lists the `image` command, `image generate /files/<path>.svg
"PROMPT" [--aspect 3:4]` has Gemini draw a photo-like or illustrated picture,
poster or logo as a layered SVG (named groups, real `<text>`). Put every text
in the prompt word for word. It costs credits: one call per picture, not
for icons or diagrams you can draw. Then `render` it, and change texts and
colors in the SVG directly instead of generating again.

## Mandatory Render Loop

Write the full SVG once, then call `render` on `/files/<path>.svg` and inspect
the returned PNG before replying — check text clipping, contrast, alignment,
icon visibility, and edge padding. Fix issues with targeted `edit_file` (or
`edit` over MCP) on the affected `<g id="...">` block instead of rewriting the
whole file, and cap refinement to 2–3 render rounds.
