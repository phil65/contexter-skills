---
name: contexter-scenery
description: >-
  Write a whole village, town or city as a few lines of YAML (/files/*.scenery.yaml) in
  Contexter: houses around a square and along winding ways, an old town, a hill town,
  a city on canals, a medina, a garden suburb, or blocks between avenues and streets as in
  the US, with districts, parks, hills, trees
  and a sea, a river or a lake, grown from a seed and shown in 3D; and the building style of its
  houses as a program (/files/*.style.ts), for any region, time or fantasy.
  Uses the `render` tool to look at both. Use when someone wants a village, a
  town, a city, a place or a backdrop of many houses, houses in a certain style,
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
| `ground.unpaved` | `true`: streets and squares of earth, as in a gold rush town |
| `ground.color` | another color for the ground, such as `"#c9b27a"` |
| `village`, `city` or `layout` | one of them is needed, and only one; [`city`](#a-city) and [`layout`](#a-town), a town with streets that meet, are below |
| `village.houses` | how many, 0 to 100; needed |
| `village.ways` | the names of 1 to 5 ways that lead out from the square (three without names of their own) |
| `water` | `sea`, `river`, `lake`, `none`, or several (below); without it a sea on a `beach` and for `coast` and `harbour`, a lake for `adobe`, else none |
| `trees` | how many, 0 to 400 (without it what suits the ground, 60 on a meadow), or more about them: [plants](#plants) |
| `climate` | `temperate`, `mediterranean`, `boreal`, `alpine`, `tropical`, `arid`, `steppe`: which [plants](#plants) grow there |
| `landmark` | one large building on the site a town (`layout`) keeps for it, such as `lighthouse`: [landmarks](#landmarks) |
| `uses` | which shops, cafés and workshops there are: [below](#shops-and-cafés) |
| `outside` | what stands around the houses (below); without it what suits the ground |
| `look` | colors and more that all houses hear, from a file (below) |
| `changes` | single plots by id: `{ seed: 2 }` is another house there, `none` none (below); or a whole way or block: [districts](#districts-a-way-or-a-block-of-its-own) |

Nothing else is there yet: no evening, no
`.house.json` of yours in it. Say so instead of trying. One house
with rooms and furniture is a `.house.json` (skill `contexter-house`); it can be a few lines
that name one of these styles or your own: `{ "from": "coast.style.ts", "seed": 3 }`.

## A city

```yaml
seed: 7
style: downtown
city: { avenues: [Park Avenue, 5th Avenue, 3rd Avenue], streets: 4 }
water: { river: Hudson }
changes:
  3rd-avenue: { from: brownstone } # a whole way
  block-1-1: none # a park
```

| Field | What it is |
| --- | --- |
| `city.avenues` | the wide ways from south to north, told from the west: 2 to 6 names, or only how many (4 without it) |
| `city.streets` | the ways from west to east, told from the south: 2 to 8 names, or how many (4) |
| `city.houses` | 0 to 100, from the middle outwards; leave it out for one on every plot |

- Straight ways with asphalt, pavements and crossings, and **blocks** between them where houses stand
  wall to wall: 4 avenues and 4 streets are 3 x 3 blocks, `block-1-1` in the south-west,
  `block-3-1` in the south-east. The one in the middle is the paved square. `city: {}` is one.
- Plots are `block-2-1-s3`: the 3rd one on the side `s` (`s`, `e`, `n`, `w`) of that block.
- How large the blocks are follows from the style. Where the grid doesn't fit on the ground, the
  message says how large `ground.size` has to be, or take fewer ways.
- A river and a sea lie beside it, never through it; hills are low between the houses.
- **Styles for it**: `downtown` (towers, highest in the middle), `brownstone` (rows where people live) and
  `warehouse` (lofts, docks), best together as districts. The others are made for villages: they leave gaps between the
  houses, and all but `fachwerk` have so many parts that `render` may have no time for 80 of them: fewer houses then
  (`city.houses: 40`, 3 avenues).
- Its streets have traffic lights, cars, hydrants, mailboxes, bus stops and newsstands without a word.
  `outside: { signals: false, cars: 20, pavements: false }` says it otherwise (below).

## A town

```yaml
seed: 3
style: harbour
layout: { kind: canals, houses: 110, names: [Market Quay, Exchange Quay] } # or one word: layout: canals
```

`village` leads a few ways out of a round square; a `layout` has streets that meet each other, blocks
of any shape and more than one open place. Take it for everything larger than a village that isn't a grid.

| `kind` | What it is, and the styles that suit it |
| --- | --- |
| `old-town` | a market town: a skewed square, a church, lanes and alleys; `fachwerk`, `timber`, `crooked`, `machiya` |
| `canals` | a merchant city on canals with quays, arched bridges and barges; `harbour`. The canals stay with `water: none`, which leaves out the sea |
| `hill-town` | a road winds up from a gate to a church on top, with stairs between its turns; `coast`, `adobe`, `log` |
| `medina` | houses wall to wall first, narrow lanes in the gaps between them, many of them blind; `island`, `adobe` |
| `garden-suburb` | crescents and closes with front gardens, a common, a row of shops; `suburb` |

- `houses`: 0 to 200 (90 without it), the nearest to the square on foot first. If fewer fit, a warning says so.
  `names`: first the main road, then the others in the order they were laid out.
- `render` names the ways and plots, for `changes` as in a village. A way needs no houses: stairs, footpaths.
- **Streets of your own**: without `kind` it is a drawing, in metres east and north of the square's middle. Ways that
  touch become a crossing; `is` is `street`, `lane` (without it), `alley` or `footpath`; canals are optional.

```yaml
layout:
  square: [[-14, -9], [14, -9], [14, 9], [-14, 9]]
  ways:
    - { name: High Street, line: [[-172, 0], [172, 0]], is: street, wide: 6 }
    - { name: Mill Lane, line: [[70, 0], [68, 32], [40, 56], [4, 40], [0, 9]] }
  canals:
    - { id: silk, wide: 8, line: [[-60, -50], [-60, 50]] }
  houses: 24
```

## Districts: a way or a block of its own

`changes` by the id of a way (`mill-lane`, in a village too) or of a block goes for all houses there:

```yaml
changes:
  mill-lane: { from: harbour, look: { values: { walls: "#8a4b3a" } } }
  church-way: none
```

It takes `from`, `options`, `look`, `seed`, `garden` and `wishes`, or `none`: a way without houses, a block
that is a park. The inner one lies over the outer one: scenery, way, block, plot. With another
`from` the options begin anew.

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
| `signals` | only in a city: `true`, `false`: traffic lights; they don't change |
| `cars` | only in a city: about how many, 0 to 200 (90); most are parked |
| `pavements` | only in a city: `true`, `false`: hydrants, mailboxes, bus stops, newsstands |

What has no room isn't there. `changes` take single things, by the ids `render`
names: `bench-2: none`, `mill-lane-lamp-1: { from: toadstool.prop.ts }`, and
`garden: hedge` for the garden of one plot. In a city there are also
`5th-avenue-car-3: { options: { kind: taxi } }` (`sedan`, `taxi`, `family`, `van`, `pickup`, `truck`), a car with the
number of its place, so some are left out. They can't be put elsewhere. A look
says the same words in its `values`, and its `kinds` replace `fountain`, `well`,
`bench`, `stall`, `streetlamp`, `signpost`.

## Plants

```yaml
climate: temperate
trees: { count: 100, species: { oak: 3, birch: 1 }, square: maple, orchard: cherry, season: spring }
outside: { avenue: poplar }
```

- `climate` alone is enough: olives and cypresses with `mediterranean`, palms and bamboo with `tropical`. It goes with
  any style and ground, and leaves houses, water and weather as they are.
- `trees.species` is one name or weights: `oak`, `maple`, `birch`, `cherry`, `poplar`, `willow`, `spruce`, `larch`,
  `olive`, `stone-pine`, `cypress`, `palm`, `bamboo`, `baobab`, `acacia`, `saguaro`. `square` and `orchard` take one
  of them or `none`, `outside.avenue` too.
- `trees.season`: `spring` (cherries in blossom), `summer`, `autumn`. Winter is `ground: { kind: snow }`.
- `trees.kind: leafy` gives crowns of leaves without a climate, `simple` balls and cones.

## Shops and cafés

```yaml
uses: { cafe: 3, bakery: 2, bookshop: 2 } # how often each; or one word: uses: mixed
changes: { square-2: { use: tavern }, mill-lane: { use: [bakery, florist] } }
```

There are `cafe`, `tavern`, `bakery`, `grocery`, `bookshop`, `florist`, `records`, `hardware`, `lamps`, `barber`,
`laundry`, `pharmacy`, `tailor`, `gallery`, `workshop`, and `home`. They stand at the square, at corners and near the
middle. The style makes the front that goes with it (`timber`, `crooked`, `machiya`, `harbour`, `boathouse`, `coast`, `adobe`,
`log`, `downtown`, `warehouse`, `brownstone`, `frontier`, `suburb`, `toadstool`, `chalet`, `island`; with another one `use` is a warning). A list, up to three, is shops
side by side in a city's houses. Without `uses` a house has at most a word over its door.

## Styles

| `style:` | Houses |
| --- | --- |
| `fachwerk` | half-timbered, plain and quick to draw: for many houses seen from afar |
| `timber` | half-timbered with jettied floors and carved fronts |
| `coast` | plastered houses in steps, with terraces |
| `harbour` | tall brick fronts with gables and hoists, at a sea |
| `boathouse` | a fishing village in Norway: red boards with white trim, cabins on decks, boat houses, stores with a hoist, racks with fish that dries |
| `log` | the north: log houses under turf, boards or shingles, storehouses on posts, on snow |
| `adobe` | the desert: clay houses in steps, with domes, sails and wind towers, at a lake |
| `crooked` | a fairy-tale town: tall leaning houses, bent roofs, turrets |
| `toadstool` | gnomes in toadstools, pumpkins, tree stumps and acorns |
| `suburb` | ordinary homes of today: detached, semi-detached, in rows, bungalows, with garages |
| `downtown` | a big city: towers of glass, stepped ones with a crown, offices and flats over shops, lower towards the edge |
| `brownstone` | rows of town houses with steps and bay windows, tenements with fire escapes over shops |
| `warehouse` | brick lofts, depots with loading docks, factories with saw-tooth roofs |
| `machiya` | an old Japanese town: wooden houses with lattices and lanterns, shops, inns, plastered storehouses, thatched farms at the edge |
| `frontier` | a gold rush town of the American West: painted false fronts, boardwalks, a saloon; on desert ground |
| `chalet` | the Alps: low gables, carved balconies with flowers, barns, in summer or snow |
| `island` | the Cyclades: whitewashed houses with blue shutters, vaults and outside stairs |
| `castle`, `chapel`, `domechurch`, `playground`, `lighthouse`, `windmill`, `station`, `greenhouse`, `pagoda` | single buildings: [landmarks](#landmarks) |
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
| `boathouse` | `houses` (`mixed`, `cabins`, `boathouses`, `stores`), `walls` (`mixed`, `red`, `yellow`, `white`, or a color): the boards, `fish` (`true`, `false`): racks behind the houses, `roof` (`mixed`, or a color): slates, `wood` (`#8d7f6e`, or another color): posts, decks, racks, `accent` (`mixed`, or a color): doors, gates |
| `log` | `houses` (`mixed`, `cabins`, `longhouses`, `lofts`), `stores` (`true`, `false`), `carving` (`mixed`, `plain`, `rich`), `walls` (`mixed`, `dark`, `yellow`, `red`, or a color): the logs, `roof` (`mixed`, `turf`, `boards`, `shingles`, or a color), `wood` (`mixed`, or a color): what is carved, `accent` (`mixed`, or a color): doors, window frames |
| `adobe` | `houses` (`mixed`, `steps`, `courts`, `domes`, `towers`), `domes` (`mixed`, `none`, `many`), `sails` (`true`, `false`), `walls` (`mixed`, `white`, `yellow`, `red`, or a color), `roof` (`mixed`, `clay`, `blue`, or a color): domes, tops of towers, `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors, sails |
| `crooked` | `houses` (`mixed`, `gables`, `hats`, `turrets`), `storeys` (`mixed`, `two`, `three`), `bend` (6, 0 to 10): how crooked, `walls` (`mixed`, `white`, `yellow`, `colorful`, or a color), `roof` (`mixed`, `dark`, `bright`, or a color), `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors, shutters |
| `toadstool` | `houses` (`mixed`, `toadstools`, `pumpkins`, `stumps`, `acorns`), `storeys` (`mixed`, `one`, `two`), `dots` (`mixed`, `many`, `none`), `walls` (`mixed`, `white`, `yellow`, or a color): the stems, `roof` (`mixed`, `red`, `autumn`, `colorful`, or a color): the caps, `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors, flowers |
| `suburb` | `kind` (`mixed`, `detached`, `semi`, `terraced`, `bungalow`), `area` (0, to 400): m² to live on, 0 for what its rooms need, `storeys` (0, to 3): 0 for what suits it, `roofs` (`mixed`, `gable`, `hip`, `flat`, `shed`), `garage` (`mixed`, `none`, `garage`, `carport`), `solar` (`true`, `false`), `walls` (`mixed`, `white`, `warm`, `brick`, or a color), `roof` (`mixed`, `red`, `dark`, or a color), `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): doors |
| `downtown` | `houses` (`mixed`, `glass`, `deco`, `office`, `flats`, `cornice`), `storeys` (15, 4 to 16): in the middle, `walls` (`mixed`, `stone`, `brick`, or a color), `glass` (`mixed`, or a color): of the glass towers, `roof` (`mixed`, or a color): also the crowns, `wood` (`#8a6a4c`, or another color): water tanks, `accent` (`mixed`, or a color): awnings, signs, doors, `signs` (`true`, `false`), `tanks` (`true`, `false`) |
| `brownstone` | `houses` (`mixed`, `flat`, `bays`, `tenements`), `storeys` (`mixed`, `three`, `four`, `five`), `walls` (`mixed`, `brown`, `brick`, `painted`, or a color), `wood` (`mixed`, or a color): cornices, frames, `roof` (`#8b8780`, or another color), `accent` (`mixed`, or a color): doors, awnings, `stoops` (`true`, `false`): steps up to the doors, `escapes` (`true`, `false`), `signs` (`true`, `false`) |
| `warehouse` | `houses` (`mixed`, `lofts`, `depots`, `factories`), `storeys` (5, 2 to 7), `walls` (`mixed`, `red`, `yellow`, `painted`, or a color), `roof` (`#7f7a72`, or another color), `wood` (`#8a6a4c`, or another color): water tanks, crates, `accent` (`mixed`, or a color): roller doors, window bars, `signs` (`true`, `false`), `tanks` (`true`, `false`), `escapes` (`true`, `false`) |
| `machiya` | `houses` (`mixed`, `home`, `shop`, `inn`, `storehouse`, `farm`), `storeys` (`mixed`, `one`, `two`), `detail` (`mixed`, `plain`, `rich`): lattices, galleries, lanterns, `walls` (`mixed`, `white`, or a color), `roof` (`mixed`, or a color), `wood` (`mixed`, or a color), `accent` (`mixed`, or a color): the cloth in the doorway |
| `frontier` | `condition` (`weathered`, `kept`, `abandoned`), `walls` (`mixed`, `yellow`, `bare`, or a color): the boards, `roof` (`mixed`, or a color), `wood` (`#b38a5e`, `mixed`, or a color): posts, boardwalk, `accent` (`#cf8a3c`, `mixed`, or a color): doors, signs |
| `chalet` | `age` (`mixed`, `fresh`, `weathered`, `blackened`): how dark the sun has burnt the timber above the plaster, `flowers` (`some`, `none`, `full`): geraniums on the balcony, from bare rails in winter to boxes along its whole length, `walls` (`mixed`, `white`, `yellow`, or a color): lime plaster on the ground floor, `roof` (`mixed`, or a color): shingles under the stones, `wood` (`#b38a5e`, or another color): freshly cut timber of the beams and railings, before it darkens, `accent` (`#cf8a3c`, or another color): doors and paint on the carved woodwork |
| `island` | `paint` (`blue`, `green`, `mixed`, or a color): paint on doors, shutters, railings and café chairs, `flowers` (`scattered`, `none`, `lush`): how much bougainvillea climbs the walls and trails over the pergolas, `roofs` (`mixed`, `flat`, `vaulted`): flat roofs throughout, an occasional barrel vault, or a vault on every house, `walls` (`mixed`, `white`, `yellow`, or a color): limewash, usually white with a little variation from house to house, `roof` (`mixed`, or a color): wash on the roof and vault, otherwise the same as the walls, `wood` (`#b38a5e`, or another color): timber under the cane and on the tables |
| `chapel` | `walls` (`mixed`, `white`, `yellow`, or a color): limewash on the nave and bell tower, `roof` (`#773f34`, or another color): tiles over the nave, `metal` (`#3b3d40`, or another color): sheet metal on the onion dome, `wood` (`#b38a5e`, or another color): pews and altar table, `accent` (`#cf8a3c`, or another color): paint on the door and clock surround |
| `domechurch` | `bells` (3, 1 to 3): bells in the wall, the third in a second tier, `walls` (`mixed`, `white`, `yellow`, or a color): limewash on nave, drum and bell wall, `roof` (`#125bb9`, or another color): blue of the dome and the eaves below it, `wood` (`#b38a5e`, or another color): pews and the yokes of the bells, `paint` (`#164e91`, or another color): paint on doors and windows |
| `playground` | `kind` (`auto`, `playground`, `court`, `football`, `basketball`, `carousel`): auto puts a playground on the green, a carousel first at the square and sometimes a court elsewhere, `era` (`modern`, `classic`, `rustic`): bright colours on soft tiles, painted steel on sand or natural timber on bark, `walls` (`mixed`, `yellow`, or a color): paint on the fence and the posts of the goals or hoops, `roof` (`mixed`, or a color): stripes of the carousel canopy, `wood` (`#b38a5e`, or another color): posts, boards and benches, `accent` (`#cf8a3c`, or another color): seats, rim, bands on the goals or gilt trim |
| `castle` | `keep` (`square`, `round`), `storeys` (4, 3 to 5), `crowns` (`mixed`, `battlements`, `spires`), `walls` (`mixed`, `yellow`, or a color), `roof` (`#394756`, or another color), `wood` (`#b38a5e`, or another color), `accent` (`#cf8a3c`, or another color): flag, shields |
| `lighthouse` | `storeys` (6, 4 to 8), `mark` (`bands`, `belt`, `plain`), `shape` (`round`, `square`), `walls` (`mixed`, `yellow`, or a color), `roof` (`#b83427`, or another color): also the bands, `metal` (`#3b3d40`, or another color), `wood` (`#b38a5e`, or another color), `accent` (`#cf8a3c`, or another color): doors |
| `windmill` | `kind` (`smock`, `tower`, `post`, `island`): masonry tower, timber smock, a box on a post or a white island mill with triangular sails, `sail` (`set`, `reefed`, `bare`): how much canvas is spread on the spars, `wood` (`#b38a5e`, or another color): the stage and the sail bars, `walls` (`mixed`, `yellow`, or a color): masonry and trim on a wooden mill, whitewash on a tower, `roof` (`#40443d`, or another color): tar on the cap, `accent` (`#cf8a3c`, or another color): doors, hub and tips of the stocks |
| `station` | `hall` (`barrel`, `gable`), `canopy` (`glass`, `slate`), `walls` (`mixed`, `yellow`, or a color), `roof` (`#475661`, or another color), `metal` (`#3b3d40`, or another color), `wood` (`#b38a5e`, or another color), `accent` (`#cf8a3c`, or another color): clock |
| `greenhouse` | `kind` (`auto`, `garden`, `palm`): a dome from 11 x 11 m, `walls` (`mixed`, `yellow`, or a color), `metal` (`#3b3d40`, or another color), `roof` (`#afd9d8`, or another color): the glass, `wood` (`#b38a5e`, or another color), `accent` (`#cf8a3c`, or another color): the ridge |
| `pagoda` | `tiers` (`five`, `three`), `eaves` (`swept`, `low`), `walls` (`mixed`, `yellow`, or a color), `paint` (`#a63322`, or another color): the posts, `roof` (`#384353`, or another color), `wood` (`#b38a5e`, or another color), `accent` (`#cf8a3c`, or another color): gilding |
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

## Landmarks

A town keeps a site for one, and one word puts it there, any style or your own:

```yaml
style: harbour
layout: canals
landmark: lighthouse
changes: { quay: { options: { mark: belt } } }
```

The site is `axis` in an `old-town`, `hilltop` in a `hill-town`, `quay` at the `canals`, `court` in a `medina`, `green` in a `garden-suburb` and in the first park of a `city` (a block that is `none`)
(`render` names it). Without `landmark` a small park is there, as with `quay: none`. It comes on top of `houses`.

In a village, or for a second one, take a plot that has a house (`render` names them):

```yaml
changes:
  mill-lane-l2: { from: windmill, options: { kind: post }, garden: none }
```

| From | Needs, width x depth in metres |
| --- | --- |
| `castle` | 9 x 9 for the keep, 15 x 17 with a wall and a gate, 20 x 20 with four towers |
| `chapel` | 9 x 10, with an onion dome, for the mountains |
| `domechurch` | 12 x 11, with a blue dome and bells, for an island |
| `playground` | 8 x 8; `kind` also `court`, `football`, `basketball`, `carousel` |
| `lighthouse` | 9 x 15, or 14 x 9 with the cottage beside it |
| `windmill` | 9 x 11 as `island`, 14 x 11 as `post`, else 18 x 11 |
| `station` | 9 x 12, from 15 wide with wings |
| `greenhouse` | 6 x 7, a palm house from 11 x 11 |
| `pagoda` | 11 x 11 |

A plot keeps its size; one that is too small is refused with what it takes: choose another. By itself one is a house: `{ "from": "castle", "plot": { "wide": 20, "deep": 22 } }` in a `.house.json`.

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
   `L2` at `DUNE-LANE` is the plot `dune-lane-l2`, `S3` in `BLOCK-2-1` is `block-2-1-s3`.
   `render` with `focus: "dune-lane-l2"`
   shows its front and its neighbours (the id of a way or a block, or `square`, goes, too). Change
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
