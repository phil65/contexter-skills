---
name: contexter-workspace
description: >-
  Work effectively across a Contexter workspace VFS (documents, collections,
  calendars, mind maps, todo lists, projects, /agenda, /models, /help) using
  bash, edit, search, jq, and xan. Use when reading, searching, organizing, or
  editing Contexter workspace files over MCP or inside Contexter chat.
---

# Contexter Workspace & VFS Conventions

Contexter exposes every part of a workspace as plain-text files in one virtual
file system (VFS). The same paths work identically whether your session is
scoped to Personal (`/` plus `/projects/<slug>/...`) or to a single project
(`/` is that project's root).

## Layout & File Types

| Path | Format | Notes |
| --- | --- | --- |
| `/documents/<name>.md` | Markdown | Standard docs; live embeds via `![[name]]` on its own line |
| `/documents/<name>.mindmap.md` | Markdown outline | Headings and nested lists open as an interactive mind map (`markmap` frontmatter options) |
| `/documents/<name>.slides.md` | Marp Markdown | Slide deck (`---` breaks); see `contexter-slides` |
| `/documents/<name>.todo.md` | Todo Markdown | Frontmatter `view: list` or `view: board`; `## Heading` = groups/columns; `- [ ]` tasks, indented subtasks & notes |
| `/diagrams/<name>.mmd` | Raw Mermaid | Flowcharts, `gantt` timelines, `kanban` boards, charts; see `contexter-diagrams` |
| `/collections/<name>.collection` | JSON table | `{"type":"collection","version":1,"fields":[...],"rows":[...],"views":[...]}` |
| `/drawings/<name>.excalidraw` | Excalidraw | Edit with `drawing` CLI in bash, never raw JSON; see `contexter-drawings` |
| `/images/<name>.svg` | SVG | Vector graphics; see `contexter-svg` |
| `/typst/<name>.typ` | Typst | Typeset reports, papers, PDFs; see `contexter-typst` |
| `/parts/<name>.scad` | OpenSCAD | 3D parts with BOSL2; see `contexter-parts` |
| `/calendars/<name>.ics` | iCalendar | RFC 5545 `VEVENT`s; query upcoming events via `/agenda/events.csv` |
| `/memories/<name>.md` | Markdown | Persistent user memories (one per file) |
| `/skills/<name>/SKILL.md` | Agent Skill | Reusable instructions + references; writable for personal & project skills (`project > personal > installed > built-in`) |
| `/chats/<YYYY-MM-DD> <title>.md` | Markdown (RO) | Past conversation transcripts |
| `/models/models.csv` | CSV (RO) | Available models, pricing, speed, abilities (`README.md` beside it) |
| `/account/account.md`, `/account/usage.csv` | Markdown / CSV (RO) | Plan, credits, and itemized charges (only when named, not in `ls /`) |
| `/agenda/events.csv` | CSV (RO) | Expanded events from `-7d` to `+90d` across `/calendars` and `/caldav` |
| `/caldav/<account>/<cal>/<event>.ics` | iCalendar | Connected calendars (only when named; events with attendees are refused) |
| `/icons/<set>/<name>.svg` | SVG (RO) | Iconify's ~200k icons (only when named; `/icons/search/<words>.txt`, check set's `README.md` license) |
| `/help/{guides,concepts,whats-new}/*.md` | Markdown (RO) | Contexter's own documentation |

## Working Rules

1. **Search before reading whole trees**: use `search QUERY` (ranked full-text + semantic search in `/knowledge`) or `grep -ril` before opening large files.
2. **Prefer `edit` for targeted changes**: exact replacements preserve file history cleanly and avoid clobbering concurrent edits from other agents.
3. **Quote paths with spaces**: folders are part of the file name (`/documents/notes/plan.md`). `mv` keeps revision history.
4. **Embed instead of duplicating**: put `![[roadmap.mmd]]` or `![[tasks.collection]]` on its own line in a document or slide instead of copying data.
5. **Collections (`*.collection`)**:
   - Field types: `text`, `number`, `date` (`YYYY-MM-DD`), `boolean`, `select` (`options: [{"id","label"}]`), `tags` (string array).
   - Store **option IDs** (not labels) in `select` cells; omit missing values instead of writing `null`; add a field definition before writing rows that use it.
   - Edit JSON cleanly with `jq ... file.collection > /tmp/c && cp /tmp/c file.collection`.
6. **Calendars & agenda**:
   - Read `/agenda/events.csv` (already expands `RRULE` repeats in UTC and gives the source `path`) for *"what's on"* questions instead of computing repeats by hand.
   - Keep existing `UID`s; use UTC (`20261128T090000Z`) or `TZID=Europe/Berlin`; all-day `DTEND` is exclusive (next day).
7. **Tables & CSV (`xan`)**: use `xan filter`, `xan sort`, and `xan groupby` on `/models/models.csv`, `/agenda/events.csv`, and `/account/usage.csv`.
