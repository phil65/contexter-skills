# contexter-skills

Official [Agent Skills](https://agentskills.io) for working with
[Contexter](https://contexter.net) workspaces (over MCP, ACP, or inside
Contexter): plain-text VFS conventions, Mermaid diagrams/timelines/boards,
Excalidraw drawings, Marp slides, OpenSCAD 3D parts, and SVG graphics.

## Install

Install all skills or pick individual ones with the
[skills CLI](https://github.com/vercel-labs/skills) (links into Claude Code,
Codex, Cursor, OpenCode, Zed, Gemini CLI, Antigravity, …):

```bash
npx skills add phil65/contexter-skills -g
# or one skill:
npx skills add phil65/contexter-skills@contexter-workspace -g
```

> **Source of truth**: These skills are authored alongside Contexter itself
> (`content/skills/` in the Contexter repo) and mirrored here so external
> agents and `skills.sh` stay in sync with every release. MCP clients that
> support MCP Skills (SEP-2640) also receive them directly from
> `mcp.contexter.net`.

## Skills

<!-- BEGIN:SKILLS_TABLE -->
| Skill | What |
|---|---|
| [`contexter-brand`](skills/contexter-brand/SKILL.md) | Write and edit brands (\*.brand.yml) in Contexter, a brand's colors, fonts and logos as YAML in Posit's brand.yml format, used by slide decks. Use when setting up a brand, applying one, or making something in the workspace's brand. |
| [`contexter-cad`](skills/contexter-cad/SKILL.md) | Design, edit, and visually verify exact parametric CAD parts as formcad JSON recipes (/files/\*.cad.json), or scripts that return one (/files/\*.cad.ts), in Contexter, with STEP, 3MF, STL and GLB export, using the `render` tool. Use when creating or changing a 3D part, inspecting an imported STEP model (/files/\*.step), or rebuilding an OpenSCAD (.scad) part. |
| [`contexter-character`](skills/contexter-character/SKILL.md) | Write somebody as a few lines of YAML (/files/\*.character.yaml) in Contexter: body in metres, face, skin, hair, clothes and how they move, grown into a 3D character who walks, sits, feels and speaks in a film (.anim.html); or write the program (/files/\*.figure.ts) that draws a whole cast in a style of its own: blocks, sticks, beads. Uses the `render` tool to look at them from four sides. Use when someone wants a character, a person, a figure, the cast of a film or a style for one, or a change to such a file. |
| [`contexter-circuit`](skills/contexter-circuit/SKILL.md) | Design and edit circuit boards (\*.circuit.tsx) in Contexter: tscircuit code with parts, footprints and connections that is routed to a PCB, with schematic, bill of materials and Gerber files for a board house. Use when creating or changing a circuit, schematic or PCB. |
| [`contexter-diagrams`](skills/contexter-diagrams/SKILL.md) | Author and edit Contexter diagram files (/files/\*.mmd) using raw Mermaid syntax for flowcharts, timelines (gantt), boards (kanban), charts, and system diagrams. Use when creating or updating standalone diagrams, roadmaps, or boards in a Contexter workspace. |
| [`contexter-drawings`](skills/contexter-drawings/SKILL.md) | Create and edit Contexter Excalidraw sketches (/files/\*.excalidraw) using the workspace bash `drawing` command and Iconify icon library. Use when making or updating free-form sketches, architecture canvases, icon diagrams, or board presentations (frames as slides) in Contexter. |
| [`contexter-film`](skills/contexter-film/SKILL.md) | Write and check films of a 3D scene as text (/files/\*.film.yaml) in Contexter: a camera that flies around and through a house, shots with cuts and blends, things that move, fade or light up, the sun going by, captions. Uses the `render` tool for stills. Use when making or changing a film, a walkthrough, a fly-through or a tour of a house. |
| [`contexter-house`](skills/contexter-house/SKILL.md) | Design, furnish, change and visually check houses in 3D as formhouse JSON files (/files/\*.house.json) in Contexter: a whole house from a few lines (style, size, wishes for its rooms) to go on with by hand, floors, walls, doors, windows, rooms, rooms that furnish themselves, roofs, stairs, furniture, garden, floor plans, houses with sliders for their sizes as programs (/files/\*.house.ts), and pieces of furniture (/files/\*.prop.ts) and furnished rooms (/files/\*.room.ts) as files of their own. Uses the `house` command and the `render` tool. Use when creating, furnishing or changing a house, a flat, a room, a floor plan or a piece of furniture. |
| [`contexter-maps`](skills/contexter-maps/SKILL.md) | Write and edit interactive geographic maps (\*.geojson) in Contexter with markers, routes, polygons, simplestyle properties, and automatic cached geocoding. |
| [`contexter-motion`](skills/contexter-motion/SKILL.md) | Write, time and visually check animations (/files/\*.anim.html): HTML and CSS compositions in HyperFrames' format, animated with anime.js 5 on one paused timeline, checked with the `render` tool (contact sheets, frames, HyperFrames' check), and 3D films in three.js on a stage: products, boards, animals, landscapes, anything. Use when making or changing an animation, a motion graphic, a film, an animated title or diagram, a launch film or an explainer clip. |
| [`contexter-music`](skills/contexter-music/SKILL.md) | Write and edit music compositions (\*.music.yaml) in Contexter — declarative YAML tracks using MusicTheoryJS chord progressions, voice leading, Euclidean rhythms, bracketed subdivisions, ghost notes, a drum kit with toms and cymbals, electric and upright bass, strummed acoustic and electric guitars, trumpet, trombone and horn with brass mutes, synth brass, bowed strings (violin, viola, cello, contrabass, a section; arco, pizzicato, tremolo, spiccato), flute, clarinet, sax and oboe, slides, glides, bends and hammer-ons, noise risers, automation ramps, highpass and lowpass filters, sidechain ducking and drive, synthesized deterministically to stereo WAV and MIDI; render checks loudness and a bar range. |
| [`contexter-scenery`](skills/contexter-scenery/SKILL.md) | Write a whole village, town or city as a few lines of YAML (/files/\*.scenery.yaml) in Contexter: houses around a square and along winding ways, an old town, a hill town, a city on canals, a medina, a garden suburb, or blocks between avenues and streets as in the US, with districts, parks, hills, trees and a sea, a river or a lake, grown from a seed and shown in 3D; and the building style of its houses as a program (/files/\*.style.ts), for any region, time or fantasy. Uses the `render` tool to look at both. Use when someone wants a village, a town, a city, a place or a backdrop of many houses, houses in a certain style, or a change to such a file. |
| [`contexter-scripts`](skills/contexter-scripts/SKILL.md) | Authoring and debugging executable Contexter TypeScript scripts (.script.ts) that run in a sandbox with workspace and MCP tools. |
| [`contexter-slides`](skills/contexter-slides/SKILL.md) | Author and refine Contexter Marp slide decks (/files/\*.slides.md) with live !\[\[embeds\]\], clean visual pacing, layouts, speaker notes, and transitions. Use when building or editing presentations in Contexter. |
| [`contexter-surfaces`](skills/contexter-surfaces/SKILL.md) | Write and edit interactive A2UI dashboard surfaces (\*.surface.yaml) and customize the personal Start Page (/files/home.surface.yaml) — declarative YAML layouts and widgets bound live to workspace VFS paths (/home/\*, /agenda/\*, /files/\*.collection, script-generated JSON, or pure read-only live scripts). |
| [`contexter-svg`](skills/contexter-svg/SKILL.md) | Design, edit, and visually verify vector graphics (/files/\*.svg) in Contexter using strict coordinate grids, /icons Iconify paths, safe portable SVG rules, and the `render` tool. Use when creating or modifying SVG icons, logos, badges, or illustrations in a Contexter workspace. |
| [`contexter-typst`](skills/contexter-typst/SKILL.md) | Write and edit Typst typeset documents (.typ) in Contexter (/files/\<path\>.typ) — reports, academic papers, resumes, invoices, technical specs, and printable PDFs. Use whenever creating or updating .typ files, choosing Typst layout/math/tables, or verifying rendered pages with the render tool. |
| [`contexter-wiring`](skills/contexter-wiring/SKILL.md) | Write and edit wiring harnesses (\*.wiring.yaml) in Contexter, YAML with connectors, cables and connection sets that Contexter draws as a wiring diagram with a bill of materials. |
| [`contexter-workspace`](skills/contexter-workspace/SKILL.md) | Work effectively across a Contexter workspace VFS (documents, collections, calendars, mind maps, todo lists, projects, /agenda, /models, /help) using bash, edit, search, jq, and xan. Use when reading, searching, organizing, or editing Contexter workspace files over MCP or inside Contexter chat. |
<!-- END:SKILLS_TABLE -->

Enable the pre-commit hook on a fresh clone to validate staged skill
frontmatter and check that this table is up to date:

```bash
git config core.hooksPath .githooks
```
