---
pdm_version: "0.1"
id: css-core-site-spec
name: CSS Core Site System Specification
slug: css-core-site-spec
type: specification.core
status: draft
created_at: 2027-01-02
updated_at: 2027-01-02
owners:
  - period-labs
relations:
  - type: related_to
    target: css-core-spec
  - type: related_to
    target: css-core-site-system-decision
  - type: related_to
    target: css-core-plain-decision
  - type: related_to
    target: css-core-fields-decision
---

# CSS Core Site System Specification

Contract version: `css-core/0.5` (draft)

## Purpose

A site writes its rules once, and its parts only call them by name. CSS Core supplies the system and the names that may be written, and with them a library of shared definitions. It does not supply the look.

| Layer | Holds | Owner |
|---|---|---|
| CSS Core | The system and the contract; beside them, the library | CSS Core |
| base | Key color, unit of space, type, buttons, and the tone it uses | The site |
| parts | Selectors, and names from base | The site |

A tone such as "refined" is material that base chooses and uses. It is neither base itself nor part of CSS Core. External libraries are connected by the site, and are outside CSS Core.

The reference implementation is written in Sass. Its output is plain CSS.

```scss
// base
$key: core.coloring($fill: $key-color, $text: white);
$button: core.style((coloring: $key, shape: core.$racetrack, space: (inside: .5 1.5)));
// parts
button { @include base.apply(base.$button); }
```

## Contract

A style is a set of names and values. These are all the names. Each stands for the CSS property beside it.

| Name | Type | CSS |
|---|---|---|
| `coloring.fill` | color | `background-color` |
| `coloring.text` | color | `color` |
| `coloring.line` | color | `border-color` |
| `text.family` | any | `font-family` |
| `text.size` | size | `font-size` |
| `text.weight` | 1 to 1000, `normal`, `bold` | `font-weight` |
| `text.leading` | number, 0 or more | `line-height` |
| `text.tracking` | number | `letter-spacing`, in thousandths of an em |
| `shape.radius` | size, or steps | `border-radius` |
| `shape.ratio` | number above 0 | `aspect-ratio` |
| `shape.line` | thickness, or steps | `border-width`, and `border-style: solid` |
| `align` | `start`, `center`, `end` | `text-align` |
| `space.outside` | 1 to 4 of: length, %, steps, `auto`. May be negative | `margin` |
| `space.inside` | 1 to 4 of: length, %, steps. 0 or more | `padding` |
| `space.between` | 1 or 2 of: length, %, steps. 0 or more | `gap` |
| `effect.shadow` | any | `box-shadow` |
| `effect.surface` | any | `background-image` |
| `time.duration` | time or steps, 0 or more | `transition-duration` |
| `time.curve` | `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out` | `transition-timing-function` |
| `time.delay` | time, or steps | `transition-delay` |
| `motion.x`, `motion.y` | length, % or steps. May be negative | `translate`. The two are one movement: where a state gives one, the other is 0 |
| `motion.z` | length or steps. May be negative | `transform: perspective() translateZ()` |
| `motion.perspective` | thickness, or steps | The distance `z` is seen from. `z` without it stops the build. So does a `z` under one condition with a `perspective` under another and no second value, even where one condition lies within the other |
| `motion.rotate` | angle | `rotate` |
| `motion.opacity` | 0 to 1 | `opacity` |

- A **color** is a CSS color or `currentColor`. A **size** is a length or %, 0 or more. A **thickness** is a length, 0 or more. A length is 0 or a number with a CSS length unit. A list is separated by spaces.
- A **step** is a number without a unit. It counts what the site has decided once: `$unit` for space and motion, `$radius`, `$line`, and `$time` for duration and delay. 0 needs none of them.
- Every type also takes a CSS function, such as `var()`, `calc()` or `cubic-bezier()`. It is not examined. In `text.tracking` its result is still counted in thousandths of an em.
- Words are written without quotes. CSS values that are not listed, such as `inherit` or a system color, stop the build.
- **States**: `hover`, `press` and `disabled` take every name above. `enter` is the look an element appears from, and takes every name except `time`; its time is the element's. `motion` is written only in a state.
- `null` takes a value or a group away when styles are combined. A group left empty goes with it.

`coloring` is a set of colors that go together: what is filled, what is read on it, and the line around it. It is not one color.

### Requirements

| ID | Requirement |
|---|---|
| SS-01 | Only the properties of the table, and `transition-property` where time is written, are emitted, and only for what the site writes |
| SS-02 | A name outside the contract stops the build, and the message gives the names that may be used |
| SS-03 | A value that is not of its type stops the build |
| SS-04 | `$unit`, `$text-size`, `$radius`, `$line` (lengths above 0), `$time` (time above 0) and `$ratio` (number above 0) are decided once per site. Each may also be a CSS function, such as `var()`. Text of step *n* is `$text-size` × `$ratio`ⁿ. CSS Core has no value of its own for them: a style that needs one the site has not given stops the build |
| SS-05 | Styles combine value by value. A later one wins. An applied style with a fill and no text color gives a warning, and so does `enter` without `time`. States are not examined for this |
| SS-06 | Where states overlap, `disabled` is stronger than `press`, and `press` than `hover`, property by property |
| SS-07 | A disabled element (`:disabled` or `aria-disabled="true"`) does not respond to hover or press |
| SS-08 | Hover applies only where the pointer can hover |
| SS-09 | Time covers color, line color, shadow, opacity and motion, and every other property written by a state in the same `apply`. It replaces a transition written elsewhere for the element, where the cascade puts that one below |
| SS-10 | Under `prefers-reduced-motion: reduce`, `motion` does not move or turn the element, and an element with time has no transition at all, including a delay written elsewhere, where the cascade puts that one below. Color, shape, space and opacity still change, at once |
| SS-11 | A named color takes the site's own value, then the series chosen, then canonical (see Named colors) |
| SS-12 | The focus indicator is not changed |
| SS-13 | A number without a unit is that many times what the site has decided, as the table gives |
| SS-14 | A value given by `when()` is the first where its condition holds and the second where it does not, in every state. Both are of the type of the name. It is emitted as `@container` or `@media` |

### Sass interface

| Name | Result |
|---|---|
| `apply(styles...)` | A mixin. Combines the styles and emits them for the selector it stands in |
| `style(styles...)` | One style, combined and examined |
| `coloring($fill, $text, $line)` | The value of `coloring`. Any may be left out |
| `text($family, $step, $weight, $leading, $tracking)` | The value of `text`, with the size given as a step. The step may be given by `when()` |
| `step($n)` | The size of text of step *n* |
| `chars($n)` | *n* times `$text-size`: as wide as *n* full-width characters of step 0 |

### Widths

A condition is a width of the room an element has, or of the page:

| Condition | Measured |
|---|---|
| `room-below(w)`, `room-above(w)`, `room-between(from, to)` | The nearest element around it marked with the mixin `room` |
| `below(w)`, `above(w)`, `between(from, to)` | The page |

`when(condition, then, else)` gives a value of the contract that depends on one: `space: (inside: when(room-below(20em), .5, 1))`. Without `else`, nothing is written where the condition does not hold. It stands for one value, not a group, and does not stand inside another `when`. Where several conditions hold, each value follows its own.

Each condition is also a mixin of the same name, for rules of any kind: `@include room-below(20em) { … }`.

A width is given with its unit, and a number without one stops the build, except 0. So does a range whose first width is not the smaller, where the two can be compared: `20em` and `300px` cannot. The lower end is included, the upper is not.

| Written | In `room-below` and its like | In `below` and its like |
|---|---|---|
| `20em` | 20 full-width characters of the text there. Follows its size | 20 times the size the reader has set in the browser, whatever size the site gives its text |
| `chars(20)` | The same, by the text of the site. Stops where that is `var()` | 20 full-width characters of the text of the site. Stops where that is `var()`. Where `$text-size` is in `rem` and the site gives `html` a size of its own, it is off by that much, because CSS counts `rem` here from the reader's setting |
| `320px`, `$hd-ss` | Fixed. Does not follow larger text | The same |

`room` is for an element that has a width of its own, such as a grid cell or a section. An element whose content gives it its width collapses to 0. The rules reach what is inside the room, not the room itself, and do nothing where no element is marked.

### Layers

The output stands in no cascade layer, so it is stronger than every layer. A site that uses layers, such as Tailwind CSS `utilities`, writes its parts inside one: `@layer components { button { @include base.apply(base.$button); } }`.

## Named colors

The names of traditional colors are shared by a culture, but different sources give one name different values.

| Series | Value | Requirement |
|---|---|---|
| `canonical` | Derived from the source that defines the name | Required. The source and the method of conversion are recorded |
| `compatible` | The value the name is widely known by on the Web | Optional. Where it was collected is recorded |

`$prefer` selects the series for a whole site, and `canonical` is the default. Where a name has no compatible value, its canonical value is used.

A site makes its own set with `$own`, which lies over the shared names:

```scss
// colors.scss of the site
@forward 'css-core/scss/colors/ja' with (
  $prefer: compatible,
  $own: ('藍色': canonical, '桜色': #fbe4e6, '暖簾の藍': #14536b)
);
```

An entry of `$own` chooses a series for one name, gives a name the site's own value, or adds a name. `$藍色` and `color('藍色')` both follow the site's set; an added name is read with `color()`. The shared values are not changed: `color(name, series)` passes over `$own`. `source(name)` tells whether the value is `own`, `compatible` or `canonical`. An unknown name or series, or a value that is not a color, stops the build.

## Library

The repository also supplies values and tools. They are outside the contract: an implementation conforms without them, and a site may use its own instead.

They are kept apart because Core Standard asks that a Core decide no value silently (CS-04), that a name stay true when its value changes (CS-02), and that what no two parties would dispute be a tool (CS-08). Here, the Core these rules bind is read as the contract. A preset fails CS-02 by design: it names a value.

**Presets.** A value may be a preset only if it is defined outside CSS Core, so that changing it would make its name false. A full-HD screen of 1900px is not full HD. A key color of another hue is still the key color, so it belongs to base. No preset is a judgment of CSS Core.

Shapes: `$racetrack`, `$circle`, `$square`. Proportions, width over height: `$aspect-sd`, `$aspect-hd`, `$aspect-scope` (12:5), `$aspect-photo`, `$aspect-silver` (√2), `$aspect-golden`. Screens, by the long side (`-ls`) and the short side (`-ss`), which stay true when a screen is turned: `$vga`, `$hd` (720p), `$fhd` (1080p), `$wqhd` (1440p), `$uhd-4k` (2160p) and `$dci-4k`, as in `$fhd-ls`. They are pixels of the screen. A page on a screen that enlarges has fewer CSS pixels, so they suit the size of an image or a limit, not finding out which screen is used.

**Japanese color names.** `scss/colors/ja` supplies 145 names in both series. The canonical source is JIS Z 8102, which gives Munsell values rather than sRGB. Canonical values are therefore conversions, not values stated by JIS. Sources, method and uncertain values are in [`scss/colors/ja.md`](../scss/colors/ja.md).

**Tools.** They hold no look of their own and ask for what they need: `center-block`, `center-inside`, `wrapped-image`, `marker`, `edged-text`.

**Plain.** `presentation/plain` is a Presentation for a site that has decided nothing: what its numbers rest on is in [its README](../presentation/plain/README.md). Every number in it is a multiple of an origin or a share in a mix of colors, so a site writes only how it differs. It also gives ways of laying out, and fields: places whose ground has its own color, where text, links, lines, cards and buttons follow. It is a replaceable example of base and parts, not a default of CSS Core.

## Print (concept only)

Nothing here is implemented. A site would give a color in two forms, for screen and for print, without automatic conversion between them, because the result depends on ink, paper and press. The site would also set the limit on total ink. Browsers print with the screen's colors and do not support `device-cmyk()`, so CMYK output needs a dedicated formatter.

## Limits

- `space.between` does nothing unless the element lays out what is inside with grid, flex or columns. The contract does not hold `display`, and CSS Core does not check this.
- One element has one time.
- A property CSS cannot blend, such as `text-align` or an image, changes at once.
- What `disabled` and `enter` both write is not part of a disabled element's entrance.
- The width of a page cannot follow `var()`, because CSS does not read it in a media query. The room of an element follows the size of text there.
- `press` is for elements that can be pressed. CSS Core does not check this.
- CSS Core does not judge contrast, or whether a tone suits its purpose.
- Browsers without `@starting-style` show the element at once, without an entrance.

The roles and reasons declared in HTML ([css-core/0.2](css-core-spec.md)) remain available and are optional. The site system does not need them. The two are separate contracts: conformance to `css-core/0.5` does not include `css-core/0.2`, nor the reverse.

## Conformance

`conformance/site.mjs` examines SS-01 to SS-14. `SCSS=folder` examines another Sass implementation in place of `scss/`. It offers the interface above from the folder, and the functions of `scss/colors/_names.scss` from `colors/names`. An implementation conforms to `css-core/0.5` when every check passes. The library is examined as well where it is supplied whole. `conformance/plain.mjs` examines the plain Presentation, and is not part of conformance.
