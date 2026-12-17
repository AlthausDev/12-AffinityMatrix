# DesireSync 0.6 — Human-readable reports and document export

Status: 0.6.0.0 opened on 2026-12-14 from the consolidated stable release 0.5.0.0 (`0f0f9bf2a075f7102012071f5ad92a0cb7e31841`). No functional changes or detailed design decisions have been made in this branch-opening commit.

## Objective

Explore human-readable reports and document export for the existing individual and comparative profile results, as planned in the [product roadmap](roadmap-0.4.md). The detailed scope, supported document formats and UX remain to be agreed before implementation.

## Starting point and constraints

- [Comparator 2.0 closure](roadmap-0.5.md#release-closure-0500): 559 passing tests at the final functional commit, successful production build and quality audit.
- Preserve the local-first privacy model, portable profiles, matching semantics and numerical formulas. Export is deliberate and user-controlled; no remote profile processing, accounts or tracking.
- Keep report presentation distinct from scoring and storage. No new dependencies or external service adoption without review.
- Record and review non-blocking bundle and CSS size warnings; do not raise budgets to hide regressions.
- Preserve historical branches and integrate verified increments only.

## Initial increment (0.6.0.0)

Inventory the existing result contracts and export workflows, determine report requirements and formats, and establish regression/privacy criteria before implementation. This is a proposed starting scope, not an authorization to implement unspecified features.

## First implementation: export hub and report preview

The existing export route is the single entry point. Its portable profile code remains unchanged and is the default mode. Personal and comparison reports are separate modes with a live document preview, standalone UTF-8 HTML download (no external resources or scripts) and browser print/Save as PDF. No PDF library or remote service is introduced. Reports reuse existing questionnaire progress, preference distribution, role and semantic analysis, and comparator outputs; no score is recalculated. Personal coverage respects dashboard visibility filters; saved response aggregates are explicitly identified as whole-profile. Detail lists use only visible answered roles. Comparison preserves direction, scope, partial and conditional status. Aliases, named practice details and comparison differences/limits are independently opt-in, reset on partner selection; no raw keys, notes or profile sex/orientation metadata are exported. Comparison individual numerical weights are omitted from this increment. HTML serialization escapes all text and uses a restrictive CSP. Print layout and actual browser PDF behavior need local acceptance. No main integration.

Follow-up: avoided a new presentation-to-domain dependency without changing the architecture baseline; report analysis is memoized independently of disclosure switches. Added route-level export mode regression and disclosure projection tests. Printing explicitly clears the page background as well as hiding surrounding application UI.

## Profile sharing and explicit import updates

Added a local share envelope (S1 gzip or S0 fallback) wrapping the unchanged validated P6 code and a stable profile correlation ID. Old P1–P6 codes remain supported. The ID is not a signature, and no claim of recency or ownership is made. New shared profiles retain this ID; legacy imports do not infer identity from aliases. Existing exact content is not duplicated; changed identified profiles require explicit replacement confirmation and repository revision recheck. Local settings and omitted metadata survive replacement, while answers and physical preferences follow the incoming snapshot, including deletions. No server, URL shortener or account. Root fragment links use the existing import route via a redirect and clear the fragment from the address after consumption. Size and expansion limits, conservative link length guidance, native sharing, text-file fallback and advanced manual codes are provided. Long profiles cannot be guaranteed to fit a social network character limit. Codes/links are not encrypted; use private trusted channels. No automatic import.

Follow-up: S2 compresses underlying UTF-8 payload before Base64 and preserves the original P6 checksum; S0/S1 remain decodable. Update previews list added, changed and removed answers. Added service/transport/route regression tests for identity, revision conflicts, local metadata, snapshot removals and root fragment imports. The file picker is keyboard-accessible.

## Sharing polish

Profile export now always includes defined sex and orientation; no checkbox. Reports keep their separate disclosure rules. Only the compact code is exposed; technical character counts and classic code controls are removed, while legacy import is unchanged. S3 uses a self-contained dictionary of practice and role/scope identities plus numeric preference indexes before gzip, retaining optional details and validating the reconstructed portable profile. Choose the smallest available lossless representation. Gzip supplies corruption detection for S3, not authentication. Export uses a sanitized alias and `.desiresync` extension with the same importable payload; TXT imports remain accepted. Native sharing checks capabilities, tries a file for large links, handles cancellation, and falls back to copying the URL or explicit manual actions. Social platform URL acceptance is not guaranteed. Added regressions for packing, filename and fallback.

## Indexed share format

S4 stores indexed binary answer groups with a compact JSON metadata/detail header and a corruption checksum; S5 gzips those bytes. The fixed version-one vocabulary is extracted from the release's catalogue seeds and paired roles, frozen independently of the live catalogue; other identifiers remain self-contained strings. Encoding chooses the shortest available S0–S5 candidate, including S4 without compression support. Decoding validates size, indices, checksum, duplicated answers and reconstructed portable profile. Use direct byte streams for gzip rather than Blob streams (the latter failed in the CI environment). Added a 707-answer actual-catalogue synthetic benchmark; no real user profile data is used. There is no guarantee of arbitrary social platform link acceptance.

### Export interface refinement

The three main actions are now link, code and profile file, with reusable lightweight stroke SVG icons and a responsive aligned grid. Only expose native sharing when canShare confirms the actual URL; if the host rejects it, remove that option for the current page rather than implying sharing succeeded or silently copying. No third-party share service. New downloads use `.dsy` (DesireSync); old `.desiresync` and TXT remain importable. Metadata disclosure is stated once in the privacy note. The manual code is folded, with no technical terminology or counts of characters.

### Dense question encoding

Frozen 1442 question identities from the actual v3 catalogue publication (906 practice-role entries), independently of future catalogue ordering or metadata filters. S6/S7 choose between a 3-bit answer-state stream and an answered bitmap followed by base-six preference bytes (three responses per byte), with or without gzip. The format retains all unknown question identities, details, metadata and physical preferences in validated headers. Earlier wire formats remain readable; all binary layouts share checksum/size validation. The encoder selects the smallest exact representation. The temporary dictionary-generation test output was removed after freezing the table; benchmark and round-trip tests remain. No server, schema migration or scoring change.

### Final portability scope and tactile feedback

User approved dropping compatibility with pre-release sharing formats. Public sharing now encodes the portable model directly with S6/S7 only; no intermediate P6 conversion or native Web Share API. `.dsy`, copyable codes and root fragment links remain; legacy exchange codes are intentionally no longer accepted by the import screen. Local profile persistence and its existing migration/validation code are not modified. Buttons display a hover halo, pressed state, keyboard focus, pending state, confirmed clipboard success or download-request feedback, and explicit retry on failure. Reduced-motion preferences are respected. Actual file saving is controlled by the browser; feedback does not claim that a file was written to disk.

The shared hover/press/focus styles also apply to report export buttons and the folded code control. Report HTML download shows a confirmation only when its anchor action succeeds; the print button announces only that the print dialog was requested, not whether the user saved a PDF. Added a routed copy-feedback regression covering pending, success and failure, plus absence of native sharing.

### Compact reports and direct save

One direct HTML save action replaces the app's print dialog. Preview is folded until requested; opening it renders exactly the exported content. Report filenames use only disclosed title/subtitle. Personal detail groups contexts by practice and preference, excludes disinterest and limits from the positive list, selects up to 36 practices across categories, and removes the duplicated category coverage table. Comparison selects up to 24 affinities, 12 curiosities, 18 boundary practices and 12 other differences (only if opted in), omits mutual disinterest detail and duplicate category-reading table, and keeps full aggregate counts. Selection notices disclose omitted rows; no selection is a complete boundary inventory. Neither scoring nor stored data changes. HTML stays offline and script-free. Actual document length depends on text and contexts; no fixed page count is claimed.

### Complete positive personal preferences

The personal detail section now lists all visible practices with favorite or like answers, without a cap. Other preference states are excluded from this section only; aggregates remain unchanged. Practice and category occupy one cell; structured, individually rendered context lines retain the exact role, counterpart sex and target site. Favorites precede likes, with unscoped, male and female contexts ordered consistently. Fixed semantic classes distinguish preference levels and counterpart sex; text is escaped in the shared preview/export renderer. Comparison limits are unchanged. Added coverage for all 707 positive entries, excluded states, context ordering and escaping.

### Direct PDF download

Both report modes now download a real A4 PDF, not HTML or a print dialog. pdfmake 0.3.16 (MIT) is a new pinned runtime dependency, lazy-loaded only on request, with its bundled Roboto font VFS. The dependency lock entries were sourced from the exact published package dependency tree in kiwitcms/kiwitcms tcms/package-lock.json and must pass npm ci and security verification. No remote resources or profile data are requested. PDF layout uses the same disclosure-filtered ReportDocument as the HTML preview, with repeated table headers, semantic preference/sex colors, page numbers and a disclosed-only .pdf filename. The preview is HTML, not a pixel-identical PDF rendering. A generation state prevents overlapping requests; a destroyed or changed report is not downloaded. Tests cover document projection and actual multi-page PDF bytes. Verify pagination visually before release.

### Named reports and comparison reading

Both the preview and the PDF now identify each profile by its name or alias. The filename includes both names for comparisons, with a separate length allowance per name. For unnamed profiles, the report form requires a temporary label without writing it to profile storage. Identical names are distinguished by profile order. Named interests and differences remain separate, opt-in selections that reset when changing the second profile.

The comparison starts with a short reading based on shared practices, then shows a response distribution derived from the same groups as the comparison screen. Counts and percentages refer to interactions. Each category shows compatibility, shared intensity and shared versus scored practice counts. Optional detail keeps each direction with its matching sites and distinguishes curiosity, conditions, partial matches, differences and explicit boundaries. Existing selection limits and scoring rules are unchanged. No private notes, original answers or individual weights are added to the report.

### Complete comparison details and direction symbols

The comparison now includes every practice in each enabled section, in comparator order. Each section shows its count and groups contexts under their practice. Curiosities overlap with shared interests. Differences and explicit boundaries remain independently optional from positive details. Mutual disinterest is omitted from the detail tables, as before. The four sampling limits have been removed.

The preview and PDF use → for one direction, ↔ for reciprocal or mutual roles and ∥ for parallel interests. Opposite directions at different sites stay on separate lines. The PDF embeds three original glyphs from DS Relations alongside Roboto to preserve the symbols offline and when copying text.
