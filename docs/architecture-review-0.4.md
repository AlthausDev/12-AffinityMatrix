# Architecture review and target — 0.4.0.0

## Decisions and boundaries

Mandatory: single responsibility, low coupling, high cohesion, strict explicit contracts, encapsulation and dependency inversion. Prefer composition; use abstract classes for stable contracts/templates and small invariant-preserving shared implementations. Interfaces describe capabilities; Angular InjectionToken or abstract class runtime tokens bind concrete implementations at composition boundaries. Do not equate lines of code with responsibility or extract a helper just to improve a metric.

Current layers are retained. Domain remains framework/platform independent; application orchestrates domain policies and ports; infrastructure owns IO and catalogue construction; Angular owns reactive presentation and composition. The future public deployment is still local-first. The client cannot enforce secrecy of its own code or tags.

## Module-level audit

| Module | Decision | Rationale and future intervention |
| --- | --- | --- |
| domain/shared/validator | Preserve abstract contract | Validator<T> shares validation, type guard, assert and schema-key checks. Keep necessary narrowing at validated boundaries; do not remove safe assertions mechanically. |
| domain/profile/profile, profile-answer | Preserve identity; improve types | Canonical answer key, immutable-style clone and schema version are compatibility contracts. Review string IDs, shallow readonly and optional/unchecked indexing; tests before tighter typing. |
| domain/catalogue/profile-filter, question-scope-policy, role-compatibility-policy | Improve policies | Existing abstract strategies and Cartesian scope expansion are valid. Split applicability predicates only where independent; retain semantics, no new hierarchy by default. |
| domain/catalogue/catalogue.validator, domain/profile/profile-data.validator | Refactor with tests | Large validation methods; separate invariant groups with precise paths/errors. Shared validator base remains. |
| domain/comparison | Preserve comparator and policies | Catalogue-driven matching and boundary semantics already tested. No comparator redesign until 0.5. |
| application/profile | Improve contracts | Repository port, factory, clock/id ports and optimistic revision already correct in direction. Distinguish mutation outcomes and validation ownership; inspect all call sites before changing return types. |
| application/questionnaire | Improve projection | Summary plus detail duplicates traversal. Introduce a reusable projection/index only after equivalence and benchmark. Preserve category hiding semantics. |
| infrastructure/persistence | Refactor migration duplication | Abstract migration and ordered migrator already exist. Extract invariant-preserving transformation utilities; version-specific semantics and legacy behavior stay explicit. Audit cross-tab concurrency (read/modify/write is not an atomic multi-tab transaction). |
| infrastructure/serialization | Preserve registry, review input limits | Abstract decoder, prefix registry and versioned codec already good extension points. Keep P1–P6 compatibility and existing size/validation checks; review legacy and malformed input paths. |
| infrastructure/catalogue | Refactor projection assembly | Final data assembled from historical overlays; characterize final catalogue, taxonomy, tags and copy before flattening. Do not rewrite shipped question identities. |
| app/core | Improve composition and state | Tokens already wire ports; keep wiring separate from business rules. ProfileStore queue and signals are presentation state; reduce duplicate mutation lifecycle only with failure/concurrency characterization. Storage fallback is platform infrastructure currently in a token. |
| app/pages/dashboard | Refactor | Pure insight functions, mathematical policies and interpretation decisions leave components. Preserve UI through characterization; future semantic changes are separate. |
| app/pages and questionnaire | Refactor by cohesive UI responsibility | Keep lazy routes and OnPush where present. Split templates/styles if useful; separate navigation/scroll/focus, reactive orchestration and presentational inputs/outputs. Avoid inheritance of components solely for shared markup. |
| app/i18n | Improve ownership | Typed key contracts, data dictionaries, and locale state stay separate from semantic interpretation. Audit overlapping dictionaries and inline bilingual strings. |
| global CSS | Refactor | Introduce documented tokens and ownership; consolidate overrides by component with browser regression checks. |

## Mechanical controls

Existing compiler strict settings remain. Architecture imports now use the TypeScript AST and module resolver: literal import/export, type imports, side effects and lazy imports are checked, including resolved aliases. Domain and application may only depend on authorized internal layers, no production external packages; vitest explicitly allowed in specs. Existing browser-global check retained conservatively. App-to-infrastructure allowed for current composition and catalogue use, to be narrowed only after moving those call sites. Nonliteral imports, ambient/global aliases, template expressions and DI coupling are not fully covered. Dependency cycles are reported by quality:report; not yet a runtime-cycle gate.

## Security / deployment review

Verified in source: import calls codec.decode, which checks maximum 500,000 characters, prefix, checksum and UTF-8/JSON decoding before versioned validation. Export metadata defaults to excluding sex/orientation, but alias, physical preferences and answers may be intimate; base64url plus FNV checksum is not encryption or authentication. Local/session/memory fallback prioritizes existing data; storage and imports are untrusted input. Revision checks protect sequential stale writes, not concurrent tab transactions.

Security work: model threats from XSS, hostile imported profile, large payload, storage corruption, unintended sharing and third-party scripts. Audit DOM sinks, Angular sanitization bypass, URL handling and dependencies; prefer framework binding/text rendering over raw HTML. Add malformed/oversize input tests and explicit export preview/privacy semantics. Avoid real profiles in telemetry, logs or CI. Deployment requirements: HTTPS, CSP evaluated with Angular build and Trusted Types compatibility, frame-ancestors, nosniff, referrer policy, permissions policy and HSTS after HTTPS readiness. Headers must be verified against actual hosting later; no host assumed or configured now. No penetration test or dependency vulnerability audit claimed.

## Refactor sequencing

0.4.1: domain contracts/invariants and validator characterization; 0.4.2: application projections and analysis extraction; 0.4.3: storage/serialization and catalogue equivalence; 0.4.4/5: Angular and CSS with browser tests; 0.4.6–8: editorial tags, calibrated scoring, interpretation; 0.4.9: consolidation. Security, coverage and performance follow every slice. No code change should change numerical output by accident.
