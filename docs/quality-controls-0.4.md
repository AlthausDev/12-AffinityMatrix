# Quality controls — 0.4.0.0

## Existing compiler protections

TypeScript strict mode, no implicit override/return, no index-signature property access, no switch fallthrough and consistent casing are enabled. Angular strict template checking, injection parameter checking and input access checking are enabled. App and spec configurations extend the root. Preserve them.

Candidate flags to evaluate in a separate measured step: noUncheckedIndexedAccess, exactOptionalPropertyTypes, noUnusedLocals and noUnusedParameters. Do not enable all at once or silence failures with non-null assertions. Public contract explicitness is a design convention beyond what strict mode alone checks.

## Reproducible diagnostic report

Run `npm run quality:test` and `npm run quality:report`. Both are included in CI and `npm run verify`. They use existing TypeScript and Node only; no new dependencies. The report scans production TypeScript under src excluding specs and declaration files. Physical lines include templates, data, blank lines and comments; size alone does not establish a defect.

Decision counts include if, conditional, loops, catch, non-default switch cases and &&/||/??; nested functions have their own counters. This is a local diagnostic, **not** a standard cyclomatic or cognitive complexity score. Type assertions exclude as const; explicit any and non-null assertions are counts, not proof of unsafe code. Internal edges are unique source/target module pairs, including type-only and lazy imports; cycle groups are strongly connected components, not runtime cycle paths. Literal module references are resolved by TypeScript using project options. Nonliteral imports, template coupling, DI and runtime dependencies are not inferred. Unresolved references are reported, not silently counted as zero.

The report is intentionally informational; no arbitrary threshold is enforced. Existing architecture, test and build gates remain. Tests for the tooling check AST behavior and cycle detection.

## Measured static baseline (2026-12-12)

Successful [CI 48992413502](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48992413502) at e4ae8a2, TypeScript 6.0.3. Production source unchanged from 0.3.1.0.

| Metric | Baseline |
| --- | ---: |
| Non-spec TS files | 176 |
| Physical lines | 24,427 |
| Function-like bodies | 1,227 |
| Explicit any | 0 |
| Non-null assertions | 5 |
| Type assertions excluding as const | 76 |
| Unique internal module edges | 480 |
| Detected cycle groups | 0 |
| Unresolved literal module references | 0 |
| Application tests | 309/309 |
| Diagnostic tooling tests | 3/3 |
| Initial production bundle | 494.91 kB |

Highest decision counts: roleProfileDiagnosis 22; contextualSpanish/contextualEnglish 19 each; isRoleVisible 18; validateApplicability, validateRole and validateDetails 16 each. Large Angular source files: home 587 lines, questionnaire-category 518, dashboard 477, glossary 424, semantic map 383. These include template and style lines. The final catalogue composition has 37 outgoing internal references; shared seed types have 46 incoming references. High incoming coupling to a stable contract is not inherently a defect.

## Isolated coverage and duplication evaluation

The temporary quality-audit workflow on develop_0.4.0.0 uses the existing locked project plus an ephemeral exact-version @vitest/coverage-v8 4.1.10 (matching Vitest) and an isolated jscpd 5.4.3 invocation. No manifest/lock changes or runtime dependencies; package integrity is checked after the coverage install. These exploratory tools are top-level version-pinned but their added transitive resolutions are not yet locked. For a permanent quality gate, record a lockfile and approve tool/dependency changes separately.

Coverage uses Angular's supported ng test --coverage and text reporter. Duplication uses exact token matching (weak mode, 50 tokens, 5 lines), separate scopes for production logic, catalogue, i18n and standalone CSS. Exclusions are scope definitions, not an attempt to hide duplication. Mixed data/logic and inline component templates need manual interpretation. No threshold, no external analysis service, no semantic embedding features, and no user profiles. The exploratory workflow does not replace regular CI. See [Angular coverage](https://angular.dev/guide/testing/code-coverage) and [jscpd CLI](https://jscpd.dev/reference/cli).

## Coverage and duplication baseline (2026-12-12)

[Quality audit 48992997607](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48992997607), d290774, both jobs successful.

Vitest V8 coverage of the files reported by Angular's test runner (default inclusion; not asserted to cover every source file):

| Scope | Statements | Branches | Functions | Lines |
| --- | ---: | ---: | ---: | ---: |
| All reported files | 70.72% | 67.46% | 78.63% | 76.06% |
| Domain catalogue | 84.48% | 81.73% | 94.33% | 89.58% |
| Domain comparison | 96.03% | 89.70% | 100% | 97.72% |
| Domain profile | 73.27% | 71.42% | 95.45% | 81.62% |
| Application profile | 79.72% | 69.56% | 83.33% | 86.56% |
| Application questionnaire | 96.29% | 90.74% | 100% | 100% |
| App core | 86.84% | 81.91% | 81.70% | 89% |
| App dashboard | 46.32% | 29.56% | 61.49% | 48.32% |
| App questionnaire | 39.26% | 40.80% | 39.13% | 48.05% |

Dashboard pure insight files have 100% line coverage each, but the two chart components are around 10–12% line coverage. This suggests characterization of user-visible interactions and interpretation before presentation refactors. Loaded catalogue data can inflate overall coverage; coverage is execution evidence, not assertion quality. Lazy pages absent from the default report must be inventoried separately before defining a full-source gate.

jscpd 5.4.3, weak mode, minimum 50 tokens and 5 lines:

| Scope | Files reported | Clone blocks | Duplicated lines | Duplicated tokens |
| --- | ---: | ---: | ---: | ---: |
| Production TS excluding catalogue/i18n | 74 | 13 | 0.96% (103) | 1.59% |
| Catalogue TS | 69 | 18 | 2.78% (308) | 2.38% |
| i18n TS | 18 | 3 | 1.65% (41) | 3.48% |
| Standalone CSS | 29 | 14 | 2.33% (154) | 2.42% |

The TS detector reports 161 files across the three scopes, versus 176 in the AST inventory. These are tool-reported denominators, not an exhaustive whole-project percentage; the file-level difference needs reconciliation before enforcing a threshold. Exact-token matching does not identify all conceptual duplication, conflicting CSS declarations, similar but renamed logic or cross-scope clones. Do not treat editorial duplication as an automatic defect.

Concrete review candidates from the production clone log: profile-store-migration.ts (repeated version-specific transformations, also one match with profile-payload-decoder.ts), catalogue.validator.ts, physical-preferences.ts, questionnaire category navigation/scroll/focus, semantic theme/family aggregation, dashboard/export profile summary calculation. Keep migration semantics explicit; reuse only common invariant-preserving behavior.

## Remaining measurement decisions

- Coverage: the ephemeral V8 evaluation succeeded. Reconcile report inclusion with the full source inventory, then choose permanent locked installation and suitable risk-based thresholds.
- Duplicates: token-based baseline collected. Reconcile scope and classify clones before deciding on a permanent tool, threshold or abstraction. Do not equate repeated words or lines with duplicated logic.
- Security: review dependency audit and static rules for DOM/HTML sinks; later verify deployed headers. No real user profile data in any report.
- Architecture: compare diagnostic module graph against the current architecture guard, then strengthen enforcement separately with tests.
- Performance: benchmark synthetic profiles, not production user information.

## Calculation and security audit (2026-12-12)

[CI 48993968176](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48993968176), e2127e5. The synthetic calculation fixture constructs canonical answer opportunities from final V3 and cycles through the existing preference states. Sparse takes every tenth opportunity; full contains all 1,435. Each operation is repeated for equality and timed over 15 repetitions (median; no timing gate). Questionnaire projection applies the normal filtering policy. These are CI/jsdom compute timings, not browser end-to-end performance.

| Operation | 144 answers (ms) | 1,435 answers (ms) |
| --- | ---: | ---: |
| Questionnaire summaries | 4.485 | 3.138 |
| Distribution | 0.013 | 0.451 |
| Role analysis plus coordinates | 1.291 | 4.022 |
| Semantic insights, themes and maps | 0.681 | 1.974 |

Timing variability, warm-up, runner scheduling and execution environment affect these results. Do not conclude questionnaire speed improves with more answers from one run. Repeat on the same setup before comparing.

AST security-candidate scan returned no matches for the implemented literal DOM HTML sinks, sanitizer bypass calls, dynamic execution or inline template HTML bindings. This is not a full XSS audit: no dataflow analysis, arbitrary computed names, external HTML templates, URL review, dependency exploitability or browser verification.

[npm advisory inventory](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/48993968135/job/150694692076) completed. Runtime npm audit: 2 high (direct @angular/router, transitive zod); all dependencies: 10 moderate, 8 high, 4 critical, 22 total including runtime. Counts are registry reports, not a confirmed exploitable vulnerability in DesireSync. Both npm audit commands returned exit 1; the workflow is informational and success means the report was obtained, not that dependencies are safe. Prioritize compatible dependency remediation in a separate reviewed change, re-run audit and CI, avoid --force. Public deployment blocked until high/critical findings are remediated or explicitly risk-assessed.

Verification: 313/313 app tests, 5/5 quality-tool tests, 240 TS files checked, initial production bundle 494.91 kB. No production source changes.
