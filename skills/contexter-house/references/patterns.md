# A pattern (`/files/*.pattern.ts`)

A repeating surface (wallpaper, tiles, wood, gravel, fabric) as a file that houses
name in `materials`. When the file changes, every house that names it follows.

**Standard patterns need no file**: `"wood"`, `"gravel"`, `"tiles"` and `"wallpaper"`
come along with their own options ([patterns.md](formhouse/patterns.md)). To make
another one of a kind, copy its program and change that:

```bash
house pattern wood > /files/materials/my-wood.pattern.ts
```

```ts
import type { Dice, OptionsOf } from "formhouse/program";

export const meta = {
  about: "Printed dots on textured paper",
  roles: ["wallpaper"],
  tags: ["paper", "cosy"],
} as const;

export const options = {
  paper: { type: "string", format: "color", default: "#efe9d8" },
  ink: { type: "string", format: "color", default: "#355952" },
  width: { type: "number", minimum: 0.04, maximum: 0.3, default: 0.08 },
} as const;

export default function dots(_where: unknown, dice: Dice, set: OptionsOf<typeof options>) {
  const r = dice.between("radius", 2.5, 4.5);
  const svg = `<svg viewBox="0 0 20 20"><rect width="20" height="20" fill="${set.paper}"/>
    <circle cx="5" cy="5" r="${r}" fill="${set.ink}"/>
    <circle cx="15" cy="15" r="${r}" fill="${set.ink}"/></svg>`;
  return { svg, size: [set.width, set.width], roughness: 0.9 };
}
```

- **Return**: `{ svg, size: [width, height], roughness?, grain?, relief? }`.
  - `svg`: one `<svg viewBox="…">` tile (no scripts, no external links or fonts; `url(#id)` and `href="#id"` only to ids in the same SVG). Make edges wrap seamlessly (a motif crossing one edge repeats on the opposite edge).
  - `size`: `[width, height]` of one repeat in metres.
  - `roughness`: `0` (glossy) to `1` (matte, default `0.9`).
  - `grain`: `true` runs the drawing along the long edge of each face (wood planks, strips).
  - `relief`: `{ svg, depth }` for a heightmap in the same coordinates as `svg` (black is low, white is high, `depth` in metres from `0.00001` to `1`, e.g. `0.002` for grout or wood grain). Slopes wrap across the tile edges.
- **`options`** (at most 12): numbers/integers with `minimum`, `maximum`, `default`; strings with `enum` or `format: "color"`; booleans.
- **`dice`**: `dice.between(name, lo, hi)`, `whole`, `pick`, `chance`. Deterministic by name and seed; no `Math.random()`, no imports except types.
- **Check** with `render`: one sheet showing a single tile, tiled repeats, and the surface in light on a wall, floor and cylinder so relief and roughness show; pass `options` and `seed` to try variations.

## In a house

Name it in the house's `materials`, then use that name as any `surface` (or as a piece color in a look or `options`):

```json
"materials": {
  "lining": { "from": "dots.pattern.ts", "options": { "ink": "#4d6b5e" }, "seed": 3 }
}
```

- `from` is relative to the house's folder or from `/files/`, always in the house's own project. Without `seed`, the material name supplies it.
- A broken or missing pattern file leaves a plain color in its place and reports the error on the material's line, with the file and line in it.
- `house freeze FILE` turns patterns into inline SVG drawings so the house stays self-contained.
