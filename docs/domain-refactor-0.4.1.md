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
