---
pdm_version: "0.1"
id: css-core-fields-decision
name: CSS Core Fields and Layout Decision
slug: css-core-fields-decision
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
    target: css-core-plain-decision
---

# CSS Core Fields and Layout Decision

## Context

Pages of opposite character were built on plain: a landing page, a quiet inn, a dense ledger and a loud night market. Each had to write the same things by hand, or take away what plain had given: a dark section and every color in it, columns that stack where they do not fit, sections that reach the edges of the page, a typeface for titles, and corners that did not agree with one another.

## Decision

| Added | Where | Meaning |
|---|---|---|
| `space.between` | Contract | The space between the things inside. `gap` |
| A step given by `when()` | Contract | A title that is smaller where there is less room |
| `field` | Plain | A place with its own colors. Everything inside follows |
| `stack`, `row`, `cards`, `beside` | Plain | Ways of laying out. They take away the margins of what they lay out |
| `bands`, `band` | Plain | Sections that reach the edges, with their content held to a width |
| Typeface, that of titles, the color of titles, and two weights | Plain | Origins, as size and color already were. One weight is for the text, the other for titles, buttons and emphasis |
| One corner and one line | Plain | Every rectangle takes them from one place |

Only a name for a property that the contract did not reach was added to it. How things are laid out is a judgment, and stays in plain.

| Rejected | Reason |
|---|---|
| A dark theme in plain | It would be one more look to keep. A field makes a place dark, or any other color, from the same origins |
| Colors of a field calculated from its ground | Black or white can be chosen by contrast, but which of them suits a site cannot |
| Keeping the outer color of links where a field gives only text | On a dark ground they could not be read. They take the color of the text, and the site may give another |
| Layout names in the contract | They hold choices such as when to stack, and CSS already has the properties |
| Layout by classes | The markup would name the look. A site gives the layout to its own selector |
| An origin for the weight of titles alone | One more number to decide. A typeface with one weight is given it by the site |
| Cards rounder than buttons | No reason was found for the difference. A site that has one writes it |

A site's own rule is stronger than what a layout or `flow` does to the things inside, whatever element, class or attribute its selector names, where both stand in the same cascade layer.

## Consequences

- What was written for `css-core/0.4` builds as before. With plain, cards have the corner of buttons, where they had twice as much; the text of `h5` and `h6` is lighter; a plain `dialog`, `address`, and the `header` of a section or an article have space between paragraphs.
- New names of plain, such as `$family`, `$title`, `$box`, `field`, `row` and `band`, may meet names of a site that forwards both together or loads both without a namespace, and the build stops.
- A field does not change what the browser draws, such as the mark of a date input, unless the site gives `color-scheme`.
- The content of a `band` starts where that of the header and the footer does.
- A `band` is measured as a room, so an element inside it may ask for the width of the band.
