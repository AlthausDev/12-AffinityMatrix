import { describe, expect, it } from 'vitest';
import { BIPOLAR_DIMENSIONS, SEMANTIC_DIMENSIONS, createSemanticVector } from '../../../../domain/catalogue/models/semantic-vector';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_INSIGHT_TAGS } from '../insights/insights';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS } from '../insights/semantic-vectors';

describe('0.4.6 semantic vocabulary inventory', () => {
  it('audits final role coverage and separates coordinate and thematic evidence', () => {
    const { practices } = CURRENT_CATALOGUE_SNAPSHOT.catalogue;
    const definitions = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    const key = (practiceId: string, roleId: string | undefined): string => JSON.stringify([practiceId, roleId]);
    const expected = practices.flatMap(practice => practice.roles.map(role => key(practice.id, role.id)));
    const actual = definitions.map(definition => key(definition.practiceId, definition.roleId));
    expect(new Set(actual).size).toBe(actual.length);
    expect([...actual].sort()).toEqual([...expected].sort());

    const categoryByPractice = new Map(practices.map(practice => [practice.id, practice.categoryId]));
    const thematicTags = new Map<string, { practices: Set<string>; categories: Set<string>; roles: number }>();
    for (const definition of definitions) {
      createSemanticVector(definition.weights);
      expect(new Set(definition.tags).size, definition.practiceId).toBe(definition.tags.length);
      const categoryId = categoryByPractice.get(definition.practiceId);
      if (!categoryId) throw new Error('Missing category for ' + definition.practiceId);
      for (const tag of definition.tags) {
        expect(tag, definition.practiceId).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        const entry = thematicTags.get(tag) ?? { practices: new Set<string>(), categories: new Set<string>(), roles: 0 };
        entry.practices.add(definition.practiceId);
        entry.categories.add(categoryId);
        entry.roles++;
        thematicTags.set(tag, entry);
      }
    }

    const dimensions = SEMANTIC_DIMENSIONS.map(id => {
      const positive = definitions.filter(definition => (definition.weights[id] ?? 0) > 0);
      const negative = definitions.filter(definition => (definition.weights[id] ?? 0) < 0);
      const practiceCount = (entries: typeof definitions): number =>
        new Set(entries.map(definition => definition.practiceId)).size;
      return {
        id, bipolar: BIPOLAR_DIMENSIONS.has(id),
        positiveRoles: positive.length, negativeRoles: negative.length,
        positivePractices: practiceCount(positive), negativePractices: practiceCount(negative),
        nonzeroPractices: practiceCount([...positive, ...negative]),
      };
    });

    console.log('SEMANTIC_VOCABULARY_046 ' + JSON.stringify({
      practices: practices.length, roles: definitions.length,
      legacyTags: CATALOGUE_INSIGHT_TAGS.map(tag => tag.id),
      dimensions,
      thematicTags: [...thematicTags].sort(([left], [right]) => left.localeCompare(right))
        .map(([id, entry]) => ({
          id, practices: entry.practices.size, roles: entry.roles,
          categories: [...entry.categories].sort(),
        })),
    }));
  });
});
