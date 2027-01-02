---
pdm_version: "0.1"
id: css-core-site-system-decision
name: CSS Core Site System Decision
slug: css-core-site-system-decision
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
    target: css-core-reasons-decision
---

# CSS Core Site System Decision

## Context

With css-core/0.2 an element declared its reason in HTML, and each reason was defined in CSS. In use, the definitions repeated themselves, and the link between a declaration and its values was hard to see. What a site needs first is a place to write its colors, type, sizes and shapes once.

## Decision

A site writes its rules in base, and parts call them by name. CSS Core holds the system and the contract, and supplies presets, color names and tools beside them as a library. Sass is the formal way of writing.

| Rejected | Reason |
|---|---|
| Making the HTML declaration of reasons the main way of writing | It repeats, and it does not hold a site's type, colors and shapes. It remains as an option |
| Custom properties alone | They cannot stop a wrong name or type at build time, or combine several values under one name |
| Key color, unit of space or "refined" in CSS Core | Changing their values does not make the names false. They are the site's |
| Presets and color names inside the contract | They name values, which Core Standard does not allow a contract to do (CS-02, CS-04). In the same repository but outside the contract, they can be used as they are and replaced |
| Default values for the unit of space, the size of text and its ratio | They would be CSS Core's judgment of a look, made silently (CS-04) |
| Treating a tone as base | Base is the site's rules. A tone is one of the things it uses |
| `color` for the set of fill, text and line | It reads as one color |
| `paint`, `ink` for the same set | `paint()` is a CSS function, and ink belongs to print |
| One value for each traditional color name | Converted JIS values and the values known on the Web differ visibly for many names, and each has its use. One can be traced to its definition, the other is what people recognize |
| Letting a site rewrite the shared color values | The same name would no longer be traceable. A site's own set lies over them instead |
| Automatic conversion between screen and CMYK colors | The result depends on ink, paper and press |

The two series of named colors are called canonical and compatible. Canonical is the default and the fallback because it can be traced to its definition.

## Consequences

- css-core/0.2 stays valid. Nothing that uses it needs to change.
- A site needs a Sass build. The CSS it delivers needs nothing.
- The Owner decided to publish the Japanese color values with their sources. Two Munsell values have not been checked against the text of JIS Z 8102 (`scss/colors/ja.md`).
