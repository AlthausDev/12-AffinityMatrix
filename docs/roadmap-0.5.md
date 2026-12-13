# DesireSync 0.5 — Comparator 2.0

Status: 0.5.0.0 opened on 2026-12-14 from the verified main release `e09e7e6`. Detailed design and subdivision remain proposals for review. Stable baseline: 0.4.9.0 (CI 49181753198 and quality audit 49181753313 successful). See the [completed 0.4 roadmap](roadmap-0.4.md) and [final engineering audit](final-audit-0.4.9.md).

## Objective

Improve the comparison of two profiles while preserving the distinction between individual preference and interpersonal compatibility. Reuse the validated semantic evidence model where it adds explanatory value, without replacing the existing role/scope matching contract by a similarity score.

## Initial work (0.5.0.0)

- Inventory the existing comparison domain, preference compatibility policy, application service, UI and characterization tests.
- Establish synthetic comparison fixtures, including incomplete and asymmetric evidence, complementary and mutual roles, boundaries, and missing counterpart metadata.
- Define the comparison contract and presentation requirements before changing weights, classifications, aggregation or UI.
- Review local and portable profile workflows, including comparison without saving as a candidate, not an implemented feature.

## Candidate later increments

1. Comparison semantics and evidence contract.
2. Role/scope matching and coverage validation.
3. Semantic comparison and explanatory combinations.
4. Comparative dashboard, detailed results and accessible bilingual presentation.
5. Regression, performance, privacy, security and documentation review.

These are proposed work packages, not authorized numerical decisions or fixed version commitments. Retain the series integration branch develop_0.5.0.0; create subsequent numbered increments from its verified head and preserve historical branches. Main remains the stable release branch until authorized consolidation.

## Constraints and exit evidence

No backend, accounts, remote processing or tracking. Preserve catalogue identity, profile storage and portable compatibility; distinguish unanswered from rejected, conditioned and bounded responses. A comparison is not consent, diagnosis or probability. Keep role compatibility separate from individual affinity; characterize and justify any deliberate numerical change. Use synthetic profiles only. Require strict typing, architecture ratchet, CI tests, production build and dependency audit before integration. Keep future report generation in 0.6 and wider integrations outside this scope.
