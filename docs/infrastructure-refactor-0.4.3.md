# 0.4.3.0 — Infrastructure refactoring

Base: integrated and verified `1989f50b0eaa71525b785d2fa164baea9f297705` from develop_0.4.0.0. Work directly on develop_0.4.3.0; do not integrate without local acceptance and explicit authorization.

## Scope and invariants

- Persistence: storage selection, repository operations, validation, migration, error handling and preservation of existing data.
- Portability: P1–P6 decoding, current P6 encoding, integrity check, bounds and error contracts.
- Catalogue: static provider, composition order, editorial transformations, projections and application contracts. Preserve content, IDs, ordering and all semantic weights.
- Other adapters: clock, identity, browser storage capabilities and composition root.
- No UI redesign, semantic formula changes, dependencies, storage format upgrades or changes to local-first privacy.
- Inventory: the exact ratchet has 74 outstanding edges (34 infrastructure-to-domain, 40 presentation edges). Prefer genuinely application-owned contracts, not re-exports or fabricated duplicate shapes. Catalogue authorship contracts need deliberate ownership; do not move editorial data into the application merely to reduce a count.

## Iterations

1. Characterize storage and migration safety, consolidate shared migration workflow, and preserve historical behavior.
2. Review storage selection and persistence/validation boundaries; minimize browser-facing responsibilities without concealing existing data.
3. Review portable serialization and legacy decoders with exact compatibility tests.
4. Review catalogue construction, ordering and projections; compare complete deterministic outputs before and after refactoring.
5. Review composition and adapter dependencies, then run a second full review and quality gates before local acceptance.

## First slice

The existing ProfileStoreMigration base now owns the common envelope traversal. Each historical version supplies only its profile transformation. V1 settings extraction, V2 revision/catalogue initialization, V3 unscoped answer preservation, V4 neutral removal and the historical V5-to-V6 development-answer reset are unchanged. Current V6 answers must never be cleared by this refactor. Added four direct migration tests and three repository characterization tests for failed write/cleanup, current-key precedence and corrupt data preservation. The repository's production read/write sequence is unchanged.

Version metadata advanced to 0.4.3.0 / 0.4.3-dev.0, with no dependency resolution changes. Initial slice passed CI and quality audit. No integration.

## Second slice: persistence separation

The initial slice passed CI and quality audit. Browser storage discovery and fallback moved into infrastructure with their existing behavior and tests, plus two additional capability tests. The Angular composition token now exposes only storage mode to pages, while its internal token supplies the storage implementation to the repository. The exact two persistence wiring imports are explicitly permitted by the architecture policy, not a blanket exception for DI or presentation; one previous debt edge is reclassified as approved wiring. A tooling test guards this scope.

ProfileStore owns serialized reads, validation, migration, writes and legacy cleanup. LocalStorageProfileRepository retains profile lookup, revision checks and mutation of the profile collection; its constructor argument order and existing adapter exports remain compatible. The existing validator module owns translation of its domain validation failure into a storage error, eliminating the repository's direct domain-validator import. The store uses only three storage operations. No migration policy, storage key, fallback priority, error message or schema has been changed. Added two repository tests for invalid writes and stale deletion. Exact debt inventory: 72 (33 infrastructure, 39 presentation), including the explicitly documented composition reclassification. Multi-tab atomicity remains an existing limitation of browser storage and is not solved by revision checks.

This slice passed CI and quality audit. No integration.

## Third slice: portability

Persistence passed CI and quality audit. The wire envelope now owns size limits, base64url, JSON and checksum handling, independently of profile validation. Application owns validated export preparation and validation error detail. All legacy decoders share the same envelope/version workflow, with P1/P2 retaining their historical allowed keys and P1 retaining its metadata filter validation. Added exact P6 wire-format, size boundary, error precedence and legacy contract checks. The FNV checksum is not encryption or authentication. No P1–P6 format change. Two direct domain validation imports removed; debt 70. Verified in the following composition slice.

## Adapter composition review

CatalogueProvider and CatalogueInsightSource now resolve the same static adapter; the application publication boundary validates its snapshot. The exact four existing codec/catalogue/identity/clock wiring edges are reclassified as legitimate composition, with a negative tooling test for cross-wiring and unreviewed tokens. The direct static-provider domain validation import is removed. Remaining debt: 65 (30 infrastructure, 35 presentation). UUID fallback behavior is covered without changing its sources. The catalogue fingerprint uses FNV-1a 64 plus serialized length rather than Node-only crypto, after the initial verification caught an unsupported test import. Catalogue editorial data and projection order are still unchanged at this commit; this is the reference point for the equivalence guard.

## Fourth slice: deterministic catalogue composition

The full pre-refactor catalogue fingerprint `824644:298226e6f748707a` was recorded in the successful coverage run of `6bde98c`. It covers serialized editorial content, retired IDs, runtime snapshot, legacy signal vocabulary and assignments, and all semantic role definitions. It is now a fixed regression expectation. Editorial passes are explicitly ordered in a typed sequence; legacy signal passes likewise preserve their precedence. Directed and directed-self builders share the same two directed roles while retaining the distinct self role. No content/weight changes are intended. The remaining legacy portable metadata migration is application-owned, with the wire decoder preserving its public error type and messages. Two further direct domain imports removed. Debt 63 (28 infrastructure, 35 presentation). CI and quality audit passed at `6e9f538`, including the fixed complete-projection fingerprint.

## Fifth slice: catalogue publication boundary

Added an application-owned read contract for bilingual catalogue copy and taxonomy. The static adapter materializes read-only category/practice projections and ordered subcategories; all three public contracts share the same adapter. Angular localization no longer imports the editorial seeds, transformations or taxonomy data directly, removing four actual cross-layer dependencies. Role override precedence, relative group labels, legacy translation fallback, localized descriptions and taxonomy order are preserved. Added exhaustive projection regression tests. Debt 59 (28 infrastructure, 31 presentation). CI and quality audit passed at `4f131bc`.

## Final review — 2026-12-13

All planned implementation slices have been completed. The implementation head `4f131bce070fe2b22bff1240983d1c4a8e52b596` passed [CI](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/49158994221) and [quality audit](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/49158994251), including strict domain/application typing, architecture ratchet, tooling tests, Angular tests, production compilation, coverage, duplication and security baseline checks.

| Metric | Integrated 0.4.2 | 0.4.3 implementation |
|---|---:|---:|
| Application/domain/infrastructure/UI tests | 459 | 478 |
| Exact outstanding target edges | 74 | 59 |
| Infrastructure-to-domain edges | 34 | 28 |
| Presentation target edges | 40 | 31 |
| Circular production groups | 0 | 0 |
| Unresolved module references | 0 | 0 |
| Explicit any | 0 | 0 |
| Non-null assertions | 5 | 4 |
| Non-const type assertions | 51 | 49 |
| Internal module edges | 674 | 699 |

The reduction of 15 target edges consists of 10 removed dependencies and 5 explicitly reviewed composition edges reclassified as valid wiring. The increased number of internal edges reflects the extraction of cohesive modules; it is not presented as a global coupling reduction. The original catalogue fingerprint matches the final projection, including the 510 practices and semantic role definitions. Additional exhaustive tests verify the localized presentation projection and taxonomy. P6 encoding is checked byte-for-byte, including size boundaries, and all historical decoder tests pass.

The final review deliberately leaves the remaining 28 infrastructure-to-domain edges where they refer to domain contracts, editorial model types or the existing validators. Removing them solely by re-exporting types or moving editorial data would obscure the dependency rather than improve architecture. These are retained in the exact ratchet for deliberate future boundary design. The 31 presentation edges remain visible for the presentation refactor. No new dependency packages, no storage schema, catalogue content or formula changes.

Known limits: browser storage revision checks are not atomic cross-tab transactions; fallback selection keeps its historical priority; portable profile checksums detect accidental corruption rather than encrypting or authenticating data. Security baseline success is not a full security assessment. Independent desktop/mobile visual smoke testing and user acceptance remain pending. The initial Node-specific fingerprint test failed compilation and was replaced by the verified runtime-compatible deterministic fingerprint without adding dependencies.

**Implementation complete and automatically verified, awaiting local acceptance. Do not merge or create the next increment until explicitly authorized.**

Local acceptance received and `fa84472` fast-forwarded into the series integration branch on 2026-12-13. Final documentation CI passed. 0.4.4 starts from this exact commit.
