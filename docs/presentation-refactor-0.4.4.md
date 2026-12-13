# 0.4.4.0 — Angular presentation refactoring

Base: accepted and integrated `fa84472ab2a87763acfae8d9fe080deba8e5a2ce`. User authorizes autonomous implementation of the complete increment, without unapproved significant product decisions.

Scope: reactive state, page orchestration, shared presentation logic, component/template boundaries, interaction lifecycle, and characterization tests. Preserve CSS appearance, semantics, persisted schemas, catalogue and wire formats. CSS ownership belongs to 0.4.5. Initial debt 59 (31 presentation, 28 infrastructure); no alias-only dependency laundering.

First slice: one mutation queue for profile creation, updates and deletion; pure UI preference decoding separated from browser persistence; shared application progress aggregation used by home, dashboard and questionnaire category list; existing completion palette reused for ring. Added regression tests. Version metadata advanced without dependencies.
