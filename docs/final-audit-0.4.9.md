# DesireSync 0.4.9 — Final engineering audit

Status: opened from verified 0.4.8.0 integration (`12943cc`). CI 49179829488 and quality audit 49179829489 passed; the user accepted the presentation adjustments. This is the working plan, not completed audit evidence.

## Scope

- Compare the final 0.4 series with the architectural, catalogue and quality baselines; inspect layering, strict typing, naming, duplication and residual technical debt.
- Review production build budgets, computation cost, rendering hot paths and representative synthetic profiles. Record actual measurements and avoid speculative optimization.
- Review security and privacy, dependencies, persistence, portable import/export validation and deployment trust boundaries. Preserve local-first operation.
- Run all existing regression, architecture, build and quality gates; address demonstrated defects without altering accepted semantic formulas or catalogue identities.
- Reconcile current documentation, remaining limitations and the exit evidence for series consolidation.

## Exit evidence

Document measured results, concrete fixes, deferred work and remaining risks. Require successful CI and quality audit before integration. Main remains untouched until explicit consolidation authorization.

## Opening measurements (40392a5)

CI 49180031509: 94 test files, 511 tests passed; 336 TypeScript files checked, 242 production files, 27,616 physical lines, 711 internal module edges, zero explicit any, zero cycles or unresolved imports, zero AST security candidates. Strict target architecture inventory: 59 grandfathered resolved imports; these are not zero debt. Coverage audit 49180031527: statements 76.93%, branches 76.78%, functions 82.40%, lines 81.90%. Duplication groups reported 6 production (excluding catalogue/i18n), 17 catalogue, 3 i18n and 14 standalone CSS clones. These counts are informational and not equivalent to unique bugs.

Production initial bundle 503.77 kB raw / 110.97 kB estimated transfer, exceeding the warning threshold by 3.77 kB. Six component-style warning budgets were exceeded; no hard budgets failed. Lazy routes are already present. Do not raise warning budgets or split CSS merely to silence a metric.

Security audit reported 2 high runtime dependency entries and 22 total entries (10 moderate, 8 high, 4 critical). A successful informational audit is not a clean dependency scan. First compatible npm audit fix candidate (read-only CI 49180715609) reduced the total to 7, but retained an Angular router SSR advisory and build-tool advisories. A second candidate resolves all existing Angular 22 packages together and Vitest 4, then applies compatible audit fixes, without force or lifecycle scripts. Neither candidate is an accepted dependency change until the generated lock is verified and the ordinary CI passes.

## Persistence correction

ProfileStore previously cleared all visible profiles when a reread failed, and cached the first failed initialization indefinitely. Retain the last confirmed read-only snapshot, make failed initialization retryable, and queue initial reads alongside mutations to prevent stale asynchronous publication. Successful persistence is not reported as failed merely because its subsequent read failed; the storage error remains visible. Added two synthetic regressions. Storage format, revision contract and export format are unchanged.

## Dependency remediation

The second candidate failed peer resolution (ERESOLVE); no force or legacy-peer-deps was used. The third candidate in read-only CI 49180935143 generated a new lockfile using coherent exact Angular framework/compiler versions 22.3.3, CLI/build 22.3.1 and Vitest 4.1.12. Resolution with the previous lock encountered conflicting peer dependencies, so npm regenerated the lock in the isolated candidate workspace. npm audit fix --package-lock-only --ignore-scripts exited 0 with zero reported vulnerabilities. The generated manifest/lock were reconstructed from complete ordered CI output and checked for unchanged scripts, direct dependency identities, matching root ranges and npm registry sources. No fabricated integrity hashes. Adopted the exact candidate and removed temporary workflow job. Coverage provider matches locked Vitest 4.1.12. The security workflow now fails on high or critical findings in either scope and preserves errors across both scans; moderate/low findings remain reported. The actual installation, build, tests and final security checks are pending. Full dependency-tree changes are confined to this maintenance commit.

## Verified remediation and residual limits

At 2af1892, CI 49181073780 and quality audit 49181073812 both passed. The two persistence regressions brought the total to 513/513 tests in 94 files. npm audit returned zero findings in both scopes (exit 0). Coverage was 76.97% statements, 76.75% branches, 82.38% functions and 81.96% lines. Production initial bundle is 512.39 kB raw / 112.80 kB estimated transfer. The compatible security update adds 8.62 kB raw / 1.83 kB estimated transfer; the six pre-existing component style warnings remain. Hard budgets still pass. The initial bundle warning is retained. The complete semantic stress suite took 6.925 seconds in CI, including independent reference calculations and assertions; this is not a single-profile latency measurement.

Added a repeatable, synthetic timing diagnostic for the actual SemanticAnalysisService: empty, quarter-complete and fully answered profiles, two warm-ups and seven timed calls per case, with result determinism checked outside the timed interval. No flaky time threshold or new dependency. Measurements apply only to the CI environment and exclude actual browser rendering, storage IO and network transfer.

Reviewed profile storage, portable codecs and app bootstrap: current design retains strict validation, bounded portable input, versioned decoding, and explicit revision checks. Local storage and encoded/checksummed exports are not encryption or authentication. Static hosting and deployment-specific CSP/security headers require separate verification on the eventual deployed origin; no server or analytics requirement was introduced. The 59 grandfathered cross-layer edges remain tracked individually; replacing type imports with proxy re-exports merely to satisfy the counter would not improve the architecture. No numeric model or visual redesign is warranted by these findings.

## Final acceptance evidence (2026-12-14)

Commit a7f770fe4c32ec9ee390c2f706e0fbf30c868ee1 passed [CI 49181252408](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/49181252408) and [quality audit 49181252421](https://github.com/AlthausDev/12-AffinityMatrix/actions/runs/49181252421). All 514 tests in 94 files passed. Runtime and full npm audits both reported zero findings. Coverage: statements 76.97%, branches 76.75%, functions 82.38%, lines 81.96%. Production initial bundle 512.39 kB raw / 112.80 kB estimated transfer. The earlier opening status and candidate notes above are historical evidence, superseded by this verified outcome.

| Synthetic profile | Answers | Median analysis (ms) | Maximum of 7 (ms) |
| --- | ---: | ---: | ---: |
| Empty | 0 | 34.33 | 39.15 |
| Partial | 330 | 44.03 | 47.14 |
| Complete | 1320 | 44.12 | 82.44 |

Non-instrumented CI timings, after two warm-ups. Coverage instrumentation produced medians 48.70, 73.06 and 144.63 ms respectively; neither measures device rendering or end-to-end latency. No new calculation formulas, catalogue IDs or storage formats were introduced by the final increment. Residual CSS warnings, 59 individually tracked target architecture edges, real-device performance and deployed security headers remain documented limitations. User authorized main consolidation on 2026-12-14. Stable package version 0.4.9 and product version 0.4.9.0; the next series is 0.5 Comparator 2.0.
