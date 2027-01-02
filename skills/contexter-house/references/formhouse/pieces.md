<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Kinds of furniture that need no file

`{"type": "custom", "from": "sofa", "options": {"width": 1.6}}`: a house names the
kind, without an ending. The usual value is in brackets. The program of one, to
make another of it: `house piece sofa > my-sofa.prop.ts`.

| `from` | What it is | `options` |
| --- | --- | --- |
| `apothecary` | A bank of labelled medicine drawers with brass pulls and a top shelf of amber bottles | `columns` 3 to 8 (5), `wood` (#b38a5e), `metal` (#3b3d40), `bottles` (true) |
| `armchair` | A light armchair: cushions in an open wooden frame | `width` 0.65 to 1.1 (0.75), `height` 0.75 to 1.13 (0.87), `wood` (#b38a5e), `fabric` (#6f8a80), `cloth` fabric/velvet/leather/checked/stripes (fabric), `pillow` (true), `accent` (#cf8a3c) |
| `artwall` | A freestanding gallery wall with a print on either side | `width` 1.4 to 2.6 (2), `paint` (#efece4), `wood` (#b38a5e) |
| `barberchair` | A hydraulic chair with a headrest, padded arms and a ribbed footplate | `fabric` (#6f8a80), `metal` (#3b3d40), `accent` (#cf8a3c), `headrest` (true) |
| `barge` | A canal boat with a low cabin, brass portholes, a painted gunwale and a tiller at the stern | `hull` (#233949), `accent` (#cf8a3c), `cabin` (#f5e4bd) |
| `barrel` | A wooden cask bound with four iron hoops, with a bung in the head | `height` 0.45 to 1.25 (0.88), `wood` (#b38a5e), `metal` (#3b3d40) |
| `basin` | One or two washbasins above drawers, a pedestal or a washstand with towels | `basins` 1 to 2 (1), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40), `soft` (#e6dac4) |
| `bathtub` | A soaking bath with a mixer at the foot, on a plinth, on feet or in a wooden surround | `length` 1.5 to 1.9 (1.7), `era` modern/classic/rustic (modern), `filled` (true), `wood` (#b38a5e), `metal` (#3b3d40) |
| `bed` | A bed with its head at the back, for one or two | `width` 0.8 to 2.14 (1.74), `head` 0.6 to 1.4 (0.95), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `soft` (#e6dac4), `cover` fabric/knit/checked/floral/patchwork (fabric), `throw` (true), `accent` (#cf8a3c) |
| `bench` | A bench of boards, for a garden or a hall | `width` 0.9 to 2.4 (1.5), `back` (true), `boards` 2 to 5 (4), `frame` wood/metal (metal), `wood` (#b38a5e), `metal` (#3b3d40), `pads` (false), `soft` (#e6dac4) |
| `board` | A framed slate with the menu in chalk and a steaming cup | `width` 0.55 to 1.5 (1), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `books` | A few books on each other, to lie on something | `count` 1 to 6 (3), `accent` (#cf8a3c) |
| `bridge` | A bridge for a way, from left to right: of boards on posts, or of stone with an arch below | `long` 6 to 99 (16), `wide` 1.5 to 21 (5), `high` 1.2 to 5 (2.5), `rise` 0 to 2.5 (0.7), `stuff` wood/stone (wood), `railing` (true), `wood` (#b38a5e), `stone` (#b3a894) |
| `bunkbed` | Two bunks or a loft bed with a ladder at either end of the guard rail | `loft` (false), `ladder` right/left (right), `wood` (#b38a5e), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `busstop` | A bus stop: a shelter of glass that is open to the front, with a bench in it and a sign | `shelterWidth` 2.4 to 5 (3.6), `shelterDepth` 1 to 1.8 (1.3), `shelter` poster/glass/none (poster), `mode` bus/tram/rail (bus), `seat` (true), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `cakecase` | A glass bakery case with brass mullions, iced cakes and fruit tarts | `width` 1 to 2.2 (1.6), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `campchair` | A folding chair for a camp: cloth between crossed rods | `width` 0.725 to 1.425 (0.825), `height` 0.8 to 1.1 (0.95), `cup` (true), `fabric` (#6f8a80), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `campervan` | An old camper van in two colors, with its nose at the front | `roof` flat/raised/loaded (raised), `paint` (#5a96a0), `top` (#f1ead9), `accent` (#cf8a3c) |
| `car` | A car with its nose at the front: a sedan, a taxi, a family car, a van, a pickup or a truck | `kind` sedan/taxi/family/van/pickup/truck (sedan), `paint` usual or a color (usual), `trim` (#26282a), `lit` (false) |
| `carousel` | An old fairground carousel with galloping horses, a striped canopy and lights along the scalloped cornice | `horses` 6 to 8 (8), `paint` (#ac3037), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `chair` | A chair for a table or a desk | `width` 0.38 to 0.55 (0.44), `height` 0.75 to 1.15 (0.85), `era` modern/classic/rustic (modern), `back` slats/rails/panel (slats), `wood` (#b38a5e), `pad` (true), `fabric` (#6f8a80), `cloth` fabric/velvet/leather/checked/stripes (fabric) |
| `climbingframe` | Monkey bars with a rung ladder at one end and a rope net at the other | `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c), `bars` 5 to 8 (6) |
| `closet` | Paired wardrobe bays with hanging rails, shelves, drawers and a choice of hinged or bypass doors | `pairs` 1 to 2 (1), `doors` hinged/open/sliding (hinged), `inside` mixed/hanging/folded (mixed), `drawers` 0 to 3 (2), `wood` (#b38a5e), `soft` (#e6dac4), `metal` (#3b3d40) |
| `clothrack` | Bolts of patterned cloth on two rails with a shelf of folded linen | `width` 0.9 to 1.8 (1.2), `wood` (#b38a5e), `fabric` (#6f8a80), `accent` (#cf8a3c) |
| `coatrack` | A wall rail with upturned coat hooks, a hat shelf and a choice of coloured tips | `hooks` 3 to 8 (5), `shelf` (true), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `coffeetable` | A low table before a sofa, or a small high one beside a seat | `shape` oblong/round (oblong), `width` 0.4 to 1.4 (1.1), `topHeight` 0.3 to 0.65 (0.4), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `top` wood/marble/glass (wood), `laid` (true) |
| `coinwasher` | A front loading washer with a coin slot, programme dial and optional dryer above | `stacked` (false), `metal` (#3b3d40), `accent` (#cf8a3c), `loaded` (true) |
| `cot` | A nursery cot with slatted sides, solid ends and a mattress at two levels | `size` small/large (small), `raised` (false), `wood` (#b38a5e), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `counter` | A panelled counter with a till, an espresso machine and cakes, or beer taps and bottles | `width` 1.1 to 6 (2), `service` shop/cafe/bar/none (cafe), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `crates` | Slatted packing boxes or a sloping greengrocer stand full of produce | `produce` (true), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `cubes` | Square shelves with interchangeable doors, pairs of drawers and fabric baskets | `columns` 1 to 5 (3), `rows` 1 to 5 (4), `lying` (false), `inserts` mixed/open/doors/drawers/baskets/below (mixed), `wood` (#b38a5e), `soft` (#e6dac4), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `curtain` | A pair of curtains on a pole with rings, drawn together or gathered at the ends | `width` 1 to 3.06 (1.86), `drop` 1 to 2.3 (2.1), `open` 0 to 0.8 (0.6), `soft` (#e6dac4), `metal` (#3b3d40), `wood` (#b38a5e) |
| `daybed` | A single bed with a slatted back, bolsters and loose cushions for daytime | `pillows` 0 to 3 (2), `bolsters` (true), `wood` (#b38a5e), `fabric` (#6f8a80), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `deckoven` | A bakery oven with stacked stone decks, inspection windows, levers and separate controls | `decks` 2 to 4 (3), `metal` (#3b3d40), `accent` (#cf8a3c), `lit` (true) |
| `desk` | A desk to sit at from the front, with a chest of drawers under one end | `width` 0.9 to 2 (1.4), `depth` 0.5 to 0.9 (0.65), `drawers` 0 to 4 (3), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40), `laid` (true) |
| `dishes` | A kitchen board with dough and a rolling pin, a plated meal or a stack of crockery | `serving` meal/plates/dough (meal), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `display` | A shop display from one tray at the window to five shelves of goods | `width` 0.75 to 2 (1.4), `levels` 1 to 5 (4), `window` (false), `goods` bread/flowers/groceries/books/records/hardware/lamps (groceries), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `dresser` | A chest of drawers | `width` 0.5 to 1.8 (1.1), `height` 0.6 to 1.3 (0.85), `rows` 2 to 5 (3), `columns` 1 to 3 (2), `era` modern/classic/rustic (modern), `handles` knobs/bars/none (knobs), `wood` (#b38a5e), `metal` (#3b3d40) |
| `dressform` | A linen dress form with a waist tape on an adjustable stand | `fabric` (#6f8a80), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `firewood` | A winter supply of split firewood between two stakes under a plank cap | `columns` 6 to 14 (10), `rows` 3 to 7 (5), `wood` (#b38a5e) |
| `fittingbooth` | A changing booth with a curtain on a rail, a mirror and a hook inside | `wood` (#b38a5e), `soft` (#e6dac4), `open` 0 to 0.8 (0.3) |
| `floorlamp` | A floor lamp with a shade of cloth | `height` 1.2 to 1.9 (1.55), `shade` 0.28 to 0.6 (0.42), `foot` plate/tripod (tripod), `wood` (#b38a5e), `metal` (#3b3d40), `shadeShape` cone/drum/bell (cone), `soft` (#e6dac4) |
| `flowersteps` | A stepped stand of deep buckets of long stemmed cut flowers | `width` 0.9 to 1.8 (1.3), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `fountain` | A fountain for a square: a round basin with a column, from whose bowl the water falls | `width` 2.7 to 5.7 (4.1), `height` 1.4 to 3.4 (2.3), `bowls` 0 to 2 (1), `jets` 0 to 8 (6), `stone` (#cbc1ad), `water` (#5f97a3) |
| `fridge` | A refrigerator with a separate freezer, rounded single door or panelled ice chest | `era` modern/classic/rustic (modern), `enamel` (#bccacb), `wood` (#b38a5e), `metal` (#3b3d40), `right` (true) |
| `gazebo` | A folding gazebo: a pointed roof of cloth on four thin legs | `width` 2 to 6.11 (3.11), `depth` 2 to 6.11 (3.11), `eavesHeight` 1.9 to 2.6 (2.1), `walls` none/back/three (none), `lights` (true), `fabric` (#6f8a80), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `goal` | A small football goal with a sloping net and striped posts | `metal` (#3b3d40), `accent` (#cf8a3c), `clearWidth` 2 to 3.6 (3) |
| `hearth` | A stone fireplace under an oak mantel with a hood and logs on the grate | `width` 0.95 to 2.3 (1.6), `stone` (#a8937a), `wood` (#b38a5e), `lit` (true) |
| `hitchingrail` | A stout timber rail between two posts, with iron rings for tying horses | `length` 1.6 to 3 (2.2), `wood` (#b38a5e), `metal` (#3b3d40) |
| `hoop` | A basketball hoop with a marked backboard and a chain net on a cantilevered post | `metal` (#3b3d40), `accent` (#cf8a3c), `rimHeight` 2.45 to 3.05 (3.05) |
| `hydrant` | A fire hydrant, as it stands at the kerb of a city | `height` 0.5 to 1 (0.8), `paint` (#b0382b), `caps` (#d9d3c4) |
| `island` | A kitchen island with a thick chopping block, drawers and a pot shelf | `width` 1.2 to 2 (1.6), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40) |
| `jetty` | A jetty of boards on posts, from the shore on the left out into the water on the right | `long` 3 to 34 (14), `wide` 1 to 4 (2.2), `high` 1.2 to 4 (2), `posts` 1.5 to 5 (2.8), `ladder` (true), `wood` (#b38a5e) |
| `jug` | A glazed earthenware jug and a pair of pewter cups | `cups` (true), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `kitchenrun` | A fitted kitchen with a continuous worktop, appliances, wall cupboards and an optional right return | `width` 1.8 to 5.5 (3.3), `shape` straight/corner/island (straight), `equipment` full/cooking/washing/storage (full), `upper` (true), `fridge` (true), `wood` (#b38a5e), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `ladder` | A leaning library ladder with flat steps and brass shoes | `height` 1.25 to 2.4 (2), `wood` (#b38a5e), `metal` (#3b3d40) |
| `linen` | A stack of folded towels with contrasting woven bands | `count` 2 to 6 (4), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `logspring` | A mountain spring running from a wooden post into a hollowed log | `running` (true), `wood` (#b38a5e), `metal` (#3b3d40) |
| `luggage` | A travelling case with two straps on a folding luggage rack | `wood` (#b38a5e), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `mailbox` | A mailbox for a pavement: a box with a round top on four short legs, one posts at its front | `height` 0.9 to 1.5 (1.25), `width` 0.4 to 0.93 (0.59), `paint` (#2d4f86), `metal` (#3b3d40), `word` (true) |
| `mat` | An exercise mat with a rolled towel and two cork blocks | `length` 1.6 to 2 (1.8), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `mirror` | A wall mirror with a timber frame, an optional arched head and a ledge for keys | `width` 0.4 to 0.94 (0.64), `length` short/full (short), `arch` (true), `ledge` (true), `wood` (#b38a5e), `metal` (#3b3d40) |
| `monitor` | A computer screen on a pedestal with keyboard and mouse | `width` 0.46 to 0.78 (0.6), `metal` (#3b3d40), `accent` (#cf8a3c), `awake` (true) |
| `netrack` | A fishing net drying on a wooden rack, with cork floats on the headrope | `wide` 1.8 to 3.2 (2.4), `wood` (#b38a5e), `net` (#326f72), `accent` (#cf8a3c) |
| `newsstand` | A newsstand: a kiosk with papers and magazines, one buys from its front under an awning | `width` 1.8 to 3.76 (2.76), `depth` 1.71 to 2.61 (2.01), `open` (true), `paint` (#35564a), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `nightstand` | A small chest beside a bed: drawers above, open below | `width` 0.35 to 0.6 (0.45), `height` 0.4 to 0.7 (0.5), `drawers` 0 to 2 (1), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40), `book` (true) |
| `parade` | Three neighbourhood shops under striped awnings, with flats over the shop windows | `trim` (#fff2d6), `roof` (#804332), `brick` (#a15a42) |
| `pendant` | A row of pendant lamps on one ceiling plate with spun shades and wooden collars | `lights` 1 to 4 (2), `drop` 0.45 to 1.35 (0.85), `shade` dome/cone (dome), `metal` (#3b3d40), `wood` (#b38a5e), `soft` (#e6dac4), `lit` (true) |
| `picture` | A framed print in a deep paper mount, from a portrait to a city skyline | `width` 0.6 to 2 (1.2), `wood` (#b38a5e), `accent` (#cf8a3c), `night` (false), `motif` auto/hills/fields/portrait/still/city/sea (auto) |
| `pithos` | A large earthenware oil jar with loop handles, a rolled lip and raised bands | `high` 0.6 to 1.3 (0.95), `clay` (#bf6941), `lid` (false), `wood` (#b38a5e) |
| `plant` | A plant with large leaves in a pot: each seed grows in its own way | `height` 0.3 to 1.8 (1), `leaves` 8 to 30 (18), `broad` 0.1 to 0.7 (0.45), `green` (#4f7f45), `pot` ceramic/wicker/wood (ceramic), `accent` (#cf8a3c) |
| `plinth` | An abstract sculpture on a plinth, optionally under glass | `baseHeight` 0.65 to 1.15 (0.9), `case` (false), `accent` (#cf8a3c), `form` loop/balance/twist/spires/empty (loop) |
| `rangehood` | A professional range with stockpots under a broad extractor canopy | `width` 1.2 to 2 (1.6), `metal` (#3b3d40), `accent` (#cf8a3c), `pots` (true) |
| `recordplayer` | A turntable with a pickup arm between two cloth fronted loudspeakers on a record cabinet | `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c), `fabric` (#6f8a80) |
| `roundabout` | A low playground merry-go-round with a push rail behind each curved seat | `wood` (#b38a5e), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `rowboat` | A rowing boat with its bow at the front, empty but for the oars | `long` 2.6 to 5.4 (3.8), `hull` (#e9e3d3), `accent` (#cf8a3c), `wood` (#b38a5e), `oars` (true) |
| `rug` | A rug | `shape` oblong/round (oblong), `width` 0.6 to 4.1 (2.5), `depth` 0.4 to 3 (1.6), `pattern` plain/border/bands (border), `fringe` (true), `soft` (#e6dac4), `accent` (#cf8a3c) |
| `sandpit` | A sandpit with broad timber seats, a bucket and a little sandcastle | `width` 1.6 to 3 (2.2), `wood` (#b38a5e), `accent` (#cf8a3c), `castle` (true) |
| `scales` | Counter scales with a graduated dial and a metal pan | `accent` (#cf8a3c), `metal` (#3b3d40), `fruit` (false) |
| `schooldesk` | A school desk and matching chair on steel runners, with an exercise book and pencil | `junior` (false), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c), `book` (true) |
| `seesaw` | A timber seesaw on steel cheeks with hand grips and rubber stops | `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `sewingmachine` | A cast sewing machine with a hand wheel, thread, needle and cloth under the foot | `metal` (#3b3d40), `accent` (#cf8a3c), `fabric` (#6f8a80) |
| `shed` | A timber garden shed with a felt roof, a little window and a braced door | `trim` (#e5ddc8), `felt` (#454a45), `wood` (#b38a5e) |
| `shelf` | A bookshelf, filled by chance: each seed has other books in it | `width` 0.4 to 1.6 (0.9), `height` 0.7 to 2.4 (1.9), `boards` 2 to 7 (5), `back` (true), `full` 0 to 1 (0.7), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `shoebench` | Hall bench with two slatted shoe racks and a loose seat pad | `pairs` 2 to 5 (3), `pad` (true), `wood` (#b38a5e), `metal` (#3b3d40), `fabric` (#6f8a80) |
| `shower` | A glass enclosure with a sliding door, rain head and mixer over a drained tray | `width` 0.8 to 1 (0.9), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40) |
| `signpost` | A signpost with a name on its arms, which point to the right | `height` 1.8 to 3.29 (2.59), `arms` 1 to 4 (1), `long` 0.8 to 1.8 (1.3), `wood` (#b38a5e), `board` (#f4efe2), `letters` (#3a342c) |
| `sinkunit` | A sink and draining board with sliding cupboards below and optional wall cupboards | `width` 0.8 to 3 (1.8), `upper` (true), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `fronts` (#e4e6df), `metal` (#3b3d40) |
| `sledge` | A wooden mountain sledge with curled horns, steel runners and a rope between them | `length` 1 to 1.6 (1.25), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `slide` | A playground slide with a ladder, a guarded platform and a low runout | `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c), `era` modern/classic/rustic (modern) |
| `sofa` | A sofa with loose cushions; how many seats it has follows from its width | `width` 1.3 to 3 (2.1), `arms` 0.08 to 0.26 (0.14), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `fabric` (#6f8a80), `cloth` fabric/velvet/leather/checked/stripes (fabric), `pillows` 0 to 5 (3), `accent` (#cf8a3c) |
| `springrider` | A painted duck on a coil spring, with a foot bar and handles | `metal` (#3b3d40), `accent` (#cf8a3c), `paint` (#ffe169) |
| `stall` | A market stall under a striped awning; one buys from its front | `width` 2.1 to 3.9 (2.9), `goods` fruit/bread/pots/flowers/none (fruit), `wood` (#b38a5e), `accent` (#cf8a3c), `snow` (false) |
| `stepstool` | A two-step stool with notched cheeks, a hand slot and inset grip strips | `width` 0.38 to 0.54 (0.44), `slot` (true), `wood` (#b38a5e), `accent` (#cf8a3c) |
| `stool` | A round wooden stool on four splayed legs with a hoop to rest the feet on | `height` 0.4 to 0.8 (0.68), `wood` (#b38a5e), `metal` (#3b3d40) |
| `stove` | A range with an oven below an induction hob, gas burners or a wood-fired iron plate | `era` modern/classic/rustic (modern), `enamel` (#ccd4d2), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `streetlamp` | A street lamp: a lantern on a post, or hanging from an arm to the front | `height` 2.4 to 5 (3.4), `form` post/arm (post), `lantern` 0.24 to 0.5 (0.34), `metal` (#3b3d40), `light` (#ffe2ad) |
| `swing` | A pair of swings on a timber frame with steel brackets and painted seats | `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `table` | A table to eat at, for two to ten | `shape` oblong/round (oblong), `width` 0.7 to 2.8 (1.6), `depth` 0.6 to 1.6 (0.85), `era` modern/classic/rustic (modern), `wood` (#b38a5e), `top` wood/marble/glass (wood), `runner` (false), `soft` (#e6dac4) |
| `tablelamp` | A small lamp for a table or a chest | `height` 0.3 to 0.7 (0.45), `base` round/slim/bottle (round), `stuff` ceramic/wood/metal (ceramic), `accent` (#cf8a3c), `wood` (#b38a5e), `metal` (#3b3d40), `shadeShape` cone/drum/bell (cone), `soft` (#e6dac4) |
| `tabletennis` | An outdoor table tennis table on concrete trestles with a steel net | `metal` (#3b3d40), `paint` (#206d83), `bats` (true) |
| `taskchair` | A swivel chair with a padded back and five castors | `fabric` (#6f8a80), `metal` (#3b3d40), `arms` (true), `high` (false) |
| `tavernset` | A little Greek café table between two painted ladder-back chairs with woven rush seats | `paint` (#165da4), `wood` (#b38a5e), `rush` (#deb572), `round` (false) |
| `tent` | A dome tent for a garden or a camp: two poles cross over it, one goes in from its front | `width` 2.314 to 4.354 (2.926), `height` 1.035 to 2.035 (1.335), `open` (true), `porch` (true), `ropes` (true), `fabric` (#6f8a80), `accent` (#cf8a3c), `metal` (#3b3d40) |
| `toilet` | A glazed bowl with a lifting lid and a concealed, close coupled or raised cistern | `era` modern/classic/rustic (modern), `wood` (#b38a5e), `metal` (#3b3d40) |
| `tools` | A tool board with a hammer, a handsaw, tongs and a row of chisels | `width` 1 to 2.4 (1.55), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `trafficlight` | A traffic light at a corner, with an arm over the road to the left; its lamps look to the front | `height` 3 to 7.43 (6.03), `arm` 0 to 7 (4.2), `lit` red/yellow/green/none (red), `case` (#d6a21e), `metal` (#3b3d40) |
| `treadmill` | A treadmill with side steps, handrails and a raised control panel | `length` 1.65 to 2.15 (1.9), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `trolley` | A serving trolley with lipped trays, a bent handle and four castors | `trays` 2 to 3 (3), `width` 0.69 to 0.99 (0.79), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `trough` | A horse trough of thick boards on two sleepers bound with iron | `full` (true), `wood` (#b38a5e), `metal` (#3b3d40) |
| `tvbench` | A low cabinet with a television on twin feet, drop fronts and an open cable bay | `bays` 3 to 5 (3), `screen` medium/small/large/none (medium), `doors` (true), `wood` (#b38a5e), `soft` (#e6dac4), `metal` (#3b3d40) |
| `vase` | A small vase, to stand on something | `bodyHeight` 0.1 to 0.4 (0.2), `twigs` 0 to 7 (0), `accent` (#cf8a3c) |
| `wagon` | A freight wagon with high spoked wheels, with or without a canvas tilt on bows | `covered` (true), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c), `canvas` (#ede0bd) |
| `wallshelf` | A wall shelf on folded steel brackets, with an optional lip for pictures | `width` 0.5 to 2 (1), `use` books/pictures/decor (books), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `wallunit` | Uprights and shelves with optional cupboards and a double bay for a desk or television | `bays` 2 to 7 (5), `levels` 4 to 6 (6), `centre` shelves/desk/television (shelves), `cupboards` (true), `wood` (#b38a5e), `soft` (#e6dac4), `metal` (#3b3d40) |
| `wardrobe` | A wardrobe with doors; how many follows from its width | `width` 0.6 to 3 (1.5), `height` 1.7 to 2.4 (2.05), `era` modern/classic/rustic (modern), `drawers` (false), `mirror` (false), `wood` (#b38a5e), `metal` (#3b3d40) |
| `washer` | A washing machine with a glass porthole or a top lid, with an optional tumble dryer | `dryer` (false), `era` modern/classic/rustic (modern), `metal` (#3b3d40), `accent` (#cf8a3c) |
| `washstand` | A barber basin with a swan neck tap, lotions and a framed mirror | `width` 0.9 to 1.5 (1.2), `wood` (#b38a5e), `accent` (#cf8a3c), `arch` (true) |
| `weights` | Two tiers of dumbbells with a full height mirror behind them | `pairs` 2 to 5 (4), `metal` (#3b3d40), `mirror` (true) |
| `well` | A well: a ring of stones, with a bucket on a winch under a small roof | `width` 1.94 to 2.94 (2.44), `covered` (true), `stone` (#b3a894), `wood` (#b38a5e), `roof` (#8f4a38), `snow` (false) |
| `whiteboard` | A whiteboard with a marker tray and a geometry lesson | `width` 1 to 3.6 (2), `metal` (#3b3d40), `lesson` (true) |
| `workbench` | A workbench with work in hand and a pillar drill, anvil, throwing wheel or wheel truing stand | `width` 1.2 to 2.6 (1.85), `trade` wood/smith/potter/bicycle (wood), `machine` (true), `wood` (#b38a5e), `metal` (#3b3d40), `accent` (#cf8a3c) |
