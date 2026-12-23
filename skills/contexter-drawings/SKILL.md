---
name: contexter-drawings
description: >-
  Create and edit Contexter Excalidraw sketches (/files/*.excalidraw) using
  the workspace bash `drawing` command and Iconify icon library. Use when
  making or updating free-form sketches, architecture canvases, icon
  diagrams, or board presentations (frames as slides) in Contexter.
---

# Contexter Drawings (`/files/*.excalidraw`)

Excalidraw drawings live under `/files/<name>.excalidraw`.

## Always Use the `drawing` Command

**Never** edit `/files/*.excalidraw` with raw `edit` / `write` JSON edits —
use the `drawing` CLI inside `bash`:

```bash
drawing --help
drawing add --help
drawing list "/files/system.excalidraw"
```

Core subcommands:
- `drawing list PATH` — inspect existing elements and their IDs.
- `drawing add PATH '{json}'` — add one element or a JSON array of several elements in one call.
- `drawing edit PATH '{json}'` — update properties of existing element IDs.
- `drawing connect PATH '{json}'` — bind arrows cleanly between shape IDs so arrows stay attached when moved. An arrow that would cross a shape or lie on another arrow (a loop back to an earlier step) is routed around the side as an elbow arrow by itself (the editor re-routes it when a shape is moved): connect in any order, no waypoints needed.
- `drawing icons WORDS` / `drawing icon PATH ...` — search Iconify (~200,000 icons) and insert icons directly without asking the user which icon to pick.
- `drawing delete PATH ...` — remove elements by ID.
- `drawing frame PATH '{json}'` — add frames, the slides of a board presentation (below).
- `drawing image PATH SVG [--x N --y N --width N]` — show an SVG of the same space as a picture linked to its file (opening it opens the SVG); `drawing refresh PATH` brings linked pictures up to date after the SVG changed (writes only if one did).

## Recommended 3-Step Workflow

Do **not** experiment in `/tmp` (the `render` tool only reads workspace `/files/*`) and do **not** guess element IDs before `drawing add` prints them.

1. **Optional icon lookup (1 call)**: search one consistent icon set (`lucide` or `mdi`) using one query per command in a single `bash` call (each `drawing icons` takes one search phrase, not a list of unrelated words):
   ```bash
   drawing icons --set lucide -n 3 smartphone
   drawing icons --set lucide -n 3 server
   drawing icons --set lucide -n 3 database
   ```
2. **Add all shapes in 1 batched call**: write directly to `/files/<name>.excalidraw`:
   ```bash
   drawing add /files/arch.excalidraw '[
     {"type":"rectangle","x":80,"y":120,"width":180,"height":80,"text":"Client","strokeColor":"#1971c2","backgroundColor":"#e7f5ff","fillStyle":"solid","roughness":0},
     {"type":"rectangle","x":380,"y":120,"width":180,"height":80,"text":"API Gateway","strokeColor":"#2f9e44","backgroundColor":"#ebfbee","fillStyle":"solid","roughness":0}
   ]'
   ```
   Read the returned `ids: <id1> <id2> ...` line (ordered to match your array; `drawing list` also prints all IDs).
3. **Connect arrows & add icons in 1 call** using those real IDs:
   ```bash
   drawing connect /files/arch.excalidraw '[{"startElementId":"<id1>","endElementId":"<id2>","text":"HTTPS"}]'
   drawing icon /files/arch.excalidraw '[{"iconName":"lucide:smartphone","x":90,"y":84,"size":28,"color":"#1971c2"}]'
   ```

## Layout, Styling & Pitfalls

- **Put labels inside shapes**: `rectangle`, `ellipse`, and `diamond` accept `"text"` directly (don't create separate unattached text boxes unless writing standalone captions or titles).
- **Icon placement**: shapes center their label, so place icons (`size: 24–32`) **above** the box (`x = box.x + box.width/2 - 14`, `y = box.y - 36`) or in the **top-left corner** (`box.x + 8, box.y + 6`) so they never collide with centered text.
- **Sizing & spacing**:
  - Process box: `180×80` (wider if a multi-word label needs room)
  - Decision diamond: `150×100`
  - Gap between connected boxes: **`100–140` px** when arrows have `"text"` labels (`60–100` px for unlabeled arrows) so arrow labels don't touch box borders.
  - Omit `x`/`y` when appending to place a new element neatly to the right of existing elements.
- **Palette & stroke**:
  - Blue `#1971c2` / fill `#e7f5ff`, green `#2f9e44` / `#ebfbee`, orange `#f08c00` / `#fff4e6`, red `#e03131` / `#fff5f5`, purple `#7048e8` / `#f3f0ff`
  - `strokeWidth: 2`
  - `roughness: 0` for crisp technical diagrams, `1` for hand-drawn sketches.

## Board Presentations (frames as slides)

A drawing with frames is a presentation: the editor's **Present** button shows
the frames fullscreen, one after the other, the camera gliding between them. It
stays an ordinary Excalidraw drawing.

- **Slides are frames.** `drawing frame` adds them; elements in a frame belong to
  it (their labels too). A frame without a box is a 1280×720 slide right of the
  drawing; with `elementIds` and no box it wraps those elements (widened to 16:9);
  elements drawn later inside a frame's box join it.
- **Order:** start each name with a number: `1 Problem`, `2 Idea`, `10 Outlook`
  (sorted as numbers). Unnumbered frames come after, in reading order (rows top to
  bottom, left to right).
- **Speaker notes:** `notes` (Markdown) on a frame, shown to the presenter.
- **Steps:** `step` on an element (1 = first click) reveals it click by click
  within its frame; elements without one show from the start.

```bash
# 1. One frame per slide, side by side (16:9, 1280×720)
drawing frame /files/pitch.excalidraw '[
  {"name":"1 Problem","x":0,"y":0,"notes":"Open with the customer quote"},
  {"name":"2 Idea","x":1400,"y":0},
  {"name":"3 Plan","x":2800,"y":0}
]'
# 2. Content inside a frame's box joins that frame; step reveals it on a click
drawing add /files/pitch.excalidraw '[
  {"type":"text","x":80,"y":60,"text":"Teams lose a day a week","fontSize":56},
  {"type":"rectangle","x":80,"y":260,"width":360,"height":160,"text":"Searching","step":1},
  {"type":"rectangle","x":520,"y":260,"width":360,"height":160,"text":"Waiting","step":2}
]'
# 3. Rename, notes, steps, membership later with edit
drawing edit /files/pitch.excalidraw '[
  {"elementId":"<frame id>","name":"2 Our idea","notes":"- demo\n- pricing"},
  {"elementId":"<shape id>","step":0},
  {"elementId":"<shape id>","frameId":"<other frame id>"}
]'
drawing list /files/pitch.excalidraw   # frames in presentation order, with their elements
```

- Lay slides out like a deck (a row, or rows of a grid) with ~120 px gaps; keep
  each slide's content inside its frame (it is clipped there).
- Big type: titles 48–64, body 28–36 (a frame fills the screen when presenting).
- Turn existing content into a slide with `{"name":"…","elementIds":[…]}`.
- `render` on a drawing with frames gives a contact sheet of the slides in
  presentation order (every step shown): check order, overflow and clipping there.

## Embed & Verify

- Embed drawings live in Markdown documents or slides with `![[system.excalidraw]]`.
- After building the drawing, call `render` on `/files/<path>.excalidraw` and inspect the returned PNG to catch overlapping labels, clipped boxes, or awkward arrow routing. Fix any issues with targeted `drawing edit` calls and cap refinement to 2–3 render rounds.
