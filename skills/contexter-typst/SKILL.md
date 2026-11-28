---
name: contexter-typst
description: Write and edit Typst typeset documents (.typ) in Contexter (/typst/<name>.typ) — reports, academic papers, resumes, invoices, technical specs, and printable PDFs. Use whenever creating or updating .typ files, choosing Typst layout/math/tables, or verifying rendered pages with the render tool.
---

# Contexter Typst Documents (`/typst/<name>.typ`)

Typst is a modern, fast typesetting markup language with native math, tables, page layout, and instant PDF export. In Contexter, `.typ` files live in `/typst/<name>.typ`, compile on the server in milliseconds, show live pages beside the source, and export cleanly to PDF.

## Document Setup & Metadata

Start every document with `#set document(...)` and page/text defaults so the editor title, file previews, and PDF metadata stay consistent:

```typst
#set document(title: "Quarterly Architecture Review")
#set page(paper: "a4", margin: 2.5cm, numbering: "1")
#set text(size: 11pt)
#set heading(numbering: "1.")
```

- `#set document(title: "...")` sets both the PDF title and the title Contexter shows in `/files` and the editor header.
- Set `paper: "a4"` (or `"us-letter"`), sensible margins (`2cm`–`2.5cm`), and `numbering: "1"` or `"1 / 1"` for multi-page reports.
- **Workspace imports & assets**: Contexter mounts referenced workspace files into the Typst sandbox automatically:
  - `#image("/images/logo.svg", width: 3cm)` embeds vector SVGs from `/images/` natively into SVG previews and PDFs.
  - `#import "shared/macros.typ": *` or `#include "chapter1.typ"` loads sibling `.typ` files from `/typst/` (up to 3 levels of nested imports).
  - `#json("/collections/data.collection")` or `#read("/documents/notes.md")` reads data from `/collections`, `/documents`, `/diagrams`, `/calendars`, or `/icons`.
  - Host paths and external URLs remain blocked by the sandbox; do not use `@preview/*` network packages.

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
- **Escaping**: escape literal `$`, `#`, `*`, `_`, `<`, `>`, `@` with a backslash (`\$100`, `\#1`).

## Visual Verification (Mandatory)

After writing or editing any `.typ` file, **always** call the `render` tool on it (e.g., `render({ path: "/typst/report.typ" })`):

1. Confirm compilation succeeded with zero syntax/type errors (the tool reports exact `Line N: ...` diagnostics if compilation fails).
2. Inspect every returned page image for:
   - Awkward page breaks or orphaned headings (use `#set heading(sticky: true)` or explicit `#pagebreak()`)
   - Overflowing tables or clipped columns (use `1fr` column widths and explicit `inset`)
   - Cramped margins or unbalanced whitespace
   - Unintended math mode from unescaped `$` signs
3. Fix any issues with `edit_file` and re-run `render` before finishing.
