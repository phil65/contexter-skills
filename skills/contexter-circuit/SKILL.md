---
name: contexter-circuit
description: >-
  Design and edit circuit boards (*.circuit.tsx) in Contexter: tscircuit code
  with parts, footprints and connections that is routed to a PCB, with
  schematic, bill of materials and Gerber files for a board house. Use when
  creating or changing a circuit, schematic or PCB.
---

# Circuit boards (`*.circuit.tsx`)

A board is one file, `/files/<name>.circuit.tsx`: TSX whose default export
returns a `<board>` with its parts and traces (tscircuit). You place the
parts and say what's connected; the router draws the copper. The editor
shows board, schematic and parts beside the code.

Elements need no import, and nothing can be imported: no packages, no
other files, no network, no `Date`. Your own components, loops and
constants in the file are fine. There is no `tsci` here: check with
`render`.

## How to work

1. **Get the facts first.** For each chip: pin numbers with their names,
   supply range, required outside parts (decoupling, pull-ups, boot pins),
   package with its measures. From the datasheet or the user, not from
   memory; say which ones you couldn't check.
2. **Write parts and connections**, then place them: connectors at the edge
   they face, decoupling next to its chip's pins, the rest near what it's
   connected to.
3. **`render` after every change.** It returns the board, the schematic, the
   parts, and every finding with its line. Fix errors in order: while parts
   overlap or stick out, nothing is routed at all. Look at both pictures too:
   text on pads, a connector facing inwards, a part on the wrong side.
4. **Say what isn't checked** (below) when you hand the board over.

## What the checks don't cover

They find overlapping parts, copper that's too close, connections without
copper, pins and parts that don't exist, parts over the edge. They do
**not** know whether the circuit works. Nobody tells you about

- an LED or diode the wrong way round, an LED without a resistor,
- a wrong value, voltage or pin number, a missing pull-up or capacitor,
- a footprint that doesn't match the part you'll buy (too narrow, or its
  pads in another order),
- traces too thin for their current, heat, antennas, USB impedance, noise.

So go through the schematic yourself, pin by pin, against the datasheets.
A board without findings is a routed board, not a proven circuit: never
call it finished or safe. Mains voltage, battery charging and anything a
person's safety hangs on need an engineer: say so.

## Example

```tsx
export default () => (
  <board
    width="30mm"
    height="20mm"
    minTraceWidth="0.2mm"
    minTraceToPadEdgeClearance="0.2mm"
    minViaHoleDiameter="0.3mm"
    minViaPadDiameter="0.6mm"
  >
    <pinheader
      name="J1" pinCount={3} footprint="pinrow3_p2.54mm"
      pinLabels={["VIN", "GND", "V3_3"]}
      pcbX={-12} pcbRotation={90} schX={-4}
      connections={{ VIN: "net.VIN", GND: "net.GND", V3_3: "net.V3_3" }}
    />
    <chip
      name="U1" footprint="sot23_5" manufacturerPartNumber="AP2112K-3.3TRG1"
      pinLabels={{ pin1: "VIN", pin2: "GND", pin3: "EN", pin4: "NC", pin5: "VOUT" }}
      pinAttributes={{ VIN: { mustBeConnected: true }, EN: { mustBeConnected: true } }}
      noConnect={["NC"]}
      pcbX={0} pcbY={0} schX={0} schY={0}
      connections={{ VIN: "net.VIN", EN: "net.VIN", GND: "net.GND", VOUT: "net.V3_3" }}
    />
    <capacitor
      name="C1" capacitance="1uF" footprint="0603" pcbX={-5} pcbY={1} pcbRotation={-90}
      schX={-2} schY={-1} schRotation={-90}
      connections={{ pin1: "net.VIN", pin2: "net.GND" }}
    />
    <capacitor
      name="C2" capacitance="1uF" footprint="0603" pcbX={5} pcbY={1} pcbRotation={-90}
      schX={2} schY={-1} schRotation={-90}
      connections={{ pin1: "net.V3_3", pin2: "net.GND" }}
    />
    <copperpour connectsTo="net.GND" layer="bottom" />
    <silkscreentext text="3.3 V" pcbX={8} pcbY={-7} fontSize="1.2mm" />
  </board>
);
```

## Rules that save rounds

- **Coordinates**: `pcbX`/`pcbY` in mm from the board's center, x right, y
  up, `pcbRotation` counterclockwise. `layer="bottom"` puts a part below.
  `schX`/`schY` place it in the schematic, about 1 unit per small part.
- **Set the board's limits** as in the example, all four. tscircuit's defaults
  (0.1 mm gaps, 0.2 mm via drills) are more than cheap boards allow; 0.2 mm
  traces and gaps and 0.3/0.6 mm vias are fine nearly everywhere. The gap
  goes on the `<board>`: `minTraceClearance` on a `<net>` does nothing here.
- **Supply traces**: `<trace from="J1.VBUS1" to="net.VBUS" thickness="0.5mm" />`
  or `<net name="VBUS" nominalTraceWidth="0.5mm" />`; ground as a
  `<copperpour>` on the bottom.
- **Connections**: `net.NAME` for what several parts share,
  `connections={{ pin: "net.X" }}` on a part or `<trace from="U1.OUT"
  to="R1.pin1" />` for one. Pins by number (`pin1`) or label. `noConnect`
  for pins left open on purpose; `pinAttributes` with `mustBeConnected`
  makes a forgotten one an error.
- **Decoupling capacitors** go to the nets (`net.V3_3`, `net.GND`). Wired
  straight to a chip's pin, tscircuit wants at most 1 mm between them and
  else routes nothing.
- **USB-C**: `<connector standard="usb_c" />` without a footprint is a common
  16-pin receptacle (HRO TYPE-C-31-M-12): pins `VBUS1`, `VBUS2`, `GND1`,
  `GND2`, `CC1`, `CC2`, `DP1`, `DP2`, `DM1`, `DM2`, `SBU1`, `SBU2`. A device
  needs 5.1k from CC1 to ground and another from CC2. It opens towards -y;
  its opening is flush with the edge when its center is 3.65 mm inside:
  `pcbRotation={-90}` for the left edge, `90` for the right, `180` for the
  top.
- **Footprints**: take the string from the table of
  [footprints.md](references/footprints.md). Small parts are fine as they are
  (`0603`, `sot23_5`), but the short forms of ICs are **too narrow to
  solder** (`soic8`, `tssop20`, `qfn32_w5_h5`): SOIC-8 is
  `soic8_w6.9mm_pl1.95mm_p1.27mm`. For a package that isn't in the table
  give every measure and compare the reach in `render`'s list of parts
  ("Pads") with the datasheet's land pattern. No string fits: draw the pads
  with `<footprint>`. No KiCad, JLCPCB or web footprints.
- **LEDs and diodes**: pin 1 is the anode here, while many footprints and
  datasheets count from the cathode. Use the names (`D1.anode`). What's
  printed misleads too: an LED's bracket is at the anode (most boards mark the
  cathode), a diode like `sod123` has no mark at all. Print a `K` beside the
  cathode with `<silkscreentext>`, and tell the user to check the polarity in
  the assembly preview.
- **Groups**: `<group>` with `pcbX`/`pcbY` moves its parts together; without
  them tscircuit packs the parts itself and ignores their coordinates.
- **It won't route?** More room between the parts first, then parts turned
  so that connections don't cross, then `<board layers={4}>`. Above 50
  connections it needs `<board routeRemaining={true}>`. Builds are stopped
  after 45 seconds; boards beyond some 60 nets are too much for here.
- Never `drcChecksDisabled` or `placementDrcChecksDisabled`: they hide
  errors, not solve them.
- **Parts to order**: `manufacturerPartNumber`, and
  `supplierPartNumbers={{ jlcpcb: ["C51118"] }}` if you know it for sure.
  Don't invent numbers.

## An enclosure for the board

`convert lamp.circuit.tsx --to step` (in bash) writes `lamp.step` beside it:
the bare board with outline, holes and cutouts, and a block per part, named
like it. Origin as in the file (the board's center, x right, y up); the
board's underside is z = 0. Boards with errors aren't converted.

- **Heights are guesses**: neither the file nor a footprint knows them, so
  parts get usual ones, listed in the answer. Give the real ones from the
  datasheets, at least for connectors, tall parts and what touches the lid:
  `--heights J1=8.5,U1=3.1` (above the board, mm; 0 leaves a part out). Say
  which ones you couldn't look up.
- In a CAD recipe `{ "op": "importStep", "id": "pcb", "asset": "lamp.step" }`
  is the bare board; add `"bodyName": "J1"` for one part, `"combine": true`
  for all of it as one body, e.g. to check that nothing touches the walls.
- After a change of the board convert again with `-o lamp.step`: the file
  doesn't follow by itself.

## References

- [elements.md](references/elements.md): the props of every element, from
  tscircuit. Look one up rather than guessing: an unknown prop does nothing.
- [footprints.md](references/footprints.md): footprint strings that fit
  common packages, all families and modifiers.

## Export

The editor's Export menu has the files for a board house (a zip with the
Gerbers, bill of materials, part positions and a list of what to check
first), only while there are no errors; also the bill of materials as CSV or
as a table, both pictures as SVG and the board as a STEP model. Of these you
can only make the STEP (above), and you can't order: tell the user where the
rest is.
