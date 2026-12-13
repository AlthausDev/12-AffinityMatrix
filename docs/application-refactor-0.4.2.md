# 0.4.2.0 — Application refactoring

Base: consolidated develop_0.4.0.0 at 6670b11e70cd8d622034c4de8952471ac3c5df18. The preceding increment was accepted by Sam and integrated without rewriting its history.

## Objective

Strengthen the application layer as the sole business-facing boundary for presentation. Use explicit use-case contracts, cohesive orchestration and reusable analysis services, inspired by Spring architecture while preserving framework-independent TypeScript.

## Working order

1. Inventory application services, ports, contracts, domain imports, presentation callers and test coverage; characterize existing behavior before extraction.
2. Review profile lifecycle, mutation orchestration, factory and portable-profile operations. Separate responsibilities only where justified.
3. Review catalogue and questionnaire projections, reuse traversal results where safe, retain visibility and answer identity.
4. Review comparison use cases and extract reusable analysis from presentation behind application-owned contracts. Preserve exact current formulas, order, rounding and missing-data behavior.
5. Migrate presentation consumers to application boundaries in coherent slices. Reduce the 85 existing forbidden dependency edges with real contracts, not re-export aliases. Preserve the existing strict domain gate and dependency ratchet. Evaluate equivalent strict compiler options for application before imposing them.
6. Verify characterization, full tests, build, architecture and metrics; perform a second full review before requesting explicit local acceptance and integration approval.

## Frozen behavior and exclusions

No changes to catalogue vocabulary, meta tags, weights, scoring, affinity formulas, semantic interpretation, or visual design. Semantic work belongs to 0.4.6–0.4.8. No storage format changes, no dependency upgrades or new framework dependencies in this initialization. Infrastructure adapter and Angular presentation changes are restricted to necessary boundary adaptations; their full refactors remain 0.4.3–0.4.4. No automatic integration of this increment.

Initial state inherited: 391 application tests, 9 tooling tests, 85 legacy dependency edges, zero cycles, 50 non-const assertions, 496.56 kB production initial bundle. Security remediation remains tracked in #204. Local acceptance of 0.4.1 is user-reported; independent browser matrix remains open.

## First implementation slice

The inventory found duplicated find/update/revision/save orchestration in ProfileService, duplication logic outside ProfileFactory, and two independent traversals of role scopes for questionnaire detail. CatalogueService's cached provider promise and the thin ComparisonService adapter were retained. No speculative classes added for them. The original implementation passed five additional characterization tests in 69b268b (396 tests): no-op/missing profile writes, physical preference omission versus clearing, optimistic concurrency propagation, summary/detail consistency across 24 metadata/filter combinations, and hidden-only answers/empty categories. ProfileMutation builds immutable candidates; ProfileService exclusively owns repository writes, clock and revisions. ProfileFactory duplicates with fresh identity and preserved catalogue/answers. QuestionnaireProjection builds role views and summary from the same traversal; QuestionnaireService orchestrates navigation and projection. Summary-only queries currently materialize projected views; evaluate allocation/performance in the next pass rather than claim a speedup for every workload. One new test measures scope expansions in detail. Application-only strict compilation inherits the domain options without browser types. Existing API type exports are retained within application, not lower-layer forwarding aliases. The 85 legacy dependency edges remain unchanged in this slice. No semantic or format changes.

## Profile analysis boundary

Moved pure profile, role, progress, preference-affinity and semantic analysis functions to application/profile/analysis, with narrowed analysis input contracts. The pure role/progress specs follow the implementation; catalogue-wide semantic and timing regressions stay in the app integration suite because they consume real infrastructure fixtures. Existing scoring bodies, theme/axis definitions, weights and ordering remain unchanged. SemanticAnalysisService consumes CatalogueInsightSource; StaticCatalogueProvider supplies the same dataset through the existing catalogue DI module. UI interpretation and coordinate display transformations remain untouched. Existing DI factory debt is not removed by this change; no new forbidden edge is added. Removed 11 exact presentation edges (85 to 74). No integration.

Verification of 568a4c1: all four CI jobs passed, 397 application tests, 9 tooling tests, strict application and domain compilation, 74 remaining forbidden edges, zero cycles and explicit any. Calculation bodies and semantic definition constants compared equal to previous version after normalizing only input type names. Generated CSS unchanged. Added direct source-injection tests and real V3 sparse/full profile equivalence checks for the new orchestration boundary.


## Closure and integration authorization — 2026-12-13
Sam has accepted the iterative local dashboard adjustments and explicitly authorized integration after the final subcategory percentage-color correction. The increment expanded beyond the initial application-only scope by explicit user direction: vector analysis, catalogue evidence, semantic dashboard readings, and UI polish. The final numeric label uses the existing completion palette and thresholds, without changing progress or affinity calculations. The previous implementation head `f240c537` passed CI and quality audit. Final integration is subject to verification of the final commit, into `develop_0.4.0.0` by fast-forward, preserving the increment branch and leaving `main` untouched. Local visual acceptance is user-reported; independent browser matrix and security follow-ups remain open. No deployment or next increment creation is authorized by this closure.

Integration completed: `1989f50b0eaa71525b785d2fa164baea9f297705` was verified by CI and quality audit, then fast-forwarded into `develop_0.4.0.0`. Both branches retain the same history; main was not changed.
