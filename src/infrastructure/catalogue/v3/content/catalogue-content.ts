import {
  CATALOGUE_V3_CONTENT as CURATED_CONTENT,
  RETIRED_V3_PRACTICE_IDS as CURATED_RETIRED_V3_PRACTICE_IDS,
} from './curated-content';
import { applyCatalogueFinalPass, FINAL_PASS_RETIRED_PRACTICE_IDS } from './reviews/catalogue-final-pass';
import { applyCatalogueClosingPass, CLOSING_PASS_RETIRED_PRACTICE_IDS } from './reviews/catalogue-closing-pass';
import { applyCatalogueClosingOrder } from './ordering/closing-category-order';
import { applyCatalogueReleaseAudit, applyCatalogueReleaseAuditCategoryCopy } from './reviews/catalogue-release-audit';
import { applyCatalogueReleaseAuditOrder } from './ordering/release-category-order';
import { applyFinalCategoryCopy } from './text/category-copy-overrides';
import { polishCatalogue } from './reviews/practice-and-category-refinement';
import { materializeContextualDescriptions } from './text/contextual-description';
import { applyFinalApplicabilityReview, FINAL_APPLICABILITY_RETIRED_PRACTICE_IDS } from './reviews/applicability-review';
import { applyFinalClarityReview, FINAL_CLARITY_RETIRED_PRACTICE_IDS } from './reviews/practice-clarity-and-category-review';
import { applyFinalContentReview } from './reviews/practice-and-trait-overrides';
import { applyFinalLastMileReview, FINAL_LAST_MILE_RETIRED_PRACTICE_IDS } from './reviews/stable-id-semantic-replacements';
import { applyFinalNoiseApplicability } from './reviews/noise-applicability-corrections';
import { applyFinalNoiseCleanup, FINAL_NOISE_RETIRED_PRACTICE_IDS } from './reviews/duplicate-practice-cleanup';
import { addFinalNoiseReplacement } from './reviews/duplicate-practice-replacement';
import { applyFinalPresentationCleanup } from './reviews/display-title-normalization';
import { groupFinalCataloguePractices } from './ordering/practice-order';
import { applyFinalQuestionnaireFollowup } from './reviews/questionnaire-additions-and-titles';
import { applyFinalReleaseCopy } from './text/release-copy';
import { applyFinalReleaseTaxonomy, FINAL_RELEASE_RETIRED_PRACTICE_IDS } from './reviews/release-taxonomy-review';
import { addFinalRolePractices, REACTIVATED_V3_PRACTICE_IDS } from './roles/role-practice-additions';
import { applyConciseCategoryCopy, applyFinalRolePolish, FINAL_ROLE_POLISH_RETIRED_PRACTICE_IDS } from './reviews/role-applicability-and-copy-review';
import { sanitizeFinalCatalogueSeeds } from './reviews/seed-normalization';
import { FINAL_CONTENT_RETIRED_PRACTICE_IDS } from './reviews/retired-practice-ids';
import { applyGlossaryVocabulary } from './text/glossary-vocabulary';
import { normalizeManualDescriptions } from './text/description-normalization';
import { applyManualReleaseReview } from './reviews/manual-release-review';
import { applyManualRoleFollowup } from './roles/manual-role-followup';
import { applyMutualRoleNoiseCleanup } from './roles/mutual-role-noise-cleanup';
import { PAIRED_PRACTICE_OVERRIDES } from './roles/paired-role-overrides';
import { applyPatchReleaseCorrections } from './reviews/patch-release-corrections';
import {
  extractPhysicalPreferencesFromCatalogue,
  PROFILE_PHYSICAL_PREFERENCE_PRACTICE_IDS,
} from './reviews/physical-preferences-extraction';
import { applyRoleWordingOverrides } from './roles/role-wording-overrides';
import { stripRedundantConsentFromRoleLabels } from './text/role-label-consent-cleanup';
import { addExpandedSexualPositions } from './reviews/sexual-position-additions';
import { CatalogueCategorySeed } from './catalogue-seed';

const ALL_RETIRED_V3_PRACTICE_IDS = [
  ...CURATED_RETIRED_V3_PRACTICE_IDS,
  ...FINAL_CONTENT_RETIRED_PRACTICE_IDS,
  ...FINAL_CLARITY_RETIRED_PRACTICE_IDS,
  ...FINAL_LAST_MILE_RETIRED_PRACTICE_IDS,
  ...FINAL_RELEASE_RETIRED_PRACTICE_IDS,
  ...FINAL_APPLICABILITY_RETIRED_PRACTICE_IDS,
  ...FINAL_ROLE_POLISH_RETIRED_PRACTICE_IDS,
  ...FINAL_PASS_RETIRED_PRACTICE_IDS,
  ...CLOSING_PASS_RETIRED_PRACTICE_IDS,
  ...FINAL_NOISE_RETIRED_PRACTICE_IDS,
  ...PROFILE_PHYSICAL_PREFERENCE_PRACTICE_IDS,
];

export const RETIRED_V3_PRACTICE_IDS = new Set<string>(
  ALL_RETIRED_V3_PRACTICE_IDS.filter((id) => !REACTIVATED_V3_PRACTICE_IDS.has(id)),
);

/** Final Catalogue V3 projection after semantic curation, role refinement and content polish. */
const SEMANTIC_CONTENT: readonly CatalogueCategorySeed[] = CURATED_CONTENT.map((category) => ({
  ...category,
  practices: category.practices.map((practice) => ({
    ...practice,
    ...(PAIRED_PRACTICE_OVERRIDES[practice.id] ?? {}),
  })),
}));

const ROLE_POLISHED_CONTENT = applyRoleWordingOverrides(SEMANTIC_CONTENT);
const DESCRIBED_CONTENT = materializeContextualDescriptions(ROLE_POLISHED_CONTENT);
const POLISHED_CONTENT = polishCatalogue(DESCRIBED_CONTENT);
const ACTIVE_CONTENT = POLISHED_CONTENT.map((category) => ({
  ...category,
  practices: category.practices.filter((practice) => !FINAL_CONTENT_RETIRED_PRACTICE_IDS.has(practice.id)),
}));
const REVIEWED_CONTENT = applyFinalContentReview(ACTIVE_CONTENT);
const CLARIFIED_CONTENT = applyFinalClarityReview(REVIEWED_CONTENT);
const LAST_MILE_CONTENT = applyFinalLastMileReview(CLARIFIED_CONTENT);
const RELEASE_TAXONOMY_CONTENT = applyFinalReleaseTaxonomy(LAST_MILE_CONTENT);
const RELEASE_COPY_CONTENT = applyFinalReleaseCopy(RELEASE_TAXONOMY_CONTENT);
const APPLICABILITY_REVIEWED_CONTENT = applyFinalApplicabilityReview(RELEASE_COPY_CONTENT);
const FINAL_ROLE_CONTENT = applyFinalRolePolish(APPLICABILITY_REVIEWED_CONTENT);
const ROLE_ADDED_CONTENT = addFinalRolePractices(FINAL_ROLE_CONTENT);
const POSITION_EXPANDED_CONTENT = addExpandedSexualPositions(ROLE_ADDED_CONTENT);
const SANITIZED_CONTENT = sanitizeFinalCatalogueSeeds(POSITION_EXPANDED_CONTENT);
const PATCH_CORRECTED_CONTENT = applyPatchReleaseCorrections(SANITIZED_CONTENT);
const MANUALLY_REVIEWED_CONTENT = applyManualReleaseReview(PATCH_CORRECTED_CONTENT);
const FINAL_PASS_CONTENT = applyCatalogueFinalPass(MANUALLY_REVIEWED_CONTENT);
const CLOSING_PASS_CONTENT = applyCatalogueClosingPass(FINAL_PASS_CONTENT);
const RELEASE_AUDITED_CONTENT = applyCatalogueReleaseAudit(CLOSING_PASS_CONTENT);
const GROUPED_CONTENT = groupFinalCataloguePractices(RELEASE_AUDITED_CONTENT);
const CLOSING_ORDERED_CONTENT = applyCatalogueClosingOrder(GROUPED_CONTENT);
const RELEASE_ORDERED_CONTENT = applyCatalogueReleaseAuditOrder(CLOSING_ORDERED_CONTENT);
const CATEGORY_COPY_CONTENT = applyFinalCategoryCopy(RELEASE_ORDERED_CONTENT);
const CONCISE_CONTENT = applyConciseCategoryCopy(CATEGORY_COPY_CONTENT);
const RELEASE_COPY_AUDITED_CONTENT = applyCatalogueReleaseAuditCategoryCopy(CONCISE_CONTENT);
const ROLE_REVIEWED_CONTENT = applyManualRoleFollowup(RELEASE_COPY_AUDITED_CONTENT);
const CONSENT_CLEANED_CONTENT = stripRedundantConsentFromRoleLabels(ROLE_REVIEWED_CONTENT);
const NOISE_CLEANED_CONTENT = applyFinalNoiseCleanup(CONSENT_CLEANED_CONTENT);
const REPLACEMENT_CONTENT = addFinalNoiseReplacement(NOISE_CLEANED_CONTENT);
const NOISE_APPLICABILITY_CONTENT = applyFinalNoiseApplicability(REPLACEMENT_CONTENT);
const QUESTIONNAIRE_FOLLOWUP_CONTENT = applyFinalQuestionnaireFollowup(NOISE_APPLICABILITY_CONTENT);
const NATURAL_ROLE_CONTENT = applyMutualRoleNoiseCleanup(QUESTIONNAIRE_FOLLOWUP_CONTENT);
const PHYSICAL_PROFILE_EXTRACTED_CONTENT = extractPhysicalPreferencesFromCatalogue(NATURAL_ROLE_CONTENT);
const PRESENTATION_CLEANED_CONTENT = applyFinalPresentationCleanup(PHYSICAL_PROFILE_EXTRACTED_CONTENT);
const NORMALIZED_CONTENT = normalizeManualDescriptions(PRESENTATION_CLEANED_CONTENT);

export const CATALOGUE_V3_CONTENT: readonly CatalogueCategorySeed[] = applyGlossaryVocabulary(NORMALIZED_CONTENT);
