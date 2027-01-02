---
name: contexter-cad
description: >-
  Design, edit, and visually verify exact parametric CAD parts as formcad
  JSON recipes (/files/*.cad.json), or scripts that return one
  (/files/*.cad.ts), in Contexter, with STEP, 3MF, STL and GLB export, using
  the `render` tool. Use when creating or changing a 3D part, inspecting an
  imported STEP model (/files/*.step), or rebuilding an OpenSCAD (.scad) part.
---

# Contexter CAD Parts (`/files/*.cad.json`)

A CAD part is a **formcad recipe**: JSON that builds an exact B-Rep solid
(true cylinders and fillets, not triangles) step by step. The same file runs
in the editor (live 3D view, a slider per numeric parameter) and in the
`formcad` CLI (`formcad build part.cad.json -o part.step`). Exports: STEP (for
CAD programs and machining), 3MF/STL (printing), GLB, a dimensioned SVG
drawing. There is **no formcad binary in `bash`**: write the file and check
it with `render`.

**The recipe language** in short: formcad's guide,
[references/formcad-modeling-guide.md](references/formcad-modeling-guide.md).
In full, formcad's manual (below, under References): look up every operation
you use in
[references/formcad/operations.md](references/formcad/operations.md) rather
than guessing field names (unknown fields are errors), or one at a time in
`bash`: `cad op fillet` (its fields, defaults and an example), `cad op
--find round edges` (which operation does that). This file adds what's
particular to Contexter.

STEP models (`/files/*.step`, `.stp`) are imported CAD: view-only. `render`
shows them with their size and volume; to change one, model it as a
recipe, or build on it: `{ "op": "importStep", "id": "pcb", "asset":
"board.step" }` reads a STEP file of the workspace (a circuit board's:
`convert x.circuit.tsx --to step`) as a body (named beside
the recipe, `../parts/x.step`, or from `/files/`; `bodyIndex`, `bodyName`,
`combine` for several bodies). Design around it (an enclosure for a board,
a mount for a motor): measure it first with `cad inspect board.step` in
`bash` (its holes with diameter, axis, position and ISO size, bosses such
as connectors, main faces, all in the model's coordinates) and `render`,
then place your parts from those numbers. When it's built, `cad clearance
board.step case.cad.json` says whether the board fits: clear (the smallest
gap), touching, or colliding (which bodies, how much overlap).

## In Contexter

- **Parameters are the controls**: every plain number in `params` becomes a
  slider in the editor, so put each size a user may tweak there, and
  positions as expressions of them (changing `width` must keep holes at
  their inset). Expression params are shown, not edited. Give each one
  its range in `paramMeta` (`{ "w": { "min": 20, "max": 120, "step": 1,
  "label": "Width" } }`, `integer: true` for a count): the slider then
  runs over exactly that range with that label, so a user can't drag the
  part into pieces. Make it the range the design really holds (a hole
  inset that stays on the plate, a wall that stays printable).
- **Optional and repeated steps**: `"when": "withLid"` builds a step only
  while the expression is true (comparisons, `and` / `or` / `not`, `if()`
  work in every expression); a param with `paramMeta` `{ "min": 0, "max":
  1, "integer": true }` is a toggle, a checkbox in the editor. `"repeat":
  "n"` runs a step n times with `$i` (and `$n`, `$t`) in its expressions:
  ribs whose count follows a length. How:
  [recipes.md](references/formcad/recipes.md#optional-and-repeated-steps-when-and-repeat).
- **The part stands on the XY plane** (`z >= 0`) as it will be printed,
  centred in X and Y.
- Change a recipe with `edit` on the lines that change (one step, one
  param), not by rewriting the file. Keep step ids stable. In a large
  recipe, `cad outline PATH` first: one line per param and step (its
  line, what it reads and uses, what reads it), no build; `cad outline
  PATH --focus <step or param>` says what a change of it reaches, before
  you change or delete it.
- **Assemblies**: a part used several times is a component, defined once
  in `components` and built with `{ "op": "use", "component": "wheel",
  "params": {...} }`; give it named connection points (`anchors`) and
  place it with `attach` (its anchor onto another part's). Relations
  between parts go into the recipe's `checks` (`clearance` with `min` /
  `max`, `touching`, `apart`): every build checks them, a miss is a
  warning. For a part that turns or slides, give `clearance` a `motion`:
  it checks the gap over the whole way, not only where the part is drawn.
  Where several parts move together (crank, rod, piston), drive them from
  one parameter and name it: `"motion": { "param": "crank", "to": 360 }`.
  The editor's Explode slider pulls the parts apart. How, with
  examples: [placement.md](references/formcad/placement.md).
- **formcad's tools are not here**: the references speak of formcad's MCP
  tools and CLI. `render` stands in for `build_recipe`, the `cad` commands
  in `bash` for the rest (`cad --help`, `cad inspect --help`; `--json`
  gives the numbers). The manual's argument names are the flags (`atZ` is
  `--at-z`).

| formcad (MCP, CLI) | In Contexter |
| --- | --- |
| `build_recipe`, `validate_recipe`, `formcad build` | `render PATH`: problems with their line, warnings, the steps (on a file's first render; after an edit only the steps whose numbers changed), sizes, volume, bodies, the geometry check, the picture |
| `inspect_model` faces and edges (`near`, `kind`, `facing`, `atZ`, `radius`, `limit`, `body`) | `cad inspect PATH --faces` / `--edges`, `--near X,Y,Z`, `--kind`, `--facing`, `--at-z`, `--radius`, `--limit`, `--body` |
| `inspect_model` `thickness` | `cad inspect PATH --thickness` (thinnest wall), `--thickness X,Y,Z` (the wall there) |
| `inspect_model` `printability` | `cad inspect PATH --printability` (`--material`, `--max-overhang-deg`, `--min-wall-mm`, `--bed-size-mm`) |
| `inspect_model` `orient` | `cad inspect PATH --orient` (`--max-overhang-deg`, `--bed-size-mm`) |
| `inspect_model` `machinability` | `cad inspect PATH --machinability` (`--machine`, `--material`, `--min-endmill-radius-mm`, `--min-wall-mm`) |
| `inspect_step`, `formcad inspect` | `cad inspect PATH` (holes, bosses, main faces; STEP too) |
| `diff_models`, "Changed by this patch" | `cad diff PATH`, `render` with `against: "previous"`; a re-render's changed steps |
| outline, `formcad outline` | `cad outline PATH [--focus STEP\|PARAM]` |
| `read_manual`, `formcad op` | `cad op NAME`, `cad op --find WORDS`, the files under References |
| `render_preview_png`, `render_drawing_svg`, `export_model` | `render`'s four views; `convert PATH --to svg --view iso` (`front`, `top`, `right`, `drawing`: dimensioned) writes an SVG view to embed in a slide or document (`![[part-iso.svg]]`); other exports in the editor's Export menu |
| `paramOverrides`, `compare_variants`, the param check | the editor's sliders: `render` builds the file's own values (a script's also with `options`) |
| a clearance between files | `cad clearance A B`; between a recipe's parts: its `checks` |

## A script instead of a recipe (`/files/*.cad.ts`)

Write a **recipe** unless the part needs code; a person can drag a recipe's
sliders and read its steps. Write a **script** when

- counts or positions must be searched (which teeth give this ratio),
- a goal must be measured (the weight that balances a crank),
- a shape comes from a formula (a cam, a tooth flank), or
- a pattern has rules (holes wherever there's room for one).

A script is TypeScript that returns a recipe, and runs again whenever it
changes:

```ts
export const options = {
  length: { type: "number", minimum: 30, maximum: 120, default: 60, title: "Length" },
  bolt: { type: "integer", minimum: 2, maximum: 8, default: 4, title: "Bolt" },
} as const;

export default async function strip({ length, bolt }: any, tools: Tools) {
  const n = Math.floor((length - 10) / (bolt + 6));
  if (n < 1) throw new Error(`No ${bolt} mm bolt fits on ${length} mm`);
  console.log(`${n} bolts`);
  const at = Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * (bolt + 6), 0]);
  return {
    name: "Strip",
    steps: [
      { op: "box", id: "plate", size: [length, 20, 4], center: [true, true, false] },
      { op: "hole", id: "part", target: "plate", face: "top", diameter: bolt, at },
    ],
    outputs: ["part"],
  };
}
```

- **Options**: declare `export const options = { ... } as const` (plain JSON
  Schema values, checked with `madmanscript/options` plus free text):
  `number` / `integer` need `minimum`, `maximum`, `default` (optional
  `multipleOf`); choices `{ type: "string", enum: ["round", "hex"], default: "hex" }`;
  colors `{ type: "string", format: "color", default: "#e07a2e" }`; free text
  `{ type: "string", default: "Part A" }`; switches `{ type: "boolean", default: true }`;
  optional `title` and `description`. The recipe has plain numbers: no
  `params` needed. In the editor each is a control that writes its `default`.
- **Plain code**: no imports, files or network; `Math.random` gives the same
  numbers on every run, `Date` isn't there, nor `enum`, `#private` members,
  `Intl` or `globalThis`. At most 5 s of computing, 45 s
  in all.
- **Measuring**: `await tools.measure({ recipe })` builds a recipe and
  returns `{ outputs: [{ name, volume, centerOfMass, min, max }], warnings }`;
  `await tools.clearance({ recipe, a, b })` the gap between two of its
  outputs, `{ status, gapMm, overlapMm3 }`. Both return `{ error }` when it
  doesn't build: check it. At most 30 in a run, each a build: calculate
  what can be calculated, measure only to correct.
- **Impossible options**: `throw new Error("...")` that says which and why.
- **`render`** works as for a recipe and adds what `console.log` printed, the
  options (`Options: length = 60, …`), and a check at their `minimum` and
  `maximum`: fix what breaks there too. `options: { "length": 100 }` builds
  it with other values, the file as it is. A thrown error comes with its
  line; formcad's name the step.
- `cad inspect`, `diff`, `clearance` and `outline` take a script too.
  `cad recipe part.cad.ts > part.cad.json` saves what it returns as a recipe.

### From OpenSCAD

Contexter doesn't run OpenSCAD: new parts are formcad. A `.scad` someone shows
you can be rebuilt as a `.cad.ts` with its parameters as `options`; then check
size and volume with `render` against what the source says. Say what can't be
taken over as it is (`hull`, `minkowski`, BOSL2, imported meshes) and what you
did instead; a cylinder with `$fn=6` means a real hexagon, a high `$fn` a true
circle.

## Plan, build, verify

**Existing objects**: `/gallery/cad/` (read-only, not in every workspace)
holds parametric objects AI agents built (`/gallery/README.md` lists the best,
`/gallery/search/<words>.txt` finds some); the `.cad.json` in an entry's
`source/` can be copied into `/files/`.

**Plan** before the first write: the parameters; the features in build order
(base solid, additions overlapping 0.5 mm, outside fillets, `shell`, inside
features, holes and cuts, text, `style`); the expected size and roughly the
volume; the world point of every hole and every edge or face you'll select.
Write the expected numbers into the recipe as `expect` on the steps that
matter (`{ "size": ["w", "d", 5], "volume": { "approx": 11600, "tol": "2%" },
"solids": 1 }`): every build checks them, and a miss is a warning on that
step. It changes nothing in the cache: adding one rebuilds nothing.
Start from the closest worked part in
[references/formcad/examples.md](references/formcad/examples.md).

**Build** in stages for anything beyond a few steps: base and additions,
then fillets and shell, then holes and patterns, with a `render` after each.

**Verify** with `render` after every write:

- **Errors**: JSON and schema problems come with their line; a failed build
  names its step (and line) and often a hint. Fix that step, don't rewrite
  the recipe. Messages and fixes:
  [references/formcad/errors-and-traps.md](references/formcad/errors-and-traps.md).
- **Warnings**, each with its step and line: an `expect` that doesn't hold
  (listed first), a `checks` entry that doesn't hold (next), a cut that
  removed nothing, a hole drilled away from the body or through
  several walls, bodies that don't touch. The part built, but most likely
  not as meant: fix them like errors.
- **Steps**: one line per step with its size, min corner, volume and the
  change against its first input (`(-50.3 mm³)` for a cut, `(±0)` for one
  that missed), the solid count when not 1. Find the first step that
  differs from the plan instead of guessing from the final part. After an
  edit, `render` lists only the steps whose numbers changed, each with
  what it was (`Changed since the last render (2 of 14 steps ...)`); `no
  step's numbers changed` means the edit missed its step.
- **Size and volume**: exact, from the solid. Compare with the plan.
- **Bodies**: more than one where one was meant means a feature didn't
  touch (missing overlap, a `stack` without a negative `offset`).
- **Geometry**: `Geometry: ok`, or a body that isn't watertight, valid or
  one solid, or outputs that intersect: fix it like an error. Nothing
  about printing: for a part meant to be printed, `cad inspect PATH
  --printability` (bed contact, overhangs, the thinnest wall, mass, a
  verdict per body) and `--orient` (which way up to print it); for one
  meant to be milled or turned, `--machinability`.
- **The picture**: front, right, top (with a millimeter grid) and isometric.
- **What changed**: after an edit, `cad diff PATH` (against the last version)
  or `render` with `against: "previous"` (added green, removed red) shows
  whether only what you meant to change did.
- **Faces and edges** are asked for, not in `render`: `cad inspect PATH
  --near X,Y,Z` (a point you know from the plan) or a filter (`--kind
  circle --at-z 5`, `--facing top`), with `--body` the step your selector
  works on (the fillet's `target`). Each row ends with a selector to copy
  ([references/formcad/selectors.md](references/formcad/selectors.md#finding-the-right-edge-or-face)).
  Prefer words and filters (`top`, `vertical`, `{ radius }`, `{ atZ }`,
  for edges also `{ within }`) over indices, which change with every edit.
- **Walls**: `cad inspect PATH --thickness` (the thinnest) or
  `--thickness X,Y,Z` (the wall there); a `checks` entry `{ "minWall":
  "<id>", "min": 1.2 }` checks it on every build.

## Red flags

| Thought | Instead |
| --- | --- |
| "It rendered, so it's right" | Compare size, volume and bodies with the plan. |
| "I'll draw the side profile on `XZ`" | `XZ` maps sketch v to -Z. Use `{ origin: [0,0,0], x: [1,0,0], y: [0,0,1] }`. |
| "`sin(30)`" | `sin` takes radians; for degrees use `sind(30)` (also `cosd`, `tand`, `atan2d`). No `^`, no units. |
| "Fillet everything at the end" | Outside fillets before `shell`, fillets before holes. |
| "Union the boss, it touches the plate" | Embed it 0.5 mm (`stack` `offset: -0.5`); touching gives two bodies. |
| "The hole starts at the top of the part" | Drill on a face (`face: "top"`, `at: [u, v]`), or put a 3D `at` on the entry surface with `direction` into the material. Without `depth` a hole drills every wall behind: through one wall give `depth` = wall + 0.5. |
| "`openFaces: ['top', 'front']`" | Not a selector: `{ "or": ["top", "front"] }`. |
| "The mirror step gives me both halves" | Only with `keepOriginal: true`; without it `mirror` returns only the copy. |
| "Engrave the whole product name" | Text costs about a second per letter: keep it short. |

## References

formcad's manual, from the `formcad` package (`bun scripts/sync-cad-guide.ts`
copies it; the links between the files work as they are):

| File | Read it for |
| --- | --- |
| [recipes.md](references/formcad/recipes.md) | The language: document, units, axes, params and expressions, ids, outputs, names; planning and checking a part |
| [operations.md](references/formcad/operations.md) | Every operation and value type: fields, types, defaults, examples |
| [profiles-and-paths.md](references/formcad/profiles-and-paths.md) | Loops, filleted paths, holes in profiles, planes; extrude, revolve, sweep, loft, screwSweep |
| [selectors.md](references/formcad/selectors.md) | Edge and face selectors: how they match, combinations, what goes wrong |
| [placement.md](references/formcad/placement.md) | `align`, `stack`, transforms, mirror, patterns, groups, components (`use`), anchors (`attach`), checks between parts, outputs, names and colours |
| [parts.md](references/formcad/parts.md) | Holes (sizes, fits, counterbores, countersinks), standard parts, text |
| [errors-and-traps.md](references/formcad/errors-and-traps.md) | Every error message with its fix, mistakes without errors, the order of operations |
| [examples.md](references/formcad/examples.md) | Eight complete parts with the reasons for their build order |
