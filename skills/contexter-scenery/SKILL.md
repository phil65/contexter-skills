---
name: contexter-scenery
description: >-
  Write a whole village as a few lines of YAML (/files/*.scenery.yaml) in
  Contexter: houses around a square and along winding ways, with hills, trees
  and a sea, a river or a lake, grown from a seed and shown in 3D; and the building style of its
  houses as a program (/files/*.style.ts), for any region, time or fantasy.
  Uses the `render` tool to look at both. Use when someone wants a village, a
  small town, a place or a backdrop of many houses, houses in a certain style,
  or a change to such a file.
---

# Contexter scenery (`/files/*.scenery.yaml`) and building styles (`/files/*.style.ts`)

A scenery is a place that grows from a few lines: you say how many houses,
which ways, how hilly; the houses, the plots and the trees follow from the
seed by fixed rules. The same text is always the same village. What its houses
look like is the style's: one of those that come along, or a program of your
own that makes a house for each plot.

```yaml
seed: 7
style: fachwerk
options: { walls: white, pitch: 56 }
ground: { hills: 4 }
village: { houses: 40, ways: [Mühlgasse, Kirchweg] }
trees: 120
changes:
  square-3: { seed: 2 }
  muehlgasse-l3: none
```

| Field | What it is |
| --- | --- |
| `seed` | a whole number; another one is another village (1 without it) |
| `style` | how the houses are built (below); needed |
| `options` | what the style has to set, by name (below); only what is to differ |
| `ground.size` | metres a side, 100 to 400 (340 without it) |
| `ground.hills` | how far the highest point is above the square, in metres, 0 to 30 (0 without it) |
| `ground.kind` | `meadow`, `beach`, `heath`, `desert`, `snow`: ground, ways, plants and roofs with it (without it what the style proposes, such as `beach` for `coast`, `desert` for `adobe`, `snow` for `log`, else `meadow`) |
| `ground.color` | another color for the ground, such as `"#c9b27a"` |
| `village.houses` | how many, 0 to 100; needed |
| `village.ways` | the names of 1 to 5 ways that lead out from the square (three without names of their own) |
| `water` | `sea`, `river`, `lake`, `none`, or several (below); without it a sea on a `beach` and for `coast` and `harbour`, a lake for `adobe`, else none |
| `trees` | how many, 0 to 400 (without it what suits the ground, 60 on a meadow) |
| `outside` | what stands around the houses (below); without it what suits the ground |
| `look` | colors and more that all houses hear, from a file (below) |
| `changes` | single plots by id: `{ seed: 2 }` is another house there, `none` none (below) |

Nothing else is there yet: no evening or autumn, no
`.house.json` of yours in it. Say so instead of trying. One house
with rooms and furniture is a `.house.json` (skill `contexter-house`).

## Water

```yaml
water: { sea: south, river: Mill Brook, lake: true } # or one word: water: river
```

- **`sea`**: `true` or a side (`north`, `east`, `south`, `west`), on to the horizon. A
  way that leads there ends in a jetty. **`river`**: `true` or its name; it winds past
  the square, with a bridge for each way that crosses it. **`lake`**: `true` or its
  name, between two ways; frozen on `snow`.
- **It takes room**: fewer plots, so other houses than without it. Too many houses, or a
  river or lake without room, are an error that says so: fewer houses, fewer ways or a larger `ground.size`.
- It is level, 1.1 m below the square; hills give way to it. Boats lie at jetties, lakes and
  beaches (`outside: { boats: false }` for none). `mill-lane-jetty` and `rowboat-1` take
  `changes`; a bridge only another piece (`from`).

## Around the houses

Fountain or well, benches, stalls, lamps, signposts, trees along a way, gardens
and fields are there without a word. Say only what is to differ, or
`outside: none` for nothing of it:

```yaml
outside: { square: well, stalls: 3, lamps: false, avenue: palm, gardens: wall }
```

| Field | Values |
| --- | --- |
| `square` | `fountain`, `well`, `none` (no benches either) |
| `stalls` | market stalls, 0 to 5 |
| `lamps`, `signposts`, `fields` | `true`, `false`; the lamps don't shine |
| `avenue` | trees along all ways: `round`, `fir`, `pine`, `palm`, `bare`, `snowfir`, `none` |
| `gardens` | `mixed`, `hedge`, `fence`, `wall`, `open` (only a path to the door), `none` |

What has no room isn't there. `changes` take single things, by the ids `render`
names: `bench-2: none`, `mill-lane-lamp-1: { from: toadstool.prop.ts }`, and
`garden: hedge` for the garden of one plot. They can't be put elsewhere. A look
says the same words in its `values`, and its `kinds` replace `fountain`, `well`,
`bench`, `stall`, `streetlamp`, `signpost`.

## Styles

| `style:` | Houses |
| --- | --- |
| `fachwerk` | half-timbered, plain and quick to draw: for many houses seen from afar |
| `timber` | half-timbered with jettied floors and carved fronts |
| `coast` | plastered houses in steps, with terraces |
| `harbour` | tall brick fronts with gables and hoists, at a sea |
| `log` | the north: log houses under turf, boards or shingles, storehouses on posts, on snow |
| `adobe` | the desert: clay houses in steps, with domes, sails and wind towers, at a lake |
| `crooked` | a fairy-tale town: tall leaning houses, bent roofs, turrets |
| `toadstool` | gnomes in toadstools, pumpkins, tree stumps and acorns |
| `tents` | a camp of old: pavilions, yurts, tipis, with fires |
| `festival` | a music festival: stage, big top, food trucks, wheel at the square, small tents and vans along the ways |
| `my.style.ts` | your own: a file beside the scenery, or in another folder of this place (`../styles/my.style.ts`, `/files/styles/my.style.ts`) |

**Options** turn a style without a new one: `options: { walls: white, pitch: 56, roof: "#2f6f8f" }`.
Where it says "or a color", any `#rrggbb` goes, too, always in quotes (`#` begins a comment).

| Style | Options, the first value is the one without |
| --- | --- |
| `fachwerk` | `storeys` (`mixed`, `one`, `two`), `pitch` (51, 40 to 60 degrees), `walls` (`mixed`, `white`, `yellow`, `colorful`, or a color), `beams` (`brown`, `black`, `red`, or a color), `roof` (`mixed`, or a color), `accent` (`mixed`, or a color): shutters and doors |
| `timber` | `storeys` (`mixed`, `two`, `three`), `pitch` (51, 42 to 60), `walls` (`mixed`, `white`, `yellow`, `colorful`, or a color), `framing` (`mixed`, `plain`, `rich`), `wood` (`mixed`, or a color): all of it, `roof` (`mixed`, or a color), `accent` (`mixed`, or a color): shutters and doors |
| `coast` | `walls` (`mixed`, `white`, `yellow`, `colorful`, or a color), `roofs` (`mixed`, `tiled`, `flat`), `tiles` (`mixed`, or a color): of the tiled roofs, `shutters` (`mixed`, `blue`, `green`, `brown`, or a color): with most doors, `pergolas` (`true`, `false`), `wood` (`mixed`, or a color): pergolas, tables, chairs |
| `harbour` | `storeys` (`mixed`, `two`, `three`, `four`), `gables` (`mixed`, `stepped`, `bell`, `neck`, `spout`, `plain`), `walls` (`mixed`, `red`, `yellow`, `painted`, or a color), `frames` (`#f2efe6`, or another color): of the windows, `roof` (`mixed`, or a color), `accent` (`mixed`, or a color): shutters, doors, awnings |
| `log` | `houses` (`mixed`, `cabins`, `longhouses`, `lofts`), `stores` (`true`, `false`), `carving` (`mixed`, `plain`, `rich`), `walls` (`mixed`, `dark`, `yellow`, `red`, or a color): the logs, `roof` (`mixed`, `turf`, `boards`, `shingles`, or a color), `wood` (`mixed`, or a color): what is carved, `accent` (`mixed`, or a color): doors, window frames |
| `adobe` | `houses` (`mixed`, `steps`, `courts`, `domes`, `towers`), `domes` (`mixed`, `none`, `many`), `sails` (`true`, `false`), `walls` (`mixed`, `white`, `yellow`, `red`, or a color), `roof` (`mixed`, `clay`, `blue`, or a color): domes, tops of towers, `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors, sails |
| `crooked` | `houses` (`mixed`, `gables`, `hats`, `turrets`), `storeys` (`mixed`, `two`, `three`), `bend` (6, 0 to 10): how crooked, `walls` (`mixed`, `white`, `yellow`, `colorful`, or a color), `roof` (`mixed`, `dark`, `bright`, or a color), `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors, shutters |
| `toadstool` | `houses` (`mixed`, `toadstools`, `pumpkins`, `stumps`, `acorns`), `storeys` (`mixed`, `one`, `two`), `dots` (`mixed`, `many`, `none`), `walls` (`mixed`, `white`, `yellow`, or a color): the stems, `roof` (`mixed`, `red`, `autumn`, `colorful`, or a color): the caps, `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors, flowers |
| `tents` | `houses` (`mixed`, `pavilions`, `yurts`, `marquees`, `ridges`, `tipis`), `walls` (`mixed`, `canvas`, `earth`, `colorful`, `striped`, or a color) and `roof` (`mixed`, `canvas`, `earth`, `colorful`, `striped`, or a color): the cloth, `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): borders, doors, flags, `flags` (`true`, `false`), `camp` (`true`, `false`): fires, crates |
| `festival` | `houses` (`mixed`, `tents`, `vans`, `stage`, `bigtop`, `trucks`, `market`, `bar`, `wheel`, `toilets`, `gate`), `colors` (`sunset`, `candy`, `forest`, `neon`), `walls` (`mixed`, `white`, or a color): the tents, `roof` (`mixed`, `white`, or a color): gazebos, awnings, stage, `wood` (`mixed`, or a color), `accent` (`mixed`, or a color), `strings` (`both`, `flags`, `lights`, `none`), `lively` (`busy`, `calm`, `packed`) |
| `my.style.ts` | those it exports as `options` |

An option the style hasn't got, or a value it doesn't allow, is an error, and
the message says which there are. So with another `style:` take out the options
that are only the old one's.

A look that none of them has is a style of your own. **Read
[references/style.md](references/style.md) before you write one**: what the
program gets and gives back, and what makes the houses good. The village
follows its style's file, so several sceneries can share one.

## Looks: the same village in other colors

A look is a few values that styles and the furniture in their houses hear,
whatever style the village has:

```yaml
look:
  values:
    walls: ["#f2c230", "#3fa7c4", "#e8743b", "#f3ecdf"]
    roof: ["#2f6f8f", "#b8432f"]
    wood: "#7a2f24"
    accent: ["#c9402f", "#2f7d4f"]
```

- **These four color all styles above**: `walls`, `roof`, `wood` (`beams` in
  `fachwerk`, the window frames in `harbour`), `accent` (shutters and doors). A color
  goes on the material that is there: plaster, bricks, tiles, the grain of wood.
  Stone stays as it is, and so do the shapes of the houses.
- Every program takes the values it has an option for, if they fit; the others
  do nothing, and nobody says so. Words go too, where the style knows them
  (`walls: colorful`). A style of your own hears the names its options have;
  furniture also hears `fabric` (seats), `soft` (curtains, rugs), `cloth`, `metal`, `era`.
- A list is one of these for each house. In `options` there is one value, no list.
- `options` of the scenery are stronger than a look: take out those it is to set.
- `kinds: { armchair: /files/furniture/toadstool.prop.ts }`, beside `values`, says which file stands
  for a piece that a style's house only calls `"from": "armchair"`.
- **A look of its own** (gnomes, the seaside, the year 2300) is its values and 4 to 6
  pieces of its own, those one sees most; the other kinds follow with the colors. How:
  skill `contexter-house`, `references/props.md`.
- It stands in the file itself, there are no files for looks. Several places in the
  same colors (a film) each have the same lines.

## Changes by hand: this house only

They lie over what grows, so nothing else moves, and they stay when a number
above them changes. "Without this house", "that one in timber", "a red door
there":

```yaml
changes:
  square-2: none
  mill-lane-l3: { seed: 2, options: { walls: yellow }, name: Bakery }
  mill-lane-l4: { from: timber, look: { values: { wood: "#5b3a22" } } }
  mill-lane-r1: { changes: { front-door: { surface: "#b3261e" } } }
```

`seed` is another house, `from` another style, `options` and `look` only for this
house, `changes` goes on inside of it, by the ids its style gives
(`front-door` is `fachwerk`'s, see the style's program for others). A change that does nothing is a warning, one that
would break the house is left out, with the reason.

**"Keep it exactly like this"**: the same text is the same village, so leave seed,
numbers, ways and style alone and only add to `changes`. A later version of Contexter may still grow
another one from it; a village can't be frozen here yet, a single house with its furniture can
(`house freeze`, skill `contexter-house`).

## Work like this

1. **Write the few lines.** A field that doesn't exist or too many houses for
   the ways is refused, with the line and what to do.
2. **Look**: `render` it. One sheet shows all of it from above with a name at
   every house, the square and a look along every way; the text beside it has the
   ways, which plots have a house, the free ones, and where the only inn or barn
   stands. The pictures have plain colors; materials and shadows show in the editor.
   `from: "north"` turns the large picture, `from: "above"` is a map.
3. **Turn the big knobs first.** Not the right place? Try three or four seeds
   before anything else. Then the numbers.
4. **Then single plots.** A house doesn't fit? Read its name in the large picture:
   `L2` at `DUNE-LANE` is the plot `dune-lane-l2`. `render` with `focus: "dune-lane-l2"`
   shows its front and its neighbours (a way's id or `square` goes, too). Change
   that plot alone under `changes` (another `seed`, options, `none` for an open
   view: that house moves to the next free plot), and `render` the same `focus` again.
5. **Plain houses** stand where a style's program failed or its house was too
   large. `render` says on which plots and why: mend the style, not the scenery.

## Good to know

- Houses fill the square first (nine with one way, one fewer for every
  further way), then the ways from the square outwards. Few houses are a
  hamlet around a square.
- Room for houses at the usual size (a style can ask for larger plots, then
  there are fewer), square included, is typically 30 with one
  way, 50 with two, 70 with three, 90 with four, 100 with five. That is no
  promise: some seeds have a sixth less. When a number is refused, the message
  says how many houses this place has room for. One or two ways are a long street
  village; three to five make it round.
- Up to 8 m of hills takes hardly any room. At 20 m there is typically two
  thirds as much, at 30 m half or less, and it differs a lot with the seed: ask
  for fewer houses then.
- Ids come from the names: `Mühlgasse` is `muehlgasse`, its plots are
  `muehlgasse-l1`, `-l2` … on the left and `-r1` … on the right, seen from the
  square; those at the square are `square-1` and so on. A new name for a way
  changes its ids, so change them in `changes`, too. A name that would give the
  same id twice, or `square`, is refused.
- Another seed, size or number of ways moves the plots: `changes` then speaks
  about other houses.
- It is a trial: a later version of Contexter may grow another village from
  the same file.
