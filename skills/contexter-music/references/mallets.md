# Mallets and bells

Write the pitch you want to hear. Use `pattern:`, stacks (`A3+E4`),
`chords:` or a Euclidean rhythm with `note:`. An accent (`!`) makes the
strike brighter and louder. A ghost note (`?`) softens it. Leave space
between low notes. They ring longer.

| Instrument | Suggested range | Use | Starting gain |
| --- | --- | --- | --- |
| `marimba` | C2–C7 | Low wooden ostinatos, rolled chords | 0.4–0.5 |
| `vibraphone` | F3–F6 | Jazz lines, sustained metal chords | 0.35–0.45 |
| `xylophone` | F4–C7 | Short, hard attacks for fast runs | 0.3–0.4 |
| `glockenspiel` | G5–C8 | High accents, double a melody an octave up | 0.2–0.35 |
| `celesta` | C4–C8 | Soft bell arpeggios, quiet chord answers | 0.35–0.45 |
| `tubularbells` | C4–G5 | Chimes on a downbeat or cadence | 0.25–0.4 |
| `kalimba` | C4–E6 | Thumb piano patterns with alternating notes | 0.35–0.45 |
| `handpan` | D3–A5 | Low center note with higher finger taps | 0.4–0.5 |
| `steeldrum` | C4–G6 | Syncopated melodies, offbeat chords | 0.35–0.45 |
| `musicbox` | C5–G7 | Repeating high plucked figures | 0.25–0.4 |
| `bowl` | C3–C5 | Strike a singing bowl once and let the beating die away | 0.25–0.4 |

- On `marimba`, `mallet: hit` plays once (default). Use `mallet: roll`
  and holds (`D4 - - -`) for about 12 strokes per second. For a measured
  rhythm, write each hit.
- On `vibraphone`, choose `motor: off` (default), `slow` (3 pulses per
  second) or `fast` (6). `pedal: true` lets notes ring to the next chord
  or the bar line, as on the piano; `[true, false]` sets it per bar.
- Hold `celesta`, `tubularbells` and `vibraphone` notes without pedal with
  `-` to delay the damper. The others ring through rests. Allow a bar
  at the end for long tails. Lower the gain to 0.2–0.3 for chords.
- Use WAV to keep the roll, pedal and motor. The 8 kHz file preview
  loses the highest notes above G7. Check them with `render`.

```yaml
title: After the rain
bpm: 104
bars: 4
room: plate
reverb: 0.18
tracks:
  marimba:
    pattern: "D3 A3 F4 A3 D4? A3 F4 E4 | Bb2 F3 D4 F3 A3? F3 D4 C4 | G2 D3 Bb3 D3 G3? D3 Bb3 A3 | D3 A3 D4 . . . . ."
    gain: 0.4
    pan: -0.22
  roll:
    instrument: marimba
    mallet: roll
    pattern: "D4+F4 - - - A3+D4 - - - | Bb3+D4 - - - D4+F4 - - -"
    fromBar: 2
    toBar: 3
    gain: 0.22
  vibraphone:
    motor: slow
    pedal: true
    pattern: "A4 - . C5 D5! - . A4? | F4 - . A4 C5 - D5 . | Bb4 - A4 . G4 - E4 . | D4+A4 - - - . . . ."
    gain: 0.43
    pan: 0.18
```
