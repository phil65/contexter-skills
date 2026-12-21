# What each kind of film needs

Read your kind's section after `story.md`. None has a voice here: titles
and the picture carry the words.

## Launch, promo and feature films

The shape is `story.md` §4 (hook → tension → reveal → proof → payoff → claim
→ end card), usually 20–45 s. What a viewer shares is real people and real
output, not effects.

**Real UI, never a mockup.** Everything that claims to be the product is
the product. One invented button loses everyone who uses it.

- Where it comes from, best first: screenshots the user attached (ask,
  naming the screen per beat, when the proof needs one you don't have); the
  workspace's files about the product (docs, a changelog) for today's labels
  and values. A screenshot can't be put into the file as it is (pictures
  only as `data:` URLs): rebuild the part that acts in HTML and CSS, with
  its real labels, values and state.
- Missing a screen: a clearly labelled placeholder ("Screenshot: Settings →
  Motion"), said in the reply. A feature with nothing visible (speed, an
  API): the real UI that exposes it, an analogue the viewer knows, real
  terminal output, or a checklist of real facts. Never a made-up dashboard.
- Logo and icons are the brand's own files, by name (`data-src`,
  `/icons/<set>/<name>.svg`); never redrawn from memory, never a coloured
  square for an app icon.

**The product on screen**, in three steps per action:

1. **Establish the workspace**: enough of the real navigation and
   surrounding interface to locate the task. The viewer does not need to
   read every control.
2. **Isolate the action**: bring the relevant chart, field or result forward
   at 1.6–2× its real size, with its real labels. Let a trace draw, a result
   fill in or a panel open before moving on: a camera move over a frozen
   screen is not the product doing something. Never a small window in the
   middle of an empty canvas, never product UI tilted in 3D.
3. **Return the result**: carry the same component back into its place, or
   pull back to show where the output is used. A film made only of floating
   close-ups loses the system they belong to.

- The camera cycles between the window on its ground, one pane, and a
  punch-in on one control. Moves take 0.4–0.6 s, arrive at the control the
  cursor needs, then hold while the UI acts.
- Containers morph instead of cutting: the button becomes the menu, the
  message becomes the bubble.
- The cursor is big (4–7% of the frame), enters from off-screen, and its
  click causes the next thing on the same frame.
- Changing the ground or the palette: the root, the scenes' surfaces and
  the timeline's colour tweens together (a later tween can bring the old
  ground back), then look at a frame of every scene and seam.

**The end card**: the mark lands in the last 5–10% of the film, centred, the
lockup 15–30% of the frame width, performed rather than faded in: the cursor
clicks the mark and a fill rises through it, or its paths are drawn, then
the name wipes in beside it. Then the call to action (a real button, the
command to type), held 1.5–3 s.

Tells: typing into a prompt box as the opener; a feature list as three
cards; a title over a dimmed screenshot; an invented dashboard; the logo
docked in a corner.

## Explainers, tutorials and "how it works"

One idea the viewer understands by the end. The spine is one concrete
example worked through, start to finish, not a tour of facts. Usually
30–90 s.

**Ground it first.** Start where the viewer already is: a person, a place or
a situation they know, and a question they would ask about it ("why does the
astronaut come home younger than her twin?"). The abstract device (a light
clock, a graph, a field) enters inside that situation, as the thing that
answers the question, and the film returns to the person at the end with the
answer. A film that opens on the device alone is a diagram, not an
explainer.

**Devices that explain**:

- **The object is the explanation**: a thing whose working is the idea (a
  machine, a model, a map), drawn so it reads as what it is. Every number on
  screen comes from it, and the camera tours through it: cutaways, an
  exploded view, a dive into the part that matters.
- **One diagram that grows**: start from the simplest true picture and add
  one part per beat; never a finished diagram dropped on screen at once.
- **Continuous transformation**: each step morphs out of the last (a bar
  becomes an axis, a dot becomes a population), so the thread survives.
- **The worked example**: one real input (a sentence, a number, a file)
  travels through every step to the answer.

**Shapes of information.** Most lines are one of a few shapes, each with its
own picture: a number that lands; a myth turned over (the wrong idea struck
through, the right one printed over it); before and after; many things
converging into a few groups; a network that densifies; one chosen out of
many; steps in order; a real screen with the detail circled; a quote set as
a poster; a chapter card. Pick the shape first, then the picture, so similar
lines get different pictures.

- Large lines carry it, up to about 10 words, each held 0.5 s + 0.3 s a
  word. Labels sit on the part they name, with a leader line when needed,
  and appear with it. No legends, no bullet slides.
- Every claim, value and step traces to the source; a number the source did
  not give is left out or marked illustrative.
- Check the science or the logic of each step before animating it: a
  beautiful wrong diagram is worse than none.
- End on the one idea in one line. No brand end card unless asked.

Tells: a slide of bullets; icons in circles; three cards in a row; the whole
diagram at once.

## Numbers, charts and data stories

- A number is earned by the scene before it, then made physical: a count
  that becomes a skyline, a share that becomes a crowd.
- The number is the biggest thing on screen, in tabular figures
  (`font-variant-numeric: tabular-nums`) so it doesn't jitter. A count-up
  runs 1.2–1.6 s, then holds; digits as columns that roll (a strip of 0–9
  moved by `y`) follow from the time alone.
- Real data only, from the source, rounded the same way everywhere, with a
  small source line on screen. One `const data` in the script drives every
  figure, so the numbers agree with each other.
- Build a chart in reading order: the frame and axis, a reference line, the
  data drawing in (`createDrawable` on its path), then one annotation on the
  point that matters. Annotate on the mark; no legends.
- Highlight one series, grey the rest. A chart with one thing to say says it
  in its title.
- The same object carries across beats: a bar becomes the ground of the next
  scene, a line becomes the road the camera follows. The camera can dive
  into the one value that matters while the rest falls away.

Tells: a grid of KPI cards; a dashboard; a pie chart; every number counting
up at once; numbers with no source.

## Vertical and social clips (9:16)

1080 × 1920 when the request or the platform says vertical. A landscape film
is not squeezed into it but recomposed.

- **The platform's own UI** draws over the frame. Every word and the product
  stay inside the area TikTok, Reels and Shorts all leave clear: from 288 to
  1248 px down and 120 to 888 px across, narrowing to 780 px wide below
  840 px (the action rail). Outside it only texture or decoration.
- **The first second**: the first frame is the thumbnail and the hook, the
  result or one bold line already on screen; never empty, never a logo. The
  change or the question arrives in the first beat.
- **Layout**: one subject, centred, stacked vertically; side-by-side panels
  and wide charts are rebuilt as a vertical sequence. Type is larger than in
  landscape (titles about ×1.35), nothing to be read under 28 px, about 5
  words a line for a claim: cut words, never shrink.
- **Pacing**: faster than landscape: shots of 1–2 s, a new beat every 2–4 s,
  the payoff before the swipe. A loop that cuts from the last frame back to
  the first is a choice, not a default.

From HyperFrames' type references (heygen-com/hyperframes, Apache-2.0),
rewritten for Contexter's one-file animations without voice.
