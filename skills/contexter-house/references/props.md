# A prop (`/files/*.prop.ts`)

One piece of furniture as a file that houses name. **Used once: inline, as
`parts` in the house. Used in several places: a file.** When the file changes,
every house that names it follows.

```ts
const width = param("width", 0.8, { min: 0.6, max: 1.4 });
const fabric = param("fabric", "#7a8f6a");
const wood = param("wood", "wood:#6b4a30", { options: ["wood:#6b4a30", "wood:#c9a27a"] });

piece({ name: "Bench" });
part("seat", { shape: "cushion", size: [width, 0.45, 0.12], at: [0, 0, 0.35], surface: `fabric:${fabric}` });
part("board", { shape: "box", size: [width, 0.45, 0.04], at: [0, 0, 0.32], round: 0.01, surface: wood });
part("leg", { shape: "cylinder", size: [0.05, 0.05, 0.33], at: [width / 2 - 0.07, 0.17, 0], mirror: "xy", surface: wood });
if (param("pillow", true)) {
  part("pillow", { shape: "cushion", size: [0.35, 0.14, 0.32], at: [0, 0.12, 0.45], rotate: [-15, 0, 0], surface: "#d9a441" });
}
```

- `part(name, {…})`: the shapes and their fields are in
  [custom.md](formhouse/custom.md), with what makes a piece good. Metres, the
  middle of the piece at `[0, 0]` on the floor, its front towards -y.
- `param(name, value, …)` is what a house can set: a number with `{ min, max }`,
  a color `"#rrggbb"`, `true` or `false`, a text with `{ options: […] }` (at most
  12). Two to five; compute from them what depends on them.
- `piece({ name, lift })`: its name, and how high it hangs if it does.
- Also: `box("seat")` (where a part ends), `move`, `remove`.
- TypeScript or JavaScript, no imports but types, no `export`. The same values
  give the same piece: no `Math.random()`, no date, no other files.

**Check** with `render`: the piece from all sides, its size, what can be set;
`values: {"width": 1.2}` shows it with those. Try both ends of a range.

## In a house

```bash
house edit /files/cabin.house.json '{"op": "add", "to": "objects", "item": {"type": "custom", "from": "bench.prop.ts", "values": {"width": 1.2}, "room": "room", "against": "north"}}'
```

- `from` is relative to the house's folder or from `/files/`, always in the
  house's own project. `values` only has what differs from the file; a `set`
  replaces all of them.
- A prop with an error is a box of 0.5 m; `render` and `house show` name the
  file and the line in it. The rest of the house is there.
- `house extract FILE ID /files/furniture/bench.prop.ts` makes a file of a piece
  that is in the house.
- `house embed FILE [ID…]` copies props into the house: to change one only
  there, or to give the house away as one file.
