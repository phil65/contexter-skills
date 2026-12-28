# A prop (`/files/*.prop.ts`)

One piece of furniture as a file that houses name. **Used once: inline, as
`parts` in the house. Used in several places: a file.** When the file changes,
every house that names it follows.

**For usual furniture there may be nothing to write**: `"from": "sofa"` and many
other kinds need no file ([pieces.md](formhouse/pieces.md)). To make another one of a
kind, copy its program and change that:

```bash
house piece sofa > /files/furniture/my-sofa.prop.ts
```

```ts
import type { Dice, OptionsOf, Where } from "formhouse/piece";

export const options = {
  width: { type: "number", minimum: 0.6, maximum: 1.4, multipleOf: 0.05, default: 0.8 },
  fabric: { type: "string", format: "color", default: "#7a8f6a" },
  wood: { type: "string", format: "color", default: "#6b4a30", description: "Of board and legs" },
  pillow: { type: "boolean", default: true },
} as const;

export default function (where: Where, dice: Dice, set: OptionsOf<typeof options>) {
  const { width } = set;
  const wood = `wood:${set.wood}`;
  return {
    name: "Bench",
    parts: [
      part("leg", { shape: "cylinder", size: [0.05, 0.05, 0.33], at: [width / 2 - 0.07, 0.17, 0], mirror: "xy", surface: wood }),
      part("board", { shape: "box", size: [width, 0.45, 0.04], at: [0, 0, 0.32], round: 0.01, surface: wood }),
      part("seat", { shape: "cushion", size: [width, 0.45, 0.12], at: [0, 0, 0.35], surface: `fabric:${set.fabric}` }),
      set.pillow &&
        part("pillow", { shape: "cushion", size: [0.35, 0.14, 0.32], at: [dice.between("pillow", -0.1, 0.1), 0.12, 0.45], rotate: [-15, 0, 0], surface: "#d9a441" }),
    ],
  };
}
```

- `part(name, {…})`: the shapes and their fields are in
  [custom.md](formhouse/custom.md), with what makes a piece good. Metres, the
  middle of the piece at `[0, 0]` on the floor, its front towards -y. Each name
  once. Only what the function gives back is there; lists in lists are fine, and
  `false` for what is only there sometimes.
- `options` is what a house can set (at most 12): a number or integer with both
  ends, a text with an `enum`, a color, a boolean, or a word or a color (`type:
  "string", anyOf: [{ enum: ["none", "wood"] }, { format: "color" }]`); each with a `default`. Three to
  eight; compute from them what depends on them. Names and defaults as others have
  them, then a room fits together and a look reaches all of it (below).
- `dice` is chance by name: `dice.between("tilt", -9, 9)`, `whole`, `pick("wood",
  […])`, `chance("cup", 0.5)`. The same name and seed give the same number. For
  small things that make no two pieces quite alike, not for what somebody would
  want to set.
- `where.high` is how high the room is. Beside `parts` the function can give back
  a `name`, and `lift`: how high the piece hangs if it does.
- **On the piece**: `put("cup", { from: "/files/furniture/cup.prop.ts", options, at:
  [0.2, 0, 0.45], turn: 30 })` stands a piece from another file on this one, at its
  lower middle. Give it back among the parts. `from` is a name as the *house* has
  it: relative to the house's folder, so one from `/files/` holds everywhere.
- TypeScript or JavaScript, no imports but types. The same options and seed give
  the same piece: no `Math.random()`, no date. `param()`, `piece()` and `move()`
  of formhouse's workshop aren't there.

**Check** with `render`: the piece from all sides, its size, what can be set;
`options: {"width": 1.2}` shows it with those, `seed: 2` another throw of the
dice. Try both ends of a range.

## One file or several

**One file is one way of building, not one style.** An option is for what stays the
same piece: size, colors, details such as the form of its legs, a pillow, how many
drawers. As soon as a value would swap most of the parts it is a file of its own: a
wing chair or a toadstool is no value of an armchair. So a file stays at some 40 to
90 lines that others can read, copy and change.

| Option | What it is | Its default |
| --- | --- | --- |
| `wood` | the color of all wood | `#b38a5e` |
| `fabric` | the color of what one sits on | `#6f8a80` |
| `cloth` | what that is: `fabric`, `velvet`, `leather`, `checked`, `stripes` | `fabric` |
| `soft` | the color of rugs, blankets, lampshades | `#e6dac4` |
| `accent` | one strong color: pillows, vases, a few books | `#cf8a3c` |
| `metal` | the color of handles, rods, frames | `#3b3d40` |
| `era` | the form of legs and edges: `modern`, `classic`, `rustic` | `modern` |

**A look of its own** ("furniture for gnomes") is a look file: `values` for these
names, and `kinds` with 4 to 6 pieces of its own, those one sees most. All other kinds
follow with the colors and the `era`:

```json
{
  "values": { "era": "rustic", "wood": "#8a5f38", "fabric": "#5f7f4a", "accent": "#c9402f" },
  "kinds": { "armchair": "/files/gnome/toadstool.prop.ts", "bed": "/files/gnome/leafbed.prop.ts" }
}
```

A house whose furniture only names kinds (`"from": "armchair"`) then changes as a
whole with its `look`.

## In a house

```bash
house edit /files/cabin.house.json '{"op": "add", "to": "objects", "item": {"type": "custom", "from": "bench.prop.ts", "options": {"width": 1.2}, "room": "room", "against": "north"}}'
```

- `from` is relative to the house's folder or from `/files/`, always in the
  house's own project. `options` only has what differs from the file; a `set`
  replaces all of them.
- `seed` (a whole number or a text) decides the dice, without one the `id` does:
  two of one file differ a little, with the same `seed` they are alike.
- A prop with an error is a box of 0.5 m; `render` and `house show` name the
  file and the line in it. The rest of the house is there.
- `house extract FILE ID /files/furniture/bench.prop.ts` makes a file of a piece
  that is in the house.
- `look`, `changes` and `house freeze` (all pieces in one look, one without its
  pillow, exactly as it is now): SKILL.md, "Looks, changes by hand, freezing".
