# Angular presentation audit — 0.4.0.0

This is a responsibility and call-site review of the principal pages, stores and directives, not a browser regression test.

## Preserve

- Standalone components, lazy route loadComponent, OnPush and Signals/computed where already used.
- Typed injection tokens binding application ports to concrete adapters.
- Read-only signals exposed by stores and serialized profile mutation queue.
- Existing scope expansion and questionnaire application service; do not duplicate them in views.
- BrandMark, completion progress, modal focus and glossary primitives as candidates for coherent shared UI contracts.

## Refactor candidates

| Component / service | Observed responsibilities | Proposed boundary |
| --- | --- | --- |
| HomePageComponent | profile cards, sort projections, menu/delete state, drag/drop, keyboard ordering, labels | container page + pure card projection/order functions + reusable reorder interaction and card components |
| ProfileDashboardPageComponent | profile lookup, progress projection, chart distribution/gradient, expansion, metadata labels | dashboard view model from application analysis, focused chart/card components, pure presentation formatters |
| Dashboard role / semantic components | calculations, diagnosis branches, coordinate transformations, bilingual text, rendering | analysis contract and interpretation policies outside Angular; chart-specific visual mapping and labels inside |
| QuestionnaireCategoryPage | route state, projection/filtering, taxonomy, accordion flow, completion effects, save/remove, timed scrolling | typed view model, explicit flow controller, shared focus/scroll behavior, question/subcategory UI |
| QuestionnaireShell | route parsing, neighbours, exit confirmation, pending count, body locking and navigation docks | navigation model, dialog and scroll/focus behavior separated; preserve modal focus and return semantics |
| UiPreferencesService | local storage parsing, UI state, document dataset updates, per-profile category/order preferences | storage adapter and validated preference model, reactive UI facade, DOM theme adapter |
| TranslationService | locale storage, document lang, translation/plural/interpolation | pure dictionary/formatting contracts, locale preference adapter, Angular facade |
| AppComponent | page announcements, focus, mobile session scroll restoration | dedicated lifecycle-aware behaviors; verify route changes, timer/listener cleanup and component destruction |
| CatalogueGlossaryTextComponent | segmentation, tooltips/popover, hover/touch, positioning and global listeners | preserve glossary lookup, isolate positioning and interaction; avoid per-instance global work where measurement supports it |

Prefer composition over base components for markup or unrelated UI behavior. Abstract contracts remain useful for policies with genuinely substitutable implementations. Explicit input/output/view model types, private state, immutable collections and narrow public surface are required. Computed should derive values without side effects; effects synchronize external state. Do not remove timers/listeners blindly: characterize the accessibility behavior and use lifecycle-aware teardown.

## Browser verification remains open

Unit coverage shows chart components, shell and page interactions need characterization. Capture real-browser route navigation, focus restore, popover placement, drag/reorder, keyboard, mobile scroll, font scales and zoom 200%/400% before rewriting them. CI jsdom and algorithm timings cannot verify layout, browser rendering, interaction latency or memory. No visual verification claimed here.
