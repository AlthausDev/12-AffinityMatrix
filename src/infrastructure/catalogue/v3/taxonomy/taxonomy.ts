export type { CatalogueSubcategorySeed } from './taxonomy-core';
import { CATALOGUE_V3_SUBCATEGORIES as CATALOGUE_V3_CORE_SUBCATEGORIES } from './taxonomy-core';
import { applyCatalogueTaxonomyClosingPass } from './taxonomy-closing-pass';
import { applyCatalogueTaxonomyFinalPass } from './taxonomy-final-pass';
import { applyManualTaxonomyReview } from './taxonomy-manual-review';
import { applyCatalogueTaxonomyNoiseCleanup } from './taxonomy-noise-cleanup';
import { applyCatalogueTaxonomyQuestionnaireFollowup } from './taxonomy-questionnaire-followup';
import { CATALOGUE_V3_REMAINING_SUBCATEGORIES } from './taxonomy-remaining';
import { applyCatalogueTaxonomyReleaseAudit } from './taxonomy-release-audit';
import { PROFILE_PHYSICAL_PREFERENCE_PRACTICE_IDS } from '../content/reviews/physical-preferences-extraction';

/** Complete 0.2 questionnaire taxonomy, preserving stable practice identity across every category. */
const BASE_CATALOGUE_V3_SUBCATEGORIES = [
  ...CATALOGUE_V3_CORE_SUBCATEGORIES,
  ...CATALOGUE_V3_REMAINING_SUBCATEGORIES,
] as const;

const MANUALLY_REVIEWED_SUBCATEGORIES = applyManualTaxonomyReview(BASE_CATALOGUE_V3_SUBCATEGORIES);
const FINAL_PASS_SUBCATEGORIES = applyCatalogueTaxonomyFinalPass(MANUALLY_REVIEWED_SUBCATEGORIES);
const CLOSING_PASS_SUBCATEGORIES = applyCatalogueTaxonomyClosingPass(FINAL_PASS_SUBCATEGORIES);
const RELEASE_AUDITED_SUBCATEGORIES = applyCatalogueTaxonomyReleaseAudit(CLOSING_PASS_SUBCATEGORIES);
const NOISE_CLEANED_SUBCATEGORIES = applyCatalogueTaxonomyNoiseCleanup(RELEASE_AUDITED_SUBCATEGORIES);
const QUESTIONNAIRE_FOLLOWUP_SUBCATEGORIES = applyCatalogueTaxonomyQuestionnaireFollowup(NOISE_CLEANED_SUBCATEGORIES);

const BODY_SUBCATEGORY_COPY: Readonly<Record<string, Readonly<{
  en: string;
  es: string;
  descriptionEn: string;
  descriptionEs: string;
}>>> = {
  'body-face-hair-head': {
    en: 'Face, hair & neck',
    es: 'Rostro, pelo y cuello',
    descriptionEn: "Lips, tongue, hair, ears and neck: distinct features that may catch the eye.",
    descriptionEs: "Labios, lengua, pelo, orejas y cuello: rasgos concretos que pueden captar la atención.",
  },
  'body-torso-build-stature': {
    en: 'Chest & nipples',
    es: 'Pecho y pezones',
    descriptionEn: "The chest and nipples as specific focuses of physical attraction.",
    descriptionEs: "El pecho y los pezones como zonas concretas de atracción corporal.",
  },
  'body-limbs-abdomen-buttocks': {
    en: 'Limbs, abdomen & buttocks',
    es: 'Extremidades, abdomen y glúteos',
    descriptionEn: "Hands, abdomen, buttocks, legs, thighs and feet as distinct bodily interests.",
    descriptionEs: "Manos, abdomen, glúteos, piernas, muslos y pies como focos diferenciados de atracción.",
  },
};

/** Appearance ratings live on the profile; only erotic/sensory body focuses remain here. */
export const CATALOGUE_V3_SUBCATEGORIES = QUESTIONNAIRE_FOLLOWUP_SUBCATEGORIES
  .map((subcategory) => {
    const practiceIds = subcategory.practiceIds.filter(
      (practiceId) => !PROFILE_PHYSICAL_PREFERENCE_PRACTICE_IDS.has(practiceId),
    );
    return {
      ...subcategory,
      ...(BODY_SUBCATEGORY_COPY[subcategory.id] ?? {}),
      practiceIds,
    };
  })
  .filter((subcategory) => subcategory.practiceIds.length > 0);
