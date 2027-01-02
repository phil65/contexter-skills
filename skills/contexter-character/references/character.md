# People as text

A person is a small YAML file, `anna.character.yaml`. Everything in it is optional: `{}` is the average person in plain
clothes. The same text always grows the same person, so write only what matters and let the rest follow.

- **Body in metres.** The measures you give are met, the others follow from them and from `build`.
- **Face in deviations**, from -3 to 3: 0 is the average, 1 more than about 84 in 100 people have, 2 is striking.
- **Colors are `"#rrggbb"` in quotes.** Without quotes YAML reads a `#` as the start of a comment.
- **`wear` goes from the inside out.** Left out: shirt, trousers and shoes. `[]`: nothing.
- **`seed`** makes another person from the same text: `seed: 7` alone is somebody.
- **`style`** leaves real proportions: `{ head: 1.3, eyes: 1.5 }` is a cartoon. Measures still hold for the body.
- **`look: puppet`** makes a simple round figure with a large head and a small body from the same text. Its height
  is met, other measures only make it stouter, slimmer or longer in the leg; `neck`, `underbust`, `jaw.chin`,
  `cheeks.width` and `plain` do not show. A child is a puppet with a small height, from 1 m up: a natural
  person is an adult.
- **`look: blocks.figure.ts`** has that program draw them, or with options
  `{ from: blocks.figure.ts, values: { edge: 0.3 } }`.
- `left` and `right` are the person's own.
- Who somebody is stands here; what they do and feel is said in the film.

Check the text after writing it: every error says what to write instead. Then look at a picture.

## Fields

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `version` | Left out or 0: a trial, another release may grow another person from the same file. | 0 |  |
| `name` | What they are called. | a text |  |
| `seed` | Another person: what body and face leave open follows from it. 0 is a seed like any other. | a whole number | the most likely person |
| `look` | `natural`: a body grown from its measures. `puppet`: a simple round figure, large head, small body. | natural, puppet, a file | natural |
| `wear` | What they wear, from the inside out. | a list of up to 6 garments | shirt, trousers and shoes; [] for nothing |
| `manner` | How they walk and stand. | calm, lively, tired, proud | calm |

### body

Measures in metres. Those given are met, the others follow.

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `build` | Whose body it is before any measure: the most likely woman, man or person. | person, woman, man | person, the average of all |
| `height` | Standing, without shoes. | 1 to 2.4 m | follows from the others |
| `chest` | Around the chest at its widest. | 0.5 to 2 m | follows from the others |
| `underbust` | Around the ribs, below the chest. | 0.5 to 1.8 m | follows from the others |
| `waist` | Around the belly at the navel. | 0.4 to 2 m | follows from the others |
| `hip` | Around the hips at their widest. | 0.5 to 2 m | follows from the others |
| `neck` | Around the neck. | 0.2 to 0.7 m | follows from the others |
| `shoulders` | Outer breadth, across the upper arms. | 0.25 to 0.8 m | follows from the others |
| `upperArm` | Around one upper arm. | 0.15 to 0.7 m | follows from the others |
| `thigh` | Around one thigh. | 0.3 to 1.1 m | follows from the others |
| `arm` | Shoulder to wrist, along the bones. | 0.35 to 0.9 m | follows from the others |
| `inseam` | Crotch to floor. | 0.45 to 1.2 m | follows from the others |
| `seed` | Another body with the same measures. | a whole number | the seed of the person |

### face

Each number goes from -3 to 3: 0 is the average, 1 more than about 84 in 100 people have, 2 is striking.

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `shape.width` | Its width. | -3 to 3 | 0 |
| `shape.length` | Its length. | -3 to 3 | 0 |
| `shape.depth` | Its depth. | -3 to 3 | 0 |
| `jaw.width` | How wide the jaw is. | -3 to 3 | 0 |
| `jaw.chin` | How far the chin stands out. | -3 to 3 | 0 |
| `jaw.height` | From mouth to chin. | -3 to 3 | 0 |
| `cheeks.width` | How wide the cheekbones are. | -3 to 3 | 0 |
| `cheeks.full` | How full they are. | -3 to 3 | 0 |
| `nose.length` | Its length. | -3 to 3 | 0 |
| `nose.width` | Its width. | -3 to 3 | 0 |
| `nose.depth` | How far it stands out. | -3 to 3 | 0 |
| `mouth.width` | How wide it is. | -3 to 3 | 0 |
| `mouth.full` | How full the lips are. | -3 to 3 | 0 |
| `mouth.color` | Of the lips. | "#rrggbb" | a little redder than the skin |
| `eyes.size` | How large they are. | -3 to 3 | 0 |
| `eyes.apart` | How far from each other. | -3 to 3 | 0 |
| `eyes.tilt` | Above 0 the outer corners are higher. | -3 to 3 | 0 |
| `eyes.color` | Of the iris. | "#rrggbb" | "#6b4a32" |
| `brows.height` | How high above the eyes. | -3 to 3 | 0 |
| `brows.thick` | How thick they are. | -3 to 3 | 0 |
| `brows.color` | Their color. | "#rrggbb" | that of the hair |
| `ears.size` | How large they are. | -3 to 3 | 0 |
| `seed` | Another face with the same fields. | a whole number | the seed of the person |

### style

Proportions as a drawing has them, each a factor on what the body would have. { head: 1.3, eyes: 1.5 } is a cartoon.

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `head` | Size of the head against the body. | 0.85 to 1.5 | 1 |
| `eyes` | Size of the eyes in the face. | 0.8 to 1.6 | 1 |
| `hands` | Size of the hands. | 0.8 to 1.6 | 1 |
| `feet` | Size of the feet. | 0.8 to 1.6 | 1 |
| `plain` | 0 keeps every feature of the face, 1 leaves the average face: simpler and calmer. | 0 to 1 | 0 |

### skin

The skin.

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `color` | Of the skin. | "#rrggbb" | "#d9a07e" |
| `blush` | How red cheeks, nose and ears are. | 0 to 1 | 0.3 |

### hair

The hair. Left out: a short crop; { style: bald } for none.

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `style` | The cut. | bald, buzz, crop, side, bob, long, bun, ponytail, curls |  |
| `length` | Of what the style allows. | 0 to 1 | 0.5 |
| `volume` | How full it is. | 0 to 1 | 0.5 |
| `part` | Where it is parted. | left, middle, right | left |
| `color` | Its color. | "#rrggbb" | "#4a3324" |

### wear

A list of garments, each with a `kind`.

**Tops** (at most one of each, in this order from the inside out):

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `kind` | What it is. | shirt, sweater, jacket, coat |  |
| `color` | Its color. | "#rrggbb" | shirt: "#e9e5dc", sweater: "#7a8c6e", jacket: "#3d4654", coat: "#3b3530" |
| `fit` | 0 tight, 1 loose. | 0 to 1 | 0.3 |
| `sleeves` | 0 at the shoulder, 0.5 the elbow, 1 the wrist. | 0 to 1 | shirt: 0.35, sweater: 1, jacket: 1, coat: 1 |
| `length` | 0 ribs, 0.5 hip, 1 mid-thigh (coat: 0 hip, 0.5 knee, 1 ankle). | 0 to 1 | shirt: 0.5, sweater: 0.5, jacket: 0.6, coat: 0.7 |
| `neck` | Its neckline. | crew, v, scoop, square, boat, collar, roll | shirt: crew, sweater: crew, jacket: collar, coat: collar |
| `open` | Jackets and coats only: worn open. | true, false | false |

**On the legs** (one of them):

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `kind` | What it is. | trousers, skirt |  |
| `color` | Its color. | "#rrggbb" | trousers: "#3b4a5e", skirt: "#7b4a5a" |
| `fit` | 0 tight, 1 loose. | 0 to 1 | 0.3 |
| `length` | 0 at the hip, 0.5 the knee, 1 the ankle. | 0 to 1 | trousers: 1, skirt: 0.5 |
| `flare` | How much wider it gets downwards. | 0 to 1 | trousers: 0, skirt: 0.4 |
| `pleats` | Skirts only: 0 smooth, 1 deep crisp pleats. | 0 to 1 | 0 |

**Dress** (bodice and skirt in one; goes under sweaters, jackets and coats):

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `kind` | A dress: bodice and skirt. | dress |  |
| `color` | Its color. | "#rrggbb" | dress: "#7d3a4b" |
| `fit` | 0 tight, 1 loose. | 0 to 1 | 0.3 |
| `sleeves` | 0 at the shoulder, 0.5 the elbow, 1 the wrist. | 0 to 1 | 0.35 |
| `length` | 0 at the hip, 0.5 the knee, 1 the ankle. | 0 to 1 | 0.55 |
| `neck` | Its neckline. | crew, v, scoop, square, boat, collar, roll | scoop |
| `flare` | How much wider the skirt gets downwards. | 0 to 1 | 0.45 |
| `pleats` | 0 smooth, 1 deep crisp pleats. | 0 to 1 | 0 |
| `belt` | Optional waist belt color. | "#rrggbb" | none |

**On the feet** (one of them):

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `kind` | What it is. | shoes, boots, sandals |  |
| `color` | Its color. | "#rrggbb" | shoes: "#4a3b32", boots: "#3a2c25", sandals: "#8a6a4a" |
| `soleColor` | Of the sole. | "#rrggbb" | shoes: "#e8e4da", boots: "#2a211c", sandals: "#5a4632" |
| `soleHeight` | How thick the sole is; the person stands that much higher. | 0 to 0.12 m | 0.025 |
| `shaft` | Boots only: 0 ends at the ankle, 1 at the knee. | 0 to 1 | 0.35 |

**Custom** (a `.wear.ts` program (`docs/wear.md`)):

| Field | What | May be | Left out |
| --- | --- | --- | --- |
| `kind` | Drawn by a `.wear.ts` program. | custom |  |
| `from` | The garment program file (`docs/wear.md`). | a .wear.ts file |  |
| `color` | Its base color. | "#rrggbb" | "#6b7078" |
| `fit` | 0 tight, 1 loose. | 0 to 1 | 0.3 |
| `values` | Options of the program by name. | options by name | {} |

## Not there yet

Leave these out; the check says the same.

- age, children: the model knows adults only; hair color and manner: tired make somebody look older.
- beard, moustache, stubble: there are no beards yet.
- glasses, hat, cap, scarf, bag, extras, jewellery, jewelry, earrings, watch, accessories: there are no glasses, hats, scarves, bags or jewellery yet.
- pattern, print, texture, stripes, logo, freckles, tattoo, makeup, wrinkles: cloth and skin have one color each so far.
- gloves, socks, tie, belt, vest: the kinds so far are shirt, sweater, jacket, coat, trousers, skirt, dress, shoes, boots, sandals and custom.
- voice: people do not talk yet.

## Mistakes and their answers

| Written | Answer |
| --- | --- |
| `skin:` `color: #d9a07e` | skin.color is empty: in YAML a # starts a comment, write it in quotes, "#d9a07e" |
| `body: { height: 168 }` | body.height is 168 m: measures are in metres, write 1.68 |
| `body: { leg: 0.8 }` | body: no field is called "leg": the length of a leg is body.inseam, crotch to floor |
| `weight: 80` | no field is called "weight": a body is given by measures, not by weight: write waist, chest or hip in metres under body |
| `age: 70` | "age" is not there yet: the model knows adults only; hair color and manner: tired make somebody look older. Leave it out |
| `face: { nose: { width: 5 } }` | face.nose.width must be a number from -3 to 3 (0 is the average, 1 more than about 84 in 100 people have), got 5 |
| `style: { head: 130 }` | style.head is 130: it is a factor, 1 is natural; write 1.3 |
| `hair: bob` | hair has fields of its own: write hair: { style: bob } |
| `hair: { style: ponytails }` | hair.style: there is no "ponytails"; did you mean "ponytail"? There are "bald", "buzz", "crop", "side", "bob", "long", "bun", "ponytail", "curls" |
| `wear: [{ kind: tshirt }]` | wear[0]: there is no kind "tshirt"; write kind: shirt |
| `wear: [{ kind: gloves }]` | wear[0]: "gloves" is not there yet: the kinds so far are shirt, sweater, jacket, coat, trousers, skirt, dress, shoes, boots, sandals and custom. Leave it out |
| `wear: [{ kind: shirt, color: navy }]` | wear[0].color: write a color as "#rrggbb", for navy "#2f3e55" |
| `wear: [{ kind: shirt, sleeves: long }]` | wear[0].sleeves must be a number from 0 to 1: for long write 1 |
| `wear: [{ kind: jacket }, { kind: shirt }]` | wear goes from the inside out, but the shirt (wear[1]) comes after the jacket (wear[0]): put the shirt first |
| `wear: [{ kind: trousers }, { kind: trousers }]` | wear has trousers twice (wear[0] and wear[1]): remove one |
| `body: { height: 1.2 }` | warning: body.height 1.2 is below 1.45: the model knows adults only, a child becomes a small adult; with look: puppet a small one looks like a child |
| `body: { waist: 0.45 }` | warning: body.waist 0.45 is far from an adult's (0.55 to 1.5 m): try 0.55 or more |

## Examples

`anna.character.yaml`:

```yaml
# Anna: a woman of average height in a red shirt, with a brown bob and blue-grey eyes.
name: Anna
body: { build: woman, height: 1.68, waist: 0.74 }
face: { nose: { width: -0.5 }, jaw: { width: 0.8 }, eyes: { color: "#5b7f95" } }
skin: { color: "#d9a07e" }
hair: { style: bob, color: "#5a3825", part: left }
wear:
  - { kind: shirt, sleeves: 0.35, color: "#c8553d" }
  - { kind: trousers, color: "#2f3e55" }
  - { kind: shoes, color: "#e8e4da" }
```

`pip.character.yaml`:

```yaml
# Pip: a cartoon hero with a big head, very large eyes and red curls, in a blue roll-neck sweater.
name: Pip
body: { height: 1.5, waist: 0.66 }
style: { head: 1.45, eyes: 1.6, hands: 1.2, feet: 1.25, plain: 0.6 }
face:
  eyes: { apart: 0.4, color: "#4f8a4b" }
  nose: { length: -1.2, width: -0.6 }
  mouth: { width: 0.8 }
skin: { color: "#f0c4a0", blush: 0.7 }
hair: { style: curls, volume: 0.9, color: "#b5562a" }
wear:
  - { kind: sweater, neck: roll, color: "#3b6ea5" }
  - { kind: trousers, length: 0.6, color: "#77783c" }
  - { kind: shoes, color: "#c0392b", soleHeight: 0.04 }
manner: lively
```

`stranger.character.yaml`:

```yaml
# A stranger: only a seed. Body and face follow from it; another number is another person.
seed: 7
```
