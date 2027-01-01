---
name: contexter-diagrams
description: >-
  Author and edit Contexter diagram files (/files/*.mmd) using raw Mermaid
  syntax for flowcharts, timelines (gantt), boards (kanban), charts, and
  system diagrams. Use when creating or updating standalone diagrams, roadmaps,
  or boards in a Contexter workspace.
---

# Contexter Diagrams (`/files/*.mmd`)

Standalone diagrams, timelines, Kanban boards, and charts in Contexter live as
raw Mermaid files under `/files/<name>.mmd`.

## Core Rules

1. **Raw Mermaid only**: never wrap `/files/*.mmd` in Markdown or ```` ```mermaid ```` fences.
2. **Title in Mermaid frontmatter**: put titles at the top between `---` lines and keep existing frontmatter unless asked to change it:
   ```mermaid
   ---
   title: Release Roadmap
   ---
   ```
3. **First keyword chooses the visual editor** (all rendered live with `pele`, with **Source** as a tab):
   - `gantt` → interactive **Timeline** editor
   - `kanban` → interactive **Board** editor (drag cards across columns)
   - `timeline` → **Chronology** editor (with **Data** table as a second tab)
   - `quadrantChart` → **Plane** editor (with **Data** table as a second tab); `wardley-beta` → **Plane** editor
   - `pie`, `xychart-beta`, `radar-beta`, `sankey-beta`, `journey` → **Data** table beside the drawing
   - `treemap-beta`, `mindmap` → **Outline** editor beside the drawing
   - `flowchart` → **Inspector**, `sequenceDiagram` → **Sequence**, `classDiagram` → **Classes**, `stateDiagram-v2` → **States**, `erDiagram` → **Schema**, `gitGraph` → **Commits**, `architecture-beta` → **Architecture** (plus `packet-beta` → **Bits**, `requirementDiagram` → **Requirements**, `C4*` → **Elements**, `block-beta` → **Blocks**) → dedicated visual editor beside the drawing
   - Other Mermaid types → source beside live drawing
   - Mermaid 13's keywords without `-beta` (`architecture`, `radar`, `wardley` …) work too; keep the spelling a file has
4. **Embed live into documents & slides**: drop `![[name.mmd]]` (or `![[folder/name.mmd]]`) on its own line in any Markdown document or slide deck instead of duplicating the Mermaid block.
5. **Targeted edits & visual check**: write the full diagram once, call `render` on `/files/<path>.mmd` to verify syntax, layout, and label readability, then fix issues with targeted `edit_file` (or `edit` over MCP) calls rather than rewriting the whole file. Do not re-render unchanged files; cap polish at 2–3 render rounds.

## Format Conventions

### Gantt Timelines (`gantt`)
- Group with `section <Name>`.
- Task syntax: `Task name :[done|active|crit|milestone, ][id, ]YYYY-MM-DD|after id, 3d`
- Prefer `after <id>` for dependent tasks so moving one shifts downstream tasks cleanly.

### Kanban Boards (`kanban`)
- Columns are top-level `colId[Column Title]`; cards are indented beneath them.
- Optional card metadata:
  ```mermaid
  kanban
    todo[To Do]
      c1[Ship public showcase]@{ assigned: 'Phil', priority: 'High', ticket: 'CTX-42', tags: 'ui, sse', due: '2026-12-05' }
  ```
- Moving a card between columns means moving its indented line under the target column.

### Clean Flowcharts & Architecture Diagrams
- Quote node labels containing parentheses, colons, or brackets: `api["API Gateway (HTTPS)"]`.
- Keep diagrams focused (roughly 6–15 nodes); split large systems into two linked diagrams embedded in one overview document.
- Avoid hand-tuned `style` overrides when semantic `classDef` classes keep light and dark themes readable.
