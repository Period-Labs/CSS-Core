---
pdm_version: "0.1"
id: css-core-reasons-decision
name: CSS Core Reasons Decision
slug: css-core-reasons-decision
type: architecture.decision
status: draft
created_at: 2027-01-01
updated_at: 2027-01-01
owners:
  - period-labs
relations:
  - type: related_to
    target: css-core-spec
---

# CSS Core Reasons Decision

## Context

CSS Core was to grow from color to shape, space, font, effect and motion, so that a site can vary its design tone. The question was what an element should declare.

## Decision

An element declares a reason: the answer to "why this look, why this movement?" A reason is defined outside CSS Core and supplies only the values it decides. "Terms" such as `caution` were the first case of this, and are now called reasons.

| Rejected | Reason |
|---|---|
| Presets such as refined, pop or sharp in the Core | They are values, and they name an impression. An impression is a result, not a reason |
| Declaring physical values, such as a distance and a direction | They do not say why |
| `forward`, `back`, `into`, `out`, `appear` | They restate a movement as a verb. Replace a slide with a fade and the name is false (CS-02) |
| Using roles as the meaning of motion | A role says what comes first. It does not say why an element sinks rather than slides |
| Separating how a change is understood from how it feels | Both answer the same question. They differ only in the range over which they hold |
| A list of reasons in the Core | Reasons are the designer's, and have no fixed number |

CSS Core is divided into four layers because their owners differ: the browser's defaults (reset), the meaning (abstract), what a value acts on (physical), and the values and the technology (presentation). Only the last may change from site to site.

Where a reason supplies time, that time also replaces a component's own transition, colors included. CSS cannot add to a transition written elsewhere, only replace it, and one element should run on one time.

## Consequences

- One element can answer to several reasons, each deciding part of its values. This is why motion is divided into x, y, z, rotation, opacity and time.
- No new rule was needed for conflicts. The nearest range wins, as before (CC-08).
- CSS Core cannot tell whether a reason is good.
