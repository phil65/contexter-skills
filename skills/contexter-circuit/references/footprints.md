<!-- From @tscircuit/footprinter 0.0.451 (MIT, Copyright (c) 2024 tscircuit Inc.), e0e7606056c96b5c; written by bun vendor:circuit, don't edit by hand. -->

# Footprint strings

## Strings that fit

Their pads reach as far as those of KiCad 9's footprint for the package. Prefer these. The short forms (`soic8`, `tssop20`, `qfn32_w5_h5`) are up to 1.6 mm narrower than the parts, and `w` means something else in each family (SOIC: all of it; QFN: all of it plus 0.2 mm; TSSOP: between the rows of pads). For any other package compare the reach that `render` lists ("Pads") with the datasheet's land pattern.

| Package | String | Pads | Reach (mm) |
| --- | --- | --- | --- |
| 1206 (3216 metric) | `1206` | 2 | 4.05 × 1.75 |
| 0402 (1005 metric) | `0402` | 2 | 1.56 × 0.64 |
| 0603 (1608 metric) | `0603` | 2 | 2.45 × 0.95 |
| 0805 (2012 metric) | `0805` | 2 | 2.85 × 1.4 |
| SOD-123 | `sod123` | 2 | 4.2 × 1.2 |
| SOD-323 | `sod323` | 2 | 2.7 × 0.45 |
| SMA | `sma` | 2 | 6.5 × 1.8 |
| SMB | `smb` | 2 | 6.8 × 2.3 |
| SOT-23 | `sot23` | 3 | 3.6 × 2.5 |
| SOT-23-5 | `sot23_5` | 5 | 3.6 × 2.5 |
| SOT-23-6 | `sot23_6` | 6 | 3.6 × 2.5 |
| SOT-223, tab is pin 4 | `sot223` | 4 | 8.3 × 6.1 |
| SOT-323 (SC-70) | `sot323` | 3 | 2.7 × 1.75 |
| SOIC-8, 3.9 mm body | `soic8_w6.9mm_pl1.95mm_p1.27mm` | 8 | 6.9 × 4.41 |
| SOIC-16, 3.9 mm body | `soic16_w6.9mm_pl1.95mm_p1.27mm` | 16 | 6.9 × 9.49 |
| TSSOP-14, 4.4 mm body | `tssop14_w4.25mm_pl1.475mm_pw0.4mm_p0.65mm` | 14 | 7.2 × 4.3 |
| TSSOP-16, 4.4 mm body | `tssop16_w4.25mm_pl1.475mm_pw0.4mm_p0.65mm` | 16 | 7.2 × 4.95 |
| TSSOP-20, 4.4 mm body | `tssop20_w4.25mm_pl1.475mm_pw0.4mm_p0.65mm` | 20 | 7.2 × 6.25 |
| MSOP-8, 3 mm body | `msop8_p0.65mm` | 8 | 5.96 × 2.35 |
| MSOP-10, 3 mm body | `msop10_p0.5mm` | 10 | 5.96 × 2.33 |
| QFN-16, 3 × 3 mm, 0.5 mm pitch | `qfn16_w3.95mm_h3.95mm_p0.5mm_pw0.25mm_pl0.875mm_thermalpad1.45mmx1.45mm` | 17 | 3.75 × 3.75 |
| QFN-32, 5 × 5 mm, 0.5 mm pitch | `qfn32_w5.95mm_h5.95mm_p0.5mm_pw0.25mm_pl0.875mm_thermalpad3.1mmx3.1mm` | 33 | 5.75 × 5.75 |
| QFN-56, 7 × 7 mm, 0.4 mm pitch | `qfn56_w7.95mm_h7.95mm_p0.4mm_pw0.2mm_pl0.875mm_thermalpad3.2mmx3.2mm` | 57 | 7.75 × 7.75 |
| LQFP/TQFP-32, 7 × 7 mm | `tqfp32_w7_h7_p0.8mm` | 32 | 9.75 × 9.75 |
| LQFP-48, 7 × 7 mm | `lqfp48_w7_h7_p0.5mm` | 48 | 9.8 × 9.8 |
| LQFP-64, 10 × 10 mm | `lqfp64_w10_h10_p0.5mm` | 64 | 12.8 × 12.8 |
| DIP-8, 0.3 inch | `dip8_w7.62mm` | 8 | 9.22 × 9.22 |
| 4 pins, 2.54 mm pitch | `pinrow4_p2.54mm` | 4 | 9.12 × 1.5 |
| JST PH, 2 pins | `jst2_p2mm_ph` | 2 | 3.2 × 1.75 |

## Families

Each with a pin count and modifiers after it:

axial, bga, breakoutheaders, cap, crystal, d2pak, dfn, diode, dip, do219ad, dpak, electrolytic, fpc, hc49, headermodule, jst, lcc, led, led2835, led5050, lga, lqfp, m2host, melf, micromelf, minimelf, mlp, mountedpcbmodule, ms012, ms013, msop, pad, pinrow, platedhole, potentiometer, pushbutton, qfn, qfp, quad, radial, res, rj45, sma, smb, smbf, smc, smdpads, smdpinheader, smdpushbutton, smdslideswitch, smf, smtpad, sod110, sod123, sod123f, sod123fl, sod123w, sod128, sod323, sod323f, sod323fl, sod323he, sod323w, sod523, sod723, sod80, sod882, sod882d, sod923, soic, solderjumper, son, sop8, sot, sot143, sot223, sot23, sot23w, sot25, sot323, sot343, sot363, sot457, sot563, sot723, sot886, sot89, sot963, ssop, stampboard, stampreceiver, to220, to220f, to252, to263, to92, to92l, to92s, tqfp, tssop, usba, usbcmidmount, usbmicro, vson, vssop, wson

Here are some example footprinter strings:

```
0402
0603
cap0402
res0805
soic8_p1.27mm
dip16
pinrow10
pinrow6_rows2_cols5_p2.54mm_py5.08mm_missing(3,4,8,9)
smdpinheader6
tssop20_p0.5mm
sot23
qfn24_w6_h6_p0.8mm_thermalpad_startingpin(topside,rightpin)_ccw
qfn64_thermalpad6.3mmx6.3mm_thermalvias4x4_thermalviapitch1mm_thermalviaid0.3048mm_thermalviaod0.6096mm
axial_p0.2in
do219ad
sod323he
```

## Footprinter Strings

A footprinter string is a string that maps to a set of builder calls.

```ts
import { fp } from "@tscircuit/footprinter"

fp.string("dip4_w7.62") // same as fp.dip(4).w(7.62)
fp.string("dip4_w7.62mm") // same as fp.dip(4).w(7.62)
fp.string("dip4_w0.3in") // same as fp.dip(4).w("0.3in")
```

### Pin 1 location

Every footprint accepts a `pin1location(side,alignment)` modifier that rotates
the complete footprint in 90-degree increments. The first argument selects the
side, while the second selects the position along that side:

```ts
fp.string("soic8_pin1location(leftside,top)")
fp.string("crystal_pin1location(topside,left)")

// Builder equivalent:
fp().crystal().pin1location("topside", "left")
```

Valid pairs are `leftside|rightside` with `top|bottom`, and
`topside|bottomside` with `left|right`. Rotation preserves pin ordering, so a
mirrored-only location is rejected with an error.

### Diode polarity pins

Diode footprints assume pin 1 is the anode and pin 2 is the cathode by default.
Use `anodepin1` to record that default explicitly, or `cathodepin1` for parts
whose package numbering assigns the cathode to pin 1. These modifiers orient
the fabrication-note diode symbol and polarity labels. On `led` footprints
they also place the silkscreen bar on the cathode side. Pad numbering stays the
same.

```ts
fp.string("sod123w_p3.4mm_pw0.95mm_cathodepin1")
fp.string("sod123w_p3.4mm_pw0.95mm_anodepin1")

// Builder equivalent:
fp().sod123w().p("3.4mm").pw("0.95mm").cathodepin(1)
fp().sod123w().p("3.4mm").pw("0.95mm").anodepin(1)
```

### Explicit two-pad package identity

Two rectangular pads alone do not identify the component package. Use a named
standard-family footprint when downstream tools such as a 3D renderer need an
unambiguous package identity:

```ts
fp.string("do219ad")
fp.string("sod323he")
fp.string("dfn2_w1.6mm_pl0.6mm_pw0.6mm")
```

`do-219ad` and `sod-323he` are accepted aliases and normalize to the canonical
names above. DO-219AD and SOD-323HE assign pin 1 to the cathode at negative X
and pin 2 to the anode at positive X. Their land-pattern parameters (`p`, `pw`,
and `ph`) are independent from their validated mechanical parameters such as
`bodylength`, `bodywidth`, and `bodyheight`. A generic `smdpads2` footprint
remains generic and never selects one of these packages by pad dimensions.

### Rounded pads

Every footprint accepts a `rounded${radius}` modifier that applies the requested
corner radius to all rectangular copper pads. The radius is clamped to half of
each pad's smaller dimension:

```ts
fp.string("soic8_rounded0.2mm")

// Builder equivalent:
fp().soic(8).rounded("0.2mm")
```

Circular, pill-shaped, and polygonal pads keep their original geometry.

### Sparse pin grids

`pinrow` can represent relay and connector layouts that omit positions from a
regular grid. `p` controls the column pitch, `py` controls the row pitch, and
`missing(...)` uses row-major nominal positions:

```ts
fp.string(
  "pinrow6_rows2_cols5_p2.54mm_py5.08mm_missing(3,4,8,9)_nosquareplating",
)
```

### BGA pin numbering

Use `pinnumbering(...)` to select a naming convention for every populated BGA
ball without changing the pad geometry:

```ts
fp.string("bga6_grid3x2_pinnumbering(columnmajor)")
fp().bga(6).grid("3x2").pinnumbering("columnmajor")
```

| Convention | Output hints | Traversal |
| --- | --- | --- |
| `rowmajor` | Numeric ID and ball coordinate | A1, A2, A3, then B1, B2, B3 |
| `columnmajor` | Numeric ID and ball coordinate | A1, B1, then A2, B2, then A3, B3 |
| `ballcoords` | Ball coordinate only | No synthetic numeric ID |

Explicit conventions use BGA row letters `ABCDEFGHJKLMNPRTUVWY`, followed by
`AA`, `AB`, and so on. They omit I, O, Q, S, X, and Z. Check this alphabet against
the exact package's pin diagram. Omitting `pinnumbering` preserves the legacy
row-major numbers and plain A–Z row alphabet, extended to AA after Z.

Numeric IDs start at 1 and skip missing balls. Coordinate arguments to
`missing(...)` use the selected row alphabet; numeric arguments always refer to
nominal row-major grid positions before omissions, regardless of the numbering
convention. Naming is relative to `tlorigin`, `blorigin`, `trorigin`, or
`brorigin`; these options determine which physical corner holds A1. Explicit
conventions align the corner marker with that labeled A1 corner; omitted options
preserve the legacy marker placement.
`pin1location(...)` can rotate numeric modes afterward. Since `ballcoords` has
no numeric pin 1, use the BGA origin options to orient coordinate-only footprints.

For example, a 25×25 layout with A1 absent and column-major component IDs can
be expressed as:

```ts
fp.string(
  "bga624_grid25x25_p0.8_pad0.4_missing(A1)_blorigin_pinnumbering(columnmajor)",
)
// B1 → 1, C1 → 2, J1 → 8, AA1 → 20, A2 → 25, AE25 → 624
```

## Generation Defaults

- Pins are CCW starting at the top left
- Y is upward-positive, X is rightward-positive

## Slop

Slop is a "sloppy" definition, it really doesn't have enough
information to draw a footprint, i.e. it's missing critical dimensions.

footprinter is extremely tolerant to Slop, because it's useful
when you're iterating incrementally towards a fully constrained
design, or when you're using footprinter strings as an output format
for an AI.

Generally when footprinter is interpreting a sloppy definition, it will use
industry best practices or otherwise "reasonable" defaults. In theory, upgrading
footprinter could cause the defaults to change, which is why sloppy definitions
are generally not desirable.

An example of a sloppy definition is `bga64`. It's very underconstrained and
unlikely to be correct (what's the pitch? pad size?). tscircuit strict mode
or a linter will eventually error if it sees these.
