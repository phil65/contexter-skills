<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Timing

## Tempo and meter

`beatsPerBar` counts quarter notes (1–12, default 4). Set it and `bpm`
on the song or on a section. A bar line in a pattern is just a reading aid.
Count six eighth notes for a three-beat bar.

```yaml
bpm: 120
tracks:
  kick: {steps: 1, pattern: x}
  keys: {pattern: "D4 F4 A4 C5 A4 F4"}
sections:
  lift:
    beatsPerBar: 3
    bars: 2
    bpm: {from: 84, to: 120}
    include: [kick, keys]
  land:
    bars: 2
    include:
      - kick
      - keys: {pattern: "D4 - F4 A4 C5 - A4 F4"}
```

Use a number (30–300) for a steady tempo. To slow down, try
`bpm: {from: 120, to: 72, bars: 1.5, curve: exponential}`. The default
`linear` curve changes BPM by the same amount each bar. `exponential`
changes it by the same ratio. After `bars` the tempo holds. Omit `bars`
to fill the section or, at the top level, the whole arrangement.

A section with its own tempo starts it afresh on each repeat. Other sections
follow the song tempo where they fall in the arrangement. Automation follows
the bars. `delayTime` stays fixed at the opening tempo.

## Feel

Keep the kick steady. Bring the hat forward and let the snare fall a
little late. Use less variation on a lead that doubles another line.

```yaml
bpm: 104
tracks:
  kick: {pattern: "X . . . x . . ."}
  hat: {pattern: "x x? x x? x x? o x?", nudge: -8, humanize: 0.6}
  snare: {pattern: ". . x . . . X .", nudge: 12, humanize: 0.35}
```

Every track takes `nudge` (−50 to 50 milliseconds). A negative start
lands at zero. `humanize` (0–1) varies time and level the same way on
every play. At 1, allow up to 4 ms and 8% on most instruments. A stack
moves together. Guitars, `ebass` and `upright` have their own string
variations and default to 0.5. Other instruments default to 0.
An early or late note still follows the solo settings of its written bar.

## Shape a held note

Write `C4<` to swell from soft to full, `C4>` to fade back to soft.
The mark covers the whole step including holds. It works in `pattern:`
on brass, woodwinds, bowed strings (except pizzicato), `strings`, `lead`,
`pad`, `synth`, `voice`, `choir` and the blown world instruments (see their
guides). Choose arco or tremolo for a long bow. A stack moves as one.
Use one shape per step. Combine it with other marks in any order.

```yaml
bars: 2
tracks:
  horn:
    steps: 1
    pattern: C4< - - D4~ | E4!> - - .
  pad:
    steps: 1
    pattern: "C3+G3< - - - | C3+G3> - - -"
```

For a longer rise and fall on a single pitch, join the halves with a
slide on an instrument that takes one, as in `"C4~< - - - C4> - - -"`.
