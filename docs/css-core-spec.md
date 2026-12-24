---
pdm_version: "0.1"
id: css-core-spec
name: CSS Core Specification
slug: css-core-spec
type: specification.core
status: draft
created_at: 2026-12-24
updated_at: 2026-12-25
owners:
  - period-labs
relations:
  - type: related_to
    target: css-core-roles-decision
---

# CSS Core Specification

Contract version: `css-core/0.1` (draft)

## Purpose

CSS decides which declaration wins. It does not know what position an element holds in a design. CSS Core gives that position a name, and guarantees that it behaves the same way everywhere.

The designer decides which position an element holds. The brand decides how it looks. CSS Core decides neither.

## Scope

In the Design Abstraction Model, a role is an Expression Specification value; CSS Core turns it into CSS inside Realization. Brand CSS corresponds to the Site Manner layer in Codes.

In scope: the color of text, background and border.

Out of scope: layout, spacing, typography, motion, components, palettes, and whether a role was chosen well.

## Requirements

CSS Core meets the roles, brand input, states, terms, components, rules and conformance requirements below.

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

### States

A role is where the designer places an element. A state is what the user or the situation has made of it. States belong to HTML, so CSS Core defines no names for them. It guarantees only that hover and disabled do not disturb a role (CC-03, CC-04).

Selection (`:checked`, `aria-selected`, `aria-pressed`, `aria-current`) is a state, not a role. If an element with a role also shows its selection, the brand supplies different values for that state, including the hover values, in the same way as a term.

### Terms

A system MAY define its own terms, such as `caution`, by supplying different role values within a scope. CSS Core MUST NOT know the names of terms.

### Components

A component that gives a role its own look SHOULD hold references, not values. A value written on the element is nearer than any scope (CC-08), so it would defeat every term around it.

```css
.tag     { --primary-fill: var(--tag-primary-fill); }  /* reference only */
.caution { --tag-primary-fill: mistyrose; }            /* the scope wins */
```

### Rules

- **CC-01** An element that declares no role is key, and MUST NOT be touched.
- **CC-02** A role MUST resolve to the values supplied for that role.
- **CC-03** Hover MUST NOT change the role. A hover value not supplied keeps the resting value.
- **CC-04** A disabled element (`:disabled`, `aria-disabled="true"`) MUST NOT react to hover, even when the brand supplied no disabled value.
- **CC-05** The focus indicator MUST NOT be altered.
- **CC-06** A value not supplied MUST behave as if CSS Core were absent, and a role with no value MUST be detectable.
- **CC-07** A resolution MUST NOT leak into a nested element.
- **CC-08** The nearest enclosing scope that supplies a value wins. Every rule here holds unchanged under any term.
- **CC-09** A brand's direct, unlayered style MUST win over CSS Core.
- **CC-10** The result MUST NOT depend on whether the brand or CSS Core loads first.
- **CC-11** Key, every role, and every role changed by a term SHOULD be distinguishable at rest, both from each other and from each other's hover. Identical looks MUST be detectable.

### Conformance

An implementation conforms when it passes every case in `conformance/vectors.json` in both load orders. The implementation in `src/` is a replaceable reference. CC-11 and the second half of CC-06 concern a brand, and are examined by the brand check.

## Limits

- CSS Core cannot say that a role was chosen badly, for example that an important action is too quiet.
- The brand check finds identical looks, not merely similar ones. Contrast is the brand's responsibility.
- Color alone does not convey meaning. The text or markup must also state it.
- Unlayered legacy CSS wins over CSS Core (CC-09). A legacy site must put that CSS in a lower cascade layer first, or migrate screen by screen.
