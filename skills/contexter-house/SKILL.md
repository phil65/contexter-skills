---
name: contexter-house
description: >-
  Design, furnish, change and visually check houses in 3D as formhouse JSON
  files (/files/*.house.json) in Contexter: a whole house from a few lines
  (style, size, wishes for its rooms) to go on with by hand, floors, walls, doors, windows,
  rooms, rooms that furnish themselves, roofs, stairs, furniture, garden,
  floor plans, houses with sliders for their sizes as programs (/files/*.house.ts),
  and pieces of furniture (/files/*.prop.ts), furnished rooms
  (/files/*.room.ts) and repeating surface patterns (/files/*.pattern.ts) as
  files of their own. Uses the `house` command and the `render` tool. Use when
  creating, furnishing or changing a house, a flat, a room, a floor plan, a
  piece of furniture or a wallpaper/tile pattern.
---

# Contexter Houses (`/files/*.house.json`)

A house is one JSON file: floors with walls and rooms, roofs, furniture and
garden. The editor shows it in 3D beside the text. In `bash`, `house` tells
what is where and changes things; `render` shows it.

## Work like this

1. **Read**: `house show /files/cabin.house.json` lists rooms, walls,
   openings and things with their ids, places and sizes, and what looks wrong.
   `house show FILE kitchen` is one room with what is in it.
   `house quantities FILE` (or `FILE kitchen`) answers "how much parquet, paint, how many
   windows, how heavy": m² by surface, skirting, openings by size, pieces by kind with their
   kg, net. `~` is a guess: say so. A weight the user or a page gives goes into the thing,
   `"mass": 62`. Prices aren't in a house: multiply by those the user gives. A thing of a shop has a `product`: `{"brand",
   "name", "mpn", "gtin", "url"}`, at least one of them, and is counted by it. Never invent a
   number: leave out what you don't know.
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

A new house: begin with [a few lines](#a-new-house-begins-with-a-few-lines). Or write
all of it yourself, a hut or a house to exact measures: the example under
[The file](#the-file) is complete. From a drawing or a list of rooms:
[floor-plan.md](references/formhouse/floor-plan.md).

## A new house begins with a few lines

"A house for a family", "a cottage with a study": don't draw walls. A file may name
a building style instead of having floors, and the whole house grows from it, with
rooms, stairs, doors and furniture:

```json
{
  "from": "suburb",
  "seed": 7,
  "options": { "kind": "detached", "area": 140 },
  "wishes": { "bedrooms": 3, "baths": 2, "rooms": ["study"], "kitchen": "back" }
}
```

1. **Write the lines** as `/files/villa.house.json` and `render` it.
2. **Try some seeds**: `sed -i 's/"seed": 7/"seed": 8/' /files/villa.house.json`, `render`
   again. Three or four are enough; another seed is another plan, garage, roof and colors. Take the best.
3. **Freeze**: `house freeze /files/villa.house.json` writes the whole house in the place of the
   lines. From then on seed, options and wishes are over. Tell the user what the lines were, or
   `cp` the file first: there is no way back from the house to its lines but the file's history.
4. **Polish** with `house edit`, as any other house.

Until it is frozen `house edit` refuses; `render` and `house show` (rooms and things by id) work.
Freeze when the plan is right, not before; and not at all when the user goes on choosing.

| Field | |
| --- | --- |
| `from` | the style. `suburb` for an ordinary home: it plans the house around the wishes. The others (`timber`, `coast`, `log`, …: skill `contexter-scenery`) have made the house before they hear of any wish. Or a style of your own, `"../styles/faroe.style.ts"` |
| `options` | what the style has to set. `suburb`: `kind` (`detached`, `semi`, `terraced`, `bungalow`), `area` (m² to live on), `storeys`, `roofs` (`gable`, `hip`, `flat`, `shed`), `garage` (`none`, `garage`, `carport`), `solar`, and colors `walls`, `roof`, `wood`, `accent`. A wrong name is refused, with those there are |
| `wishes` | `bedrooms` (those for children and guests count), `baths`, `rooms` (`study`, `dining`, `sitting`, `guestroom`, `children`, `storeroom`, …), `kitchen` (`front`, `back`, `left`, `right`, seen from the street) |
| `look` | colors for house and furniture, `{ "values": { "walls": "#c8745a", "fabric": "#2f6f6a" } }` ([looks](#looks-changes-by-hand-freezing)) |
| `changes` | single things by id, `{ "living.sofa": "none" }`: for one or two while you still try seeds, more after freezing |
| `plot` | `{ "wide": 18, "deep": 25 }`, metres |

- Give `area` or the rooms, or both when the user said both: what doesn't go together is an error with the way out.
- An unmet wish is an error with `suburb` and only a warning with the others: say so to the user, or take `suburb`.
- An error about the style (`from`) means there is no house, not even a plain one: mend the style first.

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

## `house run`: a program on the house

**Take this for anything beyond a single change**: rooms, storeys, several things, positions worked out from what is there.

```bash
house run /files/cabin.house.json <<'EOF'
const bed = addRoom({beside: "room", side: "east", size: [3, 3], name: "Bedroom", from: "bedroom"})
split(bed, {side: "north-east", size: [1.4, 1.6], name: "Bath", from: "bath"})
for (const w of house.openings.filter((o) => o.type === "window")) set(w.id, {shutters: "#4d7a5b"})
return problems()
EOF
```

- All of it or nothing: a program that stops says at which line and why, often with what would fit, and the file stays
  as it was. What it returns is printed, with what it did and what looks wrong now.
- Rooms in one step: `addRoom`, `split` (a side or a corner), `join`, `moveWall`, `addStorey` (stairs, windows and
  roof with it). Walls that meet, doors, outlines and roofs come with them: don't work out corners yourself.
- Reading alone writes nothing: `return house.rooms.map((r) => [r.id, r.area])`.
- All there is to read and to call: [programs.md](references/formhouse/programs.md). More on a subject:
  `return guide("rooms")` in a program.
- It sees no pictures: `render` the file afterwards.

## A house with sliders: its program (`*.house.ts`)

For a house whose sizes somebody wants to try out ("a shed, any width", "with one to four bedrooms"), write its
program. It uses the functions of `house run`, begins with an empty house, and runs again with every slider:

```ts
import type { Dice, OptionsOf } from "formhouse/home";

export const options = {
  bedrooms: { type: "integer", minimum: 1, maximum: 4, default: 2, description: "Rooms to sleep in" },
  study: { type: "boolean", default: false },
  walls: { type: "string", format: "color", default: "#e9e2d3" },
} as const;

export default function home({ bedrooms, study, walls }: OptionsOf<typeof options>, dice: Dice) {
  growPlan({ people: bedrooms + 1, area: 45 + bedrooms * 15, storeys: 1, seed: dice.whole("plan", 1, 999) });
  if (study) addStudy();
  set(house.walls.filter((wall) => wall.exterior), { surface: `plaster:${walls}` });
}

// At the first room with a free side: what can't be done throws, and says why
function addStudy() {
  for (const { id } of house.rooms)
    for (const side of ["east", "west", "north"] as const)
      try {
        return addRoom({ beside: id, side, size: [3.4, 3.4], name: "Study", from: "study" });
      } catch {}
}
```

- **Begin** with `growPlan(wishes)` (from about 40 m²) or `shell({ size: [6, 4], height: 2.5, roof: "gable" })`: one empty room `room-1` with
  the walls `g-south`, `g-east`, `g-north`, `g-west`, `front-door` and `roof`, each side 2 to 30 m.
- **Options**: up to 12, each `number` or `integer` with `minimum`, `maximum` (and `multipleOf`), `string` with `enum` or
  `format: "color"`, or `boolean`; always a `default`, a `description` for people.
- **It has to work for every value**, the smallest with the largest too: `render` shows the defaults only, so try the ends in a `.house.json`
  (below). What can't be done throws with the reason: `try` another place, or ask `check(…)` first.
- Rooms are empty while it runs (`from: "bedroom"` furnishes them afterwards): `bedroom.bed` isn't there yet; say what is to differ with
  `set("bedroom", { changes: { bed: { surface: "wood" } } })`.
- Chance only from `dice` (`between`, `whole`, `pick`, `chance`, each with a name of its own); no `Math.random`, no pictures (`look`, `show`).

**One of its houses** is a few lines in a `.house.json` beside it ("Save as house" in the editor writes them), with `changes` for
single things as [below](#looks-changes-by-hand-freezing); `house freeze` makes a house of its own of it:

```json
{ "from": "tiny-home.house.ts", "seed": 4, "options": { "bedrooms": 3 }, "changes": { "front-door": { "surface": "#9c3f35" } } }
```

`house show` and `render` take the `.house.ts` itself, too; `house run` and `house edit` don't: change the program.

## `house edit`: single changes as data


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
around what stands there already. Kinds: `living`, `bedroom`, `dining`, `study`, `children`, `kitchen`, `bath`, `closet` (a storeroom, pantry,
utility room, dressing room or a toilet for guests), and for a town `cafe`, `tavern`, `shop`, `workshop`, `library`, with their options in [rooms.md](references/formhouse/rooms.md), or `house room`. The file keeps only these few lines.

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

**A look** gives them colors and more at once: `look` at a house, a room or
one piece, the inner one over the outer one. "The same house in warm colors":

```bash
house edit /files/cabin.house.json '{"op": "set", "id": "house", "item": {"look": {"values": {"fabric": "#b5654a", "wood": "#8a5f38"}}}}'
```

Each piece takes the values it has an option for: agreed names are `fabric`
(seats), `soft` (curtains, rugs), `cloth`, `wood`, `metal`, `accent`, `era`, `walls`, `roof`. A
piece's own `options` are stronger. `kinds`, beside `values`, says which file stands for a `from`
without an ending (`"from": "armchair"`), in the place of the one that comes along. Walls and types such as `bed` hear nothing of it.

**Changes by hand** leave the file alone: `"changes": {"pillow": "none", "seat":
{"surface": "#b3261e"}}` at the piece, by the names of its parts and of what stands on it ("without
the pillow"). They stay when the file changes; one whose part is gone is a warning.

**Freezing** of a house written out: `house freeze FILE [ID…]` puts the parts (of a room its things) as they are now, look and changes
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

- Wood, gravel, tiles and wallpaper need no picture, a program draws them: `"oak": { "from":
  "wood", "options": { "kind": "oak" }, "seed": 3 }` in `materials`, then `"surface": "oak"`. Pieces
  take the name as a color, too. Standard kinds and their options:
  [patterns.md](references/formhouse/patterns.md), or `house pattern`. A pattern of your own
  (`*.pattern.ts`, e.g. `"lining": { "from": "dots.pattern.ts" }`): [patterns.md](references/patterns.md),
  or start from a standard one with `house pattern tiles > my-tiles.pattern.ts`.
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
