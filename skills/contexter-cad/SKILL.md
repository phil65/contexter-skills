---
name: contexter-cad
description: >-
  Design, edit, and visually verify exact parametric CAD parts as formcad
  JSON recipes (/files/*.cad.json) in Contexter, with STEP, 3MF, STL and
  GLB export, using the `render` tool. Use when creating or changing a CAD
  part, or inspecting an imported STEP model (/files/*.step).
---

# Contexter CAD Parts (`/files/*.cad.json`)

A CAD part is a **formcad recipe**: JSON that builds an exact B-Rep solid
(true cylinders and fillets, not triangles) step by step. The same file runs
in the editor (live 3D view, a slider per numeric parameter) and in the
`formcad` CLI (`formcad build part.cad.json -o part.step`). Exports: STEP (for
CAD programs and machining), 3MF/STL (printing), GLB, a dimensioned SVG
drawing. There is **no formcad binary in `bash`**: write the file and check
it with `render`.

**How to write recipes** (units, parameters and expressions, placement,
holes, standard parts, text, selectors, an example): formcad's own guide,
[references/formcad-modeling-guide.md](references/formcad-modeling-guide.md).
This file adds what's particular to Contexter.

STEP models (`/files/*.step`, `.stp`) are imported CAD: view-only. `render`
shows them with their size, volume and faces; to change one, model it as a
recipe.

## In Contexter

- **Parameters are the controls**: every plain number in `params` becomes a
  slider in the editor, so put each size a user may tweak there, and
  positions as expressions of them (changing `width` must keep holes at
  their inset). Expression params are shown, not edited.
- **The part stands on the XY plane** (`z >= 0`) as it will be printed.
- **Operations** (the schema is the authority; `render` reports anything it
  rejects, on its line): primitives `box`, `cylinder`, `cone`, `sphere`,
  `torus`; from 2D profiles `extrude`, `revolve`, `sweep`, `loft`,
  `screwSweep`; booleans `union`, `subtract`, `intersect`, `split`; features
  `fillet`, `chamfer`, `shell` (negative thickness hollows inward), `hole`,
  `offsetFaces`, `offsetSolid`, `draft`; placement `translate`, `rotate`,
  `scale`, `mirror`, `align`, `stack`, `patternLinear`, `patternCircular`;
  `part`, `text`, `style`.
- Fillet outer edges before `shell`; holes and cuts after it.
- Change a recipe with `edit` on the lines that change (one step, one
  param), not by rewriting the file.

## Mandatory render loop

After every write, call `render` on the file and check:

- **Errors**: JSON and schema problems come with their line; a failed build
  names its step (and line) and often a hint. Fix and render again.
- **Size and volume**: exact, from the solid. Compare with what was asked.
- **Bodies**: more than one where one was meant means a feature didn't
  touch (missing overlap, a `stack` without a negative `offset`).
- **The picture**: front, right, top (with a millimeter grid) and isometric.
- **Faces**: the list gives each face's index, kind, center and normal: use
  it for selectors (`[4]`, `{ "near": [...] }`) when a word selector matches
  nothing.
