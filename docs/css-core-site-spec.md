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
---

# CSS Core Site System Specification

Contract version: `css-core/0.3` (draft)

## Purpose

A site writes its rules once, and its parts only call them by name. CSS Core supplies the system, the names that may be written, and definitions everyone shares. It does not supply the look.

| Layer | Holds | Owner |
|---|---|---|
| CSS Core | The system, the contract, the presets, the tools | CSS Core |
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

A style is a set of names and values. These are all the names.

| Name | Values |
|---|---|
| `coloring` | `fill`, `text`, `line` |
| `text` | `family`, `size`, `weight`, `leading`, `tracking` (thousandths of an em) |
| `shape` | `radius`, `ratio`, `line` (thickness) |
| `align` | `start`, `center`, `end` |
| `space` | `outside`, `inside`, one to four values each. A number without a unit counts steps of `$unit` |
| `effect` | `shadow`, `surface` |
| `time` | `duration`, `curve`, `delay` |
| `hover`, `press`, `disabled` | Any of the above, and `motion` |
| `enter` | The look and the `motion` an element appears from. Its time is the element's `time` |
| `motion` (in a state only) | `x`, `y`, `z`, `perspective`, `rotate`, `opacity` |

`coloring` is a set of colors that go together: what is filled, what is read on it, and the line around it. It is not one color.

| ID | Requirement |
|---|---|
| SS-01 | What a site does not write is not emitted |
| SS-02 | A name outside the contract stops the build, and the message gives the names that may be used |
| SS-03 | A value of the wrong type stops the build. `var()`, `calc()` and other functions are passed to CSS unexamined |
| SS-04 | `$unit`, `$text-size` and `$ratio` are decided once per site. Text of step *n* is `$text-size` × `$ratio`ⁿ |
| SS-05 | Styles combine value by value. A later one wins. `coloring()` may omit any color; a style with a fill and no text color gives a warning |
| SS-06 | A preset has the value its name states |
| SS-07 | A disabled element (`:disabled` or `aria-disabled="true"`) does not respond to hover or press |
| SS-08 | Hover applies only where the pointer can hover |
| SS-09 | Under `prefers-reduced-motion: reduce`, there is no travel and no transition time. Color and opacity still change |
| SS-10 | The focus indicator is not changed |
| SS-11 | A named color takes the site's own value, then the series chosen, then canonical (see Named colors) |

## Presets

A value may be a preset only if changing it would make its name false. A full-HD screen of 1900px is not full HD. A key color of another hue is still the key color, so it belongs to base.

Shapes: `$racetrack`, `$circle`, `$square`. Proportions, width over height: `$aspect-sd`, `$aspect-hd`, `$aspect-scope` (12:5), `$aspect-photo`, `$aspect-silver` (√2), `$aspect-golden`. Screen widths: `$screen-vga`, `$screen-hd`, `$screen-full-hd`, `$screen-wqhd`, `$screen-uhd-4k`, `$screen-dci-4k`.

## Tools

Tools hold no look of their own and ask for what they need: `below`, `above` and `between` (a width; the lower end is included, the upper is not), `center-block`, `center-inside`, `wrapped-image`, `marker`, `edged-text`.

## Named colors

The names of traditional colors are shared by a culture, but different sources give one name different values. They therefore do not meet the preset criterion, and have their own.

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

For Japanese color names, the canonical source is JIS Z 8102, which gives Munsell values rather than sRGB. Canonical values are therefore conversions, not values stated by JIS. `scss/colors/ja` supplies 145 names in both series. Its sources, its method and its uncertain values are in [`scss/colors/ja.md`](../scss/colors/ja.md).

## Print (concept only)

Nothing here is implemented. A site would give a color in two forms, for screen and for print, without automatic conversion between them, because the result depends on ink, paper and press. The site would also set the limit on total ink. Browsers print with the screen's colors and do not support `device-cmyk()`, so CMYK output needs a dedicated formatter.

## Limits

- One element has one time. `time` replaces a transition written elsewhere for the same element.
- `press` is for elements that can be pressed. CSS Core does not check this.
- CSS Core does not judge contrast, or whether a tone suits its purpose.
- Browsers without `@starting-style` show the element at once, without an entrance.

The roles and reasons declared in HTML ([css-core/0.2](css-core-spec.md)) remain available and are optional. The site system does not need them.

## Conformance

`conformance/site.mjs` examines SS-01 to SS-11. `SCSS=folder` examines another Sass implementation in place of `scss/`. An implementation conforms to `css-core/0.3` when every check passes.
