<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Surfaces that draw themselves without a file

`"oak": {"from": "wood", "options": {"kind": "oak"}, "seed": 3}` in the house's
`materials`, then `"surface": "oak"`. The usual value is in brackets. The program of one,
to make another of it: `house pattern wood > my-wood.pattern.ts`.

| `from` | What it is | `options` |
| --- | --- | --- |
| `gravel` | Loose pebbles, each of its own size and shade, for a path, a drive or a bed | `color` (#b9b2a4), `grain` 0.008 to 0.06 (0.023) |
| `tiles` | Glazed wall and floor tiles in straight or offset rows or a honeycomb, with recessed joints | `layout` grid/offset/hexagon (grid), `color` (#498586), `grout` (#dedbd0), `width` 0.05 to 0.6 (0.15), `joint` 0.001 to 0.012 (0.003), `tone` 0 to 1 (0.35) |
| `wallpaper` | Printed wallpaper with flowering vines, scalloped fans or striped sprigs in three colors | `motif` vine/fan/stripe (vine), `paper` (#f1e4ce), `ink` (#37655d), `accent` (#ba553b), `width` 0.1 to 1.2 (0.48) |
| `wood` | Long grain and fine pores, from pale birch and knotty pine to dark walnut and ebony | `kind` oak/walnut/pine/birch/beech/cherry/mahogany/teak/ebony/weathered (oak), `knots` 0 to 1 (0), `scale` 0.5 to 3 (1) |
