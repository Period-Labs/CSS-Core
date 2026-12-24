---
pdm_version: "0.1"
id: css-core-roles-decision
name: CSS Core Roles Decision
slug: css-core-roles-decision
type: architecture.decision
status: draft
created_at: 2026-12-25
updated_at: 2026-12-25
owners:
  - period-labs
relations:
  - type: related_to
    target: css-core-spec
---

# CSS Core Roles Decision

## Context

Core Standard CS-01 requires that a decision can be traced to its reason. CSS Core went through several vocabularies before reaching three roles. This records why the others were rejected, so that they are not proposed again without a new reason.

## Decision

Key is implicit. A designer may declare `primary` or `secondary` within key, or `strike` outside it.

Rank exists only within the ordinary flow. What has left the flow has simply left it, so strike has no rank.

| Rejected | Reason |
|---|---|
| `muted`, `attention` | They name an effect, not a reason. Subdued text is subordinate, so it is `secondary` |
| `danger` | It is false of the element: the danger lies in what follows. It also hid three things in one word: a reason, an intent and a look. A system may define a term such as `caution` for a scene |
| `pending`, `success` | They say what happened, not where the element stands. How a system maps them to roles is the system's concern |
| Two axes, emphasis and tone | Emphasis is how a reason looks. It is not a reason |
| Rank within strike | No case needed it |
| `extraordinary` as a role | A system can express it by supplying other values. The Core needs no name for it |
| `choice`, and any role for selection or the current page | HTML already states it. Five selected weekdays would be five "firsts", so selection is not rank |
| Assigning roles from CSS | The only case that seemed to need it was selection |
| A prefix for names | No real collision is known. An unknown attribute value already behaves as if CSS Core were absent, and variables are read only by elements that declare a role. Add a prefix when a real collision appears |

## Consequences

- The vocabulary is small enough to remember, and does not grow with the number of colors or statuses.
- CSS Core cannot tell whether a role was chosen well.
- A rejected idea may return when a case appears that the three roles, states and terms cannot express.
