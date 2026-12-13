# 0.4.5.0 — CSS ownership and visual regression

Base: integrated and CI-verified `77c9b8810bb3380ba1ab804fe4c1cc72e2e301d1`. Scope: CSS ownership, design tokens, cascade cleanup and regression. Preserve the accepted dark UI, colors, layout, mobile behavior and interactions. No product semantics or storage changes.

## First pass

The global stylesheet manifest now explicitly identifies cohesive blocks, preserving the original cascade. 5 large stylesheets were split with exact reconstruction checks; 42 global entries are now loaded. No selectors, declarations, media queries or token values changed.

- src/styles/base/foundation.css: design-tokens.css, foundation.css
- src/styles/features/dashboard/dashboard.css: dashboard.css, dashboard-actions.css, dashboard-charts.css, category-progress-base.css, dashboard-details.css, dashboard-responsive.css
- src/styles/features/dashboard/semantic-map.css: semantic-map.css, semantic-affinity-themes.css, semantic-relative-trends.css, semantic-preference-map.css, semantic-dimension-cards.css, semantic-responsive.css
- src/styles/features/profiles/hub.css: hub.css, hub-cards.css, hub-footer.css
- src/styles/features/profiles/hub-layout.css: hub-layout.css, hub-reordering.css, hub-card-controls.css

## Verification

CI checks stylesheet manifest integrity, architecture, tests and build. Actual desktop/mobile browser visual comparison is not yet performed; source equivalence is not a substitute. Retain the branch until user accepts local visuals. Further cascade cleanup must preserve the tested output.

## Second pass: shared card contract

The first pass passed CI and quality audit. Category and dimension cards now consume the same five scoped visual tokens with unchanged resolved values (substitution was checked against the prior declarations). The shared cursor halo and forced-color rules have an explicit owner, `card-interactions.css`, after the dimension rules and before accessibility overrides. Removed exact redundant desktop declarations and a repeated map-marker border; consolidated non-overlapping theme heading declarations. Kept historical responsive fallbacks and deliberate overrides rather than flattening them speculatively. Added a tooling test for token ownership, effects and ordering.

## Local visual acceptance matrix

Use synthetic profiles (empty, partial, complete), both languages, mobile widths 360/390/520 and desktop widths 981/1120/1480+, normal/large/extra-large fonts, high contrast and reduced effects. Review home ordering and menus, dashboard donut, role profile, relative trends, dimension expansion, category menu edges and halo exit/re-entry, questionnaire accordion/navigation, profile editor/import/export and settings. No real intimate profiles in screenshots or CI. Automated source equivalence and compilation are not a pixel comparison. Actual browser rendering remains to be accepted locally.

## Third pass: narrower feature owners

Category cards, subcategory floating menus and responsive/motion rules have contiguous global entries. Completion caption, role reading, role metrics, spectra and role responsive rules have separate owners. The questionnaire shell keeps Angular encapsulation with explicitly ordered shell, docks, exit dialog, responsive, dialog accessibility and progress CSS. All three original CSS files reconstruct byte-for-byte from their ordered pieces. Global entries increase from 43 to 49; no selectors, declarations, media queries or token values changed. Quality tests guard global and component stylesheet ordering. CI and actual browser acceptance must be verified separately.

## Acceptance

2026-12-13: user accepted local visual result; CI 49161038188 and Quality audit 49161038077 both succeeded on `7b896ab68451293a2f93b4ad461d0616fa4c36d7`. Integrated by fast-forward into `develop_0.4.0.0` and preserved the increment branch. The local visual acceptance is user-reported, not an automated screenshot comparison.
