# DesireSync 0.5 — Comparator 2.0

Status: 0.5.0.0 completed and approved for main consolidation on 2026-12-14. Final functional commit `431cade` verified: CI 49408980425 and quality audit 49408980431 passed. The chronological entries below record earlier design iterations; the release closure summarizes the final contract.

## Objective

Improve the comparison of two profiles while preserving the distinction between individual preference and interpersonal compatibility. Reuse the validated semantic evidence model where it adds explanatory value, without replacing the existing role/scope matching contract by a similarity score.

## Initial work (0.5.0.0)

- Inventory the existing comparison domain, preference compatibility policy, application service, UI and characterization tests.
- Establish synthetic comparison fixtures, including incomplete and asymmetric evidence, complementary and mutual roles, boundaries, and missing counterpart metadata.
- Define the comparison contract and presentation requirements before changing weights, classifications, aggregation or UI.
- Review local and portable profile workflows, including comparison without saving as a candidate, not an implemented feature.

## Candidate later increments

1. Comparison semantics and evidence contract.
2. Role/scope matching and coverage validation.
3. Semantic comparison and explanatory combinations.
4. Comparative dashboard, detailed results and accessible bilingual presentation.
5. Regression, performance, privacy, security and documentation review.

These are proposed work packages, not authorized numerical decisions or fixed version commitments. Retain the series integration branch develop_0.5.0.0; create subsequent numbered increments from its verified head and preserve historical branches. Main remains the stable release branch until authorized consolidation.

## Constraints and exit evidence

No backend, accounts, remote processing or tracking. Preserve catalogue identity, profile storage and portable compatibility; distinguish unanswered from rejected, conditioned and bounded responses. A comparison is not consent, diagnosis or probability. Keep role compatibility separate from individual affinity; characterize and justify any deliberate numerical change. Use synthetic profiles only. Require strict typing, architecture ratchet, CI tests, production build and dependency audit before integration. Keep future report generation in 0.6 and wider integrations outside this scope.

## First Comparator 2.0 implementation

The overview uses the existing pair-matching and preference policy. Global compatibility is the rounded mean of comparable non-boundary interactions, not a relationship prediction. Unanswered entries are absent; boundaries remain separate. Individual affinity and interpersonal compatibility are distinct. The new presentation contract contains no raw answers, per-person scores, role IDs, scopes, notes or mismatch practice IDs. A named practice is shown only in a category averaging at least 75 and when every comparable interaction for that practice is a strong match. Low-evidence categories (fewer than three distinct scored practices) are not classified; clear shared matches may be identified as preliminary. Category bands use >=75, <=40 and intermediate values, with names only, no category score or per-practice difference. The distant list is ordered from lowest affinity to highest in the presentation. Semantic themes use the existing vector projection, restricted to counterpart-sex context where known; compare positive poles independently, require two distinct practices per side, positive score >=40 on both and a difference <=20 points; rank up to six by common intensity times minimum coverage. These are initial editorial disclosure thresholds, not changes to the individual model or validated psychometric cutoffs. The UI offers discretion, not confidentiality against access to local profiles or exports. Bilingual copy and shared dimension labels are reused; no persisted data changes.

The disclosure filter additionally reserves categories with low or absent scored compatibility and practices with any non-shared or boundary comparison before ranking common semantic themes. Two distinct explicitly positive supporting practices per side are required for a highlight; inferred acceptance from a rejected answer does not count as positive supporting evidence. The global preliminary reading is based on scored distinct practices, not boundary-only entries. Six synthetic regressions characterize the first overview and disclosure policy. Thresholds remain reviewable and no data format or base policy is changed.

### Editorial expansion

Add a small curated list of everyday affectionate gestures as optional shared activity ideas, selected only from the already disclosed strong matches. Exclude fantasy-only responses, additional conditions/refinements and conflicting applicable evidence. Do not generate recommendations for the rest of the intimate catalogue from scores. Provide bilingual thematic and category readings, general caution for distant categories and no detail for discrepancies. Recommendations remain optional and no inferred consent is introduced. This is a presentation/disclosure extension, not a change to the scoring formulas.

Visual iteration: color-coded compatibility ring, four accent summary cards, semantic theme cards, optional everyday gesture cards, expandable match groups, individual category cards with bilingual readings and subdued rose tones for lower alignment. Shared pointer halo preserves last coordinates on exit. Twenty-three current categories have explicit editorial readings for high alignment; distant categories only receive generic non-attributed advice. Reduced-motion and forced-color rules retained. The nine curated everyday gesture ideas are eligible only under the prior disclosure rule, with up to four displayed. No additional catalogue activity is recommended from a score. Visual inspection on the user's actual devices remains pending.

### Profile pairing and graphical hierarchy

Removed the duplicate legacy CSS logo and synchronized the overriding questionnaire translation. Two identity cards with a decorative connector replace the former combined alias heading. Added a mutually exclusive distribution of clear matches, nuanced common ground, non-shared interactions and boundaries, plus category coverage. Counts use the existing comparison result, not synthetic trends. Semantic highlights expose only a three-level collective mean-interest band (40–<60, 60–<80, 80+); no individual values. Shared group bars show the proportion of disclosed shared practices, not compatibility. Category signals represent the existing three bands rather than numeric scores. At most six shared groups and six aligned categories, three mixed and three distant categories, six semantic highlights and four curated ideas are shown; additional totals are indicated. Bilingual copy is refreshed, with playful non-explicit readings and optional everyday affectionate ideas. No scoring weights changed. Visual verification on real devices pending.

### Counterpart-context isolation audit

The existing pair matcher already selects only the declared counterpart sex, independent of bisexual orientation, and matches target-site scope. The current catalogue's nine general/specialized practice dependency mappings generate edges only between matching role IDs, perspectives and context axes, using the exact same scope. Nevertheless, the prior comparison projected globally resolved semantic evidence: a future cross-context prerequisite could indirectly change a retained weight. The comparison now resolves dependencies again from the retained original answers after counterpart selection (unscoped or matching sex only; unknown sex retains unscoped evidence only). The individual dashboard projection and pair compatibility policy are unchanged. Added two synthetic dependency tests and a full-catalogue regression across four ordered sex combinations, including changing excluded answers on either/both sides from favorite to boundary or rejection. The whole disclosed overview and contextual evidence must remain identical. CI verification pending.

### Concrete shared interests and category visualizations

User review requested direct profile navigation, a more informative positive-match list, less emphasis on physical tastes, greater variety of suggestions and additional charts. Both identity cards now link to their existing local dashboard routes; the comparison selector shares the heading row. Four suggestion cards use a balanced two-column layout where space permits.

The new application-level practice affinity is **shared interest intensity**, not the existing role-compatibility score. For each already matched interaction take the minimum of the two original preference weights (favorite 1, like .78, curious .5, depends .38), then average within the practice and round to a percentage. Thus like/like is 78 while favorite/favorite is 100; conditional and exploratory states remain explicitly marked. Disclose only practices with common ground in every comparable interaction and in categories above the distant threshold; no negative or boundary practice is named. Categories below the threshold remain general. The positive list is ranked by intensity, shows six initial rows, supports category selection and expands the remaining matches on demand. Physical/sensory taste matches in body-fetishes are counted separately without naming traits or inferring the other person's anatomy or appearance.

For optional shared activity ideas, add four curated non-explicit style/play ideas (cosplay, silk/satin, lace clothing, first-date roleplay). Rank candidates by eligible category alignment then existing matched role score, diversify across families, retain strict strong-match and condition/fantasy exclusions, and keep the four-item maximum. No general recommendation is inferred from a category percentage alone.

The response distribution now has a donut and existing aggregate bars; a separate categorical dot matrix represents classified categories, grouped by the three affinity bands and 3–5, 6–14, 15+ distinct scored practices. No exact per-category evidence count or low category score is disclosed by the dot matrix. Aligned categories can display the collective compatibility percentage. New chart and affinity-list components own their own styles.

Verified: context-isolation commit f91601e passed CI 49343868327 and quality audit 49343868512. The complete feature commit 5615121 passed CI 49351667277 and quality audit 49351667403 with 528 tests in 95 files, including two new concrete-affinity regressions. Production build initial 526.22 kB raw / 116.28 kB estimated transfer. Main comparison component stylesheet decreased from 11.65 to 9.54 kB; warning remains, unchanged budget. The final copy/layout adjustment is pending its own CI. Real-device visual acceptance remains pending. No base compatibility rule, semantic weight, catalogue identity or data format changed.

### Chart readability

Use explicit low/medium/high compatibility labels in the category chart and category sections, instead of metaphorical labels. Label both chart axes and explain the existing thresholds (<=40, >40 and <75, >=75) and minimum scored-practice evidence. No calculation or disclosure policy changes.

### Quick reading, discoveries and navigation

The user revised the presentation policy: differences need not be hidden, but should receive less visual emphasis and appear last. The overview now includes collective category scores and named non-shared practices, with boundary/different interest/both uninterested distinctions, no individual attribution or free-text notes. Positive matches in otherwise distant categories remain available; the existing compatibility formulas and contextual matching are unchanged. Discovery highlights select up to six mutually positive, non-conditional, non-fantasy topics with curiosity or explicit want-to-try evidence, ranked with category variety; these are conversation topics, not automatic activity recommendations. Added three curated non-explicit wardrobe ideas, a quick summary and a three-band positive-interest histogram. Floating left navigation on wide displays; sticky horizontal fallback on narrow screens with focus movement and reduced-motion behavior. Charts and differences follow the positive sections. Existing category scores retain original thresholds, and all new UI copy is bilingual. CI and real-device visual review pending.

Follow-up: navigation includes profile selection and uses the left floating rail from 80rem upward, reserving horizontal room on medium desktop screens; smaller screens retain the sticky horizontal rail. Compatibility bars use the category's actual band color. Discovery prompts now vary by category and reuse curated everyday ideas where eligible. The final differences list includes unmatched interaction counts. Added a regression for explicit want-to-try, fantasy-only and conditioned responses. CI remains the acceptance gate.

### Editorial hierarchy and practical exploration

Flattened repeated cards into compact metrics, theme columns, numbered affectionate ideas, discovery rows and a complete category ranking. Added quick high-interest, discovery and category coverage counts; the strongest aligned category is selected by its existing collective score. Shared practice list now combines category and interest-type filters (high without conditions or exploratory evidence, curiosity/fantasy, conditional), with an accessible filtered count and empty state. Filters may overlap; no response or score is changed. Both languages retained. CI and real-device visual review pending.

Copy follow-up: sharpened the filter description to include exploratory answers, refreshed bilingual positive-match readings and added more playful, non-explicit courtship and date ideas within the existing curated catalogue. No new recommendation eligibility or data changes.

### Unified summary, affinity map and explicit boundaries

Unified summary and global compatibility, with grounded category and positive-practice examples; moved response graphics directly below, positive affinities before editorial ideas and discoveries, and differences last. Replaced the categorical evidence matrix in the UI by an interactive compatibility/intensity scatter plot. Intensity is the arithmetic mean of already disclosed positive practice percentages, never an inferred zero; physical-only categories and categories with no positive intensity remain selectable without a point. Bubble size uses distinct non-boundary scored practices. Classified categories retain existing score and band. Selection links to category ranking; keyboard and overlapping-point fallback via native select. Curated ideas now strictly use distinct actual catalogue categories, with fewer than four when necessary. Explicit matched boundary answers are attributed to left/right/both, with aliases resolved only in presentation; no raw answers, private notes or individual scores exposed. Added synthetic regression coverage and adjusted symmetry assertion to account for explicit attribution. CI and visual acceptance pending.

### Direction, full discoveries and comparative interest

Project directions from compatible role perspectives in actual profile order, with neutral self/parallel and mutual cases distinguished and ambiguous complementary roles not forced into arrows. State/wear directions represent the interested profile towards the target. Discovery directions use only eligible exploratory interactions; curiosity attribution distinguishes each profile and both. All eligible discoveries are returned; six shown first, remainder expandable. Curated suggestions prioritize distinct categories then fill up to four from remaining eligible matches. Non-boundary discrepancies indicate greater interest from existing preference weights, or equal/mixed by interaction; mutual disinterest never invents a winner. Aliases are resolved in UI only; no private notes, raw answer keys or individual numeric scores exposed. No scoring or profile format changes. Added regression tests; CI and visual review pending.

### Preserve partial practice matches by direction and scope

Corrected a presentation-level false negative: positive affinities no longer require every matched interaction of a practice to be positive. Intensity uses only positive pairings, directions and site context come from the same matched evidence, and partial practices are explicitly marked. Differences remain present and are grouped by their actual classification with scoped direction context; global and category compatibility scores remain unchanged. Discovery intensity and eligibility are evaluated on positive exploratory interactions rather than rejected, conditioned or fantasy-only pairings elsewhere in the practice; the existing category eligibility threshold is retained. The stricter curated suggestions, semantic highlights and unqualified hero practice examples do not promote partial matches. Added scoped-role regression fixtures matching the reported situation, including reverse direction, boundary by site, conditional curiosity and excluded counterpart/site. No profile data migration. CI and visual acceptance pending.

### Compact optional interest breakdown

Added a shared inline disclosure for positive affinities and differing-interest rows. The collapsed list remains unchanged apart from the small control; expanded rows use facing profile-colored bars per matched direction and target site, shared intensity, existing compatibility and difference between mean weights. No chart is repeated in curiosity, and equal disinterest and explicit boundaries do not become numerical comparisons. Detail is derived only from matched interactions, excluding physical attraction inference and boundaries; same-context multiple pairings are averaged and counted. Individual weights are intentionally disclosed only in the optional view. Existing scores, storage and matching rules are unchanged. Added regression tests; CI and visual acceptance pending.

### Compact directional typography and disclosure polish

Added a shared directional presentation component: profile colors remain fixed, reciprocal arrows combine only at the same site, and equivalent directions across multiple sites share one line of site labels. Unscoped evidence stays separate. Compact affinity rows retain interest percentage and track, replace repetitive editorial filler with short partial/conditional/exploratory labels, and remove unexplained disclosure counts for single variants. Expanded detail keeps per-profile bars, shared intensity and compatibility for positive pairings, while removing redundant gap and zero metrics from differing-interest rows. The explanatory note appears once in methodology. Difference groups show readable count, tone and profile attribution; full directed discrepancies also expose their direction. Added focused grouping tests. No scoring or storage changes.

### Final navigation and editorial polish

Added scroll-position-aware index with current-section semantics, mobile index auto-reveal, top/bottom controls in the established cut-corner style, reduced-motion support and cleanup for scroll/resize observers. Methodology is a final navigation target; the intensity formula is consolidated there. Soft accent hover and focus states preserve flat editorial rows. Curated ideas now have a strict one-per-actual-category limit, up to six, with six additional verified catalogue IDs and bilingual non-explicit conversational copy. Display category names per idea. Added regressions for navigation position and idea cap/uniqueness. Compatibility, persistence and existing matching rules remain unchanged. CI and visual acceptance pending.

Follow-up: production build identified an existing near-limit page stylesheet; split layout/hero from editorial sections without raising Angular budgets. Reserve both desktop gutters; on narrow screens keep the two arrows at the right of the sticky index instead of covering content. The active index now reveals its selected item vertically as well as horizontally. Added a final pass on non-explicit theme and discovery copy.

### Consolidated comparison reading order

Moved category ranking immediately below the response and affinity maps, followed by semantic interests, concrete affinities, discoveries, differences and methodology. Removed the standalone curated ideas panel and its navigation entry/styles from the UI; the tested application selector and bilingual editorial repertoire remain available for reuse rather than being deleted in this iteration. This avoids a narrow curated shortlist competing with the complete direction-aware affinities. Response chart uses distinct green, amber, slate and pink for common ground, nuances, no match and boundaries. Clarified rounding and renamed the final disclosure to match its navigation label. No changes to scores, matching rules or profile storage.

### Final bilingual editorial pass

Refreshed all 23 category-specific readings, 11 semantic families, and the visible summary, chart, affinity, discovery, difference and empty-state labels. Added stable bilingual variant pools for global overview bands, mixed/distant categories and shared versus one-sided curiosity, plus two category-specific discovery readings for 17 categories. Variants follow stable keys, not array order, randomness or language. Removed use of curated activity suggestions as discovery copy, so curiosity is not mistaken for readiness. High-risk and fictional themes retain neutral contextual language. Added a summary fallback when agreement contains no positive shared interests. The compact affinity rows, mathematical methodology and existing matching/scoring remain unchanged. Added editorial regression tests.

### Evidence-led narrative rather than independent summary sentences

The overview now composes coherent paragraphs from the existing result: global alignment versus actual positive intensity distribution, classified categories with positive matches, category-linked strong practice examples, contrasts, mutual versus one-sided curiosity and expressed boundaries. Sparse/no-positive results have dedicated readings. No practice is highlighted as a shared favorite when partial, exploratory, conditional or distant. Category rows use category-specific contrasts in both lower bands rather than a small hashed pool; positive examples come from that category only, and distant readings remain general. The physical-interest exception remains separate. Numbers remain in the existing metric strip rather than being repeated as a list in the prose. Both languages retained; added focused narrative regressions. No scoring, matching, or storage changes.

### Long-form narrative refinement

Expanded the overview into an evidence-led account with an opening, category-linked thematic motifs and strong examples, meaningful contrasts and a closing curiosity chapter. Motifs describe interests rather than imagined events or real attraction; sparse and no-positive cases remain concise. Explicit boundaries stay separate from interest, and distant, partial, conditional or fantasy-only examples are not promoted. Both languages retained. Added two focused narrative regressions. No matching, scoring, layout or storage changes.

## Release closure (0.5.0.0)

Accepted by the user after iterative local visual review; final narrative refinement included in the verified functional head `431cade545fc430dc4e5cd7604bc5de670adee06`. CI passed 99 test files / 559 tests and the production build. Quality audit coverage, security and duplication jobs passed. The build remains within error budgets but reports non-blocking initial-bundle and component-style warning budgets; these remain follow-up engineering debt, not silently waived or claimed resolved.

Final behavior: unified evidence-led narrative and global compatibility, response distribution, interactive category affinity map, ranked categories, shared semantic interests, direction/site-aware positive practice affinities and optional per-profile intensity details, expandable discoveries, attributed boundaries and differing interests, active section index and scroll shortcuts. Partial positive matches survive unrelated disagreements. The standalone curated ideas panel was removed from the UI; its tested selector and copy are retained for potential reuse. Individual scores in the optional detail are derived only from comparable responses; no raw notes, remote processing, scoring formula or profile-format migration was introduced. Earlier disclosure descriptions above are historical iterations superseded by this final behavior.

The 0.6 series is reserved for human-readable reports and document export. Its detailed design is not authorized by this closure. Preserve the historical development branch.
