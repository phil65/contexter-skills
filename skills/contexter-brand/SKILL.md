---
name: contexter-brand
description: Write and edit brands (*.brand.yml) in Contexter, a brand's colors, fonts and logos as YAML in Posit's brand.yml format, used by slide decks. Use when setting up a brand, applying one, or making something in the workspace's brand.
---

# Brands (`*.brand.yml`)

A brand file is YAML at `/files/<name>.brand.yml` in the
[brand.yml](https://posit-dev.github.io/brand-yml/) format (as Quarto uses it):

```yaml
meta:
  name: Acme
logo:                       # SVG files of the workspace, relative to this file
  small: logos/icon.svg
  medium:
    light: logos/acme.svg        # for light backgrounds
    dark: logos/acme-white.svg   # for dark backgrounds
color:
  palette:                  # any names
    ink: "#1b1f2a"
    ocean: "#0b5fff"
  foreground: ink           # roles: a palette name or a CSS color
  background: "#ffffff"
  primary: ocean
typography:
  fonts:                    # every family used below, or it won't load
    - family: Inter
      source: bunny
    - family: JetBrains Mono
      source: bunny
  base: Inter
  headings: { family: Inter, weight: 700, color: ink }
  monospace: JetBrains Mono
```

- Colors are always quoted (`#` starts a comment). Roles: `foreground`,
  `background`, `primary`, `secondary`, `tertiary`, `success`, `info`,
  `warning`, `danger`, `light`, `dark`, `link`.
- Put every brand color into `palette` once and name it in the roles, so one
  change reaches all of them.
- Text styles: `base`, `headings`, `monospace`, `monospace-inline`,
  `monospace-block` (`family`, `size`, `weight`, `line-height`, `color`,
  `background-color`, not all everywhere) and `link` (`weight`, `color`,
  `decoration`).
- Font sources: `bunny` or `google` (both load from Bunny Fonts, the same
  families), `system`. Font files (`file`) aren't loaded here.
- Only SVG logos are shown. Sizes: `small` (an icon), `medium`, `large`. A logo
  that disappears on one of the backgrounds needs a second version: copy the
  SVG, change its colors, and set `light` and `dark`.
- Keep keys you don't know, such as `defaults`: other tools read them.
- Foreground on background needs a contrast of at least 4.5:1; check `primary`
  too, it colors links and accents.
- A write that can't be used is refused with the line.

## Using a brand

- **Animations**: take its colours and font names over; a font with the source
  `bunny` or `google` works by its name (`font-family`).
- **Slide decks**: `brand: acme` in the deck's frontmatter (the file's name
  without `.brand.yml`). It sets colors, fonts and the logo over the deck's
  `theme:`; `class: invert` uses the brand's `dark` and `light`;
  `<!-- _class: no-logo -->` leaves the logo off a slide.
- **Typst documents**: `#show: style.with("report", brand: "acme")` (with
  `#import "@contexter/styles:0.1.0": style`). Applies print-safe brand colors,
  fonts (falling back to the style's bundled fonts when not installed), and the
  light-background SVG logo (`logo: false` hides the logo).
- **Anything else you make** in a place with a brand (SVGs, diagrams,
  drawings): read the brand file and use its colors and fonts.
- The project's default brand is `brand:` in its `README.md`, else its only
  brand file.

Check it: `render` a deck that uses it.
