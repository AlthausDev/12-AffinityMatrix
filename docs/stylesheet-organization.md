# Stylesheet ownership and initial relocation

The global styles have been moved from src/ into src/styles/ on develop_0.4.1.0 after local acceptance of the domain refactor. This is a deliberately isolated, behavior-preserving organizational change, requested before continuing with the next increment. The full CSS redesign and cascade consolidation remain in 0.4.5.0.

## Ownership

- base/: foundational global rules and existing design tokens (kept together for now).
- components/: shared visual controls.
- layout/: shared page composition and headers.
- accessibility/: cross-feature readability, font scale, contrast and visual effects.
- features/profiles/: profile hub, entry and editor.
- features/dashboard/: dashboard layout, analytics, charts and responsive behavior.
- features/questionnaire/: global questionnaire rules and mobile rendering.
- Component-owned styles already next to Angular components remain in place.

## Cascade contract

Angular's explicit styles array in angular.json is the authoritative global load order. All 27 source blobs were relocated unchanged, and the original order is retained exactly. The new paths are ordered below. Do not alphabetize the styles array or move global selectors into Angular's encapsulated component styles without a selector/cascade and visual-regression review. The two existing component CSS files are unchanged. Root-relative branding URLs are unchanged. No new CSS specificity, tokens, imports, declarations, or dependencies.

| Previous file | Current path under src/styles/ |
| --- | --- |
| styles.css | base/foundation.css |
| profile-hub.css | features/profiles/hub.css |
| profile-hub-layout.css | features/profiles/hub-layout.css |
| profile-entry.css | features/profiles/entry.css |
| profile-editor.css | features/profiles/editor.css |
| profile-editor-danger-zone.css | features/profiles/editor-danger-zone.css |
| profile-dashboard.css | features/dashboard/dashboard.css |
| profile-dashboard-category-details.css | features/dashboard/category-details.css |
| profile-dashboard-role-profile.css | features/dashboard/role-profile.css |
| profile-dashboard-semantic-map.css | features/dashboard/semantic-map.css |
| profile-dashboard-desktop-polish.css | features/dashboard/desktop-layout.css |
| profile-dashboard-explanation-integration.css | features/dashboard/insight-explanations.css |
| profile-dashboard-role-story.css | features/dashboard/role-composition.css |
| profile-dashboard-priority-flow.css | features/dashboard/insight-layout.css |
| profile-dashboard-progress-gradient.css | features/dashboard/completion-ring.css |
| profile-dashboard-insight-polish.css | features/dashboard/preference-distribution.css |
| ui-preferences.css | accessibility/visual-preferences.css |
| profile-dashboard-mobile-settings.css | features/dashboard/mobile-layout.css |
| profile-dashboard-mobile-performance.css | features/dashboard/mobile-performance.css |
| desiresync-brand.css | features/profiles/hub-branding.css |
| back-navigation.css | components/back-navigation.css |
| profile-dashboard-subpages.css | layout/profile-subpages.css |
| profile-dashboard-readability.css | accessibility/profile-readability.css |
| questionnaire-v2.css | features/questionnaire/questionnaire.css |
| questionnaire-mobile-performance.css | features/questionnaire/mobile-rendering.css |
| subpage-title-polish.css | layout/subpage-header.css |
| accessibility-readability.css | accessibility/content-readability.css |

The remaining work is consolidation of overlapping selectors and historical overrides, extraction of tokens and component-level ownership where appropriate, and real desktop/mobile visual regression. The relocation does not claim that this debt has been eliminated.

## 0.4.5 organization pass

The original load order is extended in-place by splitting contiguous, complete CSS blocks. Each split was reconstructed and checked against its original source byte-for-byte before commit. Design tokens have an explicit owner; dashboard actions, chart layout, category defaults, details, responsive rules, semantic themes, relative trends, preference maps, dimension cards, profile cards and drag reordering have named owners. Existing global overrides remain in their exact order. This is a source equivalence check, not a browser screenshot comparison.

Shared dashboard card appearance is defined by scoped `--dashboard-accent-card-*` tokens; cursor effects belong to `features/dashboard/card-interactions.css`. Intentional responsive and accessibility overrides retain their original cascade position. Local visual acceptance matrix is documented in [0.4.5 review](styles-refactor-0.4.5.md).

## Third pass: narrower feature owners

Category cards, subcategory floating menus and responsive/motion rules have contiguous global entries. Completion caption, role reading, role metrics, spectra and role responsive rules have separate owners. The questionnaire shell keeps Angular encapsulation with explicitly ordered shell, docks, exit dialog, responsive, dialog accessibility and progress CSS. All three original CSS files reconstruct byte-for-byte from their ordered pieces. Global entries increase from 43 to 49; no selectors, declarations, media queries or token values changed. Quality tests guard global and component stylesheet ordering. CI and actual browser acceptance must be verified separately.
