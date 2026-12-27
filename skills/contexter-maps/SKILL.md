---
name: contexter-maps
description: Write and edit interactive geographic maps (*.geojson) in Contexter with markers, routes, polygons, simplestyle properties, and automatic cached geocoding.
---

# Maps (`*.geojson`)

A map file is standard RFC 7946 GeoJSON (`FeatureCollection`) stored at
`/files/<name>.geojson`.

## Coordinates vs. address lookup (save tool calls)

GeoJSON coordinates are strictly **`[longitude, latitude]`** (east/west first,
north/south second — e.g. Berlin is `[13.405, 52.52]`).

You do **not** need a separate geocoding tool or web search just to place pins:

- If you already know exact coordinates, write a standard `Point` geometry:
  ```json
  {
    "type": "Feature",
    "geometry": { "type": "Point", "coordinates": [13.3777, 52.5163] },
    "properties": { "title": "Brandenburg Gate", "marker-color": "#2563eb" }
  }
  ```
- If you only know the place name or street address, write `"geometry": null`
  with `properties.address` — Contexter resolves and caches the coordinates on
  the server automatically without rewriting your file:
  ```json
  {
    "type": "Feature",
    "geometry": null,
    "properties": {
      "title": "Brandenburg Gate",
      "address": "Brandenburg Gate, Berlin, Germany",
      "description": "Start of the walking tour",
      "marker-color": "#2563eb"
    }
  }
  ```

Include city and country in `properties.address` so lookups are unambiguous.

## Supported geometries & styling (`simplestyle-spec`)

- **Markers**: `Point` (or `geometry: null` + `properties.address`) — style
  with `marker-color` (hex, e.g. `#e11d48`), `title`, `description`.
- **Routes / paths**: `LineString` (at least 2 `[lng, lat]` positions) — style
  with `stroke` (hex), `stroke-width` (number), `stroke-opacity` (`0..1`).
- **Areas / zones**: `Polygon` (closed ring of at least 4 positions where
  first == last) — style with `stroke`, `stroke-width`, `fill`, `fill-opacity`.
- **Several in one feature**: `MultiPoint`, `MultiLineString`, `MultiPolygon`
  (a list of the above's coordinates), styled the same.
- **Top-level metadata**: optional `"title"`, `"description"`, and
  `"basemap"` (`"auto" | "positron" | "dark" | "liberty" | "voyager" | "osm"`; Voyager only where the server has a CARTO key, else the light one) on the
  `FeatureCollection`.

## Check your work

Call `render` on `/files/<name>.geojson` after writing or editing a map. It
shows the projected layout, confirms geocoded bounds, and flags any
`UNRESOLVED` addresses so you can refine them or supply explicit coordinates.
Addresses under `NOT LOOKED UP yet` aren't wrong: render again (a map with
many of them is looked up in several goes).

- **Snapping routes to address-only pins**: to read the exact server-geocoded
  `[lng, lat]` coordinates of `geometry: null` features (e.g. so a `LineString`
  route passes cleanly through each pin), run:
  ```bash
  convert /files/<name>.geojson --to geojson -o - | jq '.features[] | {title: .properties.title, coords: .geometry.coordinates}'
  ```

## Other formats

`convert /files/<name>.geojson --to svg|geojson` (bash) writes the map next to
it with addresses located (`geojson` as `<name>-2.geojson`). KML, GPX, and CSV
can't be stored in the workspace: pass `-o /tmp/<name>.gpx` (or `-o -` to print
to stdout) with `--to kml|gpx|csv` (`convert FILE` lists the formats; GPX has
no areas and says what it left out).
