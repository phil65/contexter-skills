<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Rooms that furnish themselves without a file

`"from": "living"` at a room of the house, with `"options": {"seats": 5}` and a
`"seed"`. The usual value is in brackets. The program of one, to make another of
it: `house room living > my-living.room.ts`.

| `from` | What it is | `options` |
| --- | --- | --- |
| `backroom` | Behind a shop, a bakehouse, a galley for a café or a store for deliveries from the yard | `serves` stock/bakehouse/galley (stock), `full` 0 to 1 (0.65), `cart` (true) |
| `barber` | A barber with hydraulic chairs facing mirrors and wash basins and a bench to wait by the window | `full` 0 to 1 (0.7), `arch` (true), `waiting` (true) |
| `bath` | A bathroom: a tub or a shower, a basin, a toilet, and a washing machine where there is room | `wash` any/tub/shower/both (any), `washer` (true), `full` 0 to 1 (0.6), `colors` any/earth/sea/berry/forest/plain (any), `wood` any or a color (any), `paint` none or a color (none) |
| `bedroom` | A bedroom: a bed for one or two, a wardrobe, and a desk or a chair to read in where there is room | `beds` any/double/single/two (any), `corner` any/desk/reading/none (any), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `cafe` | A cafe with cakes at the counter, little tables in the light and a soft seat in a corner | `rows` auto/east-west/north-south (auto), `full` 0 to 1 (0.65), `softSeat` (true) |
| `children` | A children's room: beds along the walls, a low shelf for toys, a desk, and a rug to play on | `bunk` (false), `children` 1 to 3 (1), `desk` (true), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.4), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `classroom` | A classroom with a board, a teacher facing the entrance and desks in rows or study groups | `age` primary/secondary (secondary), `seating` auto/rows/groups/horseshoe (auto), `full` 0 to 1 (0.7) |
| `closet` | The small rooms of a home: a pantry, a utility room, a dressing room, a storeroom, a toilet for guests | `serves` boxes/food/laundry/clothes/toilet (boxes), `full` 0 to 1 (0.6) |
| `dining` | A dining room: a table with chairs around it, and a dresser for what goes on it | `seats` 2 to 10 (6), `shape` any/oblong/round (any), `corner` (true), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `gallery` | An exhibition of prints and sculpture with benches, partition walls and optional museum cases | `full` 0 to 1 (0.7), `museum` (false), `partitions` (true) |
| `gym` | A gym with running machines, racks of free weights and floor space for stretching | `full` 0 to 1 (0.7), `mats` 0.2 to 0.8 (0.4), `mirror` (true) |
| `hotelroom` | A hotel bedroom with bedside lamps, a writing desk and luggage, or a dormitory with reading lights | `beds` auto/single/double/dormitory (auto), `full` 0 to 1 (0.7), `desk` (true) |
| `kitchen` | A kitchen: units with a sink, a stove and a fridge along a wall, and a table where there is room for one | `fitted` (false), `seats` 0 to 8 (4), `fronts` any/light/wood/color (any), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `wood` any or a color (any), `paint` none or a color (none) |
| `laundry` | A coin laundry with rows of washers and dryers, benches and tables to fold linen | `full` 0 to 1 (0.7), `stacked` (true), `folding` (true) |
| `library` | A library with tall bookcases, a ladder and reading tables with lamps by the windows | `full` 0 to 1 (0.72), `ladder` (true) |
| `living` | A living room: a sofa, a low table and seats; a large one also has a corner to read, to work or to eat | `seats` 2 to 9 (4), `corner` any/reading/desk/dining/none (any), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `office` | An office with screens at right angles to the light, desks in pairs and a place to meet | `full` 0 to 1 (0.7), `meeting` (true), `plants` (true) |
| `pharmacy` | An apothecary with labelled drawers behind a long dispensing counter, scales and a waiting bench | `full` 0 to 1 (0.75), `bottles` (true), `waiting` (true) |
| `shop` | A bakery, florist, grocer or shop for books, records, hardware or lamps | `goods` bread/flowers/groceries/books/records/hardware/lamps (groceries), `full` 0 to 1 (0.65) |
| `study` | A study: a desk with light from a window, shelves, and a chair to read in, but no bed | `desks` 1 to 3 (1), `middle` (false), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.6), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `tailor` | A tailor with a sewing machine, a cutting table, cloth by the bolt and a curtained fitting booth | `full` 0 to 1 (0.7), `fitting` (true), `open` 0 to 0.8 (0.3) |
| `tavern` | A tavern with shared tables, benches, beer on tap and a fire in the hearth | `rows` auto/east-west/north-south (auto), `full` 0 to 1 (0.7), `lit` (true) |
| `workshop` | A workshop with tools over the bench, a machine for the trade and space to assemble work in daylight | `trade` wood/smith/potter/bicycle (wood), `full` 0 to 1 (0.65) |
