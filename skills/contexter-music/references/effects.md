<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Track effects and the shared room

Put up to eight effects on any track. They run in list order after the track's
drive and filters, before gain, pan, sidechain and sends. For example, cutting
bass before the compressor keeps low notes from pushing the whole part down.

```yaml
bpm: 104
bars: 4
room: plate
tracks:
  keys:
    pattern: "D4+F4+A4 - . C5 A4 . F4 E4 | G3+Bb3+D4 - . A4 G4 . E4 C4"
    effects:
      - eq: {low: -3, mid: 2, midHz: 1200, high: 1.5}
      - compressor: {threshold: -18, ratio: 4, attack: 0.01, release: 0.12}
      - chorus: 0.4
      - tremolo: {rate: "1/8", autopan: true, amount: {from: 0, to: 0.6}}
    gain: 0.38
    reverb: 0.36
  ebass:
    pattern: "D2 - A2 . C3 A2 F2 . | G1 - D2 . F2 G2 C2 ."
    effects: [{tape: 0.45}]
    reverb: 0.05
```

A number gives the `amount` from 0 (off) to 1 (full effect). A mapping takes
any subset of the settings below, including `amount`. Only `amount` also
takes a per-bar list or ramp, e.g. `phaser: {amount: [0, 0.3, 0.6, 0.8]}`.
To replace the whole list for a section, use
`include: [{keys: {effects: [{flanger: 0.35}]}}]`. Use `effects: []` to clear it.
An unknown effect or setting is an error.

| Effect | Default amount | Settings and uses |
| --- | --- | --- |
| `eq` | 1 | `low`, `mid`, `high` in dB (−18 to 18). Shelves at 180 and 3200 Hz, `midHz` 80–12000 (1000). Unspecified bands stay flat. With no band set, boosts low and high by 3 dB each. |
| `compressor` | 1 | Even out accents. `threshold` −60 to 0 dBFS (−18), `ratio` 1–20 (4), `attack` 0.0001–1 s (0.01), `release` 0.005–3 s (0.12). Automatic makeup gain. |
| `chorus` | 0.4 | Widen keys, clean guitar or a pad. `rate` 0.01–8 Hz (0.8), `depth` 0–1 (0.7). |
| `phaser` | 0.6 | Sweep two notches through a chord. Same controls as chorus, rate 0.4 Hz. |
| `flanger` | 0.5 | Short stereo delay with feedback for a sweeping lead or drum fill. Same controls as chorus, rate 0.25 Hz. |
| `tremolo` | 0.6 | Pulse the level or set `autopan: true` to move left and right. `rate` 0.01–30 Hz (4) or a note value for one cycle, including dotted and triplet values like `"1/4."` and `"1/8t"`. |
| `crush` | 0.75 | Lo-fi drums or synth. `bits` 2–16 (8, integer), `sampleRate` 500–48000 Hz (6000, previews approximate the roll-off above their own rate). |
| `tape` | 0.7 | Soft saturation with less top end. `drive` 0–1 (0.45), `wow` 0–1 (0.35) for slow pitch movement. |

Set `room` once at the top. Keep `room` for the default, use `small` for a
short reflection, `plate` for dense, bright percussion, `hall` for a longer
decay or `cathedral` for a long, dark tail. Set how much each track sends
with `reverb` (0–1). Leave rests at the end for a long decay. The CLI writes
the arranged length. A loop folds the tail into the start.
