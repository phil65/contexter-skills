<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# What shots, keys and things take

formhouse's own words. `{keys: […], blend: 1}` here is a YAML mapping in the file, written either way.

- shots: a list of shots, each a list of keys or {keys, …}. The camera flows through all keys of a shot without stopping; it starts and stops softly.
- A key = where the camera is + what it looks at + what is different then:
  - at: [x, y, z] (z above the ground: upstairs that is the floor's own height more), [x, y] or a room, door, zone or thing (its middle, at eye level there; height: metres above that floor for another). Or {focus: id, from: "south" | "south-west" | … | "above", distance, height}: as far away as fits (indoors it stays in the room). {eyes: id, focus: id}: from the place of one thing to another. A key may be just "kitchen-door" or [6, 2].
  - look: an id, "house", [x, y, z], a direction ("north") or "ahead" (where it flies; best on a way through rooms). Left out = as in the key before.
  - lens: millimetres (14 very wide, 20 for rooms, 35 for the house, 85 picks out a thing from afar); roll: degrees it leans.
  - seconds: to get here from the key before (left out = a calm pace); hold: it stays so long. say: a short sentence for the person in their language, on the way to here.
  - orbit: 120 instead of at = around what it looks at (or around: id) by so many degrees, counter-clockwise from above, -120 the other way; distance and height = where it ends up.
  - ease: how it goes from the key before to here: "linear", "in", "out", "in-out" (stops at both) or a cubic bezier [x1, y1, x2, y2]; only for an accent, without it it flows. path: "straight" = no curve.
- For the whole shot: {keys, ease: "linear" (is moving already and goes on moving: for cuts in full flight) | "in" | "out", seconds: all together, say, blend: 1.2 (melts out of the shot before) or fade: 1 (through black; without either a cut)}.
- things: [{what, …}], everything that changes, only in the film:
  - what: an id or list of ids, or {room, floor, type, kind: "object" | "wall" | "opening" | "room" | "roof" | "lamp"} (together = and): {room: "living"} = its furniture, "ground" = that whole floor, "main-roof". A wall takes its windows and pictures along, a table what stands on it.
  - when: shot: 2, after: 1.5 = seconds after that shot begins; or start: seconds of the film.
  - from: {…} = comes from this to how it is in the house; to: {…} = goes from how it is to this; or keys: [{…}, {…, seconds, hold, ease}, …] as many as you like, the first = how it begins. seconds: how long it takes (1), ease as above ([0.3, 1.5, 0.6, 1] goes a little too far and back: popping up). stagger: 0.1 = each begins so much after the one before, in the order of your list.
  - what can change: opacity 0 to 1 (walls, roofs, floors too), up: metres (or by: [x, y, z]), at: [x, y] and rotation (another place), turn: degrees, scale, color, on (lamps), open: 0 to 1 (doors; what: "wardrobe" opens all of it, "wardrobe/left door" one door or drawer).
  - what: "scene" with sun: {month, hour}, snowfall: 0 to 1, season: {what: "scene", keys: [{sun: {month: 6, hour: 15}}, {sun: {month: 6, hour: 22}, seconds: 10}]}. When it gets dark the lamps and windows light up by themselves. Without sun the film has the light of the house; with it only month and hour count, from the first second on, not the time of the house (evening is 18.3 to 19.2 in October, 21.3 to 22.5 in June).
- Through doors, openings and stairs the camera is free: a key in front of and one behind each door, in line with it, at 1.4 to 1.7 above the floor. Doors open by themselves when it comes, and shut behind it. Through a wall, roof or ceiling only while that is faded out: fade it out before, and in again behind the camera.
- Seen from above a floor needs what is over it gone: {what: ["main-roof"], to: {opacity: 0, up: 2}} (and the upper floor by its id).
- For the whole film: in: 1, out: 1.5 = seconds out of black at the beginning, into black at the end.
Told are: walls and things it goes through, over 2 m/s indoors, turning faster than a picture's width in 1.6 s, jerks, what it looks at but is hidden, changes nobody sees. Fast on purpose is fine; walls are not.
