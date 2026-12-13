import {
  CATALOGUE_INSIGHT_TAGS as CATALOGUE_CORE_INSIGHT_TAGS,
  CATALOGUE_V3_PRACTICE_INSIGHTS as CATALOGUE_CORE_PRACTICE_INSIGHTS,
} from './insights-core';
import { applyCatalogueInsightClosingPass } from './replacement-signals';
import { applyCatalogueInsightFinalPass } from './signal-compaction-and-additions';
import {
  applyManualInsightReview,
  MANUAL_REVIEW_INSIGHT_TAGS,
  MANUAL_REVIEW_NEW_PRACTICE_INSIGHTS,
} from './insights-manual-review';
import { applyCatalogueInsightNoiseCleanup } from './insights-noise-cleanup';
import { applyCatalogueInsightQuestionnaireFollowup } from './insights-questionnaire-followup';
import {
  CATALOGUE_REMAINING_INSIGHT_TAGS,
  CATALOGUE_V3_REMAINING_PRACTICE_INSIGHTS,
} from './insights-remaining';
import { applyCatalogueInsightReleaseAudit } from './insights-release-audit';
import { PROFILE_PHYSICAL_PREFERENCE_PRACTICE_IDS } from '../content/reviews/physical-preferences-extraction';

/** Complete reusable semantic vocabulary for Catalogue V3. */
export const CATALOGUE_INSIGHT_TAGS = [
  ...CATALOGUE_CORE_INSIGHT_TAGS,
  ...CATALOGUE_REMAINING_INSIGHT_TAGS,
  ...MANUAL_REVIEW_INSIGHT_TAGS,
] as const;

const BASE_PRACTICE_INSIGHTS = [
  ...CATALOGUE_CORE_PRACTICE_INSIGHTS,
  ...CATALOGUE_V3_REMAINING_PRACTICE_INSIGHTS,
] as const;

// Keep the editorial precedence explicit and retain the original insertion order.
type InsightEntries = Parameters<typeof applyManualInsightReview>[0];
const INSIGHT_PASSES: readonly ((entries: InsightEntries) => InsightEntries)[] = [
  entries => [...applyManualInsightReview(entries), ...MANUAL_REVIEW_NEW_PRACTICE_INSIGHTS],
  applyCatalogueInsightFinalPass,
  applyCatalogueInsightClosingPass,
  applyCatalogueInsightReleaseAudit,
  applyCatalogueInsightNoiseCleanup,
  applyCatalogueInsightQuestionnaireFollowup,
];

const REVIEWED_INSIGHTS = INSIGHT_PASSES.reduce<InsightEntries>((entries, pass) => pass(entries), BASE_PRACTICE_INSIGHTS);

/** Semantic signals for every first-class practice in every final 0.2 questionnaire category. */
export const CATALOGUE_V3_PRACTICE_INSIGHTS = REVIEWED_INSIGHTS.filter(
  (entry) => !PROFILE_PHYSICAL_PREFERENCE_PRACTICE_IDS.has(entry.practiceId),
);
