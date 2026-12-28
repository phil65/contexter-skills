---
name: contexter-house
description: >-
  Design, furnish, change and visually check houses in 3D as formhouse JSON
  files (/files/*.house.json) in Contexter: floors, walls, doors, windows,
  rooms, rooms that furnish themselves, roofs, stairs, furniture, garden,
  floor plans, and pieces of furniture (/files/*.prop.ts) and furnished rooms
  (/files/*.room.ts) as files of their own. Uses the `house` command and the
  `render` tool. Use when creating, furnishing or changing a house, a flat, a
  room, a floor plan or a piece of furniture.
---

# Contexter Houses (`/files/*.house.json`)

A house is one JSON file: floors with walls and rooms, roofs, furniture and
garden. The editor shows it in 3D beside the text. In `bash`, `house` tells
what is where and changes things; `render` shows it.

## Work like this

1. **Read**: `house show /files/cabin.house.json` lists rooms, walls,
   openings and things with their ids, places and sizes, and what looks wrong.
   `house show FILE kitchen` is one room with what is in it.
2. **Change** with `house edit`, all changes of one wish in one call:

   ```bash
   house edit /files/cabin.house.json '[
     {"op": "add", "to": "objects", "item": {"type": "bed", "room": "room", "against": "west", "along": 1}},
     {"op": "add", "to": "objects", "item": {"type": "plant", "next_to": "bed", "side": "front"}},
     {"op": "set", "id": "south", "item": {"surface": "brick"}},
     {"op": "remove", "id": "tree"}
   ]'
   ```

   It is all or nothing: one wrong change and the file stays as it is, with
   every problem told. Give places in words (below) rather than working out
   coordinates and angles. It prints where things went and what looks wrong.
3. **Look**: `render` the file. Without options one sheet: the outside from
   two corners and each floor cut open. `view: "ground"` one floor larger,
   `focus: "bed"` close to a thing, `from: "above"` or a side, `from: "plan"`
   a measured plan. Correct, then look again.

Editing the text itself works too (names, notes, a color, many things at
once by script). Then check it: `render` and `house show` name every error and
warning with its line. An error means the house isn't shown at all (one in a
piece's file: a box in its place); a warning
(a table in a wall, a window the roof cuts off) is a hint: fix real mistakes,
leave what the user wanted that way. More than 8 warnings are summed up by
kind (how many, about what, one in full); `house show FILE --kind overlap`
lists those of one kind, 30 at once (`--from 31` goes on). Many of one kind
mostly have one cause.

A new house: `File → New → House`, or write a small one yourself: the example
below is complete. From a drawing or a list of rooms:
[floor-plan.md](references/formhouse/floor-plan.md).

## The file

Metres. x is east, y is north, seen from above; rotation is counter-clockwise
in degrees, at 0 a thing's front faces south, at 90 east. Ids are unique in
the whole house: letters, digits and `-`.

```json
{
  "version": 1,
  "name": "Hut",
  "scene": { "time": "day", "season": "summer", "snowfall": false, "ground": "grass", "plot": [-5, -5, 9, 8], "zones": [] },
  "materials": {},
  "floors": [
    {
      "id": "ground", "name": "Ground floor", "height": 2.4,
      "walls": [
        { "id": "south", "from": [0, 0], "to": [4, 0], "thickness": 0.2, "exterior": true, "openings": [
          { "id": "door", "type": "door", "at": 1, "width": 0.9, "height": 2.05, "sill": 0 },
          { "id": "window", "type": "window", "at": 2.8, "width": 1.2, "height": 1.2, "sill": 0.9 }
        ] },
        { "id": "east", "from": [4, 0], "to": [4, 3], "thickness": 0.2, "exterior": true, "openings": [] },
        { "id": "north", "from": [4, 3], "to": [0, 3], "thickness": 0.2, "exterior": true, "openings": [] },
        { "id": "west", "from": [0, 3], "to": [0, 0], "thickness": 0.2, "exterior": true, "openings": [] }
      ],
      "rooms": [
        { "id": "room", "name": "Room", "outline": [[0, 0], [4, 0], [4, 3], [0, 3]], "floor": "planks", "walls": "#f3ecdf" }
      ]
    }
  ],
  "roofs": [
    { "id": "roof", "type": "gable", "rect": [-0.1, -0.1, 4.1, 3.1], "eaves": 2.55, "pitch": 35, "overhang": 0.3, "surface": "rooftiles", "items": [] }
  ],
  "objects": [
    { "id": "table", "type": "roundtable", "floor": "ground", "position": [3.2, 0.8], "rotation": 0 },
    { "id": "tree", "type": "tree", "position": [7, 5], "rotation": 0 }
  ]
}
```

- Walls are centre lines and share their end points exactly; an opening's
  `at` is the metres from the wall's first point to its middle.
- A room's `outline` runs along the centre lines, counter-clockwise. A roof's
  `rect` is [west, south, east, north] of the outer faces, its `eaves` the top
  of the walls above the ground.
- An object with `floor` stands inside, one without in the garden.
- Every field: [format.md](references/formhouse/format.md).

## `house edit`

- `{"op": "add", "to": …, "item": {…}}`: `to` is `"objects"`, `"floors"`,
  `"roofs"`, `"zones"`, `"lines"`, `"circuits"`, or an id: a floor for walls and
  rooms (`"kind": "wall"` or `"room"` in the item), a wall for doors and
  windows, a roof for chimneys and skylights. What is left out gets its usual
  value, the id too.
- `{"op": "set", "id": …, "item": {…}}` changes the fields given; `null` takes
  an optional one away. `"scene"` has the time of day, season and snow.
- `{"op": "remove", "id": …}`.
- `to` can also be `"underlays"` (below). All of it:
  [edits.md](references/formhouse/edits.md).
- A place in words, in an object's item: `"room": "study", "against": "north"`
  (`"along": 0.5`), `"under": "window"`, `"next_to": "bed", "side": "left"`,
  `"on": "table"`, `"above": "sofa"`, `"center": true`, `"outside": "south"`,
  `"facing": "fireplace"`. The turn follows from it.
- `lift` here (and in `house show`) is a thing's lower edge above the floor,
  also for lamps; in the file a lamp's `lift` is how far it hangs below the
  ceiling.

All words for places, every type with its size, and the materials:
[things.md](references/formhouse/things.md). A thing there is no type for,
made of parts: [custom.md](references/formhouse/custom.md). Used once, its
parts stand in the house; used in several places, it is a file that houses name
(`"type": "custom", "from": "armchair.prop.ts"`): [props.md](references/props.md).

**Furniture that needs no file**: `"type": "custom", "from": "sofa"`, a kind without
an ending. Sofas, beds, tables, lamps and more, with options for size, form and
colors: [pieces.md](references/formhouse/pieces.md), or `house piece`. Take these
rather than a type such as `sofa` when a look is to color them or a size, a form or
a color matters. A file of your own begins best with the program of one:
`house piece sofa > /files/furniture/my-sofa.prop.ts`.

## Rooms that furnish themselves

**Begin here when a room is to be furnished** and nobody has said what stands where:

```bash
house edit /files/cabin.house.json '{"op": "set", "id": "room", "item": {"from": "living", "seed": 3, "options": {"seats": 5}}}'
```

It gets a sofa, a table, seats, lamps and more, to fit its doors, windows and size, and goes
around what stands there already. Kinds: `living`, `bedroom`, `dining`, `study`, `children`, with their
options in [rooms.md](references/formhouse/rooms.md), or `house room`. There is none for a kitchen or a bath:
furnish those by hand. The file keeps only these few lines.

1. `render` with `view` the floor. Not the right one? Another `seed` is another arrangement in other colors;
   `options` say how many seats, what is in the corner, how full it is, the colors.
2. **Change single things as any other**: they are called `room.sofa`, `room.chair-left` (`house show FILE room`
   lists them). `{"op": "remove", "id": "room.plant"}`, `{"op": "set", "id": "room.sofa", "item": {"place": {"against": "north"}}}`.
   That is kept in the room's `changes`; nothing else moves. `"changes": null` at the room takes all of it back.
3. A warning says what there was no room for. When most of it is to be done by hand:
   `house settle FILE room` writes its things into the house, and it no longer furnishes itself.

A program of your own for a kind of room there is none of, or that several houses share:
[rooms.md](references/rooms.md). In a scenery such rooms stay empty for now.

## Looks, changes by hand, freezing

All three are for pieces and rooms from files (`from`), and those of pieces work alike in a scenery.

**A look** gives them colors and more at once: a JSON file that a house, a room or
one piece names (`look`), the inner one over the outer one. "The same house in
warm colors", `warm.look.json` beside the house:

```json
{ "values": { "fabric": "#b5654a", "wood": "#8a5f38" }, "kinds": { "armchair": "/files/furniture/armchair.prop.ts" } }
```

```bash
house edit /files/cabin.house.json '{"op": "set", "id": "house", "item": {"look": "warm.look.json"}}'
```

Each piece takes the values it has an option for: agreed names are `fabric`
(seats), `soft` (curtains, rugs), `cloth`, `wood`, `metal`, `accent`, `era`, `walls`, `roof`. A
piece's own `options` are stronger. `kinds` says which file stands for a `from`
without an ending (`"from": "armchair"`), in the place of the one that comes along. Walls and types such as `bed` hear nothing of it.

**Changes by hand** leave the file alone: `"changes": {"pillow": "none", "seat":
{"surface": "#b3261e"}}` at the piece, by the names of its parts and of what stands on it ("without
the pillow"). They stay when the file changes; one whose part is gone is a warning.

**Freezing**: `house freeze FILE [ID…]` puts the parts (of a room its things) as they are now, look and changes
included, in the place of the names. "Keep it exactly like this", or to give the house away as one file:
no other file changes it any more. `house extract` makes a file of a piece again.

## Pictures: a logo, a sign, a floor plan to draw over

A picture is an SVG file of the workspace, named in the file's `materials`
(edit the text; `house edit` doesn't change them), `size` in metres:

```
"materials": {
  "logo": { "image": "../brand/logo.svg", "size": [1.2, 0.4] },
  "plan": { "image": "plan.svg", "size": [5, 3.75] }
}
```

- The name is relative to the house's folder, or from `/files/`. When the SVG
  changes, the house does too. Only SVG: the workspace holds text files. A
  photo (PNG, JPEG) goes in as a data URL (`data:image/png;base64,…`).
- A sign or a picture on a wall is an object `"type": "picture"` with
  `"accent": "logo"`: it fills the frame (`size`, `surface` the frame). As the
  `surface` of anything else it repeats every `size` metres, like a wallpaper.
- An underlay lies to scale under a floor, to draw walls over: two points of
  the picture in its pixels, from the upper left, and where they are in the
  house:

```
{"op": "add", "to": "underlays", "item": {"id": "sheet", "surface": "plan", "floor": "ground", "picture": [800, 600], "points": [[100, 540], [740, 540]], "onto": [[0, 0], [4, 0]]}}
```

- `render` and `house show` say when a file is missing or no usable SVG.
  `render` draws neither pictures nor underlays: look at the SVG itself with
  `render`, and tell the user the editor shows them.

## Good to know

- Colors and materials: `"#7a8f6a"`, `"brick"`, `"brick:#c8a27a"` (tinted).
  `render`'s pictures are plain colors in roughly the light of the house's
  time of day: materials, shadows and snow show in the editor.
- `scene.time` is the light of the house; `sun`, a month and an hour, has to go
  with it: evening is 18.3 to 19.2 in October, 21.3 to 22.5 in June. Without
  `sun` nothing can contradict.
- A plan as a file: `convert cabin.house.json --to svg --floor ground`.
- Documents show a house with `![[cabin.house.json]]` on its own line.
