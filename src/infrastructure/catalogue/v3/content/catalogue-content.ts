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

type CatalogueContent = readonly CatalogueCategorySeed[];
type ContentPass = (content: CatalogueContent) => CatalogueContent;

function applyPairedOverrides(content: CatalogueContent): CatalogueContent {
  return content.map((category) => ({
    ...category,
    practices: category.practices.map((practice) => ({
      ...practice,
      ...(PAIRED_PRACTICE_OVERRIDES[practice.id] ?? {}),
    })),
  }));
}

function removeRetiredContent(content: CatalogueContent): CatalogueContent {
  return content.map((category) => ({
    ...category,
    practices: category.practices.filter((practice) => !FINAL_CONTENT_RETIRED_PRACTICE_IDS.has(practice.id)),
  }));
}

/**
 * The order is part of the V3 publication contract. In particular, additions,
 * reactivations, replacements and final wording passes must not be reordered.
 */
const CONTENT_PASSES: readonly ContentPass[] = [
  // Role semantics and baseline descriptions.
  applyPairedOverrides,
  applyRoleWordingOverrides,
  materializeContextualDescriptions,
  polishCatalogue,
  removeRetiredContent,

  // Editorial review and taxonomy alignment.
  applyFinalContentReview,
  applyFinalClarityReview,
  applyFinalLastMileReview,
  applyFinalReleaseTaxonomy,
  applyFinalReleaseCopy,
  applyFinalApplicabilityReview,
  applyFinalRolePolish,

  // Practice additions, normalization and manual corrections.
  addFinalRolePractices,
  addExpandedSexualPositions,
  sanitizeFinalCatalogueSeeds,
  applyPatchReleaseCorrections,
  applyManualReleaseReview,

  // Release review passes.
  applyCatalogueFinalPass,
  applyCatalogueClosingPass,
  applyCatalogueReleaseAudit,

  // Ordering and category copy.
  groupFinalCataloguePractices,
  applyCatalogueClosingOrder,
  applyCatalogueReleaseAuditOrder,
  applyFinalCategoryCopy,
  applyConciseCategoryCopy,
  applyCatalogueReleaseAuditCategoryCopy,

  // Role wording follow-up.
  applyManualRoleFollowup,
  stripRedundantConsentFromRoleLabels,

  // Duplicate cleanup and final questionnaire adjustments.
  applyFinalNoiseCleanup,
  addFinalNoiseReplacement,
  applyFinalNoiseApplicability,
  applyFinalQuestionnaireFollowup,
  applyMutualRoleNoiseCleanup,
  extractPhysicalPreferencesFromCatalogue,

  // Final presentation and glossary normalization.
  applyFinalPresentationCleanup,
  normalizeManualDescriptions,
  applyGlossaryVocabulary,
];

export function composeCatalogueContent(content: CatalogueContent): CatalogueContent {
  return CONTENT_PASSES.reduce((current, pass) => pass(current), content);
}

/** Final Catalogue V3 projection, assembled once from its curated seed. */
export const CATALOGUE_V3_CONTENT = composeCatalogueContent(CURATED_CONTENT);
