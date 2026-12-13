# DesireSync — agreed vector model (v1)

2026-12-13. Conceptual decisions accepted during the semantic design discussion. This commit implements the pure calculation foundation; it does not switch the dashboard or migrate the full catalogue. The existing stable answer format and old insight calculation remain unchanged.

## Contracts and rules

- The ordered 49-coordinate registry in semantic-vector.ts is the source of coordinate identity: 38 unipolar and 11 bipolar coordinates. Editorial weights use 0, .25, .50, .75, 1 and signed equivalents on bipolar axes. No relation is zero; an unreviewed practice is not a zero vector. A nonzero control coordinate requires some hierarchical component. No artificial balancing of poles.
- Shared simple tags identify related practices; they are not scores. Exact requirements connect canonical practice/role/scope keys. If A is explicitly required by B and B is originally favorite or like, A's not-interested answer becomes depends for every analytical calculation. Original answers remain intact, boundaries never change, unanswered rows are not invented, and inferred answers do not cascade. No correction is inferred from shared tags alone. Explicit consent is separate from calculated affinity.
- Multipliers remain 1, .78, .50, .38, 0, 0. Missing and inapplicable answers do not participate. For eligible answered rows, score = 100 sum(w*r)/sum(abs(w)). Missing evidence yields null. A bipolar total is one signed result; per-pole projections are internal inputs, not balancing corrections.
- Weighted amplitude is positive-answer mass / total relevant mass. Dispersion is weighted population standard deviation of the effective response multiplier. Coverage is answered relevant mass / eligible relevant mass, separate from the score. Counts of distinct practices accompany counts of answers.
- Necessity = abs(affinity) * (1 - contrasting affinity/100). Contrast requires identified evidence of absence, not merely a zero weight. With no contrast the initial estimate is provisional. For a particular bipolar requirement use the chosen pole rather than interpreting a near-zero signed balance as no need.
- Pair interactions use per-row products of weights, followed by the same normalization, not products of aggregated percentages. Use explicit pole selection for a directional intersection. Context-specific intersections and contrasts operate on filtered resolved evidence; same tags support comparisons within the same subject. A zero score differs from no evidence. Observed contrasts are not causal estimates.
- Complexes are weighted combinations of 0..100 analytical measures, with separate evidence coverage. No forced sum or exclusive archetype. Bands use 20-point intervals. Missing components are not negative evidence; partial complexes must remain provisional.
- Risk and extremity are separate catalogue properties. Fantasy, intention and current experience remain distinct projections. No score is consent, safety advice, or a clinical assessment. No boundary can be compensated by another favorable score in compatibility.
- Keep the existing UI, storage and export formats. No remote processing or additional dependency.

## Implementation sequence

The pure domain/application foundation can be checked in 0.4.2 without replacing existing calculations. The editorial migration (0.4.6) must assign reviewed vectors, tags, special properties, explicit requirements and contrast evidence to the entire final V3 catalogue by role and scope, and validate coverage and referential integrity. The numerical integration (0.4.7) replaces the old aggregation only after fixtures and full-catalogue comparison. The interpretation and visual adapter (0.4.8) retains the current presentation and uses reviewed complex definitions. Do not equate old tags with the new dimensions automatically.

Remaining decisions at implementation granularity: editorial values for all real questions; context-specific contrast definitions and thresholds for meaningful differences; how to express selectivity, materialization and complex definitions from the available evidence; exact visual compatibility mapping. The initial helpers expose projections rather than introducing new persistence or inferred profile data.

## Verification fixtures

Test synthetic profiles for absolute normalization, one signed bipolar total, missing vs zero, boundary preservation, non-cascading dependencies, contextual products, necessity contrasts, amplitude/dispersion and partial complexes. Re-run architecture, domain/application checks, tests and build before integration.

## Active branch integration

The development branch now supplies a complete first-pass vector definition for every final V3 practice/role, from the existing strengths plus explicit semantic rules and the affection pilot. This is a provisional editorial calibration, not a manual review of each coordinate. The real StaticCatalogueProvider activates the new engine in SemanticAnalysisService; the existing dashboard uses compatibility projections for its established labels and layout. The internal result also contains the 49 dimensional results and initial complex definitions. Legacy adapters without a vector source retain their previous behavior. No stored preferences are rewritten. Further editorial review of individual weights, direction, tag groups, requirements and special properties is still required.

## Calibration follow-up

Preserve the historical benchmark separately from the active model; compare all 49 signed scores against an independent row-wise calculation over the applicable answers. The first targeted calibration separates providing service from exercising control, distinguishes compersion from observation, and restricts necessity contrast to explicitly identified contexts. Selectivity is initially defined as twice the weighted population standard deviation on a 0–100 scale; validate this convention on synthetic distributions before treating it as a stable interpretation. Tag-filtered interaction contrasts retain the resolved answers and return null for absent comparison evidence. No automatic causal claim follows from a contrast. All provisional catalogue weights remain subject to individual editorial review.


## Explicit editorial replacement

The affection/intimacy, style, appearance and group batches now have independent editorial vectors for the named practice IDs. These replace legacy signals entirely for their matched rows. No implicit inference of authority from fashion accessories, exclusivity from shared-room participation, or observation from compersion. The test records matched IDs and pending entries; all other categories still use the provisional baseline until replaced individually.

The fluid/food batch replaces inherited strengths with explicit weights and simple subject tags. Consumption denotes the answering person's own ingestion; offering to a counterpart does not imply personal ingestion. The combined catalogue entry names sexual fluids generically, so it cannot imply preference for a particular substance without an explicit refinement identifying that substance. Its broad tag supports contextual contrasts, not prerequisite inference.

Corrected the ingestion actor mappings against the final catalogue roles (`self-state`, `partner-state` and directed roles with explicit action semantics). The first concrete prerequisite batch connects named product specializations to their general practice, retaining exact role and target-site scope. The previous tentative swallowing-to-direct-ejaculation link is not a necessary prerequisite and is removed. No broad substance tag is sufficient to infer a specific ingestion preference.


The next explicit editorial batch covers visibility/media, settings, equipment/accessories and body focus. It separates private recording from public visibility, use of equipment from power exchange, and body-area preference from inferred specialization. Prerequisite references now use the current general/specialized IDs rather than retired variants. The regression fixture exercises a current scoped vibrator specialization, and checks that the unrelated target site is not corrected.

The physical activity batch provides explicit vectors for manual, oral, penetration and position categories. Physicality, rhythm, intensity, sensory focus and reciprocity describe the practice; agency in a physical role does not automatically imply a power relation. All category coverage is asserted against the final catalogue rather than historical seed IDs.

Scoped requirements are intersected with the actual applicable, reviewed question keys before evidence resolution. The integration fixture uses a female bisexual synthetic profile, an external-genital specialization and a separate vaginal general question: the generic practice does not declare a nipple target site. The restriction device's named wearing/control roles are calibrated independently of generic equipment use.

The dynamics batch replaces inherited values for the authority/service, orgasm-preference and psychological categories. Signed control follows an identified hierarchical relation; service direction follows named provision and reception roles, rather than generic active/receptive perspective. Positive valuation is distinct from authority. Weights remain editorial parameters rather than measured population values.

The last editorial batch covers restraint, sensation, roleplay, fictional themes and special-risk entries. Fictional themes remain descriptions of fiction and are not evidence of real conduct, permission or willingness to take risks. Coverage regression now requires an explicit vector for every practice in the final catalogue. Legacy conversion remains only until the full-catalogue coverage run verifies that no IDs are missing.


## Explicit catalogue completion

The full-catalogue regression confirmed 507/507 practices with explicit weights and no pending IDs, with CI and quality audit passing (420 tests). The temporary legacy-to-vector conversion has therefore been removed. The active vector registry rejects missing, duplicate and orphan IDs at construction; risk/extremity remain separate explicit editorial properties. Legacy insight data is retained solely for old adapters, labels and historical comparisons. A coordinate inventory records actual positive/negative support without balancing it artificially. The 49 coordinate definitions and all current role-specific weights still require qualitative validation against representative profiles; coverage is not psychometric validation.

The coordinate inventory exposed six directed service entries using `give`/`receive` rather than the named provider/recipient IDs. These are now explicitly handled within the service category; all thirteen service entries must demonstrate both signed directions. No artificial balancing is imposed on familiarity/exclusivity or any other coordinate with asymmetric catalogue support.


## Representative-profile calibration

An independent regression suite constructs synthetic profiles by stable practice/category/role IDs, not by reading the vector it is trying to validate. It compares no evidence vs rejection, uniform curiosity, intimacy with and without necessity, opposite authority roles, counterpart-specific interest, fantasy-only materialization, sparse evidence, boundaries and focused vs broad preference. The raw affinity and signed normalization are unchanged. Complexes expose distinct-practice support, core-component support and a provisional flag. A descriptive band is withheld if the first (core) component has fewer than two distinct practices, component coverage is incomplete or a necessity input is provisional. This initial conservative interpretation rule is an editorial choice, not a population-derived confidence interval. Numerical scores remain available unchanged. The logged summaries enable further calibration rather than fitting weights to invented target percentages.


### First calibration corrections

The independent fixtures exposed two composition failures: uniform curiosity yielded 66.67 in the experimental complex, and a narrow intense body preference yielded 19.48 in the specialized complex compared to 35 for broad curiosity. Retain all basic affinity/amplitude/dispersion formulas. For the experimental complex, use affinity times amplitude instead of bare amplitude. For specialization, use the mean affinity within interested semantic mass times the unselected fraction, plus selectivity and a smaller optional singularity component (weights 1, .75, .25). No-interest concentration is zero and missing evidence remains null. This separates intense narrow interest from broad moderate interest without redefining the dimension score. Complex core coverage is now distinct from component availability. Remove familiarity/exclusivity as dimension-wide contrast flags from the anonymous-group entry: its negative coordinates describe a pole, not absence of that axis. These are first-pass editorial composition changes, not empirical psychometric claims.


### Full-catalogue stress audit

The second calibration suite constructs full and sparse deterministic synthetic profiles independently of the vectors, checks all 49 coordinates against an independent two-pass weighted reference, checks all 1,176 unordered coordinate pairs in both orders, and audits six sex/orientation combinations, three experience contexts, boundaries, dependencies, partition reconstruction, and deterministic answer insertion order. First run: 435/437 tests passed; the two failures exposed cancellation in the raw-second-moment variance formula (tiny nonzero selectivity for uniform responses). The implementation now uses weighted online central moments, retaining the agreed population standard deviation and all tolerances. 365 coordinate pairs had evidence and 811 had no support in the fully answered female bisexual test projection. No evidence is not a negative result. A further qualitative issue remains: familiarity and exclusivity have no positive-pole catalogue entries, and the devotional service/belonging component has no joint support; do not manufacture weights or change the questionnaire merely to make those distributions symmetric. Synthetic verification does not establish empirical validity.


### Semantic corrections following the stress audit

Three explicit questionnaire entries are added: familiar partner context, exclusive relationship context, and service expressing symbolic belonging. Existing answer IDs, storage and coordinate order remain unchanged; the new entries are unanswered on existing profiles. Familiarity and exclusivity cannot be inferred merely from affection or rejection of group experiences. The two relational entries have no matching legacy tag and intentionally do not generate legacy scores. The devotional entry provides genuine joint service/belonging evidence without assigning belonging to ordinary service. The specialization complex now compares concentration and selectivity within a catalogue category, uses the strongest supported category and exposes its identity and coverage. At least three distinct answered focus-bearing practices are needed in that category for classification. Singularity is no longer an independent contributor to specialization, because uncommon interests in other categories do not establish focused preference. The global focus dimension and all basic formulas remain unchanged. The selection rule and the three-practice minimum are initial editorial choices, not validated statistical thresholds.

The first full run with category-local specialization eliminated the imaginative profile's false specialization (69.19 to 0), but a uniform-by-counterpart profile still scored 56.84. Specialization now partitions by category, exact role and canonical scope before measuring concentration; uniform preferences within those contexts must yield zero specialization. The selected context is retained for traceability. The new relational entries and devotional service expand the inventory to 510 practices and 1,442 canonical keys. The signed maximum remains the total absolute answered weight: the new positive exclusivity entry does not artificially compensate for the larger negative-pole support. This asymmetry remains visible in full-profile results.


### Dashboard terminology

The presentation now distinguishes 10 aggregate areas from the 49 actual coordinates, shows real coordinates in highlights with concise bilingual definitions, and allows reviewing all coordinates and their coverage. Unipolar summaries use affinity endpoints rather than invented opposites; signed values retain their sign and describe net direction rather than intensity of desire. Both sides of a relative comparison must have answered evidence before its marker is displayed; visual exaggeration of the relative position is removed. Affinity labels use the agreed five bands rather than interpreting an aggregate as a particular declared answer. No engine weights, mathematical operations, saved answers or export contracts are modified.

Dashboard refinement: highlights now rank by supported affinity magnitude with a small selectivity contribution, choosing distinct editorial similarity families before filling remaining slots. This is presentation ordering only. Role composition uses three labeled common-scale bars for shares of accumulated affinity (affected by answered role count), separately from average affinity. Redundant theme explanations are removed and card spacing improved.

Dashboard cleanup: the role section now displays only mean affinity and answered-role counts per participation family, plus the active/receptive comparison and explicit initiative when available. Accumulated affinity share and favorite share remain available in the application contract but are no longer shown as competing metrics. Directional comparison requires answers on both sides. Redundant calculation descriptions and repeated headings are removed; the 49-dimensional scores, role calculations and stored profiles are unchanged.

Dashboard visual polish: category menus use wider inward-aligned placement and the available viewport height instead of a fixed 360px cap, with a styled scrollbar only when needed. Relative comparisons share label/rail/reading rows on supporting desktop browsers. Coordinate labels sit outside the plot, with clearer bilingual names shared by relative bars and maps. No coordinate tag membership, score or highlight selection changes.
