<!-- From the formhouse package; written by bun scripts/sync-house-guide.ts, don't edit by hand. -->

# What `house edit` takes

A list of changes, done together: all of them, or none when one is wrong.
- {"op": "set", "id": "front-door", "item": {"surface": "#2f6b45"}}: only the fields that change; null takes an optional one away. The id "house" has `name` and `building`, "scene" the light, the season and the ground.
- {"op": "add", "to": "objects", "item": {"type": "armchair", "place": {"room": "living", "against": "north"}}}: `to` is "objects", "zones", "roofs", "floors", "lines", "circuits" or "underlays", or the id of the thing it becomes a part of: a floor for a wall or a room ("kind": "wall" or "room" in the item), a wall for doors and windows, a roof for chimneys, skylights and solar panels. What is left out gets its usual value, also the id.
- {"op": "remove", "id": "sofa"}: a floor goes with all that is on it.
- Of an object `place` says in words where it goes, instead of `position`, `rotation` and `floor`.
- Lists of things with ids (walls, rooms, openings, objects) can't be set: add, set and remove what is in them. An `outline`, a `path` or `parts` are set as a whole.
- What belongs together follows: things on a table that is moved, cables, the roof and the stairs when a floor gets higher.
Guides that write programs mean the same: add("bed", {room: "study"}) is {"op": "add", "to": "objects", "item": {"type": "bed", "place": {"room": "study"}}}, a third argument is `to`; set("rug", {…}) is {"op": "set", "id": "rug", "item": {…}}; one program is one list.

In the other guides "one program" is one call of `house edit`, and `look({…})` is the
`render` tool (`view`, `from`, `focus`).
