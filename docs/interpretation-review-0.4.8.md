# DesireSync 0.4.8 — Interpretation and presentation review

Status: opened from verified 0.4.7.0 integration (`124491d`). The 0.4.7 CI (49179298951) and quality audit (49179298878) passed, including five new mathematical regression tests; no scoring formulas were altered.

## Scope

- Audit existing deterministic interpretations and the dashboard's current use of signed affinity, amplitude, dispersion, selectivity, coverage and necessity.
- Preserve the verified numerical model, stable catalogue identifiers and profile/export contracts.
- Distinguish no evidence, measured zero, balanced bipolar preferences and sparse or provisional results in text and charts.
- Review complex interpretations and evidence thresholds against synthetic profiles; avoid causal, clinical or consent claims.
- Improve bilingual wording and visualization only where the current presentation is deficient; do not rebuild already accepted work.

## Exit evidence

Record concrete findings and any corrections, test interpretation and presentation against representative profiles, and require successful CI and quality audit before integration.

## Findings and targeted corrections

The existing dashboard already has all 49 bilingual dimension definitions, per-band authored readings, diverse highlights, two weighted preference maps and ten relative comparisons. Missing results are excluded from highlights and markers. The application preserves the 12 complex results with provisional flags and suppresses their bands when evidence is inadequate; complexes are not currently rendered by this dashboard component. No new complex UI is introduced in this maintenance increment.

Four presentation discrepancies were identified: signed zero with positive interest versus no interest was indistinguishable; a tiny nonzero unipolar score could round to zero and receive a rejection reading; a single distinct practice could produce an unqualified strong reading; and the amplitude map wording implied an unweighted count. Corrected these without changing calculation, selection, layout structure or storage. Relative comparisons now distinguish missing comparable answers from measured zero on both sides. A small contextual note identifies readings based on one distinct practice, without introducing an arbitrary coverage threshold. Near-zero signed values display approximately zero. All new wording is bilingual; the original editorial readings are preserved. Added four focused regression tests. Visual acceptance and CI remain pending.
