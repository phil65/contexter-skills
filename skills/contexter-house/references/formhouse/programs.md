<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Programs for `house run`

```bash
house run /files/cabin.house.json <<'EOF'
const id = addRoom({beside: "room", side: "east", size: [3, 3], name: "Bedroom", from: "bedroom"})
return problems(id)
EOF
```

Places in words, types and surfaces: [things.md](things.md). For a picture, `render` the file afterwards.

A program is the body of a JavaScript function, 30 s at most. All of it or nothing: when it stops with an error, nothing is changed. `return` what you want to know.
Reading, in metres:
- house.objects, .rooms, .walls, .openings, .zones, .floors, .roofs, .lines: arrays; house.get(id); house.text(id?) the same as a short text ("outside", "furniture" too)
- Every thing has id, kind, name, and all but floors and lines x, y (its middle) and west, east, south, north (where it ends). Objects also: type, room, floor, faces, rotation, size [width, depth, height], lift (lower edge above the floor, of lamps too), top, stands (on what), rests (its boards), surface, accent. Openings: type, wall, at, width, height, sill, rooms. Rooms: outline, area, objects, surface (its floor), walls (their color). Walls: from, to, length, side.
Changing:
- set(id or [ids], fields), add(type, fields, to) returns the new id, remove(id or [ids])
- check(type or id, fields): what would be wrong with it there; [] = it fits. "chair" and a place is a new chair, {id: "chair"} the one that is there.
- Fields of objects: surface, accent, on (lamps, fires, the tv: true or false; null = with the time of day), name, size, rotation, lift, parts (custom), a place in words (see above) or at: [x, y]. null = back to the default.
- note (objects, rooms, zones, lines): to remember about it ("remember that …"); add to it.
- Doors and windows: add("window", {at, width, height, sill, panes, shutters}, wallId), at = metres from the wall's first point; also door (hinge), glassdoor, passage, garage. arch: height of a rounded top, within height (half the width: a half circle); round: radius of the corners (half of both = round). open: true or false for doors, also of a wardrobe. Rooms: walls, floor, name. Scene: set("scene", {time: day|evening|night, sun: {month: 1-12, hour: 0-24}, season: summer|autumn|winter, snowfall, ground}).
- Building (rooms: Guides): add("wall", {from, to, thickness, exterior}, floorId), add("room", {name, at: [x, y] in its walls or outline, floor, walls}, floorId), add("zone", {name, outline, surface}), add("gable" or hip, shed, flat, barrel, mansard, gambrel (steep, kink: pitch and height of its lower part), {rect: [west, south, east, north], eaves, pitch, overhang, lights}), add("chimney" or skylight, solar, {at}, roofId). A storey: add("floor", {name, height}) on top, a cellar with elevation: -2.3. A balcony or roof terrace: add("room", {…, open: true}, floorId), the wall to it stays an outer one with a glassdoor. A flat instead of a house: set("house", {building: {storey (0 = ground floor), storeys, rect: outer faces of the whole building}}), no roofs unless right under them; its front door is in the wall to a stairwell room. edit([{op: "set"|"add"|"remove", id, to, item}]) does several at once, when steps between aren't valid.
- Fuses, watts: return power(); later power(id) of a circuit or room.
Work out positions in the program, not in your head:
const windows = house.openings.filter((o) => o.type === "window" && o.rooms.includes("study"))
for (const w of windows) if (!check("plant", {under: w.id}).length) add("plant", {under: w.id, accent: "#c46a4a"})
const desk = house.get("desk")
set("rug", {at: [desk.x, desk.south - 1], size: [desk.size[0] + 0.6, 1.4, 0.02]})

For more than a line shows, read its guide first: `return guide("lines")` in a program.
- lines: For cables and pipes in the walls: other kinds, corners, through a floor, measured ones, drilling. A cable to a socket that is there: add("power", {stops: ["fusebox", "socket-2"], state: "planned"}), its way is laid by itself; say that an electrician has to lay it. Never say a wall is free of cables.
- patterns: For wallpaper, tiles, fabric or a sign as SVG: seams, sizes. Stripes: pattern("stripes", {svg: one tile with a viewBox, size: [width, height] in metres}), then "stripes" is a surface.
- shapes: For custom parts that are not plain: mouldings, crystals, animals, cloth, shells, spirals, big wheels, gears.
- cuts: For custom parts with cut-outs (sinks, niches, bowls), panelled doors, open cupboards.
- rooms: For new houses and rooms. growPlan(wishes), addRoom({beside: id, side: "east", size: [4, 3], from}), split(id, {side: "north", size: 3}), join(id, id), addStorey(), moveWall(id, metres).
- floor-plan: For rebuilding the house from a floor plan. Always read it before.
- joints: For custom parts that open: doors, drawers, lids.
- quantities: For m² to paint or lay, counts, kg: quantities().
- meant: For notes about what is meant to be so: a plant of your own in a hedge, a beam, a void, the parts of one building.
- underlay: For a plan or aerial picture to scale under a floor or the plot, to draw over.
- moves: For whether a thing fits through doors or up stairs: move().
- films: For films, tours, camera moves: film().
