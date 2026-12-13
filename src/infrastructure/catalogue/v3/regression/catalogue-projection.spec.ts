import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_CONTENT, RETIRED_V3_PRACTICE_IDS } from '../content/catalogue-content';
import { CATALOGUE_INSIGHT_TAGS, CATALOGUE_V3_PRACTICE_INSIGHTS } from '../insights/insights';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS } from '../insights/semantic-vectors';

describe('complete Catalogue V3 projection', () => {
  it('preserves the accepted editorial and runtime projections', () => {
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
    // Original pre-refactor baseline: 824644:298226e6f748707a (6bde98c).
    // Editorial-only category/practice changes: observed in CI 49171051423 at 86647c9.
    // Subcategory descriptions are a separate presentation projection.
    // Previous accepted baseline: 825453:04c66294687cc84c.
    // Individual practice editorial changes verified by CI 49173989817 at ee846b6.
    // Previous accepted baseline: 814733:d9743c0ec66e01a6.
    // Final relationship-neutral wording: independently observed in CI 49177193848
    // and quality audit 49177193851 at 89a0a16.
    expect(fingerprint).toBe('814778:a02d5add02ac971b');
  });
});
