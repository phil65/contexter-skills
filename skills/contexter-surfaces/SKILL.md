---
name: contexter-surfaces
description: Write and edit interactive A2UI dashboard surfaces (*.surface.yaml) and customize the personal Start Page (/files/home.surface.yaml) — declarative YAML layouts and widgets bound live to workspace VFS paths (/home/*, /agenda/*, /files/*.collection, script-generated JSON, or pure read-only live scripts).
---

# Surfaces (`*.surface.yaml`) & Custom Start Page

A surface file is YAML at `/files/<name>.surface.yaml` that binds declarative
A2UI v1.0 components to live workspace VFS paths. View and data stay strictly
separate: the file stores layout and JSON Pointer bindings (`@path`, `@call`),
while the server resolves `sources:` for whoever views the surface.

## Customizing the user's Start Page (`/files/home.surface.yaml`)

When the user asks to customize their home screen or add a widget to the main
screen, edit (or create) **`/files/home.surface.yaml`** in their personal space.
When it exists, `/` renders it directly (with a fixed "Edit home" / "Reset to
default" bar above it and automatic fallback if YAML has an error). Preserve
native home blocks (`Greeting`, `NeedsYou`, `Places`, `RecentChanges`) unless
the user asks to remove or reorder them.

## Format

```yaml
title: Workspace Dashboard
sources:
  overview: /home/overview.json
  needs: /home/needs-you.json
  places: /home/places.json
  prs:
    path: /files/widgets/gh-prs.json
    refreshScript: /files/widgets/gh-prs.script.ts
  stats: script:/files/widgets/workspace-stats.script.ts

components:
  - id: root
    component: Column
    children: [greeting, stats, needs-card, activity-chart]

  - id: greeting
    component: Greeting

  - id: stats
    component: Grid
    columns: 3
    children: [m-chats, m-files, m-projects]

  - id: m-chats
    component: Metric
    label: Chats
    value:
      "@call": formatNumber
      args:
        value: { "@path": "/overview/counts/chats" }

  - id: m-files
    component: Metric
    label: Files
    value:
      "@call": formatNumber
      args:
        value: { "@path": "/overview/counts/files" }

  - id: m-projects
    component: Metric
    label: Projects
    value:
      "@call": formatNumber
      args:
        value: { "@path": "/overview/counts/projects" }

  - id: needs-card
    component: Card
    child: needs-table

  - id: needs-table
    component: Table
    columns: [Item, Place, Status]
    fields: [title, place, kind]
    rows: { "@path": "/needs/items" }

  - id: activity-chart
    component: Chart
    kind: bar
    title: Chats by place
    labelKey: displayName
    valueKey: chatCount
    data: { "@path": "/places/items" }
```

## Sources (`sources:`)

Each entry maps a top-level key in `dataModel` (referenced via `@path: "/<key>/..."`)
to an absolute workspace VFS path (max 16 sources, no `..`, no URLs):

- **Virtual app data (read-only, live):**
  - `/home/overview.json` — `{ firstName, counts: { chats, files, projects }, needs, taskNeeds, places, recentFiles }`
  - `/home/needs-you.json` — `{ count, chatCount, taskCount, items: [{ source, id, title, kind, place, tool, at }] }`
  - `/home/places.json` — `{ count, items: [{ id, name, displayName, slug, chatCount, agentFileCount, lastActivityAt, nextTask }] }`
  - `/agenda/events.csv` — normalized to `{ columns, rows, items, count }`
  - `/activity/changes.csv` — normalized to `{ columns, rows, items, count }`
- **Workspace files:**
  - `.json` — parsed directly into `dataModel[key]`
  - `.collection` — normalized to `{ title, columns, fieldIds, rows, items, count }` (select option IDs mapped to labels)
  - `.csv` — normalized to `{ columns, rows, items, count }` (numeric cells coerced; codes like `01105` stay text)
  - Collections and CSVs: at most the first 5,000 rows; `count` is all of them
  - `.md` / text — normalized to `{ text, lines, lineCount }`
- **Script-produced widgets (external APIs / MCP / LLM — recommended):** create
  a `.script.ts` (and optionally a `.task.md` schedule) that fetches/aggregates
  data and writes `/files/widgets/<name>.json`, then point `sources.<key>` at
  that JSON file with `refreshScript: /files/widgets/<name>.script.ts`. Users
  can trigger it from the pill's Play button or from an A2UI `Button` with
  `action: { event: { name: "refreshSource", context: { source: "<key>" } } }`.
- **Pure read-only live scripts (`script:/files/*.script.ts` or `{ script: /files/*.script.ts }`):**
  for lightweight transformations over workspace files (joining collections,
  computing totals), point directly at a `.script.ts`. It runs server-side in
  a sandbox with ONLY read-only VFS tools (`fs_list`, `fs_read`, `fs_exists`),
  a 1 s CPU cap, and a 30 s cache (no writes, no `sh`, no `tools.llm`, no MCP,
  no HTTP). Return a JSON-serializable object from `export default async function`.

## Components

Every surface must have an `id: root` component (max 200 components):

- **Native Contexter home blocks:** `Greeting` (optional `showCount: false`),
  `NeedsYou`, `Places`, `RecentChanges`.
- **Layout:** `Column`, `Row`, `Grid` (`columns: 1..4`), `Card` (`child`),
  `List` (`children: { path: "/needs/items", componentId: "rowTpl" }`),
  `Tabs`, `Modal`, `Divider`.
- **Display & data:** `Heading` (`level: 1..3`), `Text`, `Badge` (`tone`),
  `Callout` (`tone`, `title`, `text`), `Metric` (`label`, `value`, `change`, `trend`),
  `Progress` (`label`, `value`), `Table` (`columns`, optional `fields`, `rows`),
  `Chart` (`kind: bar|line|pie`, `title`, optional `labelKey`/`valueKey`, `data`),
  `Steps`, `Diagram` (`mermaid`), `Icon`, `Button`.
- **Functions (`@call`):** `formatString`, `formatNumber`, `formatCurrency`,
  `formatDate`, `pluralize`, `length`, `and`, `or`, `not`.

## Security rules (enforced on write)

- `Image.url`, `Video.url`, and `AudioPlayer.url` cannot be dynamically bound
  from `dataModel` (`@path` / `@call`), preventing passive data exfiltration on
  page load.
- `sources:` paths resolve with the viewer's own VFS permissions.
