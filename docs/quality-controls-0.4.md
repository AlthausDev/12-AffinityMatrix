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

## Remaining measurement decisions

- Coverage: locked Vitest 4.1.10 is present, but neither @vitest/coverage-v8 nor @vitest/coverage-istanbul is installed. Evaluate a compatible coverage provider and collect a separate baseline; no fabricated coverage from test count.
- Duplicates: evaluate a real token-based detector, separating editorial catalogue data, translations, generated content, tests and executable code. Do not equate repeated words or lines with duplicated logic.
- Security: review dependency audit and static rules for DOM/HTML sinks; later verify deployed headers. No real user profile data in any report.
- Architecture: compare diagnostic module graph against the current architecture guard, then strengthen enforcement separately with tests.
- Performance: benchmark synthetic profiles, not production user information.
