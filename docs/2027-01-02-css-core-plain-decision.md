---
pdm_version: "0.1"
id: css-core-plain-decision
name: CSS Core Plain Presentation Decision
slug: css-core-plain-decision
type: architecture.decision
status: draft
created_at: 2027-01-02
updated_at: 2027-01-02
owners:
  - period-labs
relations:
  - type: related_to
    target: css-core-site-spec
  - type: related_to
    target: css-core-site-system-decision
---

# CSS Core Plain Presentation Decision

## Context

CSS Core decides no look, so a page that uses only CSS Core is bare text. A site had to decide everything before it could show anything. The Owner asked for a state that is safe and has no character, as the ideal of a website would be, and for every number to be relative to a default.

## Decision

A plain Presentation is supplied beside the contract. Every number in it is a multiple of an origin or a share in a mix of colors, and a site writes only how it differs from plain. A tone is such a difference.

For this, a number without a unit counts what the site has decided in every place where it can: corners, lines, time and movement, as it already did for space.

| Rejected | Reason |
|---|---|
| Plain as the default of CSS Core | A default is a judgment made silently (CS-04). A site chooses plain by using it |
| Calling plain the best practice of thirty years | It cannot be shown. Its README separates the values that rest on a published standard from those that are custom or judgment |
| One origin for everything | Length, time and color cannot be derived from one another |
| A multiple of the ratio of headings | Twice 1.25 is not twice the difference. `$step` multiplies the number of steps instead |
| Names of screens by width, such as `fhd-w` | Width is 1920 only while the screen lies on its side. The long and the short side are always true |
| `4k` alone | Two screens have that name |
| A width as a number without a unit | It would mean characters here and steps elsewhere. `20em` already says it |
| The `if()` of CSS for values that depend on a width | It reads the page, a feature or a custom property, not the room an element has, and only some browsers have it. `when()` is written as a value in the same way, and comes out as `@container` or `@media` |
| Only the width of the page for changes of layout | It cannot follow the size of text in the browser, and a part may stand in a narrow place on a wide page |

Values that are definitions, such as 1920, are not relative. They are used by name and never written as a number.

## Consequences

- What was written for `css-core/0.3` builds as before, with these exceptions. The names of screens, such as `$screen-full-hd`, are now `$fhd-ls` and its like. Where a site forwards CSS Core together with a file of its own, or loads both without a namespace, new names such as `$radius`, `$line`, `$time`, `room` and `when` may meet names of the site, and the build stops. Lists with a slash or in brackets, which the contract never gave, stop as well.
- Plain needs `pow()` and `color-mix()`. CSS Core itself needs `pow()` only where a site gives `$ratio` as `var()`.
