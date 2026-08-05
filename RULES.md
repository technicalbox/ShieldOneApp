# ShieldOne Engineering Rules

These rules are mandatory.

Breaking them requires explicit approval.

---

# Rule 1

ShieldOne is the source of truth.

Guardian AI is never merged.

Only reusable intelligence is imported.

---

# Rule 2

Never rewrite working code.

Always search

ShieldOne

↓

Guardian AI

↓

Only then create new code.

---

# Rule 3

Never break existing functionality.

Every feature must continue working.

---

# Rule 4

Never overwrite working algorithms.

Preserve existing behavior.

Only improve compatibility.

---

# Rule 5

Never duplicate business logic.

One implementation.

One source of truth.

---

# Rule 6

Never increase AI usage unnecessarily.

Always attempt

Threat Memory

↓

SQLite

↓

Regex

↓

Rules

↓

Providers

before Gemini.

---

# Rule 7

Gemini is the final reasoning engine.

It is never the primary detector.

---

# Rule 8

Every confidence score must be explainable.

No magic numbers.

No hidden decisions.

---

# Rule 9

Every detection must record

Matched keywords

Matched regex

Matched rules

Provider matches

Threat Memory matches

Confidence adjustments

Decision path

---

# Rule 10

Context beats keywords.

Never classify something as dangerous using a single keyword.

Require contextual combinations whenever possible.

---

# Rule 11

Always prefer

deterministic

reproducible

testable

logic over probabilistic AI.

---

# Rule 12

Keep datasets editable.

Master format

JSON

CSV

Runtime format

SQLite

---

# Rule 13

Every imported Guardian AI module must include

Original location

Purpose

Reason for import

Compatibility changes

---

# Rule 14

Never delete useful code.

Deprecate first.

Delete only when replacement is verified.

---

# Rule 15

Every new module requires

Unit tests

Type safety

Error handling

Documentation

---

# Rule 16

Performance targets

Local detection <100ms

Provider stage <3s

AI stage <8s

Avoid unnecessary network requests.

---

# Rule 17

Always fail gracefully.

Provider unavailable

↓

Continue

Gemini unavailable

↓

Return deterministic analysis

Never crash the pipeline.

---

# Rule 18

Security first.

Validate every input.

Sanitize every output.

Never trust client data.

Never expose secrets.

---

# Rule 19

Architecture freeze.

No architectural redesigns without explicit approval.

Focus on implementation quality.

---

# Rule 20

Every change must satisfy

Reliability

Performance

Maintainability

Explainability

Security

If not, reject the change.