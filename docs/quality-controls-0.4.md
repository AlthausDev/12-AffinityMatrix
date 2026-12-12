# Quality controls — 0.4.0.0

## Existing compiler protections

TypeScript strict mode, no implicit override/return, no index-signature property access, no switch fallthrough and consistent casing are enabled. Angular strict template checking, injection parameter checking and input access checking are enabled. App and spec configurations extend the root. Preserve them.

Candidate flags to evaluate in a separate measured step: noUncheckedIndexedAccess, exactOptionalPropertyTypes, noUnusedLocals and noUnusedParameters. Do not enable all at once or silence failures with non-null assertions. Public contract explicitness is a design convention beyond what strict mode alone checks.

## Reproducible diagnostic report

Run `npm run quality:test` and `npm run quality:report`. Both are included in CI and `npm run verify`. They use existing TypeScript and Node only; no new dependencies. The report scans production TypeScript under src excluding specs and declaration files. Physical lines include templates, data, blank lines and comments; size alone does not establish a defect.

Decision counts include if, conditional, loops, catch, non-default switch cases and &&/||/??; nested functions have their own counters. This is a local diagnostic, **not** a standard cyclomatic or cognitive complexity score. Type assertions exclude as const; explicit any and non-null assertions are counts, not proof of unsafe code. Internal edges are unique source/target module pairs, including type-only and lazy imports; cycle groups are strongly connected components, not runtime cycle paths. Literal module references are resolved by TypeScript using project options. Nonliteral imports, template coupling, DI and runtime dependencies are not inferred. Unresolved references are reported, not silently counted as zero.

The report is intentionally informational; no arbitrary threshold is enforced. Existing architecture, test and build gates remain. Tests for the tooling check AST behavior and cycle detection.

## Remaining measurement decisions

- Coverage: locked Vitest 4.1.10 is present, but neither @vitest/coverage-v8 nor @vitest/coverage-istanbul is installed. Evaluate a compatible coverage provider and collect a separate baseline; no fabricated coverage from test count.
- Duplicates: evaluate a real token-based detector, separating editorial catalogue data, translations, generated content, tests and executable code. Do not equate repeated words or lines with duplicated logic.
- Security: review dependency audit and static rules for DOM/HTML sinks; later verify deployed headers. No real user profile data in any report.
- Architecture: compare diagnostic module graph against the current architecture guard, then strengthen enforcement separately with tests.
- Performance: benchmark synthetic profiles, not production user information.
