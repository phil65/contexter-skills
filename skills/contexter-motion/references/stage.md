# The stage: 3D films by code

A stage is a clip with a three.js scene in it. You write the scene as a
function of the second, everything else (titles, music, sounds, cuts,
captions) is the animation around it. Products, animals, landscapes, abstract
things: whatever you can build from shapes, your own CAD parts and boards, and
twelve animals that walk where you send them.

A finished film to read and to copy from is beside this file: `ember/` (a lamp
comes together, a fox finds it). `cp -r /skills/contexter-motion/references/ember
/files/ember` and open `ember.anim.html`.

```html
<style>#world { position: absolute; inset: 0; }</style>
<div id="world" class="clip" data-stage data-start="0" data-duration="8" data-track-index="0"
     data-use="lamp: lamp.cad.json; fox: creatures/fox">
<script type="module">
  const { scene } = stage;
  stage.light("golden", { around: 2 });
  stage.floor({ color: "#c9b79c" });
  const lamp = stage.asset("lamp");
  const fox = stage.creature("fox", { at: [2, 0, 0.3], facing: 270 });
  const there = fox.go({ at: 0.5, to: lamp, gap: 0.1 });
  fox.sniff(lamp, { at: there, until: 6 });
  fox.look([-0.5, 0.25, 0.9], { at: 6 }); // where the camera stands
  stage.shots([
    { at: 0, from: [-1.2, 0.5, 2.4], look: [0.6, 0.2, 0], lens: 35, to: { from: [-0.9, 0.45, 2.1] } },
    { at: 4, from: [-0.5, 0.25, 0.9], look: fox.head, lens: 60, blur: 0.7 },
  ]);
  stage.frame((t) => { lamp.rotation.y = t * 0.2; });
</script>
</div>
```

## Make a film, not a demo

1. **One sentence first**: who wants what, and what happens to them. "A lamp
   lands on a desk, a fox finds it, it lights up, they become friends." Without
   a change there is no film. Then the beats with their seconds, 5 to 8 for 20 s.
2. **One world**: one place, one time of day, three or four colors, one
   material that comes back. Say it in a comment at the top and keep to it.
3. **Build for the camera**: put things of known size beside the hero (a mug,
   books), something close in front and something far behind. An object alone
   on black or in the middle of a plain looks like a test.
4. **Light tells where to look**: the hero is the brightest thing or stands
   against the brightest. A light from behind gives an edge. If all is evenly
   bright, take light away.
5. **Every shot has a reason**: close for what matters, wide for where we are.
   Change size clearly between shots (wide, close, medium), stay on one side of
   the action, cut on a movement or on a beat. Small, slow camera moves; a
   still one is fine. 2 to 4 s a shot.
6. **Acting**: a creature sees first, then moves, then reacts. Give it a
   moment before and after. Look at things with `look`, let it hesitate.
7. **Sound at the same second**: write the seconds as constants
   (`LAND = 7`), put a `data-sfx` on each. Music carries, hits sit on the picture.
8. **Look and correct**: `render` with `at` on each shot, then three or four
   moments of each movement in order. Ask: do I see at once what it is about? Is
   something cut off, dark, floating, empty? Fix the worst, render that again.

## The script

`<script type="module">` inside the clip, one per stage; it gets `stage` and
`THREE` (three.js, whole). It runs once and builds; `stage.frame((t) => …)`
then sets what moves. Meters, Y up, seconds from the clip's start.

- **The picture follows from `t` alone**, in any order: `x = 2 * t`, never
  `x += 0.1`; no clock, no timers, no state kept from the last frame. `render`
  jumps about and says so when a second doesn't look the same twice.
- `Math.random()` is the same in every run; `stage.dice("seed")` gives your
  own dice (`dice()`, `.between(a, b)`, `.pick(list)`, `.ball()`, `.way()`).
- Make textures with a 2D canvas (`THREE.CanvasTexture`) or name a picture in
  `data-use`. Nothing loads from the network, no `import`.
- Many equal pieces: one `THREE.InstancedMesh`, not a thousand meshes.
- An error comes back from `render` with its line.

## What there is

| Call | For |
| --- | --- |
| `stage.light(name, options)` | light with shadows, reflections and backdrop: `studio`, `day`, `golden`, `overcast`, `night`, `underwater`, `space`, `dark`. `around`: meters that get shadows (make it fit the scene, else they are coarse), `center`, `from`, `color`, `strength`, `fill`, `haze` (meters), `behind` (a color, `{top, horizon, ground}`, `false`). Answers it: `.key.intensity` |
| `stage.floor({color, size, rough, metal, at})` | ground without an edge |
| `stage.asset(name, {color})` | a `.cad.json` / `.cad.ts` / `.step` part, a `.circuit.tsx` board (`color`: green, black, white, blue, red), a `.glb` model, in real size. Its parts by name: `lamp.getObjectByName("Dome")`, `board.getObjectByName("D1")` |
| `stage.picture(name)` | an SVG, PNG, JPEG or WebP as a texture |
| `stage.creature(name, options)` | an animal, below |
| `stage.shots(list)` | the camera, below. Without it move `stage.camera` yourself |
| `stage.assemble(things, {at, every, seconds, from, turn, how, hide})` | things fly to where they stand now; `from` is relative, a point or `(i) => point`. Answers the second it is done |
| `stage.leds(board, strength, color, "D1")` | a board's LEDs, 0 to 1 |
| `stage.look({…})` or `stage.look((t) => ({…}))` | the finished picture: `exposure` (stops), `contrast`, `saturation`, `tint` with `warm` and `cool`, `bloom`, `vignette`, `grain`, `fade` (1 is black), `tone` (`film`, `clear`, `plain`) |
| `stage.span(t, from, to, ease)` | 0 to 1 between two seconds; `stage.pulse(t, from, to, rise)` up and down again |
| `stage.keys([[0, a], [2, b]])` | a function of `t` through keys: numbers, lists, colors |
| `stage.ease` | `linear, in, out, inOut, soft, hard, sine, back, elastic, bounce` |
| `stage.noise(x, y, z)`, `stage.layered(…)` | smooth noise: a hand, wind, hills |
| `stage.group(…)`, `stage.shade(thing)` | a group in the scene; everything in it casts and takes shadows |

`data-use="name: file; other: file"` names what a stage shows, relative to the
animation or from `/files/`. Write and check the part or board first, with its
own skill (`contexter-cad`, `contexter-circuit`). A house can't stand on a stage yet;
for a flight through one take a film layer (`data-film`).

## The camera

```js
stage.shots([
  { at: 0, from: [3, 1.2, 4], look: [0, 0.5, 0], lens: 35, to: { from: [2.4, 1, 3.4] } },
  { at: 3.5, from: [0.4, 0.3, 0.8], look: lamp, lens: 70, blur: 0.6, focus: fox.head },
  { at: 6, from: [0, 1, 3], look: lamp, orbit: 25, shake: 0.3 },
]);
```

A shot lasts until the next: that is a cut. `from`, `look` and `focus` are
points, things, or functions of the second; a thing that moves is followed.
`lens` in mm (24 wide, 50 calm, 85 close and flat), `blur` 0 to 1 (small
things want it), `shake` 0 to 1, `move` seconds when the move ends before the
shot, `roll` degrees.

## Creatures

`alpaca, bull, cow, deer, donkey, fox, horse, husky, shiba, stag, white-horse,
wolf`, as `data-use="fox: creatures/fox"`. Tell it what to do while the
script runs, not in `frame`; feet, balance, ears and tail follow by themselves.

```js
const fox = stage.creature("fox", { size: 0.4, at: [3, 0, 0], facing: 270, colors: { Main: "#bd6534" } });
const there = fox.go({ at: 1, to: lamp, via: [[1.5, 0, 0.4]], gap: 0.05 }); // the second it arrives
fox.look(bird, { at: 0.2, until: 1 });
fox.sniff(lamp, { at: there, until: there + 1.5 });
const landed = fox.startle({ at: there + 1.5, from: lamp });
fox.sit({ at: landed + 1 });
```

- `size` is the shoulder's height in meters (without it, the animal's own),
  `facing` degrees (0 looks along +z, 90 along +x) or a point; `fox.materials`
  names the colors.
- `go` walks; `gait: "trot"` or `"gallop"` (give them room: a gallop is several
  meters a second), `speed` in m/s, `facing` for the end. `turn({at, to})`.
- Chain by the seconds they answer, never by guessing.
- It goes to where `to` is at that second. What moves needs its `stage.frame`
  written before the `go`, else an error says how far off it is.
- `play("eat", {at, until})` plays a clip: `idle, idle2, eat, headlow, jump,
  leap, flinch-left, flinch-right`. `feel("ears", -1, {at, until})`: `ears` and
  `tail` (-1 to 1), `crouch`, `sit`, `sniff` (0 to 1).
- `fox.head` for `look` and `focus` of a shot; `fox.thing` to put something on it.
- `fox.ground = (x, z) => height` on hills. No eyelids, so no blinking; no
  people yet. Fish, birds, insects: build them from simple shapes and let
  `noise` and `sin` swim and fly them.

## What it costs

- `render` draws a stage without a graphics card, 960 px wide: some 10 s for
  the first picture, 1 to 2 s for each more. So one contact sheet or one `at` with
  all the moments you need, not a call for each. Its pictures have no motion blur
  and coarser edges; the MP4 is finer.
- The MP4 is drawn in the user's browser (Export in the editor), some minutes for
  20 s: only they can start it.
- A `PointLight` with shadows draws the scene six times: one at most. Shadow
  maps of 1024 are enough for it.
