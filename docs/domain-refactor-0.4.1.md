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
