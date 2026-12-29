<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Kinds of furniture that need no file

`{"type": "custom", "from": "sofa", "options": {"width": 1.6}}`: a house names the
kind, without an ending. The usual value is in brackets. The program of one, to
make another of it: `house piece sofa > my-sofa.prop.ts`.

| `from` | What it is | `options` |
| --- | --- | --- |
| `armchair` | A light armchair: cushions in an open wooden frame | `width` 0.65 to 1.1 (0.75), `height` 0.75 to 1.1 (0.85), `wood` (#b38a5e), `fabric` (#6f8a80), `cloth` fabric/velvet/leather/checked/stripes (fabric), `pillow` (true), `accent` (#cf8a3c) |
| `bed` | A bed with its head at the back, for one or two | `width` 0.8 to 2 (1.6), `head` 0.6 to 1.4 (0.95), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `soft` (#e6dac4), `cover` fabric/knit/checked/floral/patchwork (fabric), `throw` (true), `accent` (#cf8a3c) |
| `bench` | A bench of boards, for a garden or a hall | `width` 0.9 to 2.4 (1.5), `back` (true), `boards` 2 to 5 (4), `frame` wood/metal (metal), `wood` (#b38a5e), `metal` (#3b3d40), `pads` (false), `soft` (#e6dac4) |
| `books` | A few books on each other, to lie on something | `count` 1 to 6 (3), `accent` (#cf8a3c) |
| `bridge` | A bridge for a way, from left to right: of boards on posts, or of stone with an arch below | `long` 6 to 34 (16), `wide` 1.5 to 14 (5), `high` 1.2 to 5 (2.5), `rise` 0 to 2.5 (0.7), `stuff` wood/stone (wood), `railing` (true), `wood` (#b38a5e), `stone` (#b3a894) |
| `busstop` | A bus stop: a shelter of glass that is open to the front, with a bench in it and a sign | `width` 2.4 to 5 (3.6), `depth` 1 to 1.8 (1.3), `poster` (true), `seat` (true), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `campchair` | A folding chair for a camp: cloth between crossed rods | `width` 0.5 to 1.2 (0.6), `height` 0.8 to 1.1 (0.95), `cup` (true), `fabric` (#6f8a80), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `campervan` | An old camper van in two colors, with its nose at the front | `roof` flat/raised/loaded (raised), `paint` (#5a96a0), `top` (#f1ead9), `accent` (#cf8a3c) |
| `car` | A car with its nose at the front: a sedan, a taxi, a family car, a van, a pickup or a truck | `kind` sedan/taxi/family/van/pickup/truck (sedan), `paint` usual or a color (usual), `trim` (#26282a), `lit` (false) |
| `chair` | A chair for a table or a desk | `width` 0.38 to 0.55 (0.44), `height` 0.75 to 1.15 (0.85), `era` modern/classic/rustic (modern), `back` slats/rails/panel (slats), `wood` (#b38a5e), `pad` (true), `fabric` (#6f8a80), `cloth` fabric/velvet/leather/checked/stripes (fabric) |
| `coffeetable` | A low table before a sofa, or a small high one beside a seat | `shape` oblong/round (oblong), `width` 0.4 to 1.4 (1.1), `height` 0.3 to 0.65 (0.4), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `top` wood/marble/glass (wood), `laid` (true) |
| `desk` | A desk to sit at from the front, with a chest of drawers under one end | `width` 0.9 to 2 (1.4), `depth` 0.5 to 0.9 (0.65), `drawers` 0 to 4 (3), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40), `laid` (true) |
| `dresser` | A chest of drawers | `width` 0.5 to 1.8 (1.1), `height` 0.6 to 1.3 (0.85), `rows` 2 to 5 (3), `columns` 1 to 3 (2), `era` modern/classic/rustic (modern), `handles` knobs/bars/none (knobs), `wood` (#b38a5e), `metal` (#3b3d40) |
| `floorlamp` | A floor lamp with a shade of cloth | `height` 1.2 to 1.9 (1.55), `shade` 0.28 to 0.6 (0.42), `foot` plate/tripod (tripod), `wood` (#b38a5e), `metal` (#3b3d40), `soft` (#e6dac4) |
| `fountain` | A fountain for a square: a round basin with a column, from whose bowl the water falls | `width` 2 to 5 (3.4), `height` 1.4 to 3.4 (2.3), `bowls` 0 to 2 (1), `jets` 0 to 8 (6), `stone` (#cbc1ad), `water` (#5f97a3) |
| `gazebo` | A folding gazebo: a pointed roof of cloth on four thin legs | `width` 2 to 6 (3), `depth` 2 to 6 (3), `height` 1.9 to 2.6 (2.1), `walls` none/back/three (none), `lights` (true), `fabric` (#6f8a80), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `hydrant` | A fire hydrant, as it stands at the kerb of a city | `height` 0.5 to 1 (0.8), `paint` (#b0382b), `caps` (#d9d3c4) |
| `jetty` | A jetty of boards on posts, from the shore on the left out into the water on the right | `long` 3 to 34 (14), `wide` 1 to 4 (2.2), `high` 1.2 to 4 (2), `posts` 1.5 to 5 (2.8), `ladder` (true), `wood` (#b38a5e) |
| `mailbox` | A mailbox for a pavement: a box with a round top on four short legs, one posts at its front | `height` 0.9 to 1.5 (1.25), `width` 0.4 to 0.9 (0.56), `paint` (#2d4f86), `metal` (#3b3d40), `word` (true) |
| `newsstand` | A newsstand: a kiosk with papers and magazines, one buys from its front under an awning | `width` 1.8 to 3.6 (2.6), `depth` 1.1 to 2 (1.4), `open` (true), `paint` (#35564a), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `nightstand` | A small chest beside a bed: drawers above, open below | `width` 0.35 to 0.6 (0.45), `height` 0.4 to 0.7 (0.5), `drawers` 0 to 2 (1), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40), `book` (true) |
| `plant` | A plant with large leaves in a pot: each seed grows in its own way | `height` 0.3 to 1.8 (1), `leaves` 8 to 30 (18), `broad` 0.1 to 0.7 (0.45), `green` (#4f7f45), `pot` ceramic/wicker/wood (ceramic), `accent` (#cf8a3c) |
| `rowboat` | A rowing boat with its bow at the front, empty but for the oars | `long` 2.6 to 5.4 (3.8), `hull` (#e9e3d3), `accent` (#cf8a3c), `wood` (#b38a5e), `oars` (true) |
| `rug` | A rug | `shape` oblong/round (oblong), `width` 0.6 to 4 (2.4), `depth` 0.4 to 3 (1.6), `pattern` plain/border/bands (border), `fringe` (true), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `shelf` | A bookshelf, filled by chance: each seed has other books in it | `width` 0.4 to 1.6 (0.9), `height` 0.7 to 2.4 (1.9), `boards` 2 to 7 (5), `back` (true), `full` 0 to 1 (0.7), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `signpost` | A signpost with a name on its arms, which point to the right; `changes` write another one: name 1 | `height` 1.8 to 3.2 (2.5), `arms` 1 to 4 (1), `long` 0.8 to 1.8 (1.3), `wood` (#b38a5e), `board` (#f4efe2), `letters` (#3a342c) |
| `sofa` | A sofa with loose cushions; how many seats it has follows from its width | `width` 1.3 to 3 (2.1), `arms` 0.08 to 0.26 (0.14), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `fabric` (#6f8a80), `cloth` fabric/velvet/leather/checked/stripes (fabric), `pillows` 0 to 5 (3), `accent` (#cf8a3c) |
| `stall` | A market stall under a striped awning; one buys from its front | `width` 1.8 to 3.6 (2.6), `goods` fruit/bread/pots/flowers/none (fruit), `wood` (#b38a5e), `accent` (#cf8a3c), `snow` (false) |
| `streetlamp` | A street lamp: a lantern on a post, or hanging from an arm to the front | `height` 2.4 to 5 (3.4), `form` post/arm (post), `lantern` 0.24 to 0.5 (0.34), `metal` (#3b3d40), `light` (#ffe2ad) |
| `table` | A table to eat at, for two to ten | `shape` oblong/round (oblong), `width` 0.7 to 2.8 (1.6), `depth` 0.6 to 1.1 (0.85), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `top` wood/marble/glass (wood), `runner` (false), `soft` (#e6dac4) |
| `tablelamp` | A small lamp for a table or a chest | `height` 0.3 to 0.7 (0.45), `base` round/slim/bottle (round), `stuff` ceramic/wood/metal (ceramic), `accent` (#cf8a3c), `wood` (#b38a5e), `metal` (#3b3d40), `soft` (#e6dac4) |
| `tent` | A dome tent for a garden or a camp: two poles cross over it, one goes in from its front | `width` 1.6 to 3.6 (2.2), `height` 1 to 2 (1.3), `open` (true), `porch` (true), `ropes` (true), `fabric` (#6f8a80), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `trafficlight` | A traffic light at a corner, with an arm over the road to the left; its lamps look to the front | `height` 3 to 7 (5.6), `arm` 0 to 7 (4.2), `lit` red/yellow/green/none (red), `case` (#d6a21e), `metal` (#3b3d40) |
| `vase` | A small vase, to stand on something | `height` 0.1 to 0.4 (0.2), `twigs` 0 to 7 (0), `accent` (#cf8a3c) |
| `wardrobe` | A wardrobe with doors; how many follows from its width | `width` 0.6 to 3 (1.5), `height` 1.7 to 2.4 (2.05), `era` modern/classic/rustic (modern), `drawers` (false), `mirror` (false), `wood` (#b38a5e), `metal` (#3b3d40) |
| `well` | A well: a ring of stones, with a bucket on a winch under a small roof | `width` 1.2 to 2.2 (1.7), `covered` (true), `stone` (#b3a894), `wood` (#b38a5e), `roof` (#8f4a38), `snow` (false) |
