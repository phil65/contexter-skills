<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Rooms that furnish themselves without a file

`"from": "living"` at a room of the house, with `"options": {"seats": 5}` and a
`"seed"`. The usual value is in brackets. The program of one, to make another of
it: `house room living > my-living.room.ts`.

| `from` | What it is | `options` |
| --- | --- | --- |
| `bath` | A bathroom: a tub or a shower, a basin, a toilet, and a washing machine where there is room | `wash` any/tub/shower/both (any), `washer` (true), `full` 0 to 1 (0.6), `colors` any/earth/sea/berry/forest/plain (any), `wood` any or a color (any), `paint` none or a color (none) |
| `bedroom` | A bedroom: a bed for one or two, a wardrobe, and what else there is room for | `beds` any/double/single/two (any), `corner` any/desk/reading/none (any), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `children` | A children's room: beds along the walls, a low shelf for toys, a desk, and in the middle a rug to play on | `children` 1 to 3 (1), `desk` (true), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.4), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `dining` | A dining room: a table with chairs around it, and a dresser for what goes on it | `seats` 2 to 10 (6), `shape` any/oblong/round (any), `corner` (true), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `kitchen` | A kitchen: units with a sink, a stove and a fridge along a wall, and a table where there is room for one | `seats` 0 to 8 (4), `fronts` any/light/wood/color (any), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `wood` any or a color (any), `paint` none or a color (none) |
| `living` | A living room: a sofa, a low table and seats; a large one also has a corner to read, to work or to eat | `seats` 2 to 9 (4), `corner` any/reading/desk/dining/none (any), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.7), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
| `study` | A study: a desk with light from a window, shelves, and a chair to read in | `desks` 1 to 3 (1), `middle` (false), `full` 0 to 1 (0.6), `tidy` 0 to 1 (0.6), `colors` any/earth/sea/berry/forest/plain (any), `paint` none or a color (none) |
