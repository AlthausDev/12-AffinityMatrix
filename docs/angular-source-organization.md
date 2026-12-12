# Angular source organization

This is a location-only cleanup in develop_0.4.1.0, requested after the domain acceptance and global stylesheet relocation. The logical presentation refactor remains planned for 0.4.4.0.

- core/di: Angular injection tokens and their current factories; tests stay with the token. These factories are not yet the final composition root.
- core/state: application-wide reactive stores and UI preference state/service.
- features/profile: reusable profile components and physical preference configuration.
- features/questionnaire: reusable questionnaire components, local context service and component-owned styles.
- pages: route entry components and page-specific collaborators; existing page folders retained.
- shared/ui: shared UI components, directives and presentation metadata.
- shared/navigation: route and focus helpers.
- shared/config: product identity and version constants. APP_VERSION now resides at src/app/shared/config/app-version.ts.
- i18n: existing translation and locale module remains in place.

Tests are colocated with the implementation. Component stylesheet contents and Angular styleUrls ordering remain unchanged. Global styles remain under src/styles. Relative references were updated throughout the app, including lazy routes and tests. The 85 legacy dependency edges in architecture-debt.json were mapped to their new source paths, not relaxed or increased. The code still uses existing DI providers, state, business rules and storage contracts; no new application API or composition mechanism is introduced.

37 relocated files. Full structural and architectural refactoring, including the actual composition root, is deferred to the relevant increments. Preserve the existing branch hierarchy and explicit integration approval.
