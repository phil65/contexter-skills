# Captions

A clip with `data-captions` shows words at their times. The times are text in
the file, so editing them is editing a line, and a render needs no
transcription.

```html
<div id="captions" class="clip" data-captions data-preset="karaoke"
     data-start="0" data-duration="4" data-track-index="9">
  <script type="text/vtt">
0.3 --> 1.6
Welcome <0.8>to <1>Contexter

2 --> 3.5
Text <2.4>that <2.7>moves
  </script>
</div>
```

- **Cues**: WebVTT's notation, plain seconds allowed. A timing line, the text
  below it, a blank line. `<0.8>` is when the word after it starts; it lasts
  until the next one (the last: until the line ends). Words without a stamp
  share their stretch by length, so stamps on the few words that matter are
  enough, or none. A `.vtt` or `.srt` pastes in as it is. Write `&lt;` for a
  literal `<`.
- **`data-preset`**: `line` (one line at a time; the default), `karaoke` (the
  line, its current word highlighted), `word` (one big word, centred: vertical
  clips, hooks).
- **`data-for="id"`**: the times count from that sound cue's or clip's start
  (else from the captions' own `data-start`). Moving the voice then moves its
  captions; keep the captions' `data-start` and `data-duration` around them.
- The write check names, by line: captions out of order or overlapping, a time
  outside its line, captions outside their clip or past the end of what
  `data-for` names, an unknown `data-for` or preset.

## Look

Any rule of yours wins over the presets' (they have no specificity). Variables
on the element: `--caption-size`, `--caption-color`, `--caption-highlight`
(karaoke's word), `--caption-background`. Classes: `.caption-line`,
`.caption-word`, with `.is-current` and `.is-past`.

```css
#captions { --caption-highlight: #f97316; --caption-background: none; bottom: 12%; }
#captions .caption-word.is-past { opacity: 0.6; }
/* 0 to 1 over the current word (0 before, 1 after): motion that follows from the time */
#captions .caption-word.is-current { translate: 0 calc((1 - var(--caption-progress)) * -6px); }
```

CSS transitions and `animation` are off on lines and words: they run on the
wall clock, a render seeks. Use `--caption-progress`. Animate the whole
element on the timeline as any clip.

Hold a line long enough to read (about 15 characters a second), at most some
42 characters each, and keep the bottom fifth of the picture free for it.

## From a recording

`captions transcribe FILE AUDIO` (bash) writes a recording's words with their
times into the animation; it costs credits (its `--help` says how many), so
say so before a long one.

```sh
captions transcribe /files/intro.anim.html /dropbox/voice.mp3 --preset karaoke
captions transcribe /files/intro.anim.html /dropbox/voice.mp3 --into captions --language de
```

- The recording is a WAV, MP3, M4A, OGG or WebM in the user's connected
  storage, or an `<audio id="voice" src="data:audio/…">` the file already has
  (`'#voice'`). Workspace files are text: never write a recording into one,
  also not as base64. A recording on the user's computer: they choose it in
  the animation editor (the captions button beside Export).
- **The voice itself isn't in the animation or its MP4**, only the words. Say
  so: the user lays the MP4 under their recording in a video editor, both
  from 0.
- Read the result over: names, numbers and terms are what a recognizer gets
  wrong. Correct the word, leave its time. Merge or split lines where the
  sense breaks.
- When you write the script yourself and there is no recording, write the cues
  by hand: it's free.
