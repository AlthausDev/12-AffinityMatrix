import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { SemanticAxisDefinition, SemanticInsightEntry, SemanticThemeEntry } from '../../../../application/profile/analysis/semantic-analysis';
import { affinityBand } from '../../../../application/profile/analysis/semantic-complex';
import { describeDimensionPreference } from './semantic-dimension-readings';
import { unipolarDimensionReading } from './semantic-dimension-labels';

type SemanticDimension = DimensionResult['dimension'];

type Copy = readonly [es: string, en: string];
interface DimensionCopy {
  readonly label: Copy;
  readonly description: Copy;
  readonly poles?: readonly [negative: Copy, positive: Copy];
}
const d = (es: string, en: string, descriptionEs: string, descriptionEn: string): DimensionCopy =>
  ({ label: [es, en], description: [descriptionEs, descriptionEn] });
const b = (label: DimensionCopy, negative: Copy, positive: Copy): DimensionCopy =>
  ({ ...label, poles: [negative, positive] });

/** Names describe the actual 49 coordinates, not the former signal aliases. */
export const DIMENSION_COPY: Readonly<Record<SemanticDimension, DimensionCopy>> = {
  control: b(d('Control', 'Control', 'Quién ejerce la autoridad dentro de la dinámica.', 'Who exercises authority within the dynamic.'), ['Ceder control', 'Yield control'], ['Ejercer control', 'Exercise control']),
  hierarchy: d('Jerarquía', 'Hierarchy', 'Interés por una autoridad reconocida, independientemente de quién la ejerza.', 'Interest in recognized authority, regardless of who exercises it.'),
  initiative: b(d('Iniciativa', 'Initiative', 'Preferencia por iniciar o seguir la iniciativa en las prácticas.', 'Preference for initiating or following the lead in practices.'), ['Seguir iniciativa', 'Follow the lead'], ['Tomar iniciativa', 'Take the lead']),
  service: b(d('Servicio', 'Service', 'Interés por dedicarse a otra persona mediante el servicio o recibir esa dedicación.', 'Interest in providing or receiving dedicated service.'), ['Recibir servicio', 'Receive service'], ['Prestar servicio', 'Provide service']),
  reciprocity: d('Reciprocidad', 'Reciprocity', 'Interés por intercambios mutuos, sin exigir que los roles sean iguales.', 'Interest in mutual exchange, without requiring identical roles.'),
  belonging: d('Pertenencia simbólica', 'Symbolic belonging', 'Interés por expresar un vínculo de pertenencia; no equivale a exclusividad.', 'Interest in expressing symbolic belonging; not the same as exclusivity.'),
  valuation: b(d('Valoración', 'Valuation', 'Interés por expresiones de admiración o degradación dentro de la dinámica.', 'Interest in expressions of admiration or degradation within a dynamic.'), ['Degradación', 'Degradation'], ['Admiración', 'Admiration']),
  compersion: d('Compersión', 'Compersion', 'Disfrute del bienestar o placer de la pareja con otra persona, distinto de observar.', 'Enjoyment of a partner’s pleasure with another person, distinct from watching.'),
  affectivity: d('Afectividad', 'Affection', 'Interés por expresar o recibir cariño; no exige intimidad profunda.', 'Interest in expressing or receiving affection; not necessarily deep intimacy.'),
  intimacy: d('Intimidad', 'Intimacy', 'Interés por la cercanía personal y emocional, no por el aislamiento del entorno.', 'Interest in personal and emotional closeness, not isolation from others.'),
  sensuality: d('Sensualidad', 'Sensuality', 'Disfrute de las sensaciones y la experiencia sensorial, con cualquier ritmo.', 'Enjoyment of sensory experience, at any pace.'),
  seduction: d('Seducción', 'Seduction', 'Interés por despertar o cultivar el deseo, distinto del cariño.', 'Interest in awakening or cultivating desire, distinct from affection.'),
  play: d('Juego', 'Playfulness', 'Interés por la actitud lúdica; puede existir con o sin planificación.', 'Interest in playfulness, whether planned or spontaneous.'),
  exploration: d('Exploración', 'Exploration', 'Interés por descubrir experiencias nuevas; no implica preferir la ficción.', 'Interest in discovering new experiences, not necessarily fiction.'),
  'self-exploration': d('Autoexploración', 'Self-exploration', 'Interés por descubrir las propias sensaciones o preferencias.', 'Interest in discovering one’s own sensations or preferences.'),
  transgression: d('Transgresión simbólica', 'Symbolic transgression', 'Interés por temas que cuestionan convenciones, no intención de infringir normas reales.', 'Interest in themes that challenge conventions, not intent to break real rules.'),
  singularity: d('Singularidad', 'Singularity', 'Interés por elementos poco habituales según el catálogo, no una comparación con la población.', 'Interest in elements considered unusual by the catalogue, not a population comparison.'),
  exposure: b(d('Exposición', 'Exposure', 'Preferencia relativa por observar o ser observado.', 'Relative preference for watching or being watched.'), ['Observar', 'Watch'], ['Ser observado', 'Be watched']),
  privacy: d('Discreción', 'Discretion', 'Interés por experiencias reservadas, sin exposición a otras personas o difusión no deseada.', 'Interest in keeping experiences private, without exposure to others or unwanted sharing.'),
  familiarity: b(d('Familiaridad', 'Familiarity', 'Preferencia relativa por personas desconocidas o conocidas.', 'Relative preference for unfamiliar or familiar partners.'), ['Personas desconocidas', 'Unfamiliar partners'], ['Personas conocidas', 'Familiar partners']),
  plurality: d('Pluralidad', 'Plurality', 'Interés por la participación de varias personas, sin definir el modelo de relación.', 'Interest in multiple participants, without defining the relationship model.'),
  exclusivity: b(d('Exclusividad', 'Exclusivity', 'Preferencia relativa por apertura o exclusividad acordadas.', 'Relative preference for agreed openness or exclusivity.'), ['Apertura', 'Openness'], ['Exclusividad', 'Exclusivity']),
  publicity: d('Presencia de público', 'Audience presence', 'Interés por experiencias con espectadores que participan de forma consentida.', 'Interest in experiences with a consenting audience.'),
  audiovisual: d('Mediación audiovisual', 'Audiovisual mediation', 'Interés por imágenes, grabaciones o comunicación audiovisual.', 'Interest in images, recordings or audiovisual communication.'),
  setting: d('Lugares y situaciones', 'Places and situations', 'Interés por experiencias en lugares, momentos o condiciones concretas.', 'Interest in experiences in particular places, at particular times or under particular conditions.'),
  pace: b(d('Ritmo', 'Pace', 'Preferencia por el ritmo pausado o acelerado, independiente de la intensidad.', 'Preference for slow or fast pacing, independent of intensity.'), ['Pausado', 'Slow'], ['Acelerado', 'Fast']),
  structure: b(d('Planificación', 'Planning', 'Preferencia por la espontaneidad o una estructura prevista.', 'Preference for spontaneity or planned structure.'), ['Espontáneo', 'Spontaneous'], ['Planificado', 'Planned']),
  intensity: d('Intensidad', 'Intensity', 'Interés por experiencias de mayor intensidad; no equivale a dolor.', 'Interest in more intense experiences, not the same as pain.'),
  pain: d('Sensaciones dolorosas', 'Pain sensations', 'Afinidad hacia prácticas asociadas al dolor, no un umbral de tolerancia.', 'Affinity for practices associated with pain, not a tolerance threshold.'),
  restriction: d('Restricción', 'Restriction', 'Interés por limitar movimientos, acciones o acceso sensorial.', 'Interest in limiting movement, actions or sensory access.'),
  focus: d('Interés en detalles concretos', 'Interest in specific details', 'Interés por rasgos físicos, prendas, objetos u otros elementos concretos de la experiencia.', 'Interest in particular physical features, clothing, objects or other specific elements of an experience.'),
  purpose: b(d('Finalidad', 'Purpose', 'Preferencia relativa por disfrutar del proceso o centrarse en el clímax.', 'Relative preference for the process or a focus on climax.'), ['Proceso', 'Process'], ['Clímax', 'Climax']),
  physicality: d('Implicación corporal', 'Physical involvement', 'Interés por la participación física; no implica intensidad ni autoridad.', 'Interest in physical involvement, not necessarily intensity or authority.'),
  instrumentality: d('Uso de equipamiento', 'Equipment use', 'Interés por experiencias en las que intervienen instrumentos o accesorios.', 'Interest in experiences involving equipment or accessories.'),
  fantasy: d('Fantasía', 'Fantasy', 'Interés por escenarios imaginados, sin implicar deseo de llevarlos a la realidad.', 'Interest in imagined scenarios, not necessarily a desire to realize them.'),
  aesthetics: d('Estética', 'Aesthetics', 'Interés por la apariencia y presentación visual.', 'Interest in appearance and visual presentation.'),
  symbolism: d('Simbolismo', 'Symbolism', 'Interés por elementos que representan un significado dentro de la experiencia.', 'Interest in elements representing meaning within an experience.'),
  immersion: d('Inmersión', 'Immersion', 'Interés por implicarse en una escena o papel, no solo imaginarlo.', 'Interest in engaging deeply in a scene or role, not just imagining it.'),
  transformation: d('Transformación', 'Transformation', 'Interés por cambios representados en apariencia, identidad o forma.', 'Interest in represented changes in appearance, identity or form.'),
  expressivity: b(d('Expresividad', 'Expressiveness', 'Preferencia por contener o exteriorizar las expresiones.', 'Preference for restrained or outward expression.'), ['Contención', 'Restraint'], ['Exteriorización', 'Expression']),
  rituality: d('Ritualidad', 'Rituality', 'Interés por acciones ceremoniales con significado, no solo por planificarlas.', 'Interest in meaningful ceremonial actions, not just planning them.'),
  unreality: d('Irrealidad', 'Unreality', 'Interés por elementos imposibles o ajenos a la realidad cotidiana.', 'Interest in impossible or non-realistic elements.'),
  objectification: d('Cosificación simbólica', 'Symbolic objectification', 'Interés por representar un papel de objeto dentro de una dinámica, no por negar derechos reales.', 'Interest in representing an object role within a dynamic, not denying real rights.'),
  consumption: d('Consumo', 'Consumption', 'Interés por la ingestión propia, no por el mero contacto o por ofrecer algo.', 'Interest in personal ingestion, not mere contact or offering something.'),
  food: d('Alimentación', 'Food involvement', 'Interés por la presencia de alimentos, independientemente de su consumo.', 'Interest in the involvement of food, regardless of consumption.'),
  'bodily-fluids': d('Fluidos corporales', 'Bodily fluids', 'Interés por la presencia de fluidos corporales; no implica consumo.', 'Interest in the presence of bodily fluids; not necessarily ingestion.'),
  'sensory-inversion': d('Inversión sensorial', 'Sensory inversion', 'Afinidad hacia estímulos catalogados como habitualmente aversivos; no explica la motivación.', 'Affinity for stimuli catalogued as conventionally aversive; not an explanation of motivation.'),
  vulnerability: d('Vulnerabilidad', 'Vulnerability', 'Interés por situaciones de exposición o dependencia personal dentro de una experiencia.', 'Interest in situations of personal vulnerability or dependence within an experience.'),
  'psychological-tension': d('Expectación y juego mental', 'Anticipation and mind games', 'Interés por la espera, la incertidumbre o el juego psicológico que acompaña a la experiencia.', 'Interest in anticipation, uncertainty or psychological play accompanying an experience.'),
};

const BANDS = {
  'very-low': ['Afinidad muy baja', 'Very low affinity'],
  low: ['Afinidad baja', 'Low affinity'],
  moderate: ['Afinidad moderada', 'Moderate affinity'],
  high: ['Afinidad elevada', 'High affinity'],
  'very-high': ['Afinidad muy elevada', 'Very high affinity'],
} as const;

export function affinityLabel(score: number, es: boolean): string {
  if (score === 0) return es ? 'Sin afinidad positiva' : 'No positive affinity';
  const band = affinityBand(score);
  return band === null ? '' : BANDS[band][es ? 0 : 1];
}

export function dimensionLabel(entry: DimensionResult, es: boolean): string {
  return DIMENSION_COPY[entry.dimension].label[es ? 0 : 1];
}

export function dimensionDescription(entry: DimensionResult, es: boolean): string {
  const copy = DIMENSION_COPY[entry.dimension];
  return describeDimensionPreference(entry, es, copy.description, copy.poles);
}

export function dimensionScoreLabel(entry: DimensionResult, es: boolean): string {
  if (entry.score === null) return es ? 'Sin datos' : 'No data';
  const rounded = Math.round(entry.score);
  const bipolar = !!DIMENSION_COPY[entry.dimension].poles;
  if (!bipolar) return entry.score > 0 && rounded === 0 ? '<1%' : rounded + '%';
  if (rounded === 0 && entry.score !== 0) return '≈0%';
  return (rounded > 0 ? '+' : '') + rounded + '%';
}

export function dimensionReading(entry: DimensionResult, es: boolean): string {
  if (entry.score === null) return es ? 'Sin datos' : 'No data';
  const poles = DIMENSION_COPY[entry.dimension].poles;
  if (!poles) return unipolarDimensionReading(entry, es);
  if (entry.amplitude === 0) return es ? 'Sin interés positivo' : 'No positive interest';
  if (Math.abs(entry.score) < 0.5) return es ? 'Sin predominio neto' : 'No net predominance';
  return (es ? 'Predomina: ' : 'Leans toward: ') + poles[entry.score < 0 ? 0 : 1][es ? 0 : 1];
}

/** A single answered practice is valid evidence, but not a broad pattern. */
export function dimensionEvidenceNote(entry: DimensionResult, es: boolean): string | null {
  return entry.score !== null && entry.practiceCount === 1
    ? (es ? 'Lectura inicial: una sola práctica respondida.' : 'Initial reading: only one practice answered.')
    : null;
}

/** Presentation-only similarity families. These do not alter any semantic weights. */
const HIGHLIGHT_FAMILIES: readonly (readonly SemanticDimension[])[] = [
  ['affectivity', 'intimacy', 'seduction'],
  ['sensuality', 'pace', 'intensity', 'pain', 'physicality', 'sensory-inversion'],
  ['control', 'hierarchy', 'service', 'belonging', 'initiative'],
  ['reciprocity', 'compersion'],
  ['valuation', 'objectification', 'vulnerability', 'psychological-tension'],
  ['play', 'structure', 'rituality'],
  ['exploration', 'self-exploration', 'singularity', 'transgression'],
  ['fantasy', 'immersion', 'unreality', 'transformation'],
  ['exposure', 'publicity', 'audiovisual', 'privacy', 'expressivity'],
  ['familiarity', 'plurality', 'exclusivity'],
  ['aesthetics', 'symbolism', 'setting'],
  ['focus', 'purpose', 'instrumentality', 'restriction'],
  ['consumption', 'food', 'bodily-fluids'],
];

/** Group cards by conceptual proximity without changing which cards are selected. */
export function orderDimensionsBySimilarity(dimensions: readonly DimensionResult[]): readonly DimensionResult[] {
  const order = new Map(HIGHLIGHT_FAMILIES.flat().map((id, index) => [id, index]));
  return [...dimensions].sort((a, b) => (order.get(a.dimension) ?? Infinity) - (order.get(b.dimension) ?? Infinity)
    || a.dimension.localeCompare(b.dimension));
}

/** The expanded list complements the highlights rather than repeating them. */
export function remainingDimensions(dimensions: readonly DimensionResult[], highlights: readonly DimensionResult[]): readonly DimensionResult[] {
  const highlightedIds = new Set(highlights.map(entry => entry.dimension));
  return orderDimensionsBySimilarity(dimensions.filter(entry => !highlightedIds.has(entry.dimension)));
}

function highlightRelevance(entry: DimensionResult): number {
  const support = Math.min(1, entry.practiceCount / 4);
  // Favor strong tendencies; supported selectivity adds interest without changing the displayed score.
  return (Math.abs(entry.score ?? 0) + 0.15 * (entry.selectivity ?? 0)) * support;
}

export function selectDimensionHighlights(dimensions: readonly DimensionResult[], limit = 10): readonly DimensionResult[] {
  const ranked = dimensions.filter(d => d.score !== null && Math.abs(d.score) >= 0.5)
    .sort((a, b) => highlightRelevance(b) - highlightRelevance(a) || a.dimension.localeCompare(b.dimension));
  const selected: DimensionResult[] = [];
  const deferred: DimensionResult[] = [];
  const used = new Set<number>();
  for (const entry of ranked) {
    const family = HIGHLIGHT_FAMILIES.findIndex(ids => ids.includes(entry.dimension));
    if (family >= 0 && used.has(family)) deferred.push(entry);
    else {
      selected.push(entry);
      if (family >= 0) used.add(family);
    }
  }
  // With sparse profiles, fill the remaining slots rather than hiding actual results.
  return [...selected, ...deferred].slice(0, limit);
}

/** A relative comparison is meaningful only if both families have answered evidence. */
export function hasComparableEvidence(axis: SemanticAxisDefinition, insights: readonly SemanticInsightEntry[]): boolean {
  const answered = new Set(insights.filter(entry => entry.evidenceCount > 0).map(entry => entry.tag.id));
  return axis.lowTags.some(tag => answered.has(tag)) && axis.highTags.some(tag => answered.has(tag));
}

/** A vector-only result (for example familiarity) must not disappear behind the legacy summaries. */
export function hasSemanticEvidence(dimensions: readonly DimensionResult[], themes: readonly SemanticThemeEntry[]): boolean {
  return dimensions.some(entry => entry.score !== null) || themes.some(entry => entry.evidenceCount > 0);
}

/** Explain why a relative marker is absent without merging unknown and measured zero. */
export function relativeEvidenceNote(axis: SemanticAxisDefinition, insights: readonly SemanticInsightEntry[], hasAffinity: boolean, es: boolean): string | null {
  if (!hasComparableEvidence(axis, insights)) return es ? 'Faltan respuestas comparables' : 'Comparable answers missing';
  if (!hasAffinity) return es ? 'Sin afinidad positiva en ambos extremos' : 'No positive affinity on either side';
  return null;
}

export interface MetricMapPoint {
  readonly dimension: SemanticDimension;
  readonly affinity: number;
  readonly amplitude: number;
  readonly selectivity: number;
}

/** Absolute metrics are comparable for unipolar dimensions. Signed net direction
 * is not a measure of affinity intensity and must not enter this chart. */
export function selectMetricMapPoints(dimensions: readonly DimensionResult[]): readonly MetricMapPoint[] {
  const eligible = dimensions.filter(d => !DIMENSION_COPY[d.dimension].poles
    && d.score !== null && d.amplitude !== null && d.selectivity !== null
    && [d.score, d.amplitude, d.selectivity].every(v => v !== null && Number.isFinite(v) && v >= 0 && v <= 100 + 1e-8));
  const limit = 12;
  const ranked = selectDimensionHighlights(eligible, limit);
  const selected = new Set(ranked.map(d => d.dimension));
  const remaining = eligible.filter(d => !selected.has(d.dimension))
    .sort((a, b) => b.practiceCount - a.practiceCount || a.dimension.localeCompare(b.dimension));
  return [...ranked, ...remaining].slice(0, limit).map(d => ({
    dimension: d.dimension,
    affinity: d.score ?? 0, amplitude: d.amplitude ?? 0, selectivity: d.selectivity ?? 0,
  }));
}

/** A selection can become empty or stale when the profile changes. */
export function resolveMetricPoint(points: readonly MetricMapPoint[], selected: SemanticDimension | null): MetricMapPoint | null {
  return points.find(point => point.dimension === selected) ?? points[0] ?? null;
}
