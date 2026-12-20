---
name: contexter-music
description: Write and edit music compositions (*.music.yaml) in Contexter — declarative YAML tracks using MusicTheoryJS chord progressions, voice leading, Euclidean rhythms, bracketed subdivisions, automation ramps, sidechain ducking and drive, synthesized deterministically to stereo WAV and MIDI; render checks loudness and a bar range.
---

# Music compositions (`*.music.yaml`)

A music file is YAML at `/files/<name>.music.yaml`. Contexter parses it with
exact source spans (so active notes and chords highlight live in the editor
during playback), expands chords and Euclidean rhythms via `MusicTheoryJS`,
synthesizes deterministic 48 kHz stereo audio in-process, and exports WAV and
Standard MIDI (`.mid`).

## Structure

```yaml
title: Midnight Pulse
bpm: 112               # 30..300 (default 120)
key: Am                # Optional: "C", "Am", "F#m", "Bb major", "D minor" (needed for Roman numerals)
beatsPerBar: 4         # 1..12 (default 4)
bars: 4                # 1..64 (default 4; max 300 s total)
swing: 0.12            # 0..0.5 (off-beat eighths, or 16ths at steps >= 4, slightly late)
reverb: 0.25           # 0..1 default Schroeder stereo reverb send
delay: 0.12            # 0..1 default tempo-synced ping-pong delay send
delayTime: "3/16"      # the delay's time as a note value: "1/8", "1/4." (dotted), "1/8t" (triplet); default "3/16"
delayFeedback: 0.36    # 0..0.9 (more: more repeats)

tracks:
  pad:
    instrument: pad
    chords: "i - - - | VI - - - | III - - - | VII - - -"
    voiceLeading: true   # smooth minimal-motion voicings (default true)
    voices: 4            # 2..6 (default 4)
    gain: 0.36           # 0..2 (default 0.6)
    pan: -0.15           # -1 (left) .. +1 (right)
    reverb: 0.45

  bass:
    instrument: bass
    steps: 1
    pattern: "A2 - . A2 | F2 - . F2 | C3 - . C3 | G2 - . G2"
    gain: 0.56

  kick:
    instrument: kick
    euclidean: [16, 5]   # [steps, pulses] or [steps, pulses, rotation]
    gain: 0.68

  snare:
    instrument: snare
    pattern: ". . x . | . . x ."
    gain: 0.45

  hat:
    instrument: hat
    pattern: "x [x x] x o | x . x [x o]"
    gain: 0.3

  keys:
    instrument: keys
    pattern: "A4 [C5 E5] . G5 | E5 . [D5 C5] ."
    gain: 0.46
    pan: 0.22
    delay: 0.28
```

## Instruments

- **Percussion**: `kick` (808-style punchy kick), `snare` (crisp snare),
  `hat` (`x` closed / `o` open hi-hat), `clap` (flammed handclap)
- **Bass**: `bass` (warm resonant analog bass), `sub` (clean sub-bass sine)
- **Harmony & Melody**: `keys` (warm Rhodes-like electric piano), `pad`
  (detuned breathing stereo pad), `lead` (vibrato saw lead), `pluck` (warm
  plucked synth), `arp` (crisp short arpeggiator synth)

Track options: `instrument` (optional if track name matches an instrument),
`gain` (`0`–`2`), `pan` (`-1`–`1`), `octave` (`-3`–`3`), `cutoff` (`100`–`20000`
Hz lowpass filter), `resonance` (`0`–`1`, the filter's peak at the cutoff;
needs `cutoff`), `drive` (`0`–`1`, saturation: grit and density), `reverb`
(`0`–`1`), `delay` (`0`–`1`), `sidechain` (below), `swing` (`0`–`0.5`),
`steps` (`1`–`8` steps per beat; defaults: `1` for `chords`, `4` for
`euclidean`, `2` for `pattern`), `fromBar` / `toBar` (1-based inclusive bar
range for track entry/exit), `mute`, `solo`.

## Automation, sidechain and drive

`gain`, `pan`, `cutoff`, `resonance`, `drive`, `reverb` and `delay` can move
over the track's window (its `fromBar`..`toBar`, or the section it's in):

- **A list**, one value per bar, the last one held: `gain: [0.2, 0.3, 0.45, 0.6]`.
- **A ramp** from the window's start over `bars` (default: the whole
  window), then held: `cutoff: {from: 300, to: 8000, bars: 8, curve: exponential}`.
  Use `exponential` for cutoff sweeps and fades (it sounds even), `linear`
  (default) for pan and sends.

```yaml
sections:
  build:                       # 8 bars of tension
    bars: 8
    tracks:
      pad:
        chords: "i - - - | VI - - -"
        cutoff: {from: 300, to: 6000, curve: exponential}
        resonance: 0.5
        reverb: {from: 0.3, to: 0.7}
      hat:
        pattern: "x x x x x x x x"
        gain: [0.1, 0.12, 0.15, 0.18, 0.22, 0.26, 0.3, 0.35]
  drop:
    bars: 8
    tracks:
      kick:
        pattern: "x . x . x . x ."
        gain: 0.7
      pad:
        chords: "i - - - | VI - - -"
        cutoff: 9000
        sidechain: {source: kick, amount: 0.6, release: 0.18}
      bass:
        pattern: "A2 A2 . A2 | F2 F2 . F2"
        drive: 0.35
        sidechain: kick
```

- **Build-ups**: ramp a pad's or lead's `cutoff` up (exponential, with some
  `resonance`), raise hats' `gain` bar by bar, open the `reverb` send; then
  cut back to a dry, full drop.
- **Drops**: `sidechain` the pads and the bass from the kick (`amount`
  0.4–0.7, `release` 0.1–0.25 s): they duck on each kick and swell back, the
  pumping of dance music, and the kick cuts through. `sidechain: kick` is
  `amount: 0.5, release: 0.15`. The duck follows the kick's notes, not its
  sound: a kick with `gain: 0` ducks without being heard.
- **Drive** thickens a bass or a lead (0.2–0.5) without raising its peak
  much; with a `cutoff` after it, it stays warm instead of harsh.
- `delayTime` sets the echo's rhythm for the whole song (`"1/8"` busy,
  `"3/16"` the dotted default, `"1/4"` spacious), `delayFeedback` how long
  it repeats.

## Song structure (`fromBar`/`toBar` or `sections:` + `arrangement:`)

- **Track entry/exit** on a single-section file: set `fromBar` and/or `toBar`
  (1-based inclusive, e.g. `fromBar: 3` so drums enter on Bar 3).
- **Multi-section arrangements**: define named blocks under `sections:` (each
  with `bars` and `tracks:` — and optional `include: [hat, bass]` referencing
  reusable definitions from top-level `tracks:`) and order or repeat them with
  `arrangement: [intro, drop, outro]`.

```yaml
bpm: 112
key: Am
tracks:
  hat:
    pattern: "x [x x] x o"
    gain: 0.3
sections:
  intro:
    bars: 2
    tracks:
      pad:
        chords: "i - - - | VI - - -"
        gain: 0.32
  drop:
    bars: 4
    include: [hat]
    tracks:
      pad:
        chords: "i - - - | VI - - - | III - - - | VII - - -"
        gain: 0.38
      kick:
        euclidean: [16, 5]
arrangement: [intro, drop, intro]
```

## Using in animations (`.anim.html`)

Any `.anim.html` can pull a `.music.yaml` file as its soundtrack with
`<audio data-src="theme.music.yaml" data-start="0" data-duration="8" data-gain="0.7"></audio>` —
it plays in the animation editor, `render`, and exported MP4s identically.

## Three ways to author a track (pick one per track)

1. **`chords:`** — chord progressions powered by `MusicTheoryJS`:
   - Roman numerals in `key` (`i`, `iv7`, `V7`, `VI`, `bVII`, `Imaj7`) or
     chord symbols (`Am7`, `Fmaj7`, `Cmaj7`, `G7`).
   - Supports `.` rest, `-` sustain, `|` barlines, `[...]` subdivisions, and
     trailing `!` accent.
   - `voiceLeading: true` (default) uses `voiceProgression` to avoid jarring
     octave jumps and parallel fifths.
2. **`pattern:`** — step sequencer with bracketed subdivisions:
   - `.` / `_` rest; `-` / `~` tie/sustain previous note (after a rest it
     stays a rest); `|` barline.
   - `x` / `X` hit / accented hit; `o` / `O` open hit (open hi-hat on `hat`).
   - Notes (`C4`, `F#3`, `Bb2`), explicit stacks (`A3+C4+E4`), or named chords
     (`Am7`, `Cmaj7`). Trailing `!` accents the step. A token that reads as a
     pitch is one: in a pattern `G7` is the note G7, write `Gdom7` for the
     chord (or put progressions in `chords:`, where `G7` is the chord).
   - `[a b]` or `[a b c]` splits one step evenly into sub-steps (e.g.
     `[C5 E5]` or `[x x]`).
3. **`euclidean: [steps, pulses, rotation?]`** — Bjorklund Euclidean rhythms
   (e.g. `[8, 3]` tresillo, `[16, 5]` bossa clave, `[16, 7, 1]` rotated
   groove). Optional `note: "A2"` sets pitch on melodic instruments.

A pattern loops at its own length (see Time, below): make it a whole number
of bars unless you want a polyrhythm.

## Time, loops and live changes

- **Length of a pattern**: tokens × `1/steps` beats. Make it a whole number of
  bars: in 4/4 that's 4 chords per bar at the `chords` default (`steps: 1`), 8
  tokens per bar for a `pattern` (`steps: 2`), 16 at `steps: 4`. `|` is only
  for reading; it neither pads nor cuts, so `"x x x | x x x"` is a 6-step loop,
  not two bars. A pattern restarts at its track's `fromBar` and at every
  section start.
- **The user may be listening while you edit.** The player keeps playing; each
  write comes in on the next bar line at the same bar (a setting the user can
  turn off), a second or two after you write it, and the user may be looping
  one section. Make changes that work on a bar line: change whole bars, keep
  pattern lengths, add or drop a track or a section rather than rewriting
  everything in one write. A sequence of small writes plays like a live set.
  Your proposals play before the user accepts them.
- **A track used in several sections** takes each section's own `gain`,
  `pan`, `cutoff`, `resonance`, `drive`, sends and `sidechain` (each a number
  or a curve over that section); only `mute`/`solo` come from its first
  appearance. A section without `cutoff` is open when another has one.
- **`render` is the whole song from the start** (a mix check and the first
  50 s as audio), not the moment the user is hearing; `render` with
  `bars: "17-24"` checks and plays just those bars (everything before them
  still rings into them).

## Mixing & checking your work

- Keep gains balanced so the master peak stays under 0.9: `pad` 0.25–0.4,
  `hat`/`clap` 0.25–0.4, `snare`/`keys`/`arp` 0.4–0.55, `bass`/`sub` 0.5–0.65,
  `kick` 0.6–0.75.
- Pan complementary parts slightly opposite (`pad: -0.15`, `keys: 0.22`,
  `hat: -0.1`, `arp: 0.25`), keeping `kick`, `snare`, `bass`, and `sub`
  centered (`pan: 0`).
- **Always call `render` after changes**: it synthesizes the full mix
  in-process (zero render-machine cost), returns a waveform + track-lanes PNG
  and `Mix check` (peak/RMS dBFS, loudness in LUFS, the low/mid/high balance,
  `audio_hot`, `audio_silent_gap`), and — when your model supports audio
  input — attaches an ephemeral 24 kHz WAV clip of the first 50 s so you can
  hear balance, groove, and voicings directly (the mix check covers the
  whole song).
- **After changing a part of a long song, render that part**: `bars:
  "33-40"` gives the check, a picture zoomed to those bars and the audio of
  just them, so you hear the build or the drop you edited instead of the
  intro.
- **Loudness**: a full mix of these instruments reads about -16 to -13 LUFS
  (the starter song -15). Louder gains past that mostly trip `audio_hot`: the
  whole song is pulled down to a 0.9 peak and gets little louder. Compare
  sections with `bars`: a drop should read louder than the breakdown before
  it; an intro may be well below. Below about -20 LUFS a whole song is quiet:
  raise the gains.
- **Balance** (energy below 250 Hz / to 4 kHz / above): the starter song
  reads about 69% / 30% / 1% (bass and kick carry most of the energy, hats a
  percent or two). Compare before and after a change rather than chase a
  number: a low share near 85% or more means the low end swamps the rest,
  a high share of 0% a dull top (no hats, or cutoffs too low).
