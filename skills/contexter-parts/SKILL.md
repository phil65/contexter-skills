---
name: contexter-parts
description: >-
  Design, edit, and visually verify 3D-printable OpenSCAD parts
  (/files/*.scad) in Contexter using BOSL2 and the `render` tool. Use when
  creating or refining parametric 3D models in a Contexter workspace.
---

# Contexter 3D Parts (`/files/*.scad`)

3D parts live as standard OpenSCAD files under `/files/<path>.scad` (valid in
desktop OpenSCAD as well). Contexter renders them via the Manifold backend
with **BOSL2** always available. There is **no `openscad` binary in `bash`** —
always write `/files/<path>.scad` and check syntax, geometry, and visuals with
the `render` tool.

## Authoring Standards

1. **Units & orientation**: millimeters, **Z up**, standing on the XY print
   bed (`z >= 0`) in print orientation.
2. **Parametric header**: put key dimensions as top-level variables with clear
   defaults at the top of the file; set `$fn = 64` for smooth curves unless
   higher precision is requested.
3. **Prefer BOSL2**: start with `include <BOSL2/std.scad>` (and
   `include <BOSL2/threading.scad>` for threads). Use `cuboid`, `cyl`,
   `prismoid`, `rounding`/`chamfer`, anchors (`BOTTOM`, `TOP`), and `attach()`
   instead of fragile manual `translate()` / `hull()` / `minkowski()`. For
   `cuboid(..., edges = ...)`, use uppercase direction constants (`TOP`,
   `BOTTOM`, `FRONT`, `BACK`, `LEFT`, `RIGHT`) or uppercase axis strings (`"X"`,
   `"Y"`, `"Z"`) — never lowercase strings like `"top"` (they trigger an
   assertion crash).
4. **Curved stems, tubes, and attachments**: prefer BOSL2 `path_sweep()` along
   a 3D path (`arc()` or `bezpath_curve()` lifted to XZ/YZ with `path3d()` /
   `xz()`) over `rotate_extrude(angle = ...)` + manual `cos`/`sin` endpoint
   math. Then `last(path)` is the **exact** 3D endpoint for attaching a cap or
   leaf:
   ```openscad
   include <BOSL2/std.scad>
   path = bezpath_curve([[0, 0, 20], [0, 0, 34], [12, 0, 44]], splinesteps = 24);
   path_sweep(circle(r = 1.6, $fn = 24), path);
   move(last(path)) zrot(-20) scale([1.8, 0.7, 0.3]) sphere(r = 4);
   ```
   - **Tapered or morphing sweeps**: `path_sweep(..., scale = scales)` takes a
     per-point vector (`len(scales) == len(path)`, or `len(path) × 2` for `[sx, sy]`)
     with all values **strictly `> 0`** — never taper/pinch a profile down to
     `0` (a zero radius or scale produces singular matrices or degenerate
     zero-volume meshes; clamp tips to `>= 0.4 mm` or cap with a solid). When
     the cross-section *shape* changes along a curve, get local frames with
     `T = path_sweep(shape, path, transforms = true)` and loft with
     `skin([for (i = idx(path)) apply(T[i], profile(i))], slices = 0)` instead of
     hand-rolling Frenet/tangent math.
5. **Avoid CSG slivers & flush contacts**: subtractions (like Swiss-cheese holes
   or recesses) that barely graze an edge or another hole often slice off tiny
   detached flakes (`bodies > 1`). Keep cutouts clearly inside the wall (≥1–2 mm
   margin) or overshoot past the outer surface by ≥1–2 mm so nothing detaches.
   For attached features (handles, knobs, feet, eyes, trim), embed them
   **0.5–1 mm** into the parent body rather than placing them mathematically
   flush — zero-overlap contacts leave microscopic gaps (`bodies > 1`) or
   coplanar non-manifold faces.
6. **Colors for multi-material only**: use `color("name")` or
   `color("#rrggbb")` only when pieces are meant in different colors/materials
   (preserved in the 3D viewer, `render`, and 3MF export; dropped in STL).
   - Group all parts of the same material into one top-level
     `color("...") union() { ... }` instead of tagging each primitive
     separately, so same-color pieces fuse cleanly into one manifold mesh.
   - Keep `difference()` inside each colored subtree (BOSL2 `diff()` /
     `tag("remove")` can behave unexpectedly across nested `color()` blocks).
   - Every `color()` block must be its own closed solid (never leave
     `caps = false` on colored `skin()`/`path_sweep()` segments). Overlap
     touching differently colored pieces by **0.5–1 mm** so slicers join them
     cleanly. Note that 3MF exports one mesh per color, so a 2-color model
     normally reports `bodies: 2 (2 colors)` — that's expected as long as
     `bodies` matches the color count and every body's bounds overlap.
7. **Mounted files, workspace SVGs & `.scad` helpers**: OpenSCAD's in-memory FS
   mounts `BOSL2/*` plus any files referenced by `import()`, `surface()`,
   `include <...>`, or `use <...>` under `/files/` (relative to the `.scad`
   file or absolute `/files/...`) and `/icons/<set>/<name>.svg` — nothing else
   from the workspace or host. In a project's part name them relative to
   it: `/files/...` is another folder there than outside the project.
   - **Multi-color / layered SVGs**: pass `id = "..."` (matching an element's
     `id` attribute in the SVG) and `linear_extrude()` each layer in its own
     `color("#rrggbb")` block, overlapping Z heights by 0.5–1 mm.
   - **Keep layers aligned**: leave `center = false` (default) when using
     `id = "..."` so every layer shares the SVG's coordinate origin — using
     `center = true` centers each layer's own bounding box and shifts off-center
     details out of alignment.
   - **Scaling & filled paths**: OpenSCAD imports SVGs at 96 DPI (~0.2646 mm/px),
     so wrap all layers in one `scale(target_mm / imported_mm)` (check the
     rendered bounding box to confirm). Filled shapes extrude cleanly;
     stroke-only paths may be ignored unless converted to filled paths.
   ```openscad
   // Scale the whole logo together while keeping layer alignment
   scale(80 / 204.4) {
     color("#161315") linear_extrude(2) import("logo.svg", id = "bg");
     color("#e30613") translate([0, 0, 1.5]) linear_extrude(2) import("logo.svg", id = "emblem");
   }
   ```
8. **Organic / stylized figures**: keep to a small set of clean primitives
   (`sphere`, `cyl`, pairwise `hull()`, `path_sweep()`), and cap refinement to
   2–3 render rounds before handing back to the user.

## Mandatory Render & Check Loop

After every write or edit, call `render` on `/files/<path>.scad` and check
**both the picture and the mesh stats**:

- **Dimensions**: verify bounding box matches the requested millimeter size.
- **Watertight**: mesh must be watertight (`manifold`) for slicing.
- **Bodies**: when `bodies > 1` (or `bodies > colors` on multi-material parts),
  inspect the `bodies detail` line — tiny volumes (`mm³`) indicate detached CSG
  slivers, and an `apart:` line names the bodies whose bounds touch no
  other (floating pieces). Fix immediately. A `closed cavities:` line names
  hollows without an opening: fine for a float or saved material, else open
  them (they trap support and resin).
- **Surgical fixes**: write the full file once, then fix issues with `edit` on
  the affected lines rather than rewriting from scratch. Stop once the part
  meets the spec cleanly.
