<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# Designing a thing of parts (`"type": "custom"`)

Changes stand here as formhouse's own agent writes them, in programs:
`add(…)`, `set(…)`. As JSON for `house edit`: [edits.md](edits.md), last line.

Parts are in the piece's own frame, in metres: x right, y back, z up, the front towards -y, the origin in the middle on the floor.
- box, cylinder, cone, sphere, cushion (soft and bulging: upholstery, pillows): `size` [x, y, z], `at` = middle of the lower face, `rotate` [x, y, z] degrees. `round` = radius of a box's edges (on nearly every box), `top` = width at the top as a share (tapered legs under 1, flower pots over 1).
- turned: spun on a lathe, with `profile` [[width, height], ...] upwards, both 0 to 1: table legs, vases, candlesticks.
- tube: `path` [[x, y, z], ...] in the frame, a smooth curve through the points (`sharp`: straight pieces with bent corners, `closed`: a ring), `thick` = diameter or [width, height] of a strip, `top` = its share at the end. For every rod, leaning slat, curved leg, rocker, armrest, handle, basket rim: give both ends, never work out angles.
- outline: cut out of a board: `outline` [[x, z], ...] seen from the front, or [[x, y], ...] from above with `flat`; `thick`, `smooth` (curved through the corners), `holes` (a heart in the back), `round`, `at` moves it. For chair backs, brackets, aprons, table tops, shaped shelves.
- body: a smooth skin over `sections` [[z, width, depth], ...] or [z, width, depth, x, y], from the bottom up; `square` 0 round to 1 boxy, `hollow` = thickness of the wall when open at the top. For jugs, tubs, lampshades, bellies and heads of animals; lying: `rotate`: [90, 0, 0].
- text: `text`, `font` "plain"|"serif"|"hand", `size` [width, 0.01, height], `at`; reads from the front.
- piece: a finished thing from the catalog as a part: `piece`: "plant", `size`, `at`, `surface`, `accent`.
- All: `surface` (needed), `mirror` "x", "y" or "xy" makes the other side or all four, `glow` for light.
How a piece gets charming instead of three boxes:
- Think of the real thing first: its true size, what it is made of, the two or three details people know it by (Grandma's sewing table: turned legs, a drawer with a brass knob, the machine, a pincushion). A person sits on 0.45, works at 0.75; boards are 0.02 to 0.04 thick, legs 0.04 to 0.07, slats 0.015 to 0.025.
- Legs or feet, frame, body, edges, then handles and what lies on it: 8 to 40 parts. Parts touch or sink into each other, nothing floats; what sits on a face sticks out by at least 0.003.
- Two or three colors that go together, real materials, one lively accent.
add("custom", {name: "Grandma's sewing table", room: "living", against: "south", parts: [{shape:"turned",size:[0.06,0.06,0.66],at:[0.35,0.19,0],profile:[[0.4,0],[0.7,0.05],[0.45,0.1],[0.9,0.5],[0.5,0.72],[1,0.78],[1,1]],mirror:"xy",surface:"wood:#8a5a3c"},{shape:"box",size:[0.74,0.42,0.15],at:[0,0,0.58],round:0.01,surface:"wood:#8a5a3c"},{shape:"box",size:[0.9,0.52,0.03],at:[0,0,0.73],round:0.012,surface:"wood:#8a5a3c"},{shape:"box",size:[0.3,0.015,0.1],at:[0.17,-0.215,0.605],round:0.006,mirror:"x",surface:"wood:#a06f4a"},{shape:"sphere",size:[0.025,0.025,0.025],at:[0.17,-0.232,0.642],mirror:"x",surface:"#c9a35a"},{shape:"box",size:[0.4,0.17,0.05],at:[-0.08,0.05,0.76],round:0.012,surface:"#2b2a2c"},{shape:"box",size:[0.08,0.1,0.2],at:[0.07,0.05,0.81],round:0.025,surface:"#2b2a2c"},{shape:"box",size:[0.34,0.08,0.08],at:[-0.06,0.05,0.97],round:0.03,surface:"#2b2a2c"},{shape:"cylinder",size:[0.13,0.13,0.03],at:[0.11,0.05,0.965],rotate:[0,90,0],surface:"#c9a35a"},{shape:"cushion",size:[0.1,0.1,0.06],at:[0.32,-0.1,0.76],surface:"#c8475a"}]})
A piece from a file of its own: add("custom", {from: "armchair.prop.ts", options: {width: 0.9}, room: "living"}), its name as it would be written in the house file. `options`: those that differ from the file, set as a whole; its looks change by them, it has no `parts` and no `surface` here. Two of one file may differ in small things: with the same `seed` (2) they are alike. Without an ending `from` is a kind, for which a file is there or the `look` has one: armchair, bed, bench, books, chair, coffeetable, desk, dresser, floorlamp, nightstand, plant, rug, shelf, sofa, table, tablelamp, vase, wardrobe.
