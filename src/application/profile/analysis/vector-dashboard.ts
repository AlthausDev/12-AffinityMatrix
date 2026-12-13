import { CatalogueInsightTagDefinition, CatalogueInsightTagId } from '../../../domain/catalogue/models/catalogue-insight';
import { SemanticEvidence } from './semantic-evidence';
import { SemanticInsightEntry, DASHBOARD_SEMANTIC_THEMES, SemanticThemeEntry } from './semantic-analysis';
import { Coordinate, aggregateSemantic, coordinateWeight } from './vector-statistics';

/** Compatibility projection: retain existing labels and charts, derive their data from vectors. */
const COORDINATES: Readonly<Record<CatalogueInsightTagId, readonly Coordinate[]>> = {
  connection: [{ dimension: 'intimacy' }],
  tenderness: [{ dimension: 'affectivity' }],
  romance: [{ dimension: 'affectivity' }, { dimension: 'seduction' }],
  sensuality: [{ dimension: 'sensuality' }],
  intensity: [{ dimension: 'intensity' }],
  'slow-pace': [{ dimension: 'pace', direction: -1 }],
  'fast-pace': [{ dimension: 'pace', direction: 1 }],
  spontaneity: [{ dimension: 'structure', direction: -1 }],
  playfulness: [{ dimension: 'play' }],
  exploration: [{ dimension: 'exploration' }],
  visibility: [{ dimension: 'exposure' }, { dimension: 'publicity' }],
  anonymity: [{ dimension: 'familiarity', direction: -1 }],
  'aesthetic-presentation': [{ dimension: 'aesthetics' }],
  'role-immersion': [{ dimension: 'immersion' }],
  reciprocity: [{ dimension: 'reciprocity' }],
  physicality: [{ dimension: 'physicality' }],
  'physical-restraint': [{ dimension: 'restriction' }],
  'sensory-restriction': [{ dimension: 'restriction' }],
  'pain-sensation': [{ dimension: 'pain' }],
  transgression: [{ dimension: 'transgression' }],
  'fantasy-imagination': [{ dimension: 'fantasy' }],
  structure: [{ dimension: 'structure', direction: 1 }, { dimension: 'rituality' }],
  'power-exchange': [{ dimension: 'control' }, { dimension: 'hierarchy' }],
  'service-orientation': [{ dimension: 'service' }],
  'group-social': [{ dimension: 'plurality' }],
  'anatomy-focus': [{ dimension: 'focus' }],
  'orgasm-focus': [{ dimension: 'purpose', direction: 1 }],
  'recording-media': [{ dimension: 'audiovisual' }],
  'voyeuristic-focus': [{ dimension: 'exposure', direction: -1 }],
  'exhibitionistic-focus': [{ dimension: 'exposure', direction: 1 }],
  'non-monogamy': [{ dimension: 'exclusivity', direction: -1 }],
  'fluid-focus': [{ dimension: 'bodily-fluids' }],
  'ownership-symbolism': [{ dimension: 'belonging' }],
  'edge-risk': [],
};

function weight(entry: SemanticEvidence, id: CatalogueInsightTagId): number {
  if (id === 'edge-risk') return entry.question.risk ?? 0;
  return Math.max(0, ...COORDINATES[id].map(coordinate =>
    Math.abs(coordinateWeight(entry.question, coordinate))));
}

export function buildVectorDashboardInsights(
  evidence: readonly SemanticEvidence[],
  tags: readonly CatalogueInsightTagDefinition[],
): readonly SemanticInsightEntry[] {
  return tags.flatMap((tag): SemanticInsightEntry[] => {
    const result = aggregateSemantic(evidence, entry => weight(entry, tag.id));
    if (result.score === null) return [];
    return [{
      tag, score: Math.round(result.score), evidenceCount: result.practiceCount,
      evidencePracticeIds: [...new Set(evidence.filter(entry => weight(entry, tag.id) > 0)
        .map(entry => entry.answer.practiceId))].sort(),
      weightedEvidence: result.maximum,
    }];
  }).sort((a, b) => b.score * Math.min(1, b.evidenceCount / 4) - a.score * Math.min(1, a.evidenceCount / 4)
    || b.score - a.score || b.evidenceCount - a.evidenceCount || a.tag.id.localeCompare(b.tag.id));
}

/** A row contributes once to a theme, even if several display labels describe it. */
export function buildVectorDashboardThemes(evidence: readonly SemanticEvidence[]): readonly SemanticThemeEntry[] {
  return DASHBOARD_SEMANTIC_THEMES.map(theme => {
    const result = aggregateSemantic(evidence, entry => Math.max(0, ...theme.tags.map(id => weight(entry, id))));
    return { theme, score: Math.round(result.score ?? 0), evidenceCount: result.practiceCount };
  });
}
