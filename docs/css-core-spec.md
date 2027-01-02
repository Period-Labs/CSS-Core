---
pdm_version: "0.1"
id: css-core-spec
name: CSS Core Specification
slug: css-core-spec
type: specification.core
status: draft
created_at: 2026-12-24
updated_at: 2027-01-02
owners:
  - period-labs
relations:
  - type: related_to
    target: css-core-roles-decision
  - type: related_to
    target: css-core-reasons-decision
  - type: related_to
    target: css-core-site-spec
---

# CSS Core Specification

Contract version: `css-core/0.2` (draft)

## Purpose

CSS decides which declaration wins. It does not know what position an element holds in a design. CSS Core gives that position a name, and guarantees that it behaves the same way everywhere.

It also connects a reason to the physical values that answer it: why this shape, this space, this movement. A look or a movement is the result of reasons, and CSS Core makes the reasons, not the values, what an element declares.

Since `css-core/0.3`, declaring roles and reasons in HTML is optional. The [site system](css-core-site-spec.md) does not need it.

The designer decides which position an element holds. The brand decides how it looks. CSS Core decides neither.

## Scope

In the Design Abstraction Model, a role is an Expression Specification value; CSS Core turns it into CSS inside Realization. Brand CSS corresponds to the Site Manner layer in Codes.

In scope: roles; how reasons are declared and composed; and the names and behavior of the physical inputs shape, space, color, font, effect and motion.

Out of scope: every value, every particular reason, layout, components, and whether a role or a reason was chosen well.

### Layers

| Layer | Owns | File |
|---|---|---|
| reset | Removal of browser defaults. Optional | `src/core.css` |
| abstract | Roles, states, and the composition of reasons | `src/abstract.css` and the cascade |
| physical | The physical inputs, and the behavior of motion | `src/physical.css` |
| presentation | Reasons with their values, and the connection to a technology such as Tailwind CSS. A replaceable example, outside conformance | `presentation/` |

Presentation refers to the other layers. They MUST NOT refer to it. Choosing a value is a value judgment, so values belong to the brand.

### Order of layers

```css
@layer reset, base, components, css-core, utilities;
```

Later layers are stronger, and a style outside layers is stronger than all of them. Every file of CSS Core states this order, so the files may load in any order among themselves. A page whose own layers load before CSS Core, or which adds a layer such as `theme`, MUST state the whole order before anything else. CC-10, CC-12 and CC-16 hold under this order.

## Requirements

CSS Core meets the roles, brand input, reasons, physical input, states, components, rules and conformance requirements below.

### Roles

**Key** is the base tone of the design. It exists implicitly across the site. **Strike** steps out of it and calls for attention. Rank exists only within key.

| Role | Position | HTML |
|---|---|---|
| key | In the ordinary flow | nothing |
| primary key | First in the ordinary flow | `data-key="primary"` |
| secondary key | Subordinate in the ordinary flow | `data-key="secondary"` |
| strike | Out of the ordinary flow | `data-strike` |

An element declares at most one role. A role is the designer's decision, not a fact about the element: the same "Leave" button may be any of them, depending on what the screen intends.

### Brand input

For `primary`, `secondary` and `strike` a brand MAY supply `--<role>-ink` (text), `--<role>-fill` (background) and `--<role>-line` (border), and the same with `-hover-`, for example `--primary-hover-fill`. It MAY supply `--disabled-ink`, `--disabled-fill` and `--disabled-line`.

A brand may own any number of colors. CSS Core knows neither their number nor their names.

### Reasons

A reason answers the question "why does it look, or move, this way?" It is the designer's, so CSS Core MUST NOT know the name or the number of reasons. A system defines each by supplying the physical inputs and role values that the reason decides, and only those.

An element declares its reasons with `data-reason`, a list separated by spaces. An empty value declares none, and a value made only of spaces MUST NOT be used. A reason holds over the element and what is inside it, except for a displacement and its delay (see Motion).

```css
[data-reason~="hospitable"]  { --motion-duration: 2s; --space-unit: 5.5px; }   /* over one scene */
[data-reason~="felt"]        { --motion-duration: .1s; }                       /* on one button */
[data-reason~="felt"]:active { --motion-z: -90px; }
```

A `felt` button in a `hospitable` scene takes its space from the scene and its time from itself. The scene runs on the time of the one who welcomes, the button on the time of the one who presses it. What a reader calls the tone of a site is the impression left by the reasons that hold over all of it. That impression is a result, so it is not a reason.

### Physical input

| Input | Variables |
|---|---|
| shape | `--shape-control` (corner of what is operated), `--shape-surface` (corner of what contains), `--shape-line` |
| space | `--space-unit` (density), `--space-apart` (between sections) |
| color | `--color-ground`, `--color-surface`, `--color-ink`, `--color-line`, and the role values above |
| font | `--font-body`, `--font-heading`, `--font-size`, `--font-ratio`, `--font-leading`, `--font-heading-weight` |
| effect | `--effect-surface`, `--effect-depth` |
| motion | See below |

`--font-ratio` is one step of the type scale: a size `n` steps up is `--font-size` multiplied by the ratio `n` times, and a step down divides it.

### Motion

| Part | Variables | Type | Reaches |
|---|---|---|---|
| displacement: how far from its own place | `--motion-x`, `--motion-y`, `--motion-z`, `--motion-rotate`, `--motion-opacity` | length for x, y and z; angle; number from 0 to 1 | that element only |
| start | `--motion-delay` | time, with a unit even when zero | that element only |
| time | `--motion-duration`, `--motion-curve` | time, with a unit even when zero; easing function | everything inside |
| viewing distance | `--motion-perspective`. Without it `z` has no effect | length | everything inside |

An element moves between its displacement and its own place. When it is displaced is a state, and states belong to HTML and CSS: `:active` while pressed, `@starting-style` on entering. CSS Core defines no names for them.

The root element never moves. Its reasons supply values to what is inside it.

A value of the wrong type is an error in the presentation, and MUST be detectable. CSS drops the declaration that reads it, so `--motion-x` and `--motion-y` may be lost together, and so may `--motion-duration` and `--motion-curve`. No other input is affected.

### States

A role is where the designer places an element. A state is what the user or the situation has made of it. States belong to HTML, so CSS Core defines no names for them. It guarantees only that hover and disabled do not disturb a role (CC-03, CC-04).

Selection (`:checked`, `aria-selected`, `aria-pressed`, `aria-current`) is a state, not a role. If an element with a role also shows its selection, the brand supplies different values for that state, including the hover values, in the same way as a reason.

### Components

A component that gives a role its own look SHOULD hold references, not values. A value written on the element is nearer than any scope (CC-08), so it would defeat every reason around it.

```css
.tag     { --primary-fill: var(--tag-primary-fill); }  /* reference only */
[data-reason~="caution"] { --tag-primary-fill: mistyrose; }   /* the scope wins */
```

### Rules

- **CC-01** An element that declares no role is key, and the abstract layer MUST NOT touch it.
- **CC-02** A role MUST resolve to the values supplied for that role.
- **CC-03** Hover MUST NOT change the role. A hover value not supplied keeps the resting value.
- **CC-04** A disabled element (`:disabled`, `aria-disabled="true"`) MUST NOT react to hover, even when the brand supplied no disabled value.
- **CC-05** The focus indicator MUST NOT be altered.
- **CC-06** A value not supplied MUST behave as if CSS Core were absent, and a role with no value MUST be detectable.
- **CC-07** A resolution MUST NOT leak into a nested element.
- **CC-08** The nearest enclosing scope that supplies a value wins. When several reasons on one element supply the same value, the ordinary cascade decides. Every rule here holds unchanged under any reason.
- **CC-09** A brand's direct, unlayered style MUST win over CSS Core.
- **CC-10** The result MUST NOT depend on whether the brand or CSS Core loads first.
- **CC-11** Key, every role, and every role changed by a reason SHOULD be distinguishable at rest, both from each other and from each other's hover. Identical looks MUST be detectable.
- **CC-12** The reset is optional. Every other rule MUST hold without it.
- **CC-13** A physical input not supplied MUST NOT be replaced by a value of CSS Core's choosing. As in CC-06, what would read it behaves as if it were not written.
- **CC-14** Reasons compose value by value. Removing one input MUST NOT change what the others do, except that `z` needs the viewing distance, and the delay and the curve need the duration. A displacement MUST NOT reach another element.
- **CC-15** Under `prefers-reduced-motion: reduce`, nothing travels, and nothing governed by a reason's time takes time. A component's own transition, where no reason supplies time, is the component's responsibility. Opacity still applies, because it may carry a state.
- **CC-16** The order of strength is reset, components, CSS Core, utilities. A connection to a technology MUST hold references only, and the same reasons MUST give the same look under each connection. The values of reasons are kept apart from it.
- **CC-17** An element that declares no reason MUST NOT be moved by CSS Core, even when motion values are supplied. A reason that supplies no value MUST be detectable.

### Conformance

An implementation conforms when it passes every case in `conformance/vectors.json` in both load orders, and every check in `conformance/layers.mjs`. The second half of CC-17, and values of the wrong type, concern a presentation and are examined by `conformance/reasons.mjs`. That one look holds under every technology can only be shown for the connections compared, which today is Tailwind CSS with plain CSS. The implementation in `src/` is a replaceable reference. CC-11 and the second half of CC-06 concern a brand, and are examined by the brand check.

## Limits

- CSS Core can tell that a reason has a name and a value. It cannot tell whether the reason is a good one, or whether the value answers it.
- While `--motion-x`, `-y`, `-z` or `-rotate` is supplied, the element forms a containing block, as with any transform. An element at rest does not.
- While `--motion-duration` is in force, it replaces the `transition` of every element with a reason, colors included. A component that needs another transition there writes it in the utilities layer or outside layers. Where no reason supplies time, the component keeps its own.
- CSS Core cannot say that a role was chosen badly, for example that an important action is too quiet.
- The brand check finds identical looks, not merely similar ones. Contrast is the brand's responsibility.
- Color alone does not convey meaning. The text or markup must also state it.
- Unlayered legacy CSS wins over CSS Core (CC-09). A legacy site must put that CSS in a lower cascade layer first, or migrate screen by screen.

## Open questions

- Whether effect and line width should also follow a role, for example a shadow only on primary. Not included until two sites need it.
- How a reason that is unknown should be recorded. Core Standard CS-01 forbids inventing one.
- Entering as the page is scrolled, and staggering a sequence, are left to Presentation.
