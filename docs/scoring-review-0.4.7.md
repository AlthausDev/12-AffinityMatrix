# DesireSync 0.4.7 — Scoring and evidence review

Status: opened from the verified 0.4.6.0 integration (`971d7f2`). This is the working review plan, not evidence that the scoring changes are complete.

## Scope

- Reconcile the current semantic-analysis implementation with the agreed [vector model](semantic-vector-model-0.4.md).
- Characterize existing behavior using synthetic profiles and independent row-wise calculations across all 49 coordinates.
- Audit normalization, signed poles, zero versus missing evidence, coverage, amplitude, dispersion, necessity contrasts, selectivity and contextual intersections.
- Review boundary preservation, non-cascading dependencies and applicability. Preserve original stored answers and distinguish preference, intent, evidence and consent.
- Inspect role/scope duplication and correlated evidence; identify any weighting changes requiring explicit semantic decisions before implementation.
- Keep interpretation and presentation changes in 0.4.8 except for defects necessary to expose the correct numerical contract.

## Exit evidence

Document formulas, assumptions, known limitations and synthetic fixtures. Separate refactoring from intentional changes in calculation semantics. Verify architecture, strict typing, tests, build and quality audit; do not integrate a failing increment.
