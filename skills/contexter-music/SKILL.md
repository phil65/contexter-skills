---
name: contexter-music
description: Write and edit songs (*.music.yaml) and song programs with sliders (*.music.ts) in Contexter. Compose rhythms with drum kits and hand percussion, chord progressions and melodies, choose instruments (including piano, organ and other keyboards, mallets and bells, voice and choir, harp, sitar and other plucked strings and winds) and articulations, shape a synth, arrange sections, automate the mix and check a render. Import MIDI, export stereo WAV and MIDI.
---

# Music compositions

Most songs need only YAML at `/files/<name>.music.yaml`. Contexter parses it with
exact source spans (so active notes and chords highlight live in the editor
during playback), expands chords and Euclidean rhythms via `MusicTheoryJS` and
synthesizes deterministic 48 kHz stereo audio in-process. The user can
download WAV and MIDI. MIDI keeps the notes, tempo and meter changes, pitch
bends, track gain as velocity and swells or fades on unshared channels.
Effects and filters stay in the audio.

For tempo, meter, `humanize`, `nudge` and swells or fades (`<`, `>`), see
[Timing](references/timing.md).

## Song programs

Use `/files/<name>.music.ts` when one slider should move several things,
named dice give useful variation, or a program saves lots of repetition.
Offer 2 to 5 meaningful controls. Write literal defaults in `export const options`.
Omit `at` for the whole song. A section name or list of names shows a control
there. The function decides where the value affects the sound.

```ts
export const options = {
  tempo: { type: "integer", minimum: 80, maximum: 140, default: 112 },
  energy: { type: "number", minimum: 0, maximum: 1, default: 0.5, at: "chorus" },
} as const;

export default function tune(_input, dice, set) {
  const riff = notes("A2 . E3 A2 . C3 G2 .");
  return song({
    bpm: set.tempo,
    tracks: { bass: { pattern: riff.then(riff.transpose(5)) } },
    sections: {
      verse: { bars: 2, include: ["bass"] },
      chorus: { bars: 4, include: ["bass"], tracks: {
        hat: { pattern: hits("x . x ."), gain: 0.08 + 0.25 * set.energy },
        lead: { pattern: riff.transpose(dice.pick("reply", [24, 31])),
                cutoff: 600 + 4200 * set.energy },
      } },
    },
  });
}
```

The sandbox supplies `song`, `notes`, `hits` and `chords`. Use type imports only.
Each run starts with the same seed. Check the mix and current defaults with
`render`. Freeze opens an independent YAML copy for editing notes by hand.

## Editing an imported song

Import a `.mid` or `.midi` (up to 4 MiB) with the picker, or use bash on a connected
file or one in scratch space. `convert /local/band/verse.mid` writes
`verse.music.yaml` beside it under a free name. To preview, then save in
the workspace (the second command replaces that path), use

```sh
convert /local/band/verse.mid -o -
convert /local/band/verse.mid -o /files/verse.music.yaml
```

A MIDI attached to chat already comes as song text. Only the text goes
into the workspace. Read the comments at the top first. They list
substitutions, rounding, merged notes and anything cut. A section with
`tracks: {}` keeps a rest in the arrangement. To separate repeated notes
that landed on one step, use a finer grid (up to `steps: 8`) or a
subdivision like `[C4 C4]`.
The pitches are absolute. Repeating bars share a pattern,
and parts may enter late. For example, in a four-bar song this bass plays
the same line in bars 2 and 3. To change only bar 3, write a second bar
after `|` in the pattern.

```yaml
bpm: 104
bars: 4
tracks:
  bass:
    fromBar: 2
    toBar: 3
    steps: 1
    pattern: "C2 C3 G2 B2"
```

## Structure

```yaml
title: Example          # a plain name of what the song is for
bpm: 112               # 30..300 (default 120) or a ramp
key: Am                # Optional: "C", "Am", "F#m", "Bb major", "D minor" (needed for Roman numerals)
beatsPerBar: 4         # 1..12 (default 4)
bars: 4                # 1..64 (default 4; max 300 s total)
swing: 0.12            # 0..0.5 (off-beat eighths, or 16ths at steps >= 3, slightly late)
reverb: 0.25           # 0..1, every track's reverb send (default 0.2)
delay: 0.12            # 0..1, every track's ping-pong delay send at the opening tempo (default 0)
delayTime: "3/16"      # the delay's time as a note value: "1/8", "1/4." (dotted), "1/8t" (triplet); default "3/16"
loudness: -14          # optional target in LUFS, -40 to -8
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

Read the reference for the part you're writing. Each has playing tips,
track options and a song example.

| Family | Instruments | What for | File |
| --- | --- | --- | --- |
| Drums | `kick`, `snare`, `hat`, `clap`, `crash`, `ride`, `tom`, `rim`, `shaker` | Beats, fills and accents | `references/rhythm.md` |
| Kits and percussion | Drum kits, brushes, `conga`, `bongo`, `cajon`, `djembe`, `tabla`, `cowbell`, `tambourine`, `triangle`, `claves`, `woodblock`, `taiko`, `gong`, `sleighbells`, `timpani` | Hand rhythms, metal, jingles and rolls | `references/percussion.md` |
| Basses | `bass`, `sub`, `ebass`, `upright` | Synth lines, deep subs, picked or walking bass | `references/rhythm.md` |
| Noise | `noise` | White or pink risers and impacts | `references/rhythm.md` |
| Keys and synths | `keys`, `pad`, `lead`, `pluck`, `arp` | Piano chords, pads, melodies and arpeggios | `references/synths.md` |
| Configurable synth | `synth` | Set the waveform, unison, envelope or a beat-synced wobble | `references/synth.md` |
| Keyboards | `piano`, `epiano`, `organ`, `harpsichord`, `clav`, `accordion` | Pedalled arpeggios, rotary organ, funk riffs and reeds | `references/keyboards.md` |
| Guitars | `guitar`, `eguitar` | Acoustic strums, picking and electric riffs | `references/guitars.md` |
| Brass | `trumpet`, `trombone`, `horn`, `brass` | Muted solos, horn lines and synth stabs | `references/brass.md` |
| Bowed strings | `violin`, `viola`, `cello`, `contrabass`, `strings` | Solo lines, pizzicato and section chords | `references/bowed-strings.md` |
| Woodwinds | `flute`, `clarinet`, `sax`, `oboe` | Breath, reeds, slurs and jazz solos | `references/woodwinds.md` |
| Mallets and bells | `marimba`, `vibraphone`, `xylophone`, `glockenspiel`, `celesta`, `tubularbells`, `kalimba`, `handpan`, `steeldrum`, `musicbox`, `bowl` | Rolls, ringing chords and pitched percussion | `references/mallets.md` |
| Voices | `voice`, `choir` | Wordless melodies, humming and vowel pads | `references/voices.md` |
| Plucked strings and winds | `harp`, `ukulele`, `mandolin`, `banjo`, `sitar`, `koto`, `oud`, `tuba`, `flugelhorn`, `piccolo`, `bassoon`, `recorder`, `panflute`, `shakuhachi`, `harmonica`, `bagpipe`, `didgeridoo` | Glissandi, tremolo, drones, sax models, twelve-string guitar, slap and fretless bass | `references/world.md` |

## Track options

Set `instrument` unless the track name already matches. Use the family
reference for its own keys. A known key on the wrong instrument is an
error. Unknown keys are ignored, so check spelling.

- Set `gain` (0–2), `pan` (−1 to 1), `reverb` and `delay` (0–1) for the mix.
  Use `sidechain` for ducking.
- Use `cutoff` (100–20000 Hz lowpass), `resonance` (0–1, needs `cutoff`),
  `highpass` (20–20000 Hz) and `drive` (0–1 saturation) to shape the sound.
- Set `octave` (−3 to 3) to transpose, `note` for the pitch of a Euclidean
  rhythm and `swing` (0–0.5) to delay off-beats.
- `humanize` (0–1) varies time and level a little, `nudge` (−50 to 50 ms) plays
  the whole track late or early.
- `effects` is an ordered list (EQ, compressor, chorus, autopan …), the song's
  `room` the space its reverb plays in: [effects.md](references/effects.md).
- `steps` sets steps per beat (1–8). Defaults are 1 for `chords`, 4 for
  `euclidean` and 2 for `pattern`.
- `fromBar` and `toBar` include both ends, starting at bar 1.
  `mute: true` silences the track. `solo: true` silences the others.

A song can have up to 32 tracks, 64 bars, 300 seconds and 10,000 notes.
A pattern can have up to 256 steps. Every strummed string counts as a note.

## Slides, glides, bends and hammer-ons

Notes whose pitch moves, on single notes in `pattern:` (never chords or
stacks, never drums, `keys`, `pad`, `brass` (the synth) or `noise`):

- **`~` after a note slides into the next one** (`C3~ D#3`): legato, no new
  attack, the pitch gliding over 0.06 s (a `trombone`'s slide 0.12 s, a
  bowed string's portamento 0.1 s, a woodwind's slur 0.03 s; or the
  track's `glide`). On `bass`, `sub`, `lead`, `pluck`, `arp`, `trumpet`,
  `trombone`, `horn` (a lip slur, the trombone's slide), the bowed strings,
  the woodwinds and the plucked strings (`guitar`, `eguitar`, `ebass`,
  `upright`: a slide on the fretboard). A `~` on its own is still a
  hold; on a pattern's last note it slides into the first when it loops;
  before a rest it does nothing (a warning).
- **`glide: 0.08`** (seconds, `0`–`1`; `bass`, `sub`, `lead`, `pluck`,
  `arp`, `trumpet`, `trombone`, `horn`, the bowed strings and the
  woodwinds): every note glides in from the one before (portamento), the
  envelope starting over. One note at a time: no `chords:` or stacks.
- **`^2` bends** a note up 2 semitones (`0.5`–`4`, `^1.5` a step and a half)
  over its first third, then holds; **`^2v`** comes back down at its end.
  On the plucked strings and everything that glides; write the bent note long (`E4^2 - - -`).
- **`h` is a hammer-on or pull-off** (`E4 G4h`, `G4 E4h`): the string rings
  on at the new pitch without a new pick, a little quieter. `guitar`,
  `eguitar`, `ebass` and `upright` only.
- Marks combine with `!` and `?` in any order (`A2~!`, `G4!h`). They go on
  notes only: `C^7` stays a major-seventh chord.

When to use what:

- **Acid (TB-303)**: `bass` sixteenths, `~` on a few notes so they slide
  into the next (often up an octave or down a fifth), `!` accents (they
  squelch: a resonant sweep), a `cutoff` sweep with high `resonance`
  (0.6–0.85) and some `drive`.
- **808 slides (trap, drill, UK garage)**: `sub` with long notes and a `~`
  into the next pitch, `glide: 0.1`–`0.2` for a slower swoop, and `drive`
  0.7–0.9: a bare sine has no harmonics, so its slide hides under the drums;
  driven, its harmonics carry the slide (a little more `gain` keeps it as
  loud).
- **Guitar solos**: `eguitar` with `drive`, `^2` (a whole step) and `^1`
  bends on held notes, `^2v` to release, `h` for fast legato runs
  (`C5 D5h`, `E5 D5h C5`), a little `reverb` and `delay`.
- **Bass lines**: `ebass` with `~` into the next note (a slide up to the
  octave) and `h` grace notes (`G1 A1h`).
- **Leads**: `lead` with `glide: 0.05`–`0.12` for a smooth synth line; a
  `^2v` on the last long note.

```yaml
tracks:
  acid:
    instrument: bass
    steps: 4
    pattern: "A1 A2~ C3 A1 . A2! G2~ A2 | A1 C2~ D#2 A1! . A2~ G2 E2~"
    cutoff: {from: 380, to: 3200, curve: exponential}
    resonance: 0.75
    drive: 0.35
    gain: 0.55
  808:
    instrument: sub
    steps: 4
    glide: 0.12
    pattern: "F1 - - - - - F1~ C2 - - - . G#1 - - -"
    drive: 0.85
    gain: 0.65
  solo:
    instrument: eguitar
    steps: 4
    pattern: "A4 C5 D5^2 - - - C5 A4 C5 D5h E5 . D5 C5h A4 . | A4^2v - - - - - - - - - - - - - - ."
    drive: 0.6
    gain: 0.42
  lead:
    glide: 0.09
    pattern: "D5 - F5 A5 - G5 F5 E5 | D5 - - C5 D5 - A4^2v -"
    gain: 0.4
```

## Automation, sidechain and drive

`gain`, `pan`, `cutoff`, `highpass`, `resonance`, `drive`, `reverb` and
`delay` can move over the track's window (its `fromBar`..`toBar`, or the
section it's in):

- **A list**, one value per bar, the last one held: `gain: [0.2, 0.3, 0.45, 0.6]`.
- **A ramp** from the window's start over `bars` (default: the whole
  window), then held: `cutoff: {from: 300, to: 8000, bars: 8, curve: exponential}`.
  Use `exponential` for cutoff sweeps and fades (it sounds even), `linear`
  (default) for pan and sends.

```yaml
key: Am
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
  with `bars` (default 4) and `tracks:` — and optional `include: [hat, bass]`
  referencing reusable definitions from top-level `tracks:`) and order or
  repeat them with `arrangement: [intro, drop, outro]` (without it: the order
  written). A section can set its own `bpm`, `beatsPerBar`, `key`, `swing`, `reverb` and `delay`.
- **One track, varied per section**: define it once under top-level
  `tracks:` and include it with overrides instead of copying it:
  `- bass: {cutoff: {from: 200, to: 4800}}`. The override's keys replace the
  track's, the rest is the track's own; a `pattern`/`chords`/`euclidean`
  override replaces its notes, `null` removes a key, and switching
  `instrument` drops inherited keys and word choices the new instrument
  doesn't take. A track written inline under a section's `tracks:` inherits
  nothing.

```yaml
bpm: 112
key: Am
tracks:
  hat:
    pattern: "x [x x] x o"
    gain: 0.3
  bass:
    pattern: "A2 . A2 . | F2 . G2 ."
    gain: 0.55
sections:
  intro:
    bars: 2
    tracks:
      pad:
        chords: "i - - - | VI - - -"
        gain: 0.32
  build:
    bars: 4
    include:
      - hat: {gain: [0.15, 0.2, 0.25, 0.3]}
      - bass: {cutoff: {from: 200, to: 4800, curve: exponential}}
  drop:
    bars: 4
    include: [hat, bass]
    tracks:
      pad:
        chords: "i - - - | VI - - - | III - - - | VII - - -"
        gain: 0.38
      kick:
        euclidean: [16, 5]
arrangement: [intro, build, drop, intro]
```

## Using in animations (`.anim.html`)

An animation plays a song with `<audio data-src="theme.music.yaml"
data-start="0" data-gain="0.7"></audio>` (stereo there; looped when the cue's
`data-duration` is longer than the song). The tag's attributes: the
`contexter-motion` skill (`references/sfx.md`). A song with an error stops
the animation's `render`, so render the song first.

## Three ways to author a track (pick one per track)

1. **`chords:`** — chord progressions powered by `MusicTheoryJS`:
   - Roman numerals in `key` (`i`, `iv7`, `V9`, `V7sus4`, `iim7b5`, `V7/V`,
     `Imaj7`; figured-bass suffixes like `I6` or `V65` mean inversions) or
     chord symbols (`Am7`, `Fmaj7`, `Cmaj7`, `G7`). Degrees follow the key's
     scale: in a minor key write `VI` and `VII` (F and G in A minor); `bVI`
     and `bVII` lower the scale degree and are for major keys (Ab and Bb in C;
     in A minor `bVII` lowers G to Gb/F#).
   - Supports `.` rest, `-` sustain, `|` barlines, `[...]` subdivisions,
     trailing `!` accent and `?` ghost.
   - `voiceLeading: true` (default) uses `voiceProgression` to avoid jarring
     octave jumps and parallel fifths.
2. **`pattern:`** — step sequencer with bracketed subdivisions:
   - `.` / `_` rest; `-` / `~` tie/sustain previous note (after a rest it
     stays a rest); `|` barline.
   - `x` / `X` hit / accented hit; `o` / `O` open hit (open hi-hat on `hat`,
     the bell on `ride`).
   - Notes (`C4`, `F#3`, `Bb2`), explicit stacks (`A3+C4+E4`), or named
     chords (`Am7`, `Cmaj7`). Trailing `!` accents the step, trailing `?`
     makes it a ghost note (`x?`, `C3?`); on single notes `~` slides into
     the next, `^2` bends, `h` hammers on (above). A token that reads as a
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

- **For a repeating bed**, put `loop: true` beside `bpm`. Ringing notes,
  reverb and echoes carry into bar 1, including on the first pass. WAV
  exports one cycle. The player and longer animation cues repeat that
  cycle. Leave it out for a clean opening.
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
  `pan`, `cutoff`, `highpass`, `resonance`, `drive`, sends and `sidechain`
  (each a number or a curve over that section), and its own `mute`/`solo`
  (for that section only). A section without `cutoff` is open when another
  has one.
- **`render` is the whole song from the start** (a mix check and the first
  50 s as audio), not the moment the user is hearing; `render` with
  `bars: "17-24"` checks and plays just those bars (everything before them
  still rings into them).

## Mixing & checking your work

- Keep gains balanced so the master peak stays under 0.9: `pad` 0.25–0.4,
  `hat`/`clap`/`shaker`/`ride` 0.25–0.4, `crash` 0.25–0.35,
  `snare`/`keys`/`arp`/`rim` 0.4–0.55, `tom` 0.5–0.6,
  `bass`/`sub`/`ebass`/`upright` 0.5–0.65, `strings` 0.2–0.35,
  a brass, woodwind or solo string line 0.35–0.5, `kick` 0.6–0.75, `noise` 0.2–0.4.
- Pan complementary parts slightly opposite (`pad: -0.15`, `keys: 0.22`,
  `hat: -0.1`, `arp: 0.25`), keeping `kick`, `snare`, `bass`, and `sub`
  centered (`pan: 0`).
- **Always call `render` after changes**: it synthesizes the full mix
  in-process (zero render-machine cost), returns a waveform, spectrogram and track-lanes PNG
  and `Mix check` (peak/RMS dBFS, loudness in LUFS, the low/mid/high balance,
  `audio_hot`, `audio_silent_gap`), and — when your model supports audio
  input — attaches an ephemeral 24 kHz WAV clip of the first 50 s so you can
  hear balance, groove, and voicings directly (the mix check covers the
  whole song). Peak and RMS describe the finished mix. `audio_hot`
  gives the peak before normalization.
- **After changing a part of a long song, render that part**: `bars:
  "33-40"` gives the check, a picture zoomed to those bars and the audio of
  just them, so you hear the build or the drop you edited instead of the
  intro.
- **Read the spectrogram** under the waveform. Time runs across and
  frequency rises from 40 Hz to 16 kHz. Brighter means louder. A bright
  horizontal stripe can be a ringing note. If 100–250 Hz stays bright
  through a busy passage, try `highpass: 150` on the pad. A dark top can
  mean a closed cutoff or missing hats. A long song's picture can miss
  brief details. Zoom in with `bars: "3-4"`.
- **True peak** measures between samples (4×). For `loop: true` it
  measures through the join. Fade in a loop WAV if starting from
  silence. For `audio_true_peak` reduce the overlapping hits or set a loudness target.
- **Mono loss** compares the average of both channels with their stereo
  power. A hard pan costs 3 dB. For `audio_mono` (over 6 dB lost in a
  passage), center low notes and reduce delay or doubling there.
- **Clicks and loops**. For `audio_click`, check the named bar for a
  hard cut or sudden gain change. With `loop: true`, check the seam too.
  For `audio_seam` try ending the last note earlier or softening the
  opening attack. These checks catch isolated jumps. They can miss
  problems under a drum hit or in a dense mix.
- **Target loudness** with `loudness: -14` at the top level (−40 to −8 LUFS).
  Try −20 under a voice. The limiter keeps true peaks below −1 dBTP.
  For `audio_loudness`, lower the target or soften the hit at the named
  bar. Limiting stops at 6 dB. A range uses the whole song's gain unless
  it ends before halfway in a song over 60 s. Then check the full song
  before comparing levels.
- **Without a target**, a full mix of these instruments reads about -16 to -13 LUFS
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
