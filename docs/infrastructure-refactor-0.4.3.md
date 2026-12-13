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

Version metadata advanced to 0.4.3.0 / 0.4.3-dev.0, with no dependency resolution changes. Validation of the initial slice is pending CI. No integration.
