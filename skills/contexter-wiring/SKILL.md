---
name: contexter-wiring
description: Write and edit wiring harnesses (*.wiring.yaml) in Contexter, YAML with connectors, cables and connection sets that Contexter draws as a wiring diagram with a bill of materials.
---

# Wiring harnesses (`*.wiring.yaml`)

A harness file is YAML at `/files/<name>.wiring.yaml` with these sections:

- `connectors`: each a designator (`J1`) with its pins: `pincount`, `pins`
  (ids, may be letters) and/or `pinlabels` (signal names), plus `type`,
  `subtype`, `color`, part data (`pn`, `manufacturer`, `mpn`, `supplier`,
  `spn`), `notes`. `style: simple` is a single contact (ferrule, splice, ring
  terminal). `loops: [[1, 2]]` shorts pins on the connector.
- `cables`: each with its wires: `wirecount`, `colors: [BK, RD, GNYE]`, or
  `wirecount` + `color_code` (`DIN`, `IEC`, `TEL`, `TELALT`, `T568A`, `T568B`,
  `BW`); `gauge` (`0.5` or `"0.5 mm2"` or `"20 AWG"`), `length` (`1.5` meters
  or `"6 ft"`), `shield: true`, `wirelabels`. `category: bundle` is loose
  single wires (part data may then be a list, one per wire).
- `connections`: a list of sets; each set is a chain that alternates
  connector and cable (or arrow): `- - X1: [1-3]` / `- W1: [1-3]` /
  `- X2: [GND, VCC, SIG]`. Pins by id, label or range (`1-4`, `4-1`); wires by
  number, label, color (`BK`) or `s` (the shield). Every item of a set selects
  the same number of pins or wires (the lanes).
- `additional_bom_items` (BOM-only parts), `metadata` (`title`, `pn`,
  `description`), `options` (`color_mode`, `mini_bom_mode`, …).

Colors are two-letter codes (`BK WH GY PK RD OG YE OL GN TQ LB BU VT BN BG IV
SL CU SN SR GD`, several for stripes: `GNYE`) or quoted hex (`"#ff8800"`).

Templates: `FER.` (a new unnamed copy of `FER`, one per lane when it has one
pin), `PLUG.P1` (a named copy, usable later as `P1`). Arrows between
connectors: `-->` joins pins (a terminal into a socket), `==>` mates two
connectors as a whole. A component only appears if a set uses it; `- [X9]`
shows one alone.

```yaml
metadata:
  title: Fan extension
connectors:
  J1: {type: JST XH, subtype: receptacle, pinlabels: [GND, +12V, TACH]}
  J2: {type: JST XH, subtype: header, pinlabels: [GND, +12V, TACH]}
cables:
  C1: {type: Fan lead, gauge: 22 AWG, length: 0.5, colors: [BK, YE, GN]}
connections:
  - - J1: [1-3]
    - C1: [1-3]
    - J2: [GND, +12V, TACH]
```

## Check your work

Call `render` on the file after every change: it returns the diagram, the bill
of materials as text and every problem with its line (errors stop the
diagram; fix them first). The editor shows the same diagram and BOM beside
the YAML; the BOM exports as CSV or as a table.
