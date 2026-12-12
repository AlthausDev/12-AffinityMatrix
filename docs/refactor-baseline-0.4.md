# 0.4.0.0 — Initial technical and semantic audit

Date: 2026-12-12. Baseline: main at 6ac1aa83e9bc469ae4d94a7e433bd94972d7a8de.
This is a repository inventory and targeted source review, not a complete static analysis or browser benchmark. No runtime behavior is changed in this opening commit.

## Verified baseline

Git tree inventory (non-spec TypeScript / spec TypeScript / standalone CSS):

| Layer | TS | Specs | CSS |
| --- | ---: | ---: | ---: |
| Domain | 22 | 11 | 0 |
| Application | 12 | 3 | 0 |
| Infrastructure | 78 | 24 | 0 |
| Angular app | 63 | 24 | 2 |
| Other src | 1 | 0 | 27 |
| Total | 176 | 62 | 29 |

Last stable CI: [run 48988356628](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48988356628). 309/309 tests in 62 files, architecture check across 238 TypeScript files, production initial bundle 494.91 kB (108.38 kB estimated transfer). Five component-style warnings; largest questionnaire shell CSS 11.13 kB against warning budget 4 kB and error budget 12 kB. Initial bundle warning at 500 kB. These are build metrics, not runtime performance measurements. Inline component styles are not included in the standalone CSS count.

Not measured: statement/branch coverage, duplication, cognitive/cyclomatic complexity, dependency cycles, browser reflow/visual regression, render/interaction latency, memory, full catalogue/tag coverage from executed data. Do not invent baseline values. Capture them before relevant refactors; verify current tools before selecting additional dependencies or external scanners.

## Initial findings (verified source, proposed response)

| Priority | Finding | Source / proposed direction |
| --- | --- | --- |
| P1 | 27 ordered global stylesheets and historical override layers | angular.json, subpage-title-polish.css. Define ownership, tokens and component contracts; migrate with visual checkpoints rather than bulk CSS deletion. |
| P1 | Semantic and role calculations reside in presentation | profile-dashboard-semantic-insights.ts, profile-dashboard-insights.ts, profile-preference-affinity.ts. Characterize first; extract framework-free analysis and an application-facing contract, keeping UI-specific localization/presentation separate. |
| P1 | Catalogue insight export is assembled through six named review/cleanup passes followed by filtering after the base data | infrastructure/catalogue/v3/catalogue-insights.ts. Preserve the final projection with snapshot/equivalence tests before simplifying historical overlays. Audit taxonomy/content separately. |
| P2 | Large inline Angular templates/styles/logic | questionnaire-category page (~25 kB), home (~24.6 kB), dashboard (~23.7 kB). Size is a review signal, not proof of bad design. Separate independent responsibilities; avoid components with no useful boundary. |
| P2 | Repeated analysis/projection | dashboard-role-profile computes role profile and coordinates independently; buildRoleProfileCoordinates calls buildRoleProfile and builds answer groups again. QuestionnaireService.getCategory projects practices then calls summarizeCategory. Measure and reuse only if contracts stay coherent. |
| P2 | Architecture guard is regex-based | scripts/check-architecture.mjs checks relative import/from and browser-global patterns. Audit alias, side-effect import, external-framework and cycle coverage. Preserve existing domain/application isolation. |
| P2 | Persistence parses and validates full store per operation | local-storage-profile.repository.ts. Measure before optimizing; preserve revision, validation, migration and storage failure behavior. |
| P3 | Architecture and insight docs include historical scope | docs/architecture.md describes 17 categories; docs/catalogue-insights.md describes 22 and future charts. Reconcile with executed current projection, distinguishing historical from current claims. |

Existing Repository, Factory, Strategy, validation and use-case boundaries are assets, not targets for gratuitous replacement. The audit has not yet established a need for a rewrite.

## Semantic calculation audit

Verified current model: 34 tag identifiers, strength values 0.25/0.5/0.75/1. Current preference affinity weights are favorite=1, like=0.78, curious=0.5, depends=0.38, not-interested=0 and boundary=0. Individual affinity weights differ intentionally from comparison policy; they must not be blindly unified.

1. Practice affinity currently averages all stored answer variants for a practice. Multiple scopes of one role may change its influence within the practice compared with another role. Decide the desired aggregation order with explicit synthetic tests.
2. Tag score is a strength-weighted average of practice affinity. Dimension score averages rounded tag scores weighted by their evidence; practice ids are deduplicated for evidence count, not for score contribution. A practice represented in multiple tags can therefore contribute more than once. Whether/how to normalize is a design decision.
3. Tag evidence is observed distinct practices and signal mass, not coverage of available eligible practices. Distinguish evidence quantity, breadth, eligibility, conflicting answers and confidence; do not call the heuristic statistical confidence.
4. Ranking currently uses score times min(1, evidenceCount/4); highlights prefer at least two practices when available. Map display uses at least three distinct practices across both axes. Test one-sided or sparse evidence per axis and ranking stability.
5. Axis balance compares relative family scores; UI amplifies balance by 2.4 and clamps to +/-100. This saturates around absolute 42 and changes interpretation thresholds. Decide whether to retain a clearly documented visual transform or align numeric position and text to a single calibrated scale.
6. Negative and boundary answers have the same weight for individual affinity. Preserve the distinction in source evidence and all interpretation where relevant; never infer the opposite preference.
7. Role weight is total affinity mass across distinct practice/role groups, whereas within-role affinity is a mean and directional balance uses role means. These are different quantities; do not conflate them. Audit uneven catalogue opportunity and scope coverage.
8. Tag vocabulary, per-practice assignments, dimensions and axes need a complete data-driven inventory and editorial rubric. No new weights or tags approved by this audit.

## Required next evidence

- Reproducible synthetic fixtures: empty, sparse, balanced, skewed, negative-only, boundary, partially answered, asymmetric roles/scopes, uneven tags, hidden categories, historical answers.
- Characterization of current outputs before structural extraction; property tests for deterministic order, bounds, invariance, no NaN and missing/negative/neutral distinctions.
- Executed final catalogue projection inventory: stable IDs, counts, tag coverage and orphan/duplicate tags; capture before flattening transformations.
- Coverage and static complexity/duplication report; record versions and configuration. Benchmark profile dashboard and questionnaire on representative synthetic datasets.
- Browser checks for accessibility, 200%/400% zoom, keyboard/focus, three text sizes and mobile/desktop. Prior release did not independently verify them.
- Explicit decisions for scoring normalization and tag semantics before intentional numerical changes.

## Exit criteria for the series

No unintentional behavioral or data regressions; measured baseline and comparable final evidence; understandable dependency direction and ownership; reusable testable analysis independent of Angular; calibrated and explainable semantic outputs; stable data contracts and documentation; verified CI and manual browser checks. Set numerical targets after collecting missing baselines, not arbitrary percentages.
