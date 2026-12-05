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
| `/files/<path>.md` | Markdown | Standard docs (`README.md` is a project's landing page); live embeds via `![[name]]` on its own line |
| `/files/<path>.mindmap.md` | Markdown outline | Headings and nested lists open as an interactive mind map (`markmap` frontmatter options) |
| `/files/<path>.slides.md` | Marp Markdown | Slide deck (`---` breaks); see `contexter-slides` |
| `/files/<path>.todo.md` | Todo Markdown | Frontmatter `view: list` or `view: board`; `## Heading` = groups/columns; `- [ ]` tasks, indented subtasks & notes |
| `/files/<path>.mmd` | Raw Mermaid | Flowcharts, `gantt` timelines, `kanban` boards, charts; see `contexter-diagrams` |
| `/files/<path>.collection` | JSON table | `{"type":"collection","version":1,"fields":[...],"rows":[...],"views":[...]}` |
| `/files/<path>.excalidraw` | Excalidraw | Edit with `drawing` CLI in bash, never raw JSON; see `contexter-drawings` |
| `/files/<path>.svg` | SVG | Vector graphics; see `contexter-svg` |
| `/files/<path>.typ` | Typst | Typeset reports, papers, PDFs; see `contexter-typst` |
| `/files/<path>.scad` | OpenSCAD | 3D parts with BOSL2; see `contexter-parts` |
| `/files/<path>.ics` | iCalendar | RFC 5545 `VEVENT`s; query upcoming events via `/agenda/events.csv` |
| `/memories/<name>.md` | Markdown | Persistent user memories (one per file) |
| `/skills/<name>/SKILL.md` | Agent Skill | Reusable instructions + references; writable for personal & project skills (`project > personal > installed > built-in`) |
| `/chats/<YYYY-MM-DD> <title>.md` | Markdown (RO) | Past conversation transcripts |
| `/models/models.csv` | CSV (RO) | Available models, pricing, speed, abilities (`README.md` beside it) |
| `/account/account.md`, `/account/usage.csv` | Markdown / CSV (RO) | Plan, credits, and itemized charges (only when named, not in `ls /`) |
| `/agenda/events.csv` | CSV (RO) | Expanded events from `-7d` to `+90d` across `/files/*.ics` and `/caldav` |
| `/caldav/<account>/<cal>/<event>.ics` | iCalendar | Connected calendars (only when named; events with attendees are refused) |
| `/icons/<set>/<name>.svg` | SVG (RO) | Iconify's ~200k icons (only when named; `/icons/search/<words>.txt`, check set's `README.md` license) |
| `/help/{guides,concepts,whats-new}/*.md` | Markdown (RO) | Contexter's own documentation |

## Working Rules

1. **Search before reading whole trees**: use `search QUERY` (ranked full-text + semantic search in `/knowledge`) or `grep -ril` before opening large files.
2. **Prefer `edit` for targeted changes**: exact replacements preserve file history cleanly and avoid clobbering concurrent edits from other agents.
3. **Quote paths with spaces**: folders are part of the file name (`/files/notes/plan.md`), and all file types can share folders freely. `mv` keeps revision history.
4. **Embed & link instead of duplicating**: put `![[roadmap.mmd]]` or `![[tasks.collection]]` on its own line in a document or slide instead of copying data, or use standard relative Markdown links like `[Architecture](arch.mmd)` and `[Q4 Report](q4/report.typ)` (which open directly in the same place).
5. **Self-contained projects (`mkdir`, `README.md`, `AGENTS.md`)**:
   - From the Personal space or root MCP, `mkdir /projects/<name>` creates a new project so you can populate `/projects/<name>/files/...` right away in the same command.
   - `/files/README.md` renders automatically at the top of the project page (`/p/<slug>`), like a GitHub README. Optional YAML frontmatter supports `title`, `icon` (Iconify `prefix:name`), `color`, `tagline` (or `description`), and `repo`; saving `README.md` syncs `title`, `icon`, and `color` onto the project metadata automatically. `![[...]]` embeds show the file itself, and relative links resolve straight to the project's files.
   - `/files/AGENTS.md` holds project-wide agent instructions, automatically loaded into project chats (alongside project-scoped skills in `/skills/<name>/SKILL.md`).
6. **Collections (`*.collection`)**:
   - Field types: `text`, `number`, `date` (`YYYY-MM-DD`), `boolean`, `select` (`options: [{"id","label"}]`), `tags` (string array).
   - Store **option IDs** (not labels) in `select` cells; omit missing values instead of writing `null`; add a field definition before writing rows that use it.
   - Edit JSON cleanly with `jq ... file.collection > /tmp/c && cp /tmp/c file.collection`.
   - Change one row with `map`: `jq '.rows |= map(if .id == "r3" then .status = "done" else . end)'`. Not `(.rows[] | select(.id == "r3")).status = "done"` (also not with `|=`): this shell's jq writes that to the top level instead of the row and still reports success ([just-bash#783](https://github.com/vercel-labs/just-bash/issues/783)). Likewise one `del(...)` per path: `del(.a) | del(.b)`, not `del(.a, .b)` (deletes nothing). Check the result with a read in a separate command.
7. **Calendars & agenda**:
   - Read `/agenda/events.csv` (already expands `RRULE` repeats in UTC and gives the source `path`) for *"what's on"* questions instead of computing repeats by hand.
   - Keep existing `UID`s; use UTC (`20261128T090000Z`) or `TZID=Europe/Berlin`; all-day `DTEND` is exclusive (next day).
8. **Tables & CSV (`xan`)**: use `xan filter`, `xan sort`, and `xan groupby` on `/models/models.csv`, `/agenda/events.csv`, and `/account/usage.csv`.
