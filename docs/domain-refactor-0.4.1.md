# 0.4.1.0 — Domain refactoring

Parent/integration branch: develop_0.4.0.0. Starting commit 867d6a8bdd3871d4785cf191b2e7c7be71be7a76.

Scope: domain invariants, validation, explicit types and policy contracts. Keep serialized profile schema 6, catalogue V3 and portable P6 semantics stable. No scoring or UI changes.

Sequence:
1. Characterize exact validation issues (paths, messages, order) on local and portable profiles.
2. Extract metadata, answer collection, scoped answer and details responsibilities while retaining Validator<T> and ProfileDataValidator<T> contracts.
3. Review catalogue validator invariant groups and existing abstract visibility/scope/compatibility policies.
4. Evaluate stricter compiler options separately, with evidence and justified changes rather than casts.
5. Verify architecture, full tests, build and comparable diagnostics before merging into the series integration branch.

Pending browser checks and security remediation remain tracked separately in #203 and #204. Do not equate an informational security audit with a clean dependency tree.

## Integration approval

After implementation is complete, perform a second full review iteration. Do not merge this branch into develop_0.4.0.0 until Sam explicitly authorizes integration after that review.

## Closure and integration authorization — 2026-12-12

**Accepted by Sam after local functional verification; integration explicitly authorized.** The domain second review and subsequent CSS/source organization passes are complete. The last verified implementation commit is `2c54723ad5129a5abf3f23e0a65b14aecf0cf5b4`: 391 application tests, 9 tooling tests, all four CI jobs successful, strict domain compilation, no module cycles, identical catalogue audit and generated CSS compared with the previous organization pass. The local acceptance is user-reported, not an independently executed browser test matrix.

Integration is a fast-forward of develop_0.4.0.0 from its unchanged starting commit, preserving all child history and the develop_0.4.1.0 branch. No scoring, taxonomy content, stored identity or portable-format changes are included in the organization passes. Follow-up scope: application use cases and boundaries in 0.4.2.0; 85 legacy dependency edges, adapter and composition-root migration, security remediation (#204), detailed browser regression and audit scope reconciliation remain subsequent work. The semantic vocabulary, weights, scoring and interpretation are frozen until their dedicated 0.4.6–0.4.8 increments.

Organization evidence: [global styles](stylesheet-organization.md), [Angular layout](angular-source-organization.md), [source migration map](source-organization-0.4.1.md). The earlier review below records the state at that historical checkpoint; its pending approval status is superseded by this closure.

## Final second-pass review (2026-12-12)

Status: **domain implementation and second source review complete; waiting for local browser verification and explicit integration authorization.** Verified code head: d4ee12eeb01efb8cfd8a4308882cf9b1f591b9dd. Parent develop_0.4.0.0 remains 867d6a8bdd3871d4785cf191b2e7c7be71be7a76; no merge performed.

### Reviewed and adjusted

- Reviewed production models, validation contracts, catalogue and visibility/scope policies, comparison matching/aggregation, shared type/identity utilities and the adjacent portable-profile contract. Preserve coherent specialists rather than extract by line count. Existing template-method and composition contracts remain; no speculative hierarchy.
- d454e84: reject non-record class instances and sparse catalogue arrays, validate the optional taxonomy fields already declared in the domain model, compare canonical timestamps by their actual instants and correct empty path-prefix handling. Taxonomy validation assumes globally unique subcategory identifiers and order uniqueness within each category. Flat historical and current snapshots remain valid. No catalogue content changes.
- 4c6203e: use focused validation imports in the core; leave the legacy shared validation entry point for existing infrastructure adapters. Single source for stable-id length. Architecture gate now rejects production dependency cycles, computed dynamic imports and new unlayered source; the existing main.ts bootstrap can only import presentation within the project.
- d4ee12e: two full-catalogue synthetic regression tests exercise all 1,435 canonical answer keys, profile validation, P6 export/restore, default metadata minimization, deterministic comparison, symmetry of counts and affinity bounds. All 36 preference combinations remain characterized. No scoring or serialized format changes.

### Verified evidence

[CI](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/49007572305) and [quality audit](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/49007572302), all four jobs successful at the code head.

| Metric | Parent baseline | Reviewed code |
| --- | ---: | ---: |
| Application tests | 313 | 391 |
| Tooling tests | 5 | 9 |
| Type assertions excluding as const | 76 | 50 |
| Explicit any | 0 | 0 |
| Non-null assertions | 5 | 5 |
| Production module cycle groups | 0 | 0 |
| Initial production bundle | 494.91 kB | 496.56 kB |
| Domain catalogue lines coverage | 89.58% | 94.88% |
| Domain comparison lines coverage | 97.72% | 97.97% |
| Domain profile lines coverage | 81.62% | 97.12% |
| Domain shared lines coverage | not recorded | 100% |

Coverage is the existing V8 report scope (executed/instrumented files), not a claim that every possible input is covered. Production domain compiles separately with strict mode, no DOM/ambient package types, checked indexed access, exact optional properties, no unused locals/parameters.

### Retained limits and subsequent work

- The target boundary ratchet still records 85 existing forbidden imports (51 presentation, 34 infrastructure). Remove them in 0.4.2–0.4.4 with actual contracts and explicit composition root, not forwarding aliases. The gate checks resolved static references and literal dynamic imports; it does not prove runtime isolation or all possible dependency mechanisms.
- Keep the generic Validator<T> trust assertion in one place. AnswerKey's structural template remains broad; canonical equality is checked at runtime in the answer collection. Branded identifiers and whole-application strict optional/indexed-access migration remain separate boundary decisions. Explicit undefined values in in-memory optional properties retain legacy acceptance; serialized JSON omits them. Validation is designed for ordinary data, not hostile executable objects, proxies or all possible custom accessors.
- Snapshot model and validator remain co-located until the infrastructure caller can migrate without introducing a forbidden dependency. The optional taxonomy validator does not change how the currently published V3 taxonomy is assembled; reconcile that in infrastructure/catalogue work.
- Security audit success is informational; advisory remediation remains #204. Browser checks, real storage and interaction checks remain #203 and local acceptance. No claim of browser verification or deployment readiness.

### Local acceptance

From the repository, with local work preserved:

```bash
git fetch origin
git switch develop_0.4.1.0
git pull --ff-only origin develop_0.4.1.0
npm run verify
npm start
```

For another device: `npm run start:mobile`. Verify existing local profiles and answers after reload, create/edit/duplicate, questionnaire scopes and filters, dashboard, P6 export/import (both metadata settings), comparator, and mobile/desktop navigation. Use synthetic data for shared test evidence. Do not clear existing storage as part of acceptance. Do not integrate until Sam explicitly authorizes it.

The progress sections below are historical records of intermediate choices, superseded by this reviewed state where they conflict.

## Progress — 2026-12-12

- c906511: shared profile validator delegates metadata and answer collection; original local/portable contracts preserved.
- 472749a: isolated scope and contextual answer details validation; shared literal and structural type guards; catalogue contract characterization recorded before catalogue extraction.
- 780b181: split catalogue aggregate, category, practice, role applicability, role context and shared text rules into cohesive modules. Original catalogue validator exports retained. Unknown arrays preserve unknown element types. Ordered validation errors covered by characterization tests.
- All four checks for 780b181 succeeded: [CI](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48995762728) and [audit](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48995762729). Security audit is informational, not remediation.
- Remaining: review policy contracts, profile identity and physical preferences, stricter type options, explicit contracts/readability pass, full second review and user authorization. No integration performed.

## Abstraction refinement

- 937380a: ProfileDataValidator is now a Template Method for the envelope, shared validation (metadata, answers and physical preferences) and representation-specific invariants. Child validators supply schema and invariant hook. Constructor dependencies use Validator<T> rather than concrete types. ValidationResult<T> and inspect() centralize typed success/failure; issue paths use prefixValidationIssues. Numeric checks avoid unnecessary casts. Existing validation contracts and error order preserved by tests. The generic assertion remains at the validator trust boundary.
- 0349b58: QuestionVisibilityPolicy owns the applicability/optional-filter/relevance sequence; subclasses implement applicability and a protected relevance hook. The previous override extension point for visibility is intentionally replaced internally; TypeScript does not offer final methods, so subclasses must preserve the template by convention. Named relevance predicates preserve default policy behavior. New tests characterize the template and its short-circuit behavior. Scope and compatibility policies retained without gratuitous hierarchy.
- No integration; second review and explicit authorization remain required. Security dependency remediation remains #204.

## Shared module organization (SRP)

- shared/utils: generic, pure operations, grouped by a single coherent purpose (literal membership, structural narrowing).
- shared/identity: stable identifier contract and validation; this is a domain convention, not a generic string helper.
- shared/validation: validator contract, typed result, domain error, schema-key checks and issue-path composition in separate focused modules.
- Domain-specific rules stay within their owning feature. Avoid CommonUtils, miscellaneous helpers, gratuitous static classes and speculative abstractions. Prefer pure exported functions in TypeScript.
- Existing shared entry points temporarily re-export the canonical modules to preserve consumers during the refactor; no duplicate implementation. New code should import the focused modules directly; migrate old imports in the second review.

## Granularity correction — agreed SRP criterion

SRP means one coherent responsibility and reason to change, not one method or type per file. Group related utilities and constants; extract only where independent contracts, reuse, or distinct change patterns justify it. Avoid both god classes and microfiles. Consolidate type guards in type.utils, validation issue helpers in validation.utils, and validation result/error definitions in validation-contract. Preserve Validator<T> as its own architectural contract. Keep stable identifier rules at their existing shared entry point rather than creating a one-file identity directory. Retain the validation entry point for existing consumers; remove the new literal-value forwarding module when migrating the new callers. No rule or schema changes.

- Answer scope and preference-dependent detail validators now remain private within profile-answers.validator.ts, alongside the collection validator that consumes them. Their responsibilities and test coverage are unchanged; there is no separate public API for these implementation details. Removed the temporary literal-value entry point after migrating its new callers. Retained role applicability and role context as separate units: each expresses a substantive, different catalogue invariant group. Retained category, practice and aggregate validators, which have different contracts.

## Refined extraction criterion

Utility modules group related operations into proportionate, cohesive families; do not make a separate file for every helper. For domain, application and presentation classes, size and complexity are legitimate signals to extract a validation, feature or other coherent responsibility into an auxiliary class. The coordinating class should express the workflow and delegate implementation details. Prefer auxiliary contracts that can be reused by existing or clearly justified consumers; do not force genericity or move feature-specific rules into shared merely to enable hypothetical reuse. A private helper or co-located class is appropriate when no independent responsibility or reuse warrants a separate module. Conversely, do not merge independent validators merely to reduce file count. During the second review, reassess the scope/detail validator placement against actual consumers and independent testability. No numerical line limit, no automatic extraction or consolidation. This clarification supersedes any broader interpretation of the prior granularity correction. No integration without explicit user approval.

## Agreed global architecture

See [engineering architecture](engineering-architecture-0.4.md). The latest distinction between specialized auxiliaries and utility families supersedes the earlier file-count-driven consolidation. Scope and answer-details validators are independently reusable domain specialists again; ProfileAnswersValidator composes them explicitly. Physical preference validation now has a typed optional-field contract, and profile representation validation delegates identity, settings and timestamps. Existing function entry point for physical preferences is retained to avoid consumer churn. No integration.

## Strict-boundary baseline

The target dependency inventory in CI identified 85 existing production edges (51 presentation, 34 infrastructure). These are now recorded as exact resolved source/target paths in scripts/quality/architecture-debt.json. CI rejects new forbidden edges and requires deletion of resolved entries. The baseline is migration debt, not a permanent allowance. Tests are excluded from this target ratchet but still subject to the existing layer gate. DI wiring is inventoried until an explicit composition root is established. The first combined run exposed a TypeScript narrowing issue in timestamp validation; fixed by storing validated string values instead of annotated boolean aliases. No casts added.

## Comparison and stricter domain compilation

- f258628: 36 exact preference-pair characterization cases, ordered comparison and canonical answer-key tests passed before extraction. `tsconfig.domain.json` isolates production domain from browser typings and requires noUncheckedIndexedAccess and exactOptionalPropertyTypes; `domain:check` is mandatory in CI and local verify.
- ProfileComparator delegates role-pair iteration to PracticeComparator, contextual selection to ComparisonAnswerMatcher, and result aggregation to ComparisonSummary. Existing preference-policy constructor remains compatible. No scoring, filtering, interaction order or serialization changes. Domain role vocabularies derive types and validator values from the same constants. Canonical answer-key construction uses explicitly typed branches instead of a type assertion.

## Domain ownership and scalar guards

Physical preference model no longer owns its validator. The dedicated optional-field validator has direct tests for ordered errors and limits. Internal consumers use the validator directly; the model retains data, constants and copying/normalization. PracticeRoleValidator handles standalone role validity and optional uniqueness context without mutating it; PracticeValidator owns the aggregate role set and pair references. Scalar type guards are grouped with existing generic type guards and leave business ranges to their callers. Removed the cloneAnswers assertion by using typed Object.fromEntries; no key recomputation or change to cloning. Domain-only compilation also checks unused local declarations and parameters. The generic Validator<T> assertion remains the explicit trust boundary. Snapshot validation remains co-located until the infrastructure caller can migrate without a new forbidden edge. No changes to serialized rules or scoring.

## Shared profile contracts and individual answer validation

ProfileAnswers is now owned by the answer model and uses the existing canonical AnswerKey type. ProfileDataShape belongs to the domain profile model, not to the validator, and is shared by the local and portable representations. PracticeAnswerValidator can validate a standalone answer or a collection entry with an explicit identity; ProfileAnswersValidator owns collection limits and delegation. Existing exact ordered issues are preserved. Comparison consumes the same answer-collection contract. The questionnaire visibility policy reuses the canonical sex vocabulary rather than maintaining a second list. No persisted shape or version change. The existing AnswerKey template is structurally broad; a branded key and runtime checking of arbitrary external strings would require a separately planned boundary migration, not merely a cast removal.
