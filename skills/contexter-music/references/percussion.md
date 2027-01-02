<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Drum kits and percussion

Set `kit` once for the song. Override it on any `kick`, `snare`, `hat`, `clap`,
`crash`, `ride`, `tom`, `rim` or `shaker` track, including in a section's
`include`. See [Rhythm](rhythm.md) for playing those drums with bass.

- `standard` is the default. Choose `acoustic` for a live kit, `jazz` for a
  high kick and light sticks, or `rock` for a heavy beater and longer crash.
- Try `808` for a long bass drum and metallic hats, `909` for a harder,
  shorter kick, `lofi` for a dark, damped kit or `cinematic` for low drums
  and long tails. Both numbers work unquoted.
- On `hat`, write `x` closed, `s` half-open, `o` open and `p` for the pedal.
  Try `"x [s x] p [o p]"`. A closed or pedal stroke cuts off openings on
  that track, even across a loop. Set a kit or use `s` or `p` to enable this.
  Muted sections and sections silenced by solo don't enable choking.
  A plain `x o` track without a kit keeps the original overlapping hits.
- On `snare`, `style: stick` is the default. With `style: brush`, write
  `x` to tap and `x - - -` to sweep for four steps. Try gain 0.35–0.5.

```yaml
bpm: 114
bars: 4
kit: jazz
swing: 0.33
tracks:
  kick: {pattern: "x . . . x . . x? | x . . x? . . x .", gain: 0.48}
  snare: {style: brush, pattern: "x - - - x - x [x? x] | x - x . x - - -", gain: 0.42}
  hat: {pattern: ". . p . . . p . | . . p . . s p [o x]", gain: 0.32}
  ride: {pattern: "x . x x x . x x | x . x x o . x x", gain: 0.24}
  rim: {kit: acoustic, pattern: ". . . . . . . . | . . . x . . . .", gain: 0.38}
  upright: {steps: 1, pattern: "D2 F2 A2 C3 | G2 B2 D3 Db3 | C3 G2 E2 D2 | A1 C2 E2 Db2", gain: 0.47}
```

## Extra percussion

These tracks play independently of the kit. Each unpitched instrument
has fixed strokes. `X` accents `x`, `O` accents `o`, and `?` softens either
lowercase stroke. For a single stroke, `o` is a lighter touch.

| Instrument | x / X | o / O | Use | Gain |
| --- | --- | --- | --- | --- |
| `conga` | muted slap | open | syncopated answers | 0.35–0.5 |
| `bongo` | high | low | quick fills | 0.3–0.45 |
| `cajon` | edge with wires | bass | acoustic backbeat | 0.4–0.55 |
| `djembe` | slap | bass | call and response | 0.35–0.5 |
| `tabla` | high ringing stroke | low bending stroke | alternating hand patterns | 0.35–0.5 |
| `cowbell` | strike | light strike | mark the pulse | 0.2–0.35 |
| `tambourine` | tap and jingle | lighter tap and jingle | double the backbeat | 0.2–0.35 |
| `triangle` | muted | open | a ringing pickup | 0.15–0.3 |
| `claves` | click | light click | a two-bar rhythm | 0.25–0.4 |
| `woodblock` | high | low | interlocking offbeats | 0.25–0.4 |
| `taiko` | deep | higher | ensemble hits | 0.4–0.6 |
| `gong` | strike | light strike | transitions, leave four seconds to decay | 0.25–0.4 |
| `sleighbells` | shake | light shake | moving eighths | 0.15–0.3 |
| `timpani` | A2 | lighter A2 | pitched accents and rolls | 0.35–0.5 |

Write `timpani` at sounding pitch, typically D2–C4. Hold with `-` for a
roll. A single step always gives one mallet strike. Try
`pattern: "D2 . A2 . D2 - - - | A2 - - - D2! . . ."`.
MIDI keeps the written note for a roll or sweep and uses nearby General
MIDI drum sounds when the instrument has no exact match.
