<!-- From formmusic. Update with bun scripts/sync-music-guide.ts. -->

# Voices

Write sounding pitches. Use `voice` for one singer per pitch and `choir`
for four per pitch. Both sing vowels and hum. Leave space between phrases
for breath.

- **`voice`** works well from E2 to C6. Try a melody at gain 0.35–0.5.
  Hold a note for half a second or more to bring out vibrato. Join notes
  with `~` for a 0.12 s slide on one breath. Set `glide` to change the time
  and glide between every pair of notes in a line.
- **`choir`** works well from E2 to C6. Try gain 0.3–0.45 for a line or
  0.18–0.3 for chords. Spread the low notes apart. Use `<` on a stack to
  swell into a chord and `>` to fade away. An accent adds brightness.
- Leave out `register` to choose it by pitch. Set it to keep a particular
  color across a melody. Try `bass` for E2–E4, `tenor` for C3–C5, `alto` for
  G3–E5 or `soprano` for C4–C6. It never transposes the notes.

Set `vowels: ah` (the default) for an open tone, `oh` or `oo` for rounded
vowels, `eh` as in “bed”, `ee` as in “see” or `mm` for humming.
To change vowels during a note, write `vowels: "oo - ah - | ee - oo -"`.
The mouth glides to each new vowel. A dash holds it. Use the note pattern
for rests.

Vowels loop independently from the start of the track's window, even
through rests. The default is two vowel steps per beat regardless of the
notes' grid. Set `steps` inside `vowels` for another rate (1–8). Brackets
split a step. Bar lines are for reading.

```yaml
title: Evening tide
bpm: 88
bars: 4
room: hall
tracks:
  choir:
    steps: 1
    pattern: "D3+A3+F4< - - - | Bb2+F3+D4 - - - | C3+G3+E4 - - - | D3+A3+F4> - - -"
    vowels: {pattern: "mm oo - ah | oh - oo -", steps: 1}
    gain: 0.26
    reverb: 0.42
  voice:
    register: alto
    pattern: ". . A4~ C5 - A4 F4 - | G4 - F4 D4 - - . . | E4~ G4 - A4 C5 - G4 - | F4~ E4 D4> - - - . ."
    vowels: "oo - ah - - - eh - | oh - - oo - - - -"
    gain: 0.47
    reverb: 0.25
```
