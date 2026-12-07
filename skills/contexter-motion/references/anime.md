# anime.js 5 on a seeked timeline

The player and the renderer never play the timeline: HyperFrames' runtime
calls `seek(ms)` on everything in `window.__hfAnime`, frame by frame and in
any order (scrubbing goes backwards). So each frame must be a function of the
time alone. anime.js 5.0.0 is loaded as the global `anime`
(`<script src="vendor/anime.min.js">`).

## The timeline

```js
const tl = anime.createTimeline({ autoplay: false, defaults: { ease: "outExpo", duration: 600 } });
tl.add("#title", { opacity: [0, 1], y: [40, 0] }, 200)            // at 200 ms
  .add(".card", { opacity: [0, 1], scale: [0.9, 1], duration: 500 },
       anime.stagger(80, { start: 1400 }))                         // 1400, 1480, 1560 … ms
  .add("#title", { opacity: [1, 0], duration: 300, ease: "inQuad" }, 2700)
  .set("#badge", { opacity: 1 }, 3000);                            // a jump, no tween
window.__hfAnime = window.__hfAnime || [];
window.__hfAnime.push(tl);
```

- `.add(targets, params, position)`: targets are a selector, an element or a
  list; position is **milliseconds** from the timeline's start (the clips'
  `data-start` are seconds: 2.5 s is 2500). Relative positions exist (`"<"`
  the previous end, `"<<"` its start, `"<+=200"`, labels from
  `.label("name", ms)`), but absolute numbers keep the file readable against
  the clips.
- Values: `[from, to]` always, so the start state is set by the tween and
  holds before it (`opacity: [0, 1]`, `x: ["-100%", "0%"]`). A bare `to`
  value reads the element's current style, which depends on where the seek
  came from.
- `x`, `y`, `z`, `scale`, `rotate`, `skew` write the element's `transform`;
  they replace a CSS `transform` on the same element. Center with layout
  (`inset`, flex) or put the move on a wrapper.
- Eases by name: `linear`, `in`/`out`/`inOut`/`outIn` with `Quad`, `Cubic`,
  `Quart`, `Quint`, `Sine`, `Circ`, `Expo`, `Bounce`, plus `outBack(1.6)`,
  `outElastic(1, 0.4)`, `out(3)` (a power). **A misspelt name silently
  becomes linear.** The default is `out(2)`.
- `anime.stagger(80, { start: 1400 })` as a position spreads one tween over
  many targets; as a value (`delay: anime.stagger(60)`,
  `rotate: anime.stagger([-10, 10])`) it varies per target. Options: `from`
  (`"first"`, `"center"`, `"last"`, an index), `reversed`, `ease`, `grid`.
- One timeline per file. Standalone `anime.animate()` runs on the clock:
  don't use it (anime.js 3's `anime({…})` and `anime.timeline()` don't exist
  in 5 and are refused on write).

## Seek rules

- **State from time only**: no counters, flags or DOM changes in
  `onUpdate`/`onBegin`/`onComplete`; no `setTimeout`, `setInterval`,
  `requestAnimationFrame`, `Date.now()`, `performance.now()`.
- **Explicit start values** on every tween, including the first state of
  each property (see above). A clip starting at 3 s still has its elements
  at time 0: hide them with the tween's start value, not with CSS alone.
- **One tween at a time per property and element**: two overlapping tweens
  of the same property fight (the later replaces the earlier). Sequence them,
  or move one onto a wrapper.
- **Finite repeats**: `loop: 3`, never `loop: true` or `Infinity`; work it out
  from the clip's length: `loop: Math.floor(clipMs / cycleMs) - 1`.
- **Seeded random**: `const rand = anime.utils.createSeededRandom(7);`
  then `rand(0, 100)` (whole numbers) or `rand(0, 1, 3)` (3 decimals). Never
  `Math.random()`, `anime.utils.random`, `shuffle`, `randomPick` or
  `stagger(…, { from: "random" })`: they differ on every load.
- **Measure layout once**, before building the tweens (`el.offsetWidth`),
  never inside a callback.
- Text: `anime.text.splitText(el, { words: true })` (or `chars: true`) before
  building, then tween `.words` / `.chars`. Not `lines`: it re-splits on
  resize, after fonts load.
- SVG: `tl.add(anime.svg.createDrawable("#line"), { draw: ["0 0", "0 1"] }, 0)`
  draws a stroke (the drawable is the target); `d: anime.svg.morphTo("#other")`
  morphs a path; `...anime.svg.createMotionPath("#track")` (its `translateX`,
  `translateY`, `rotate`) moves along one.
- CSS `@keyframes` and WAAPI are fine beside the timeline for small loops
  (HyperFrames pauses and seeks them): finite iteration counts,
  `animation-fill-mode: both`.

From HyperFrames' runtimes reference (heygen-com/hyperframes, Apache-2.0),
rewritten for anime.js 5.
