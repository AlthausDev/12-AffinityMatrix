import { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';
import { affinityBand } from '../../../../application/profile/analysis/semantic-complex';
import { DIMENSION_TONE } from './semantic-dimension-tone';
import { DIRECTION_TONE } from './semantic-dimension-direction-tone';

type Copy = readonly [es: string, en: string];
type Dimension = DimensionResult['dimension'];

/** Infinitive in Spanish and gerund in English. These are the specific interests
 * measured by each unipolar coordinate, not traits attributed to the person. */
const INTEREST: Readonly<Partial<Record<Dimension, Copy>>> = {
  hierarchy: ['participar en dinámicas con una autoridad reconocida', 'taking part in dynamics with recognized authority'],
  reciprocity: ['compartir sensaciones y experiencias mediante intercambios mutuos', 'sharing sensations and experiences through mutual exchange'],
  belonging: ['expresar un vínculo de pertenencia simbólica', 'expressing a symbolic bond of belonging'],
  compersion: ['disfrutar del bienestar de tu pareja en experiencias con otras personas', 'enjoying your partner’s well-being in experiences with others'],
  affectivity: ['expresar o recibir cariño', 'expressing or receiving affection'],
  intimacy: ['compartir momentos de cercanía personal y emocional', 'sharing moments of personal and emotional closeness'],
  sensuality: ['disfrutar de las sensaciones y del contacto sensorial', 'enjoying sensations and sensory contact'],
  seduction: ['despertar y cultivar el deseo', 'awakening and cultivating desire'],
  play: ['incorporar una actitud lúdica y divertida a las experiencias', 'bringing a playful attitude to experiences'],
  exploration: ['descubrir experiencias nuevas', 'discovering new experiences'],
  'self-exploration': ['descubrir tus propias sensaciones y preferencias', 'discovering your own sensations and preferences'],
  transgression: ['explorar temas imaginados o simbólicos que cuestionan convenciones', 'exploring imagined or symbolic themes that challenge conventions'],
  singularity: ['explorar elementos poco habituales dentro del catálogo', 'exploring elements considered unusual within the catalogue'],
  privacy: ['disfrutar de experiencias en un entorno reservado', 'enjoying experiences in a private setting'],
  plurality: ['compartir experiencias con varias personas', 'sharing experiences with multiple participants'],
  publicity: ['participar en experiencias con espectadores que consienten', 'taking part in experiences with consenting spectators'],
  audiovisual: ['incorporar imágenes, grabaciones o comunicación audiovisual', 'including images, recordings or audiovisual communication'],
  setting: ['disfrutar de experiencias en lugares, momentos o situaciones concretas', 'enjoying experiences in particular places, at particular times or in particular situations'],
  intensity: ['explorar experiencias de mayor intensidad', 'exploring more intense experiences'],
  pain: ['explorar prácticas asociadas a sensaciones dolorosas', 'exploring practices associated with painful sensations'],
  restriction: ['explorar dinámicas con limitaciones de movimiento o acceso sensorial', 'exploring dynamics involving restricted movement or sensory access'],
  focus: ['centrar la atención en rasgos físicos, prendas, objetos o detalles específicos', 'focusing on specific physical features, clothing, objects or details'],
  physicality: ['participar en experiencias con una implicación corporal marcada', 'taking part in experiences with pronounced physical involvement'],
  instrumentality: ['incorporar instrumentos o accesorios a las experiencias', 'including instruments or accessories in experiences'],
  fantasy: ['imaginar escenas o situaciones ficticias', 'imagining fictional scenes or situations'],
  aesthetics: ['apreciar la apariencia y presentación visual', 'appreciating appearance and visual presentation'],
  symbolism: ['incorporar elementos con un significado simbólico', 'including elements with symbolic meaning'],
  immersion: ['implicarte profundamente en una escena o un papel', 'engaging deeply in a scene or role'],
  transformation: ['imaginar cambios de apariencia, identidad o forma', 'imagining changes in appearance, identity or form'],
  rituality: ['incorporar acciones ceremoniales con significado', 'including meaningful ceremonial actions'],
  unreality: ['imaginar elementos imposibles o ajenos a la realidad cotidiana', 'imagining impossible or non-realistic elements'],
  objectification: ['explorar representaciones simbólicas de un papel de objeto', 'exploring symbolic representations of an object role'],
  consumption: ['explorar temas relacionados con la ingestión', 'exploring themes involving ingestion'],
  food: ['incorporar alimentos a las experiencias', 'including food in experiences'],
  'bodily-fluids': ['explorar temas relacionados con fluidos corporales', 'exploring themes involving bodily fluids'],
  'sensory-inversion': ['explorar estímulos catalogados como habitualmente aversivos', 'exploring stimuli catalogued as conventionally aversive'],
  vulnerability: ['explorar situaciones de vulnerabilidad personal', 'exploring situations of personal vulnerability'],
  'psychological-tension': ['explorar la expectación, la incertidumbre y el juego mental', 'exploring anticipation, uncertainty and psychological play'],
};

/** Natural phrases for the two directions of each signed coordinate. */
const DIRECTIONS: Readonly<Partial<Record<Dimension, readonly [Copy, Copy]>>> = {
  control: [['ceder control', 'yielding control'], ['ejercer control', 'exercising control']],
  initiative: [['seguir la iniciativa ajena', 'following the lead'], ['tomar la iniciativa', 'taking the lead']],
  service: [['recibir servicio', 'receiving service'], ['prestar servicio', 'providing service']],
  valuation: [['la degradación simbólica', 'symbolic degradation'], ['la admiración', 'admiration']],
  exposure: [['observar', 'watching'], ['ser observado', 'being watched']],
  familiarity: [['las personas desconocidas', 'unfamiliar partners'], ['las personas conocidas', 'familiar partners']],
  exclusivity: [['la apertura de la relación', 'relationship openness'], ['la exclusividad', 'exclusivity']],
  pace: [['un ritmo pausado', 'a slow pace'], ['un ritmo acelerado', 'a fast pace']],
  structure: [['la espontaneidad', 'spontaneity'], ['la planificación', 'planning']],
  purpose: [['disfrutar del proceso', 'enjoying the process'], ['centrarte en el clímax', 'focusing on climax']],
  expressivity: [['la contención expresiva', 'restrained expression'], ['la expresión abierta', 'outward expression']],
};

export function describeDimensionPreference(
  entry: DimensionResult, es: boolean, definition: Copy,
  poles?: readonly [negative: Copy, positive: Copy],
): string {
  const language = es ? 0 : 1;
  if (entry.score === null) return definition[language];
  const score = Math.round(entry.score);
  if (poles) {
    const directions = DIRECTIONS[entry.dimension] ?? poles;
    const negative = directions[0][language].toLocaleLowerCase();
    const positive = directions[1][language].toLocaleLowerCase();
    if (score === 0) return es
      ? 'Tus respuestas no muestran un predominio neto entre ' + negative + ' y ' + positive + '.'
      : 'Your answers show no net predominance between ' + negative + ' and ' + positive + '.';
    const direction = score < 0 ? negative : positive;
    const magnitude = Math.abs(score);
    if (magnitude < 20) return es ? 'Asoma apenas una inclinación hacia ' + direction + '.' : 'A faint lean toward ' + direction + ' emerges.';
    if (magnitude < 40) return es ? 'Entre ambas posibilidades, parece atraerte algo más ' + direction + '.' : 'Of the two possibilities, ' + direction + ' seems to have slightly more appeal.';
    const authored = DIRECTION_TONE[entry.dimension]?.[score < 0 ? 0 : 1]?.[language];
    if (!authored) return definition[language];
    if (magnitude < 60) return es ? 'Entre ambas posibilidades, tus gustos se inclinan hacia ' + direction + '; ahí parece residir parte de su encanto.' : 'Of the two possibilities, your tastes lean toward ' + direction + '; some of the appeal seems to lie there.';
    if (magnitude < 80) return authored;
    return authored + (es ? ' Es una inclinación muy marcada en lo que has respondido.' : ' It is a pronounced inclination in what you have answered.');
  }
  const interest = INTEREST[entry.dimension]?.[language];
  if (!interest) return definition[language];
  if (score === 0) return es
    ? 'Por ahora, tus respuestas no muestran interés por ' + interest + '.'
    : 'In the answers given so far, no positive interest emerges in ' + interest + '.';
  const band = affinityBand(score);
  const tone = DIMENSION_TONE[entry.dimension];
  if (tone) {
    switch (band) {
      case 'low': return tone[0][language];
      case 'moderate': return tone[1][language];
      case 'high': return tone[2][language];
      case 'very-high': return tone[3][language];
    }
  }
  switch (band) {
    case 'very-low': return es ? 'Apenas se dibuja un indicio de interés por ' + interest + '.' : 'Only a faint interest in ' + interest + ' emerges from your answers.';
    case 'low': return es ? 'No parece atraerte demasiado ' + interest + '.' : 'You appear to have little interest in ' + interest + '.';
    case 'moderate': return es ? 'Muestras cierto interés por ' + interest + '.' : 'You show some interest in ' + interest + '.';
    case 'high': return es ? 'Te atrae bastante ' + interest + '.' : 'You show considerable interest in ' + interest + '.';
    case 'very-high': return es ? 'Tus respuestas reflejan un interés muy marcado por ' + interest + '.' : 'Your answers show a very strong interest in ' + interest + '.';
    default: return definition[language];
  }
}
