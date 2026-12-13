# DesireSync 0.4 — Engineering and semantic refinement

Status: completed and approved for main consolidation on 2026-12-14. Final verified engineering commit: `a7f770f`; CI 49181252408 and quality audit 49181252421 passed.
Baseline: stable 0.3.1.0 (6ac1aa83e9bc469ae4d94a7e433bd94972d7a8de), 2026-12-12.

## Product roadmap

| Series | Purpose |
| --- | --- |
| 0.1 | Foundations (complete) |
| 0.2 | Catalogue and domain (complete) |
| 0.3 | Profile, dashboard and UX (complete) |
| 0.4 | Engineering and semantic refinement (complete) |
| 0.5 | [Comparator 2.0](roadmap-0.5.md) (next series) |
| 0.6 | Human-readable reports and document export |
| 0.7 | Further internationalization |
| 0.8 | API and integrations (provisional; not authorized for implementation) |
| 1.0 | Consolidated public release |

## 0.4 working sequence

| Version | Focus and exit evidence |
| --- | --- |
| 0.4.0.0 | Inventory, reproducible baseline, architectural audit, semantic audit and prioritized decisions |
| 0.4.1.0 | Domain invariants, policies, contracts, characterization tests and source organization (accepted 2026-12-12) |
| 0.4.2.0 | Application use cases, dependency boundaries, reusable analysis services; vector model and dashboard adjustments accepted and integrated 2026-12-13 |
| 0.4.3.0 | Infrastructure, catalogue composition, persistence and portability (accepted and integrated 2026-12-13) |
| 0.4.4.0 | Angular presentation and state consolidation (accepted and integrated 2026-12-13; further decomposition remains open) |
| 0.4.5.0 | Design tokens, CSS ownership and visual regression (accepted and integrated 2026-12-13) |
| 0.4.6.0 | Semantic vocabulary, tagging consistency and editorial evidence (accepted and integrated; CI 49178029161 and quality audit 49178029236 successful) |
| 0.4.7.0 | Scoring, aggregation, normalization and evidence (validated and integrated; CI 49179298951 and quality audit 49179298878 successful; formulas unchanged) |
| 0.4.8.0 | Deterministic interpretations, charts and explanatory language (accepted and integrated; CI 49179829488 and quality audit 49179829489 successful) |
| 0.4.9.0 | Final performance, security, regression and documentation audit (accepted; 514 tests; CI 49181252408 and quality audit 49181252421 successful) |

Tests, performance measurement and documentation are cross-cutting, not deferred to the last version. Sequence may change after audit; not every item needs a new abstraction.

## Engineering constraints

See [engineering architecture](engineering-architecture-0.4.md) for the agreed Spring-inspired layered model, ownership and granularity criteria. Strict adjacent-layer dependency enforcement is staged across 0.4.2–0.4.4; inventory and ratchet preparation begin in 0.4.1.

- Versioned development hierarchy: develop_0.4.0.0 is the series integration branch. Create each increment (develop_0.4.1.0, develop_0.4.2.0, etc.) from the updated series branch. Work directly on the increment, integrate it into develop_0.4.0.0 after verification, then branch the next increment from the integrated result. Preserve the increment branches; main is reserved for consolidation. No per-fix branches. Integration uses the verified child history, including its version metadata.
- Maintain local-first, no account, no tracking, no remote processing of intimate profiles. No dependency or service adoption without a concrete reason and privacy assessment.
- Preserve stable catalogue/role/scope identity, saved answers, storage and portable compatibility. Any necessary semantic change needs explicit versioning and migration analysis, never silent reinterpretation.
- Keep refactoring and deliberate changes of calculation semantics in separate commits, with characterization tests before changes.
- Single responsibility, low coupling, high cohesion, encapsulation, dependency inversion and strict typing are mandatory design constraints.
- Prefer small cohesive modules and explicit contracts. Use interfaces and abstract classes for clear, reusable contracts; inheritance may establish a stable pattern with minimal shared behavior, while composition assembles independent responsibilities. No speculative framework or class hierarchy.
- Explicit parameter, return and data-contract types are required at public boundaries and where inference obscures intent. Avoid unjustified any, assertions, magic values and implicit contracts. Validate unknown input at trust boundaries.
- Keep business rules, scoring and interpretation outside presentation. Prepare the public web deployment with explicit trust boundaries and defense in depth (XSS prevention, CSP, security headers, HTTPS, dependency review). Browser-side separation is not a security boundary.
- Review actual call sites and profile/export invariants before changing interfaces. Run architecture checks, tests and build for every integrated slice.
- Preserve visual identity, localization and accessibility. No unrelated feature development.
- Use synthetic profiles for all benchmarks and regression fixtures; do not export user data to CI or third-party services.

## Semantic principles

Separate semantic signal strength, individual preference, role/scope, evidence coverage, confidence/limitations and interpersonal compatibility. A percentage of affinity is not a probability, a diagnosis or a measure of consent. A boundary is not equivalent to a missing answer or a positive preference for the opposite pole.

Tag and dimension definitions must be explainable, reusable, stable, and independently reviewable in Spanish and English. Avoid inflating a dimension just because a practice has several correlated tags, a category contains more questions, or a role expands into more answer scopes. Model real complementary, independent or opposed concepts explicitly, rather than assuming every trait has a true opposite.

An interpretation engine should be deterministic and composable. The desired richness comes from combinations of signals and sufficient evidence, not from invented conclusions. Explicitly distinguish insufficient evidence, negative evidence and real balance. Presentation must not silently transform a score into a different semantic claim.

The dashboard, future comparator and reports may share evidence and semantic analysis contracts; individual affinity and interpersonal compatibility remain distinct calculations.

See [initial audit](refactor-baseline-0.4.md) for verified starting points and open questions.
