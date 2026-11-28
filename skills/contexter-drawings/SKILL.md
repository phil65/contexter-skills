---
name: contexter-drawings
description: >-
  Create and edit Contexter Excalidraw sketches (/drawings/*.excalidraw) using
  the workspace bash `drawing` command and Iconify icon library. Use when
  making or updating free-form sketches, architecture canvases, or icon
  diagrams in Contexter.
---

# Contexter Drawings (`/drawings/*.excalidraw`)

Excalidraw drawings live under `/drawings/<name>.excalidraw`.

## Always Use the `drawing` Command

**Never** edit `/drawings/*.excalidraw` with raw `edit` / `write` JSON edits —
use the `drawing` CLI inside `bash`:

```bash
drawing --help
drawing add --help
drawing list "/drawings/system.excalidraw"
```

Core subcommands:
- `drawing list PATH` — inspect existing elements and their IDs.
- `drawing add PATH '{json}'` — add one element or a JSON array of several elements in one call.
- `drawing edit PATH '{json}'` — update properties of existing element IDs.
- `drawing connect PATH '{json}'` — bind arrows cleanly between shape IDs so arrows stay attached when moved.
- `drawing icons WORDS` / `drawing icon PATH ...` — search Iconify (~200,000 icons) and insert icons directly without asking the user which icon to pick.
- `drawing delete PATH ...` — remove elements by ID.

## Layout & Styling Defaults

- **Put labels inside shapes**: `rectangle`, `ellipse`, and `diamond` accept a text label directly (don't create separate unattached text boxes unless writing standalone captions).
- **Batch additions**: pass an array to `drawing add` when creating multiple nodes so coordinates stay consistent and tool calls stay minimal.
- **Sizing & spacing**:
  - Process box: `180×80`
  - Decision diamond: `140×100`
  - Spacing between boxes: `60–100` px
  - Omit `x`/`y` when appending to place a new element neatly to the right of existing elements.
- **Palette & stroke**:
  - Blue `#1971c2`, green `#2f9e44`, orange `#f08c00`, red `#e03131`
  - `strokeWidth: 2`
  - `roughness: 0` for crisp technical diagrams, `1` for hand-drawn sketches.

## Embed & Verify

- Embed drawings live in Markdown documents or slides with `![[system.excalidraw]]`.
- After every layout change, call `render` on `/drawings/<name>.excalidraw` and inspect the returned PNG to catch overlapping labels, clipped boxes, or awkward arrow routing before finishing.
