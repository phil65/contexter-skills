<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Keys and synths

Use `keys` for electric piano chords. Give `pad` time to swell under them.
For a melody, `lead` sustains with vibrato. Use `pluck` for a short attack
or write a repeating arpeggio on `arp`. Both play the pitches you write.
On `lead`, `pluck` and `arp`, use `~` for slides and `^2v` for a bend that
comes back down. For synth bass, see [Drums, basses and noise](rhythm.md).

```yaml
bpm: 104
bars: 2
tracks:
  keys:
    chords: "Dm7 - - - | G7 - - -"
    gain: 0.4
  pad:
    pattern: "F3+A3 - - - - - - - | F3+B3 - - - - - - -"
    gain: 0.2
    cutoff: {from: 500, to: 2400}
  arp:
    pattern: "D5 A4 C5 F5 D5 A4 C5 F5 | D5 B4 D5 F5 G5 F5 D5 B4"
    gain: 0.25
    delay: 0.15
```
