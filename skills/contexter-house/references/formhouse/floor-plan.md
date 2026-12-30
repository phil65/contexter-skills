<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Building a house from a floor plan

Changes stand here as formhouse's own agent writes them, in programs:
`add(…)`, `set(…)`. They go to `house run` as they are ([programs.md](programs.md)); as JSON for
`house edit`: [edits.md](edits.md), last line.
The list in `edit([…])` is what `house edit` takes, as JSON.

1. Read it whole, then enlarge it until every measurement and label is read. Get the scale from a written measurement; up is north unless an arrow says otherwise. What can't be read, estimate from the scale and say so at the end.
2. Work it out before you edit: x and y in metres from the south-west corner. Walls are centre lines; walls that meet share the exact point, an inner wall ends on the centre line it runs into. Outer walls about 0.3 thick, inner 0.12. Measures on a plan run along the outer faces (the size of the whole house) or between the inner faces (a room's clear width, its area); centre lines lie half a wall thickness further in or out: 13.80 m outside with 0.30 walls is 13.50 between their centre lines, a room 4.79 m wide inside between walls of 0.30 and 0.12 is 4.79 + 0.15 + 0.06 = 5.00. Every room's `outline` runs along the centre lines, counter-clockwise, with no gaps between rooms; where walls are all around, `at: [x, y]`, a point in it, finds it (add the walls first). Doors 0.9 x 2.05, windows about 1.2 x 1.3 at sill 0.9 unless the plan says more.
3. One program (with `edit` for the whole list): remove the old walls, rooms and what doesn't fit any more, add walls and rooms to the floor, openings to the walls' ids, another floor to "floors", and set each roof's `rect` to the outer faces and `eaves` to the top of the walls. An opening with an arch has `arch`, a round window `round`. A wall and a room say their `kind`, everything else its `type`:
edit([
  {op: "add", to: "ground", item: {kind: "wall", id: "w-south", from: [0, 0], to: [5, 0], exterior: true}},
  {op: "add", to: "ground", item: {kind: "room", id: "living", name: "Living room", outline: [[0, 0], [5, 0], [5, 4], [0, 4]], floor: "parquet"}},
  {op: "add", to: "w-south", item: {type: "door", at: 1.2, width: 0.9}}, // at = metres along the wall
  {op: "add", to: "w-south", item: {type: "window", at: 3.4, width: 1.6, height: 1.3, sill: 0.9}},
  {op: "add", to: "roofs", item: {id: "roof", type: "hip", rect: [-0.15, -0.15, 5.15, 4.15], eaves: 2.75, pitch: 35}},
  {op: "add", to: "roof", item: {type: "skylight", position: [2.5, 1]}}, // position = [x, y]
  {op: "add", to: "ground", item: {type: "windingstairs", position: [4, 2.7], rotation: 0}},
])
Stairs open the floor above them by themselves: build them once, on the floor where they begin. Their size is the box they need, its height the way from floor to floor.
4. Look from "above" at each floor and from outside, compare with the plan room by room, correct. Then furnish what the plan shows.

## The plan itself under the floor

Here a picture is an SVG file of the workspace, named in the file's `materials`
(SKILL.md, "Pictures"). The user sees it in the editor; `render` doesn't draw it.

Laying a picture (a floor plan, a site plan, an aerial picture) to scale under a floor or on the plot, to draw over:
add("underlay", {surface: "photo-3k9f", picture: [1600, 1200], points: [[210, 980], [1390, 980]], onto: [[0, 0], [11.8, 0]]}, floorId)
- surface: the name of the picture (a photo or a pattern, not a color). Without floorId it lies on the plot.
- points: two points of the picture you know the place of, best far apart (two outer corners, the ends of a written measure), in pixels from the upper left corner, x to the right and y down; picture: its [width, height] in the same pixels. onto: where they are on our plan, [x, y] in metres. Size, position and rotation follow from that. A new plan: put the south-west corner at [0, 0].
- Or metres: 11.8 instead of onto, when only the distance is known: that gives the size. Or all by yourself: size: [width, height] in metres, position: [x, y] of its middle, rotation (0: its upper edge is north).
- opacity: 0.6. set(id, {…}) changes it, hidden: true puts it out of sight, remove(id) takes it away. house.underlays lists them.
- It shows on its floor, those on the plot also from above. look({view: floorId, from: "above", lines: true}) sees through the walls, to compare them with the plan; look({…, underlay: false}) leaves it out, underlay: true has those on the plot from every side.
- It is only an aid: draw walls and rooms over it, then hide it. No check and no printed plan knows it.
