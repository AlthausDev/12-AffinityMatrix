import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';

type Copy = readonly [es: string, en: string];
type Dimension = DimensionResult['dimension'];

/** A thematic reading of a single unipolar coordinate, not a second pole or a rank. */
export const DIMENSION_INTEREST_LABELS: Readonly<Partial<Record<Dimension, Copy>>> = {
  "hierarchy": ["Autoridad reconocida","Recognized authority"],
  "reciprocity": ["Intercambio mutuo","Mutual exchange"],
  "belonging": ["Vínculos de pertenencia","Bonds of belonging"],
  "compersion": ["Disfrute compartido del bienestar","Joy in a partner’s well-being"],
  "affectivity": ["Cariño y ternura","Affection and tenderness"],
  "intimacy": ["Cercanía emocional","Emotional closeness"],
  "sensuality": ["Placer sensorial","Sensory pleasure"],
  "seduction": ["Juego de la seducción","The art of seduction"],
  "play": ["Picardía y complicidad","Playfulness and complicity"],
  "exploration": ["Curiosidad por lo nuevo","Curiosity for novelty"],
  "self-exploration": ["Descubrimiento personal","Self-discovery"],
  "transgression": ["Transgresión simbólica","Symbolic transgression"],
  "singularity": ["Atracción por lo singular","Appeal of the unusual"],
  "privacy": ["Discreción y reserva","Privacy and discretion"],
  "plurality": ["Experiencias compartidas","Multiple participants"],
  "publicity": ["Presencia de espectadores","Audience presence"],
  "audiovisual": ["Expresión audiovisual","Audiovisual expression"],
  "setting": ["El lugar y el momento","Place and timing"],
  "intensity": ["Experiencias intensas","Intense experiences"],
  "pain": ["Sensaciones de dolor","Pain sensations"],
  "restriction": ["Limitación del movimiento o sentidos","Movement or sensory restriction"],
  "focus": ["Atracción por los detalles","Appeal of specific details"],
  "physicality": ["Participación corporal","Physical participation"],
  "instrumentality": ["Instrumentos y accesorios","Equipment and accessories"],
  "fantasy": ["Imaginación y fantasía","Imagination and fantasy"],
  "aesthetics": ["Belleza y presentación","Beauty and presentation"],
  "symbolism": ["Gestos y objetos con significado","Meaningful gestures and objects"],
  "immersion": ["Inmersión en la escena","Immersion in the scene"],
  "transformation": ["Cambio de forma o identidad","Changes in form or identity"],
  "rituality": ["Gestos ceremoniales","Ceremonial gestures"],
  "unreality": ["Imaginación de lo imposible","Imagining the impossible"],
  "objectification": ["Cosificación simbólica","Symbolic objectification"],
  "consumption": ["Interés por la ingestión","Interest in ingestion"],
  "food": ["Presencia de alimentos","Food involvement"],
  "bodily-fluids": ["Interés por fluidos corporales","Interest in bodily fluids"],
  "sensory-inversion": ["Estímulos sensoriales atípicos","Unusual sensory stimuli"],
  "vulnerability": ["Vulnerabilidad personal","Personal vulnerability"],
  "psychological-tension": ["Intriga y expectación","Intrigue and anticipation"],
};

export function unipolarDimensionReading(entry: DimensionResult, es: boolean): string {
  const score = entry.score;
  if (score === null) return es ? 'Sin datos' : 'No data';
  if (score === 0) return es ? 'Sin interés positivo' : 'No positive interest';
  const label = DIMENSION_INTEREST_LABELS[entry.dimension];
  if (!label) throw new Error('Missing unipolar dimension reading: ' + entry.dimension);
  const prefix = es ? 'Predomina: ' : 'Leans toward: ';
  if (score < 20) return prefix + (es ? 'Interés apenas perceptible' : 'Barely perceptible interest');
  if (score < 40) return prefix + (es ? 'Interés discreto' : 'Limited interest');
  return prefix + label[es ? 0 : 1];
}
