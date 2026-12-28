# A prop (`/files/*.prop.ts`)

One piece of furniture as a file that houses name. **Used once: inline, as
`parts` in the house. Used in several places: a file.** When the file changes,
every house that names it follows.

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
  ends, a text with an `enum`, a color, a boolean; each with a `default`. Two to
  five; compute from them what depends on them. Call them as others do, then a
  house's look reaches them: `fabric`, `soft`, `cloth`, `wood`, `metal`, `accent` (colors), `era`.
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
