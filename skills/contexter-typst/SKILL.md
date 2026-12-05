---
name: contexter-typst
description: Write and edit Typst typeset documents (.typ) in Contexter (/files/<path>.typ) — reports, academic papers, resumes, invoices, technical specs, and printable PDFs. Use whenever creating or updating .typ files, choosing Typst layout/math/tables, or verifying rendered pages with the render tool.
---

# Contexter Typst Documents (`/files/<path>.typ`)

Typst is a modern, fast typesetting markup language with native math, tables, page layout, and instant PDF export. In Contexter, `.typ` files live in `/files/<path>.typ` right beside your Markdown docs, SVGs, and collections, compile on the server in milliseconds, show live pages beside the source, and export cleanly to PDF.

## Document Setup & Metadata

Start every document with `#set document(...)` and page/text defaults so the editor title, file previews, and PDF metadata stay consistent:

```typst
#set document(title: "Quarterly Architecture Review")
#set page(paper: "a4", margin: 2.5cm, numbering: "1")
#set text(size: 11pt)
#set heading(numbering: "1.")
```

- `#set document(title: "...")` sets both the PDF title and the title Contexter shows in `/files` and the editor header.
- **Fonts** (the same on every server): `"Inter"` (sans), `"Source Serif 4"` and `"Libertinus Serif"` (serif, the default), `"New Computer Modern"` (LaTeX look, also for math), `"DejaVu Sans Mono"` (code); each with regular, italic and bold. E.g. `#set text(font: "Inter")`, `#show heading: set text(font: "Inter")` over a serif body.
- Set `paper: "a4"` (or `"us-letter"`), sensible margins (`2cm`–`2.5cm`), and `numbering: "1"` or `"1 / 1"` for multi-page reports.
- **Workspace imports, diagrams & assets**: Contexter mounts referenced workspace files into the Typst sandbox automatically:
  - `#image("logo.svg", width: 3cm)` or `#image("/files/logo.svg", width: 3cm)` embeds vector SVGs from `/files/` natively into SVG previews and PDFs.
  - `#image("flow.mmd", width: 90%)` and `#image("arch.excalidraw", width: 90%)` (or `/files/...`) pre-render workspace Mermaid diagrams and Excalidraw drawings to standalone vector SVG automatically.
  - **Vendored offline Typst Universe packages** (no network required):
    - `@preview/mmdr:0.2.2` — inline Mermaid diagrams (`#import "@preview/mmdr:0.2.2": mermaid`, `#mermaid("flowchart LR\n  A[Source] --> B[PDF]")`, or `#mermaid(read("/files/flow.mmd"))`).
    - `@preview/codly:1.3.0` — polished code blocks with line numbers & language headers (`#import "@preview/codly:1.3.0": *` + `#show: codly-init.with()`).
    - `@preview/cetz:0.4.2` (with `@preview/oxifmt:1.0.0`) — TikZ-style vector drawings, plots, and diagrams (`#import "@preview/cetz:0.4.2"`).
  - `#import "shared/macros.typ": *` or `#include "chapter1.typ"` loads sibling `.typ` files from `/files/` (up to 3 levels of nested imports); `#include "/files/tasks.collection"` renders a workspace collection as a formatted `#table(...)` automatically.
  - `#json("data.collection")` or `#read("/files/notes.md")` reads raw workspace data from `/files/` or icons from `/icons/`.
  - Host paths, external URLs, and unapproved `@preview/*` packages remain blocked by the sandbox.

## Core Syntax Cheatsheet

- **Headings**: `= Title`, `== Section`, `=== Subsection`
- **Emphasis**: `*bold*`, `_italic_`, `` `inline code` ``, fenced code blocks with language tags
- **Lists**: `- bullet`, `+ numbered`, `/ Term: description`
- **Math**:
  - Inline: `$E = m c^2$` (no spaces inside `$...$`)
  - Display: `$ integral_0^infinity e^(-x^2) dif x = sqrt(pi) / 2 $` (spaces inside `$ ... $`)
  - Fractions use `/` (`$a / b$`), subscripts `_`, superscripts `^`, Greek letters by name (`alpha`, `beta`, `Delta`, `sum`, `product`).
- **Tables**:

```typst
#table(
  columns: (auto, 1fr, auto),
  inset: 8pt,
  stroke: 0.5pt + luma(200),
  fill: (_, row) => if row == 0 { luma(240) },
  [*Item*], [*Description*], [*Cost*],
  [Core], [Backend service], [\$1,200],
)
```

- **Callouts & Boxes**: use `#block(fill: luma(245), inset: 10pt, radius: 4pt, width: 100%)[...]` for notes, executive summaries, or highlighted boxes.
- **Columns & Grids**: use `#grid(columns: (1fr, 1fr), gutter: 16pt)[Left][Right]` or `#columns(2)[...]` for two-column layouts, invoices, and CVs.
- **Page breaks & spacing**: `#pagebreak()`, `#v(1em)`, `#h(1fr)` (horizontal push for header/footer or signature rows).
- **Citations**: references live in a `.bib` file in the workspace (BibTeX / BibLaTeX, e.g. `/files/refs.bib`); cite with `@key` (or `#cite(<key>, supplement: [p. 12])`) and put `#bibliography("refs.bib")` where the list goes (paths relative to the document). A key that isn't in the file fails the compile.
- **Escaping**: escape literal `$`, `#`, `*`, `_`, `<`, `>`, `@` with a backslash (`\$100`, `\#1`).

## Visual Verification (Mandatory)

Write the full `.typ` document directly (no need for a dummy test stub — every
write compiles immediately and reports any `typstErrors`). After writing or
editing any `.typ` file, **always** call the `render` tool on it (e.g.,
`render({ path: "/files/report.typ" })`):

1. Confirm compilation succeeded with zero syntax/type errors (the tool reports exact `Line N: ...` diagnostics if compilation fails).
2. Inspect every returned page image for:
   - Awkward page breaks or orphaned headings (use `#set heading(sticky: true)` or explicit `#pagebreak()`)
   - Overflowing tables or clipped columns (use `1fr` column widths and explicit `inset`)
   - Cramped margins or unbalanced whitespace
   - Unintended math mode from unescaped `$` signs
3. Fix layout or pagination tweaks (like `#set page(margin: ...)` or spacing) with targeted `edit_file` (or `edit` over MCP) calls instead of rewriting the whole file, and re-run `render` before finishing (cap polish at 2–3 passes).
