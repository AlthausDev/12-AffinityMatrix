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

## Audit findings

The agreed engine is already active through SemanticAnalysisService and VectorProfileAnalysis. The existing independent oracle in semantic-vector-stress.spec.ts checks the six response multipliers, all 49 coordinates, all 1,176 unordered distinct coordinate pairs, representative full and sparse profiles, six sex/orientation combinations, three experience contexts, risk and extremity, and deterministic answer ordering. The catalogue suite checks the current 510 practices and role-vector coverage. The calibration suite already distinguishes missing evidence, rejection, boundaries, fantasy, scoped preference and provisional complexes.

Source review confirms the agreed weighted absolute denominator, signed sum, Welford population variance, separate coverage/amplitude and distinct-practice counts. Prerequisites resolve from original favorite/like answers once; boundaries are not overwritten. Intersections use row products, not products of final scores. Necessity uses explicitly declared contrast evidence and remains provisional in its absence. Specialization partitions by category, role and scope.

Additional 0.4.7 tests:
- 66 signed-axis/pole comparisons across 11 bipolar axes and six profile combinations, with an independent oracle for each pole.
- Reconstruct totals across three independent disjoint partitions: category, role and target site.
- Distinguish zero net direction with full positive interest from rejection and no evidence.
- Verify constant affinity under increasing equal-response evidence, and separate coverage from affinity.
- Verify separate answer and distinct-practice counts when multiple scopes belong to one practice.

No production calculation, editorial weight, catalogue identity, data format or UI is modified in this validation commit.

### Limitations retained intentionally

The unit of aggregation is the applicable answered role/scope key, not an equally weighted practice or category. Changing that would redefine the agreed model. Unequal catalogue support across poles is not artificially balanced; a signed net zero does not establish absence of interest. Scope and practice counts remain distinct. The contrast definition and complex thresholds are editorial conventions, not empirically established psychometric measurements. A zero coordinate in an exploratory filtered comparison is not by itself explicit necessity-contrast evidence. No causal, clinical or consent inference follows from the numerical results.

Final acceptance requires the full CI and quality audit. Interpretation, chart wording and richer combinations remain in 0.4.8.
