# 0.4.4.0 — Angular presentation refactoring

Base: accepted and integrated `fa84472ab2a87763acfae8d9fe080deba8e5a2ce`. User authorizes autonomous implementation of the complete increment, without unapproved significant product decisions.

Scope: reactive state, page orchestration, shared presentation logic, component/template boundaries, interaction lifecycle, and characterization tests. Preserve CSS appearance, semantics, persisted schemas, catalogue and wire formats. CSS ownership belongs to 0.4.5. Initial debt 59 (31 presentation, 28 infrastructure); no alias-only dependency laundering.

First slice: one mutation queue for profile creation, updates and deletion; pure UI preference decoding separated from browser persistence; shared application progress aggregation used by home, dashboard and questionnaire category list; existing completion palette reused for ring. Added regression tests. Version metadata advanced without dependencies.

## Closure scope

User explicitly directs closure of 0.4.4.0 and transition to 0.4.5.0. The first CI found a faulty regression fixture (the in-memory repository accepts an empty alias); the test now injects an actual rejected service write. The implemented state and shared progress refactors are the scope of this increment. Further page decomposition and presentation/domain boundary cleanup remain open, not claimed complete. Integration requires green checks.

Verified at `77c9b8810bb3380ba1ab804fe4c1cc72e2e301d1` (CI and quality audit both passed), integrated by fast-forward into develop_0.4.0.0 on user authorization. The 0.4.5 branch starts from this commit.
