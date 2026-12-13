/** Complex definitions compose normalized analytical measures, not stored profile answers. */
export interface ComplexComponent {
  readonly value: number | null;
  readonly weight: number;
}

export interface ComplexResult {
  readonly score: number | null;
  readonly coverage: number | null;
}

export function analyzeComplex(components: readonly ComplexComponent[]): ComplexResult {
  let total = 0;
  let maximum = 0;
  let eligible = 0;
  for (const component of components) {
    if (!Number.isFinite(component.weight) || component.weight < 0 || component.weight > 1) {
      throw new Error('Invalid complex component weight');
    }
    eligible += component.weight;
    if (component.value === null) continue;
    if (!Number.isFinite(component.value) || component.value < 0 || component.value > 100) {
      throw new Error('Complex components require a 0..100 measure; select the relevant direction first');
    }
    total += component.value * component.weight;
    maximum += component.weight;
  }
  return {
    score: maximum > 0 ? total / maximum : null,
    coverage: eligible > 0 ? 100 * maximum / eligible : null,
  };
}

export type AffinityBand = 'very-low' | 'low' | 'moderate' | 'high' | 'very-high';

export function affinityBand(score: number | null): AffinityBand | null {
  if (score === null) return null;
  const magnitude = Math.abs(score);
  if (magnitude < 20) return 'very-low';
  if (magnitude < 40) return 'low';
  if (magnitude < 60) return 'moderate';
  if (magnitude < 80) return 'high';
  return 'very-high';
}
