# Engineering architecture — DesireSync 0.4

Agreed design direction: a Spring-inspired, framework-independent business core, with Angular used deliberately for reactive presentation. This is a local-first browser application; the logical layers are not a server or a security isolation boundary.

## Dependency direction

Presentation consumes application contracts only. Application consumes domain contracts only. Domain has no dependency on either, infrastructure, browser or framework. Infrastructure is an outbound adapter layer implementing application ports; its current domain imports are migration debt to be reviewed, not a permission for presentation to bypass application. A narrowly defined composition root wires concrete adapters and application services to Angular DI. No service locator or barrel re-export of lower-layer implementation to disguise a layer skip. Type-only imports count as dependencies. Cross-layer contracts and DTOs must be deliberately owned; do not duplicate data shapes without a reason.

Current legacy presentation/domain and infrastructure/domain imports require a staged migration in 0.4.2–0.4.4. The initial CI inventory identified 85 exact resolved edges. The checked-in architecture-debt.json ratchet rejects new production violations and requires removal of resolved entries; the target becomes a full gate when debt reaches zero. Existing strong rules for domain/application remain mandatory. Composition exceptions must be explicit, minimal and tested.

## Responsibility and granularity

- Orchestrators express workflows, delegate meaningful subproblems and exist only when they simplify the flow.
- Specialized services and validators belong to the layer and feature that own their rules; design auxiliary contracts for reuse within that domain, not speculative generic frameworks.
- Utilities provide generic mechanisms (type, string, collection, numeric or date checks), grouped by cohesive purpose. Do not mix business rules into utilities or atomize every function.
- Constants, configuration and text resources are grouped by their functional meaning and sufficient volume. Avoid both scattered magic values and global dumping grounds; separate a group when its meaning or size justifies an independent unit.
- Abstract classes and interfaces express real contracts. Inheritance establishes stable patterns; composition assembles behavior. Explicit types, immutability and validation of unknown input at boundaries remain mandatory.
- Readability is hierarchical: understand the flow at the coordinating level, inspect specialized implementations only when needed. Size is a signal, not a fixed threshold.

## Source organization and naming

Use bounded-area folders first; introduce models, validation, policies, ports or adapters only where there is a real group of responsibilities. Filenames describe the responsibility, not the chronology of a patch. Distinguish abstract ports, concrete adapters, persisted records and reactive presentation state. Keep tests next to their subject, except catalogue-wide regression suites. Preserve existing file names where they already explain the contract, and avoid moving code between logical layers simply to tidy directories. Historical content transformations keep their ordering until semantic equivalence is demonstrated. See the [source migration map](source-organization-0.4.1.md) and [documentation index](README.md).

## Delivery order

Harden domain first (0.4.1), application use cases and boundaries (0.4.2), infrastructure adapters (0.4.3), Angular state and presentation (0.4.4), CSS ownership (0.4.5). Angular signals, DI, lazy loading, reusable components and directives are welcome within presentation. CSS design is delegated: cohesive design tokens, base styles, layouts, encapsulated component styles and reusable visual utilities. Do not mix business logic with presentation or change product semantics in refactor commits.

Review each increment again before explicit user authorization to integrate. Preserve serialized schemas, answer identity, behavioral contracts and local-first privacy. Tests and architecture checks are delivery gates; security remediation tracked separately.
