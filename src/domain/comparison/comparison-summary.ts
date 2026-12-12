import { PracticeCategory } from '../catalogue/models/practice';
import {
  CategoryComparison,
  ComparisonClassificationCounts,
  ComparisonContextIssues,
  ComparisonInteraction,
  emptyClassificationCounts,
  ProfileComparisonResult,
} from './comparison-model';

/** Aggregates existing interactions without changing matching or compatibility policy. */
export class ComparisonSummary {
  summarize(
    categoriesInCatalogue: readonly PracticeCategory[],
    interactions: readonly ComparisonInteraction[],
    contextIssues: ComparisonContextIssues,
  ): ProfileComparisonResult {
    const categories = [...categoriesInCatalogue]
      .sort((leftCategory, rightCategory) => leftCategory.order - rightCategory.order)
      .map((category): CategoryComparison => {
        const categoryInteractions = interactions.filter((interaction) => interaction.categoryId === category.id);
        const classifications = this.countClassifications(categoryInteractions);
        const affinityBasis = categoryInteractions.filter(
          (interaction) => interaction.compatibility.classification !== 'boundary',
        );
        const commonGroundCount = categoryInteractions.filter(
          (interaction) => interaction.compatibility.commonGround,
        ).length;

        return {
          categoryId: category.id,
          answeredInteractionCount: categoryInteractions.length,
          affinityBasisCount: affinityBasis.length,
          commonGroundCount,
          boundaryCount: classifications.boundary,
          affinityPercentage: this.averageScore(affinityBasis),
          classifications,
          interactions: categoryInteractions,
        };
      });

    const classifications = this.countClassifications(interactions);

    return {
      categories,
      interactions,
      answeredInteractionCount: interactions.length,
      commonGroundCount: interactions.filter((interaction) => interaction.compatibility.commonGround).length,
      boundaryCount: classifications.boundary,
      classifications,
      contextIssues,
    };
  }

  private countClassifications(
    interactions: readonly ComparisonInteraction[],
  ): ComparisonClassificationCounts {
    const counts = emptyClassificationCounts();
    for (const interaction of interactions) counts[interaction.compatibility.classification] += 1;
    return counts;
  }

  private averageScore(interactions: readonly ComparisonInteraction[]): number | null {
    if (interactions.length === 0) return null;
    const total = interactions.reduce((sum, interaction) => sum + interaction.compatibility.score, 0);
    return Math.round(total / interactions.length);
  }
}

export const comparisonSummary = new ComparisonSummary();
