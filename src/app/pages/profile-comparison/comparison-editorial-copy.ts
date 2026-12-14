import type { ComparisonCategoryOverview, SharedActivityId, SharedSemanticTheme } from '../../../application/comparison/comparison-overview';

type Copy = readonly [es: string, en: string];
type Accent = 'rose' | 'violet' | 'cyan' | 'mint' | 'amber';
export interface ThemeEditorial {
  readonly accent: Accent;
  readonly reading: Copy;
}

const THEME_FAMILIES: readonly { readonly dimensions: readonly SharedSemanticTheme['dimension'][]; readonly editorial: ThemeEditorial }[] = [
  { dimensions: ['affectivity', 'intimacy', 'seduction'], editorial: { accent: 'rose', reading: ['La cercanía tiene un lugar especial en las respuestas de ambos. Hay pequeños gestos capaces de decir mucho.', 'Closeness has a special place in both sets of answers. Small gestures can say a great deal.'] } },
  { dimensions: ['sensuality', 'pace', 'intensity', 'pain', 'physicality', 'sensory-inversion'], editorial: { accent: 'violet', reading: ['Compartís intereses relacionados con las sensaciones y la manera de vivirlas. Los límites y el contexto siguen importando.', 'You share interests in sensations and how they are experienced. Context and boundaries still matter.'] } },
  { dimensions: ['control', 'hierarchy', 'service', 'belonging', 'initiative'], editorial: { accent: 'amber', reading: ['Vuestras respuestas coinciden en aspectos de la dinámica interpersonal. Conviene distinguir las preferencias de los papeles que pueden encajar.', 'Your answers overlap in aspects of interpersonal dynamics. Preferences and compatible roles are still distinct.'] } },
  { dimensions: ['reciprocity', 'compersion', 'valuation', 'objectification', 'vulnerability', 'psychological-tension'], editorial: { accent: 'mint', reading: ['Hay afinidades en cómo valoráis la interacción y sus matices emocionales.', 'There is overlap in how you value interaction and its emotional nuances.'] } },
  { dimensions: ['play', 'structure', 'rituality'], editorial: { accent: 'amber', reading: ['Una coincidencia en la forma de dar carácter a las experiencias compartidas. La complicidad también tiene su propio estilo.', 'A similarity in how you give shared experiences their character. Connection has a style of its own.'] } },
  { dimensions: ['exploration', 'self-exploration', 'singularity', 'transgression'], editorial: { accent: 'cyan', reading: ['La curiosidad aparece en ambos perfiles. Puede ser un buen tema de conversación, sin dar nada por supuesto.', 'Curiosity appears in both profiles. It can be a good conversation topic, without assuming anything.'] } },
  { dimensions: ['fantasy', 'immersion', 'unreality', 'transformation'], editorial: { accent: 'violet', reading: ['Vuestra imaginación comparte algunos territorios. A veces una idea es interesante precisamente porque permanece en la ficción.', 'Your imagination shares some territory. Sometimes an idea is interesting precisely because it remains fictional.'] } },
  { dimensions: ['exposure', 'publicity', 'audiovisual', 'privacy', 'expressivity'], editorial: { accent: 'cyan', reading: ['Hay puntos comunes en la forma de entender la expresión y la privacidad. El consentimiento y la discreción siguen siendo esenciales.', 'There are similarities in your approach to expression and privacy. Consent and discretion remain essential.'] } },
  { dimensions: ['familiarity', 'plurality', 'exclusivity'], editorial: { accent: 'mint', reading: ['Coincidís en algunos aspectos del contexto relacional. Cada acuerdo concreto merece su propia conversación.', 'You overlap in some aspects of relationship context. Specific agreements deserve their own conversation.'] } },
  { dimensions: ['aesthetics', 'symbolism', 'setting'], editorial: { accent: 'rose', reading: ['Hay una sensibilidad compartida por los detalles, el ambiente y lo que evocan. Qué interesante descubrirlo.', 'You share a sensitivity to details, atmosphere and what they evoke. An interesting thing to discover.'] } },
  { dimensions: ['focus', 'purpose', 'instrumentality', 'restriction', 'consumption', 'food', 'bodily-fluids'], editorial: { accent: 'violet', reading: ['Las respuestas muestran intereses similares en este ámbito. Una afinidad temática no establece la conveniencia de una práctica.', 'The answers show similar interests in this area. Thematic overlap does not establish whether an activity is suitable.'] } },
];

export function themeEditorial(theme: SharedSemanticTheme): ThemeEditorial {
  return THEME_FAMILIES.find(family => family.dimensions.includes(theme.dimension))?.editorial
    ?? { accent: 'cyan', reading: ['Un punto de encuentro entre vuestros intereses.', 'A point of connection between your interests.'] };
}

const CATEGORY_READINGS: Readonly<Record<string, Copy>> = {
  'affection-intimacy': ['Parece que los pequeños gestos os hablan en el mismo idioma. Hay mucho que descubrir en la cercanía cotidiana.', 'Small gestures seem to speak the same language for you. There is much to discover in everyday closeness.'],
  'sexual-style': ['Vuestras respuestas encuentran un ritmo común. El ambiente y la forma de compartirlo tienen sus propios matices.', 'Your answers find a common rhythm. Atmosphere and how you share it have nuances of their own.'],
  'clothing-appearance': ['Los detalles de la apariencia os llaman la atención de forma parecida. Un gusto compartido por la estética.', 'Details of appearance catch your attention in similar ways. A shared appreciation of aesthetics.'],
  'places-settings': ['El escenario también cuenta. Parecéis coincidir en lo que hace especial un ambiente.', 'Setting matters too. You appear to agree on what makes an atmosphere special.'],
  'roleplay': ['Hay afinidades en vuestra imaginación y los papeles ficticios. La ficción puede quedarse en ficción.', 'There is overlap in imagination and fictional roles. Fiction can remain fiction.'],
  'surrealism': ['Vuestras preferencias imaginarias tienen algunos puntos de encuentro, sin implicar intención real.', 'Your imaginative preferences have some common ground, without implying real intent.'],
  'taboo-fantasies': ['Coincidencias en temas ficticios. No se interpretan como deseos de llevarlos a la realidad.', 'Overlap in fictional themes. It is not interpreted as a wish to enact them.'],
  'edge': ['Coincidencias de respuesta en una categoría de mayor riesgo. No constituyen una recomendación.', 'Answer overlap in a higher-risk category. It does not constitute a recommendation.'],
  'exhibitionism': ['Hay afinidad en algunas respuestas. Cualquier decisión requiere privacidad y consentimiento de todas las personas implicadas.', 'Some answers align. Any decision requires privacy and consent from everyone involved.'],
  'groups': ['Algunas preferencias relacionales coinciden. Los acuerdos concretos no se deducen de un porcentaje.', 'Some relationship preferences align. Specific agreements cannot be inferred from a percentage.'],
  'power': ['Algunas preferencias sobre dinámicas de interacción coinciden. Los acuerdos y límites son independientes del resultado.', 'Some preferences about interaction dynamics align. Agreements and boundaries are independent of the result.'],
  'restraint': ['Hay coincidencias de respuesta; no permiten determinar seguridad, tolerancia ni conveniencia de una práctica.', 'Some answers align; they cannot establish safety, tolerance or suitability.'],
  'psychological': ['Las respuestas comparten algunos matices psicológicos. No sustituyen la conversación sobre comodidad y límites.', 'The answers share some psychological nuances. They do not replace a conversation about comfort and boundaries.'],
};

const DISTANT_READINGS: readonly Copy[] = [
  ['Mejor dejar esta zona al margen por ahora. No necesitáis compartir cada gusto para disfrutar de lo que sí tenéis en común.', 'Better to leave this area aside for now. You do not need to share every interest to enjoy the ones you do.'],
  ['Aquí no se dibuja un terreno común claro. No hace falta forzar la sintonía; hay diferencias que merecen conservarse.', 'There is no clear common ground here. There is no need to force alignment; some differences deserve to remain.'],
  ['Quizá sea más interesante dedicar vuestra atención a las coincidencias. Los gustos distintos también tienen derecho a su espacio.', 'Perhaps your attention is better spent on shared interests. Different preferences deserve their own space too.'],
];

export function categoryEditorial(id: string, band: ComparisonCategoryOverview['band'], index: number, es: boolean): string {
  const copy = band === 'distant' ? DISTANT_READINGS[index % DISTANT_READINGS.length]!
    : band === 'mixed' ? ['Aquí hay matices. Quedaos con el terreno compartido y no deis por supuestas las demás preferencias.', 'There are nuances here. Focus on the common ground and do not assume the rest.'] as const
    : CATEGORY_READINGS[id] ?? ['Vuestras respuestas comparables tienen una sintonía clara en esta área. Las coincidencias no sustituyen los acuerdos.', 'Your comparable answers align clearly in this area. Matches do not replace agreements.'];
  return copy[es ? 0 : 1];
}

export const ACTIVITY_IDEAS: Readonly<Record<SharedActivityId, Copy>> = {
  kissing: ['Un beso sin prisas, si os apetece a ambos. A veces lo sencillo tiene un encanto difícil de superar.', 'An unhurried kiss, if you both feel like it. Sometimes simplicity has an appeal that is hard to beat.'],
  'holding-hands': ['Una mano entrelazada con la otra durante un paseo. Un gesto pequeño, con mucho que decir.', 'Hands intertwined on a walk. A small gesture with plenty to say.'],
  'verbal-affection': ['Deciros algo bonito que normalmente se queda sin pronunciar. Una sorpresa agradable no necesita grandes preparativos.', 'Tell each other something lovely that usually goes unsaid. A pleasant surprise needs little preparation.'],
  cuddling: ['Reservad un momento tranquilo para un abrazo, si ambos lo queréis. El reloj puede esperar un ratito.', 'Make a little time for a quiet hug, if you both want one. The clock can wait.'],
  'hair-stroking': ['Una caricia en el pelo, preguntando antes si apetece. Los detalles también cuentan.', 'A gentle touch to the hair, asking first if it is welcome. Details matter too.'],
  'face-caressing': ['Una caricia suave en el rostro, si es bienvenida. Hay gestos que no necesitan demasiadas palabras.', 'A gentle touch to the face, if welcome. Some gestures need few words.'],
  'back-rubs': ['Un masaje suave en la espalda, si os resulta agradable a ambos. Un pequeño descanso compartido.', 'A gentle back rub, if you both find it comfortable. A little shared respite.'],
  spooning: ['Un rato de descanso abrazados, en una postura cómoda para ambos. No todo necesita un plan.', 'A little time resting in an embrace, in a position comfortable for both. Not everything needs a plan.'],
  'eye-contact': ['Una mirada compartida y una sonrisa. Si os sentís cómodos, dejad que el momento encuentre su ritmo.', 'A shared glance and a smile. If you feel comfortable, let the moment find its pace.'],
};
