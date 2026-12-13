import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_CONTENT, RETIRED_V3_PRACTICE_IDS } from '../content/catalogue-content';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from '../insights/insights';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS } from '../insights/semantic-vectors';

describe('complete Catalogue V3 projection', () => {
  it('preserves the complete pre-refactor editorial and runtime projections', () => {
    const serialized = JSON.stringify([
      CATALOGUE_V3_CONTENT, [...RETIRED_V3_PRACTICE_IDS], CURRENT_CATALOGUE_SNAPSHOT,
      CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS, CATALOGUE_V3_SEMANTIC_DEFINITIONS,
    ]);
    // FNV-1a 64 over UTF-16 code units: deterministic across browser test runners.
    let hash = 0xcbf29ce484222325n;
    for (let i = 0; i < serialized.length; i++) {
      hash = BigInt.asUintN(64, (hash ^ BigInt(serialized.charCodeAt(i))) * 0x100000001b3n);
    }
    const fingerprint = serialized.length + ':' + hash.toString(16).padStart(16, '0');
    // Captured before any catalogue composition changes, in CI at 6bde98c.
    expect(fingerprint).toBe('824644:298226e6f748707a');
  });
});
