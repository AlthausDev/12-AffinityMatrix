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
