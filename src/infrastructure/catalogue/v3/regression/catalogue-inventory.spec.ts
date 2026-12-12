import { CatalogueInsightTagId } from '../../../../domain/catalogue/models/catalogue-insight';
import { defaultQuestionScopePolicy } from '../../../../domain/catalogue/policies/question-scope-policy';
import { createAnswerKey } from '../../../../domain/profile/models/profile-answer';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from '../insights/insights';
import { CATALOGUE_V3_SUBCATEGORIES } from '../taxonomy/taxonomy';

describe('0.4 catalogue projection inventory', () => {
  it('records final semantic signal coverage and canonical question opportunities', () => {
    const { categories, practices } = CURRENT_CATALOGUE_SNAPSHOT.catalogue;
    const ids = new Set(practices.map((practice) => practice.id));
    const definitions = new Set(CATALOGUE_INSIGHT_TAGS.map((tag) => tag.id));
    const tagged = new Set(CATALOGUE_V3_PRACTICE_INSIGHTS.map((entry) => entry.practiceId));
    const tags = new Map<CatalogueInsightTagId, { count: number; strength: number }>();
    for (const tag of CATALOGUE_INSIGHT_TAGS) tags.set(tag.id, { count: 0, strength: 0 });
    let signalCount = 0;
    for (const entry of CATALOGUE_V3_PRACTICE_INSIGHTS) {
      for (const [id, value] of Object.entries(entry.signals)) {
        const tag = tags.get(id as CatalogueInsightTagId);
        expect(tag, id).toBeDefined();
        expect([0.25, 0.5, 0.75, 1]).toContain(value);
        if (!tag) continue;
        tag.count++;
        tag.strength += value;
        signalCount++;
      }
    }
    const roleCounts = { active: 0, receptive: 0, neutral: 0 };
    const scopeCounts = { active: 0, receptive: 0, neutral: 0 };
    const keys = new Set<string>();
    for (const practice of practices) {
      for (const role of practice.roles) {
        roleCounts[role.perspective]++;
        for (const scope of defaultQuestionScopePolicy.getScopes(role)) {
          scopeCounts[role.perspective]++;
          const key = createAnswerKey(practice.id, role.id, scope);
          expect(keys.has(key), key).toBe(false);
          keys.add(key);
        }
      }
    }
    const missing = practices.filter((practice) => !tagged.has(practice.id)).map((practice) => practice.id);
    const orphan = [...tagged].filter((id) => !ids.has(id));
    expect(ids.size).toBe(practices.length);
    expect(definitions.size).toBe(CATALOGUE_INSIGHT_TAGS.length);
    expect(tagged.size).toBe(CATALOGUE_V3_PRACTICE_INSIGHTS.length);
    console.log('CATALOGUE_AUDIT_04 ' + JSON.stringify({
      categories: categories.length, subcategories: CATALOGUE_V3_SUBCATEGORIES.length,
      practices: practices.length, tags: definitions.size, taggedPractices: tagged.size,
      signals: signalCount, missing, orphan, roleCounts, scopeCounts, canonicalQuestions: keys.size,
      tagCounts: [...tags].map(([id, value]) => ({ id, ...value })),
      categoryCounts: categories.map((category) => ({
        id: category.id, practices: practices.filter((practice) => practice.categoryId === category.id).length,
      })),
    }));
  });
});
