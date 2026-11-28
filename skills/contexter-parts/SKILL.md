---
name: contexter-parts
description: >-
  Design, edit, and visually verify 3D-printable OpenSCAD parts
  (/parts/*.scad) in Contexter using BOSL2 and the `render` tool. Use when
  creating or refining parametric 3D models in a Contexter workspace.
---

# Contexter 3D Parts (`/parts/*.scad`)

3D parts live as standard OpenSCAD files under `/parts/<name>.scad` (valid in
desktop OpenSCAD as well). Contexter renders them via the Manifold backend
with **BOSL2** always available.

## Authoring Standards

1. **Units & orientation**: millimeters, **Z up**, standing on the XY print
   bed (`z >= 0`) in print orientation.
2. **Parametric header**: put key dimensions as top-level variables with clear
   defaults at the top of the file; set `$fn = 64` for smooth curves unless
   higher precision is requested.
3. **Prefer BOSL2**: start with `include <BOSL2/std.scad>` (and
   `include <BOSL2/threading.scad>` for threads). Use `cuboid`, `cyl`,
   `prismoid`, `rounding`/`chamfer`, anchors (`BOTTOM`, `TOP`), and `attach()`
   instead of fragile manual `translate()` / `hull()` / `minkowski()`.
4. **Colors for multi-material only**: use `color("name")` or
   `color("#rrggbb")` only when pieces are meant in different colors/materials
   (preserved in the 3D viewer, `render`, and 3MF export; dropped in STL).
5. **Organic / stylized figures**: keep to a small set of clean primitives
   (`sphere`, `cyl`, pairwise `hull()`), and cap refinement to 2–3 render
   rounds before handing back to the user.

## Mandatory Render & Check Loop

After every write or edit, call `render` on `/parts/<name>.scad` and check
**both the picture and the mesh stats**:

- **Dimensions**: verify bounding box matches the requested millimeter size.
- **Watertight**: mesh must be watertight (`manifold`) for slicing.
- **Bodies**: `bodies > 1` almost always means an accidental **floating /
  disconnected piece** — fix overlapping joins immediately!
- **Surgical fixes**: write the full file once, then fix issues with `edit` on
  the affected lines rather than rewriting from scratch. Stop once the part
  meets the spec cleanly.
