# DesireSync

**Stable release: 0.5.0.0** · Current development: 0.6.0.0.

A local-first web application for exploring intimate preferences, creating structured profiles, and comparing two profiles privately and clearly.

## Product direction

DesireSync is deliberately a focused tool rather than a social network. Profiles are created and stored locally, can be exported or imported through a portable versioned representation, and can be compared using catalogue-defined compatibility rules.

The product may gain additional convenience features over time, including richer local persistence or optional synchronization, but public discovery, feeds, chat, dating-style matching, and social-network features are outside the current direction.

## Current capabilities

- Create and edit local profiles.
- Navigate the questionnaire by category instead of using a single long page.
- Optionally use basic profile metadata to filter irrelevant questions.
- Support explicit preference states and optional contextual detail.
- Store profiles locally in the browser without requiring an account.
- Export and import profiles through a portable, versioned representation.
- Compare two profiles by matching explicitly compatible roles and responses.
- Explore comparative compatibility, response distribution and interactive category affinity maps.
- Inspect shared interests by compatible role, direction and target site, with optional per-profile intensity detail.
- Discover compatible curiosities, distinguish differing interests and explicit boundaries, and read a bilingual evidence-led comparison narrative.
- Explore the bilingual catalogue of 510 practices in 23 categories and 95 subcategories, with contextual glossary help.
- View an individual semantic profile across 49 dimensions (38 unipolar and 11 bipolar), relative trends, evidence coverage and weighted preference maps.
- Ship the interface and catalogue in Spanish and English, with localization structured to support additional languages.

## Privacy model

DesireSync currently has no backend, account system, remote profile database, analytics, or tracking requirement. Profiles stay in browser storage unless the user explicitly exports them.

Local storage is **not encryption**. A person with access to the same browser profile may be able to inspect locally stored data, and exported profile codes must be treated as private data. Portable codes use encoding, versioning, and an integrity checksum; those mechanisms do not provide secrecy.

## Architecture

The project keeps domain rules independent from Angular and browser APIs. The current structure uses a small set of patterns where they provide a concrete boundary rather than adding ceremony:

- Repository for profile persistence.
- Application service for profile use cases and transactional updates.
- Factory plus clock/id ports for profile creation and restoration.
- Strategy policies for questionnaire visibility and role compatibility.
- Inherited validators for shared profile invariants.
- Versioned migrations for local persistence and portable profile formats.
- Angular stores as UI state adapters rather than domain services.
- Typed presentation resources for localization, with catalogue translations derived from stable ids.

The detailed dependency rules, aggregate boundaries, versioning rules, localization rules, and extension points are documented in [docs/architecture.md](docs/architecture.md).

## Source layout and documentation

| Location | Ownership |
| --- | --- |
| `src/domain` | Business models, invariants, validators and policies |
| `src/application` | Use cases and outbound ports |
| `src/infrastructure` | Persistence, codecs, catalogue data and concrete adapters |
| `src/app` | Angular routes, state, DI, features and presentation |
| `src/styles` | Global CSS in explicit cascade order; component styles stay with their owners |
| `scripts/quality` | Static architecture, dependency and quality tooling |

See the [documentation index](docs/README.md) for the architecture, roadmap, quality evidence and migration maps.

## Stack

- Angular 22
- TypeScript 6
- Angular Signals and Signal Forms
- Angular Router
- CSS
- Vitest
- Browser local storage for the current persistence layer

## Local development

```bash
npm ci
npm start
```

Run the complete local quality gate with:

```bash
npm run verify
```

Run only the test suite with:

```bash
npm test
```

## Development principles

The project is developed incrementally, keeping catalogue semantics, profile portability, comparison behavior, backwards compatibility, localization, and UI presentation independently maintainable.

A few rules guide that work:

1. Domain rules should not depend on Angular.
2. Profile data must remain portable across compatible versions.
3. New UI features should not silently change catalogue semantics.
4. Compatibility logic should remain explicit and testable.
5. Privacy-sensitive data should stay local unless the user deliberately exports or shares it.

## Status

The 0.4 engineering and semantic refinement series is complete. Its final audit records 514 passing application tests, 81.96% line coverage of reported files, and zero known npm dependency findings at verification. These are measured results, not security or psychometric guarantees. See [final engineering audit](docs/final-audit-0.4.9.md) and [0.4 roadmap](docs/roadmap-0.4.md). Comparator 2.0 is complete in 0.5.0.0. Its final functional commit passed 559 tests across 99 test files, the production build and the quality audit. See [0.5 roadmap and closure](docs/roadmap-0.5.md). The next planned series is 0.6, human-readable reports and document export; local-first privacy remains a constraint.

## License and attribution

Licensed under the [MIT License](LICENSE).

If you reuse substantial parts of DesireSync, please retain the license notice and include a reasonable credit to **Sam Althaus / AlthausDev** and, where practical, a link back to this repository.
