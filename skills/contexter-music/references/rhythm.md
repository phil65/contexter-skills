<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Drums, basses and noise

Use `kick` for the low pulse, `snare` or a flammed `clap` for the backbeat,
and `hat` for subdivisions (`x` closed, `o` open). Use `bass` for resonant
synth lines and `sub` for a low sine. Both take `glide`.

```yaml
bpm: 120
bars: 4                 # two bars of build, then two bars of drop
tracks:
  crash:
    fromBar: 3
    pattern: "X . . . . . . . | . . . . . . . ."   # bar 1 of the drop
    gain: 0.3
  ride:
    pattern: "x x o x x x o x"   # x the ping, o the bell
    gain: 0.25
  toms:
    instrument: tom
    fromBar: 2
    toBar: 2
    steps: 4
    pattern: ". . . . . . . . D3 D3 B2 B2 G2 G2 E2 E2"   # a fill down the toms
    gain: 0.55
  snare:
    steps: 4
    pattern: ". . x? . x . . x? . x? . . x . x? ."   # ghosts between backbeats
    gain: 0.5
  bass:
    instrument: ebass
    steps: 4
    pattern: "E1 . E2? E1 . . G1 A1 . A1? . B1 . D2 . E2?"
    gain: 0.6
  riser:
    instrument: noise
    toBar: 2
    pattern: "x - - - - - - - | - - - - - - - -"   # one note, two bars
    highpass: {from: 200, to: 9000, curve: exponential}
    gain: {from: 0.05, to: 0.4, curve: exponential}
```

- **Ghost notes**: a trailing `?` plays a step at about a third of its
  level (`x?`, `o?`, `C3?`, `Am?`), the way `!` accents one. Ghost snares
  between the backbeats make funk and R&B grooves; ghost hats and shaker
  off-beats (`"x x? x x?"`) make a pulse breathe; on a bass or a guitar a
  ghost is also darker. Not both marks on one step (`X?`, `X!` are errors).
- **Cymbals**: a `crash` on the first beat of a drop, a new section or
  after a fill (once, not every bar; gain 0.25–0.35); a `ride` instead of
  hats for a jazzier or a bigger rock chorus (eighths, `o` for the bell on
  the off-beats).
- **Toms** for fills: a note per hit sets the pitch (`x` is A2), high to low
  (`D3 B2 G2 E2`) at the end of a phrase, often into a crash.
- **`rim` and `shaker`** for bossa, folk, Latin and quiet verses: a
  cross-stick instead of the snare (`rim` 0.35–0.45), a sixteenth shaker
  (`shaker` 0.25–0.35) instead of hats.
- **`ebass`** for live-band styles (funk, rock, pop, soul) where `bass` is
  the synth's: `style: finger` (default, round) or `pick` (brighter, for
  rock), `palmMute` for a muted thump, a little `drive` (0.2–0.4) for grit.
  Single notes in `pattern` (no `chords:`), written where they sound: a
  four-string bass's open E is `E1`, its range `E1`–`G3`. A note stops when
  the next starts. **`upright`** for jazz walking lines, bossa and folk
  (shorter notes, more body).
- On `ebass` and `upright`, try `pick` (0 at the bridge, 1 toward the
  neck), `palmMute` (0 open, 1 muted) and `humanize` (0 exact, 1 loose).
  See [Guitars](guitars.md) for the playing controls.
- **`noise`** holds `x` for the written duration. Use `color: white`
  (default) or `color: pink`. Try a riser into a drop (white, a `highpass` sweeping up and
  `gain` rising over the build) and impacts on the drop (`color: pink`, a
  short note, a low `cutoff`, lots of `reverb`).
- **`highpass`** on everything that isn't bass: 150–300 Hz on pads, keys and
  guitars takes the low mud out so the kick and the bass come through
  (`highpass: 200`); sweep it up (`{from: 150, to: 600}`) to thin a pad out
  before a drop.
