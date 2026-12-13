# 0.4.6.0 — Semantic vocabulary and editorial evidence

Base: integrated and CI-verified `7b896ab68451293a2f93b4ad461d0616fa4c36d7`.

## Boundaries

Keep question identity, role/scope applicability, persisted answers, portable formats, aggregation, normalization and presentation unchanged in this increment unless a separately reviewed semantic correction explicitly requires a change. Do not artificially equalize tag frequencies. No profile data is used for this audit.

Three different concepts must stay distinct:

- Legacy practice-level insight signals: weighted, positive editorial associations; the 0.4.0 inventory is historical, not the current projection.
- Active semantic coordinates: role-specific signed or unsigned dimensions with an explicit scale and fixed coordinate order.
- Active thematic tags: reusable subject/context membership, not weights, preferences or prerequisites. Some are explicitly assigned and some derive from identifier patterns. A common subject does not imply a common role or compatible preference.

## First pass

Add an executable inventory of the current role-vector projection. It checks exact role coverage, valid coordinates, unique canonical thematic tags, and records category coverage and positive/negative support separately by unique practice and by role. Report legacy signal vocabulary and active thematic vocabulary separately. The emitted evidence is editorial opportunity, not user score, confidence, or consent.

## Remaining editorial work

Review definition wording, thematic tag provenance and ambiguous pattern matches, low-support dimensions and role-specific asymmetries. Decide any vocabulary additions or corrections using explicit evidence; preserve stable ids. Review glossary terminology in both locales. Document accepted changes separately from observations. Scoring and normalization belong to 0.4.7; interpretation to 0.4.8.

## Dimension-card language consolidation

All 49 dimensions use thematic or directional readings rather than generic affinity-band badges. Unipolar low scores explicitly describe limited interest; zero and missing evidence remain distinct. The 11 signed coordinates have individual bilingual directional readings, and the unipolar copy is refined without changing affinity bands, scores, evidence or ordering. The general affinity labels remain for charts where they describe an actual magnitude. The dashboard explains that a thematic label does not rank dimensions or define an opposite pole. Regression tests cover the complete vocabulary in both languages.

## Editorial voice follow-up

Reauthored the 38 unipolar dimensions at four affinity bands (152 bilingual entries) and the 22 signed directional readings. Refined the neutral/low-evidence language and removed repeated direction sentences from moderate readings. The voice is suggestive, personal and concise, while retaining the distinction between thematic appeal, actual behaviour, consent and boundaries. New tests guard unique texts, length and directional distinction. No numeric or semantic assignments changed.

### Natural voice pass

Revisited all 152 unipolar band entries and 22 directional entries in both locales. Prefer direct second-person phrasing, concrete non-explicit imagery where appropriate, shorter clauses, and fewer report-like references to answers. Sensitive concepts remain descriptive rather than romanticized; no inferred limits, consent, real-world intent or score changes. Existing unique-text and length regressions remain in place.

### Subtle directional readings

Replaced the repetitive generic signed readings below absolute 60% with 66 individually written bilingual entries (11 dimensions, two poles, three bands). The weakest band explicitly reflects the small net difference without implying strong affinity, balanced underlying preferences or evidence sufficiency. Existing zero, missing, high and very-high states, score bands and calculation semantics are unchanged. Regressions cover all entries and the reported exposure, familiarity, purpose and exclusivity examples.

### Catalogue and relative-trend presentation

Removed redundant center labels from relative axes; retained center marks, summary, evidence and accessible descriptions. Streamlined the category header and kept full consent, unanswered-question and historical-answer information in an accessible native disclosure, with actual errors and version warnings visible. Category cards use shared accent-surface tokens, the existing pointer-glow directive, keyboard focus and reduced-motion/forced-colors behavior. Removed the old global important surface override only for category cards; subcategory and hidden-state styling remain unchanged. Extracted category-page CSS to its component-owned file. Category descriptions and analytical behavior are unchanged.

### Catalogue breathing room and glossary expansion

Increased title-to-lead spacing and kept the diagonal border while making the card interior opaque to prevent the border gradient from bleeding through the surface. Glossary groups now start collapsed, support independent toggles and expand/collapse all; searching expands matching groups and ignores diacritics. Removed the absolute glossary heading override, used the shared brand mark and extracted the component CSS. Added eight bilingual glossary concepts covering consent, boundaries, roleplay, sensory overload, temperature contrast, latex, corsets and blindfolds; revised anatomy wording. Existing catalogue coverage tests remain authoritative; no question identities or scoring changes.

### Catalogue editorial pass: categories and first practice families

Brightened the opaque category-card interior, preserving the shared diagonal border and pointer effect. Reauthored the category copy in its existing owners (short category map, release audit and physical-preference extraction), 15 source subcategory descriptions and 11 practice descriptions in affection, style and appearance. Both locales are edited together. The catalogue asks about preferences rather than interpreting a completed profile: descriptions stay neutral about the reader's actual tastes, and explicit concepts and higher-risk themes stay factual. No identifiers, roles, scopes, weights or taxonomy membership changed. Existing glossary coverage tests continue to apply. A regression checks the final 510-practice inventory and representative projected copy; further practice-by-practice review remains open.

### Restored questionnaire hero and concise category voice

Restored the shared page-header treatment on the category selection screen while retaining title spacing, progress colours and the compact consent disclosure. Reworked the 22 source descriptions and four final overrides in both locales, retaining the existing 95-character category-card contract and discoverability keywords. No practice or taxonomy membership changes in this pass. Previous CI identified category length, keyword case and the historical full projection fingerprint as regressions; the first two are addressed here. The exact full fingerprint must be rebaselined from the final CI output, not guessed; the historical baseline remains in the test until that evidence is available.

### Subcategory editorial review

Reauthored 95 subcategory descriptions in both languages, editing only the last effective description owner in the existing taxonomy pipeline. The retired body tattoo/piercing group remains unchanged (appearance ratings moved to the profile). No ids, labels, category membership, practice lists, order or semantic weights changed. Added regression coverage of the active set, unique bilingual descriptions, length and presentation projection. Rebaselined the separate full catalogue fingerprint using the actual CI result at 86647c9 (run 49171051423), retaining the original fingerprint in the test comment. This fingerprint does not include subcategory descriptions; existing taxonomy tests guard grouping and practice coverage. Browser acceptance and final CI remain separate.

### Glossary tooltip lifecycle

Deduplicate question-description terms using the raw title input, not heading DOM text which can include a live tooltip definition. Track the active occurrence rather than term identity, maintain the dotted text decoration, and coordinate one active popup across instances. Hover and keyboard focus are independent from explicit click/touch pinning; a short leave grace period allows reading the popup, and outside pointerdown, nested scrolling, Escape, window blur/resize and input changes clear all popup state. Popover and fallback share the same lifecycle. Added component regressions for hover, deduplication, owner changes and dismissal. Browser acceptance remains separate.

### Practice copy and glossary audit (first pass)

Added explicit aliases for attested grammatical variants, four anatomy/appearance entries, and concept-based title deduplication. Role headings now use the same glossary renderer as practice titles and descriptions. The new executable audit traverses the actual presentation projection for all 510 practices in both locales, checks reconstruction and nonempty definitions, and reports generic descriptions and practices with or without hints by category. A practice without a specialist term does not automatically require a glossary link. This pass does not alter catalogue seeds or scores; individual practice copy review remains separate.

### Practice editorial review, second pass

Rewrote 39 individual bilingual source entries across affection, encounter style and appearance, and revised all 38 language-specific contextual fallback sentences. The descriptions distinguish preferences from real behaviour and retain factual wording for explicit or higher-risk subjects. Corrected optional role-label typing in the exhaustive presentation inventory. No role, identifier, applicability, category membership or numerical changes. The historical full catalogue fingerprint may need an evidence-based update after CI. Remaining explicit practice entries still require individual editorial review; this is not a claim that all 510 have been rewritten.

### Practice editorial review, third pass

CI 49173441965 reported 26 remaining generic-template descriptions in each locale: seven settings and 19 sensation entries. This pass supplies 26 individual bilingual descriptions in the existing description map, with an exact final-projection regression. Also restored the sexual-style length and meaning contract for slow sex without weakening the assertion. Explicit or potentially injurious topics retain factual, non-operational language and do not infer real consent or tolerance. No changes to practice IDs, roles, grouping or numerical metadata. The previous observed editorial fingerprint was 809142:5d57393c5cc93589; the new full fingerprint remains subject to CI evidence.

### Practice editorial review, fourth pass

CI 49173823777 verified zero remaining descriptions matching the old generic templates in both locales. Added that result as a regression assertion. Reauthored 25 body-focus descriptions in the existing individual copy map, distinguishing anatomical features, sensory interests and profile appearance ratings. The two other body-focus entries (chest-general and vagina) already have dedicated editorial definitions; their existing descriptions are retained. The final projection regression checks that every new body-focus text is effective. No changes to practice IDs, roles, grouping or numeric metadata. The previous observed full fingerprint was 809710:10f26dfa26b93f23; the new fingerprint awaits CI evidence.

### Editorial fingerprint reconciliation

CI 49173989817 at ee846b6 reported 814733:d9743c0ec66e01a6 and no other failing assertions. Updated the full projection baseline to this observed value, retaining the previous and historical fingerprints in the regression. The earlier CI 49173823777 confirmed zero matches for the old generic templates; the new assertion also passed in the body-focus run.

### Relationship-neutral practice wording

The ordinary practice descriptions, role labels, contextual fallbacks and legacy translations should refer to another person, rather than presume that a respondent has an established romantic partner. Retained relationship-specific concepts such as compersion, couple-plus-guest, partner exchange and exclusivity, and left the counterpart context selectors, role IDs, applicability and stored answers unchanged. Added regressions for ordinary affection and relationship-defined concepts. The full editorial fingerprint remains subject to verification in CI.

### Concise action labels

Use a direct action verb when the recipient is implicit in the practice and its counterpart selectors. Prefer short labels such as Besar, Acariciar el pelo and Besarse intensamente, and independent receptive forms. Preserve ownership and self-versus-other distinctions, mutuality, relevant agreement qualifiers and relationship-defined meanings. Restored the compersion relationship wording flagged by CI. Updated specific wording regressions without altering role IDs, applicability or matching semantics.

## Closing review

The user accepted the visual and editorial result. The final catalogue-wide possessive wording regression checks all 510 practices, their projected labels and descriptions, category and subcategory copy, and runtime role labels. The actual CI and coverage runs at 89a0a16 (49177193848, 49177193851) failed only on the previously accepted editorial fingerprint; both independently observed 814778:a02d5add02ac971b. Reconciled that value without removing the fingerprint assertion. The next increment is 0.4.7.0 (scoring, aggregation, normalization and evidence). Remaining optional editorial polish is not a release blocker; a complete manual rewrite of every individual description is not claimed. Integration requires successful CI and quality audit on the final commit.
