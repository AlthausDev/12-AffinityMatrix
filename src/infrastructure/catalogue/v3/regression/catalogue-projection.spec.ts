import { createHash } from 'node:crypto';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_CONTENT, RETIRED_V3_PRACTICE_IDS } from '../content/catalogue-content';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from '../insights/insights';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS } from '../insights/semantic-vectors';

describe('complete Catalogue V3 projection', () => {
  it('records a deterministic fingerprint of all editorial and runtime projections', () => {
    const digest = createHash('sha256').update(JSON.stringify([
      CATALOGUE_V3_CONTENT, [...RETIRED_V3_PRACTICE_IDS], CURRENT_CATALOGUE_SNAPSHOT,
      CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS, CATALOGUE_V3_SEMANTIC_DEFINITIONS,
    ])).digest('hex');
    console.info('CATALOGUE_PROJECTION_SHA256=' + digest);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
  });
});
