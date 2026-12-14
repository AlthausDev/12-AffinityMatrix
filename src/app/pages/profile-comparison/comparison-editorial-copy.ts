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

const INDIVIDUAL_THEME_READINGS: Readonly<Partial<Record<SharedSemanticTheme['dimension'], Copy>>> = {
  affectivity: ['Hay ternura en el terreno que compartís. A veces un gesto de cariño basta para hacer especial un día cualquiera.', 'There is tenderness in your common ground. Sometimes an affectionate gesture makes an ordinary day special.'],
  intimacy: ['La cercanía personal parece importante en ambos perfiles. Un rato de tranquilidad compartida puede tener mucho valor.', 'Personal closeness seems important in both profiles. A little quiet time together can mean a great deal.'],
  seduction: ['Coincidís en el interés por el cortejo y los pequeños gestos de atención. Una sonrisa inesperada tiene su gracia.', 'You share an interest in courtship and small gestures of attention. An unexpected smile has its charm.'],
  play: ['Compartís una veta juguetona. El sentido del humor y la complicidad pueden dar un toque distinto a los momentos cotidianos.', 'You share a playful streak. Humor and connection can give everyday moments a different flavor.'],
  aesthetics: ['Parece que tenéis ojo para algunos de los mismos detalles. La belleza se aprecia de muchas maneras.', 'You seem to have an eye for some of the same details. Beauty can be appreciated in many ways.'],
  setting: ['El lugar y el momento cuentan para ambos. No siempre hace falta un gran escenario para que un momento resulte especial.', 'Place and timing matter to both of you. A special moment does not always need an elaborate setting.'],
  privacy: ['Vuestras respuestas conceden importancia a la discreción. Un espacio reservado puede ser una preferencia compartida, no una obligación.', 'Your answers value discretion. A private setting may be a shared preference, not an obligation.'],
  reciprocity: ['Hay interés por el intercambio mutuo. Escuchar y ser escuchados forma parte de esa sintonía.', 'There is interest in mutual exchange. Listening and being heard are part of that alignment.'],
};

export function themeEditorial(theme: SharedSemanticTheme): ThemeEditorial {
  const family = THEME_FAMILIES.find(candidate => candidate.dimensions.includes(theme.dimension))?.editorial
    ?? { accent: 'cyan', reading: ['Un punto de encuentro entre vuestros intereses.', 'A point of connection between your interests.'] } as const;
  return { accent: family.accent, reading: INDIVIDUAL_THEME_READINGS[theme.dimension] ?? family.reading };
}

const CATEGORY_READINGS: Readonly<Record<string, Copy>> = {
  'manual-masturbation': ['Hay afinidades en las preferencias relacionadas con el contacto. La coincidencia es orientativa; la comodidad concreta se acuerda entre ambos.', 'There is overlap in touch-related preferences. It is indicative; actual comfort is agreed together.'],
  'oral': ['Vuestras respuestas comparables muestran afinidad en esta categoría. Los detalles de cada preferencia y sus condiciones siguen siendo personales.', 'Your comparable answers align in this category. The details of each preference and its conditions remain personal.'],
  'penetration': ['Se aprecia terreno común en las respuestas compatibles. El interés declarado no determina comodidad física ni condiciones de seguridad.', 'The compatible answers show common ground. Stated interest does not establish physical comfort or safety conditions.'],
  'sexual-positions': ['Coincidís en algunas preferencias de esta categoría. La comodidad y las posibilidades físicas de cada persona siguen contando.', 'You share some preferences in this category. Each person’s comfort and physical abilities still matter.'],
  'toys': ['Hay coincidencias en las preferencias sobre accesorios y su contexto. Las características y condiciones concretas merecen una conversación aparte.', 'There is overlap in preferences about equipment and its context. Specific features and conditions deserve a separate conversation.'],
  'sexual-accessories': ['Algunos detalles y elementos del entorno encuentran una respuesta parecida en ambos perfiles. Cada elemento tiene sus propias condiciones.', 'Some details and elements of the setting receive similar answers in both profiles. Each has its own conditions.'],
  'orgasm-control': ['Las respuestas coinciden en algunos aspectos de esta categoría. No se deduce de ello ningún permiso ni acuerdo sobre el control.', 'The answers align in some aspects of this category. No permission or agreement about control follows from that.'],
  'body-fetishes': ['Los perfiles comparten algunas preferencias relacionadas con los detalles físicos. Es una lectura de intereses, no una valoración de ningún cuerpo.', 'The profiles share some preferences related to physical details. This is a reading of interests, not an assessment of anyone’s body.'],
  'sensation': ['Hay afinidades en la percepción de las sensaciones. Intensidad, comodidad y tolerancia no se deducen de la puntuación.', 'There is overlap in sensory preferences. Intensity, comfort and tolerance cannot be inferred from the score.'],
  'fluids': ['Las respuestas de esta categoría muestran algunos puntos comunes. La afinidad no establece la seguridad de una actividad.', 'The answers in this category show some common ground. Affinity does not establish activity safety.'],
  'affection-intimacy': ['Hay pequeños gestos que dicen más que un discurso entero. Y por lo que cuentan vuestras respuestas, ambos sabéis apreciar ese idioma.', 'Small gestures can say more than a whole speech. And judging by your answers, you both appreciate that language.'],
  'sexual-style': ['Vuestras respuestas encuentran un ritmo común. El ambiente y la forma de compartirlo tienen sus propios matices.', 'Your answers find a common rhythm. Atmosphere and how you share it have nuances of their own.'],
  'clothing-appearance': ['Tenéis buen ojo para los mismos detalles. Qué interesante cuando una elección de estilo consigue arrancar una sonrisa a ambos.', 'You have an eye for the same details. How lovely when a choice of style makes you both smile.'],
  'places-settings': ['Parece que sabéis apreciar el encanto de un buen escenario. Una luz bonita, un rincón tranquilo y un poco de tiempo hacen maravillas.', 'You seem to appreciate the charm of a good setting. A lovely light, a quiet corner and a little time can work wonders.'],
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
  ['Esta puerta puede quedarse cerrada. Tenéis otras por las que caminar juntos, sin tener que convencer a nadie.', 'This door can stay closed. There are others you can walk through together, without having to persuade anyone.'],
  ['Esta no parece vuestra mejor pista de baile. Guardad la energía para los ritmos que sí compartís.', 'This does not seem to be your best dance floor. Save your energy for the rhythms you share.'],
  ['Quizá sea más interesante dedicar vuestra atención a las coincidencias. Los gustos distintos también tienen derecho a su espacio.', 'Perhaps your attention is better spent on shared interests. Different preferences deserve their own space too.'],
];

export function categoryEditorial(id: string, band: ComparisonCategoryOverview['band'], index: number, es: boolean): string {
  const copy = band === 'distant' ? DISTANT_READINGS[index % DISTANT_READINGS.length]!
    : band === 'mixed' ? ['Aquí hay matices. Quedaos con el terreno compartido y no deis por supuestas las demás preferencias.', 'There are nuances here. Focus on the common ground and do not assume the rest.'] as const
    : CATEGORY_READINGS[id] ?? ['Vuestras respuestas comparables tienen una sintonía clara en esta área. Las coincidencias no sustituyen los acuerdos.', 'Your comparable answers align clearly in this area. Matches do not replace agreements.'];
  return copy[es ? 0 : 1];
}

export const ACTIVITY_IDEAS: Readonly<Record<SharedActivityId, Copy>> = {
  suits: ['Una cita con un código de vestimenta elegante. Elegid juntos los detalles; un poco de misterio le sienta bien a la ocasión.', 'A date with an elegant dress code. Pick the details together; a little mystery suits the occasion.'],
  gloves: ['Un detalle de vestuario inesperado puede cambiar el carácter de un conjunto. Elegid uno que os haga sonreír a ambos.', 'An unexpected wardrobe detail can change the character of an outfit. Pick one that makes you both smile.'],
  uniforms: ['Compartís una preferencia estética. Podéis explorar juntos referencias de vestuario o preparar una sesión de disfraces divertida.', 'You share an aesthetic preference. Explore outfit references together or plan a fun costume session.'],
  cosplay: ['Un pequeño reto de vestuario: elegid juntos un personaje o una estética divertida, sin obligación de representar nada más.', 'A little wardrobe challenge: choose a fun character or aesthetic together, with no obligation to act anything else out.'],
  'silk-satin': ['Compartís el gusto por estos tejidos. Podéis elegir juntos un detalle de seda o satén para una ocasión especial.', 'You share a liking for these fabrics. Choose a silk or satin detail together for a special occasion.'],
  'lace-clothing': ['Una elección de estilo compartida puede ser una pequeña sorpresa. Dejad que cada persona elija lo que le resulte cómodo.', 'A shared style choice can be a little surprise. Let each person choose what feels comfortable.'],
  'first-date-roleplay': ['¿Una primera cita otra vez? Elegid un lugar agradable y recuperad la gracia de conoceros, sin necesidad de seguir un guion.', 'A first date all over again? Pick a pleasant place and rediscover the fun of getting to know each other, without following a script.'],
  kissing: ['¿Y si os regaláis un beso sin mirar el reloj? Si ambos tenéis ganas, lo sencillo puede resultar deliciosamente memorable.', 'How about a kiss without watching the clock? If you both feel like it, simplicity can be delightfully memorable.'],
  'holding-hands': ['Una mano entrelazada con la otra durante un paseo. Un gesto pequeño, con mucho que decir.', 'Hands intertwined on a walk. A small gesture with plenty to say.'],
  'verbal-affection': ['Deciros algo bonito que normalmente se queda sin pronunciar. Una sorpresa agradable no necesita grandes preparativos.', 'Tell each other something lovely that usually goes unsaid. A pleasant surprise needs little preparation.'],
  cuddling: ['Reservad un momento tranquilo para un abrazo, si ambos lo queréis. El reloj puede esperar un ratito.', 'Make a little time for a quiet hug, if you both want one. The clock can wait.'],
  'hair-stroking': ['Una caricia en el pelo, preguntando antes si apetece. Los detalles también cuentan.', 'A gentle touch to the hair, asking first if it is welcome. Details matter too.'],
  'face-caressing': ['Una caricia suave en el rostro, si es bienvenida. Hay gestos que no necesitan demasiadas palabras.', 'A gentle touch to the face, if welcome. Some gestures need few words.'],
  'back-rubs': ['Un masaje suave en la espalda, si os resulta agradable a ambos. Un pequeño descanso compartido.', 'A gentle back rub, if you both find it comfortable. A little shared respite.'],
  spooning: ['Un rato de descanso abrazados, en una postura cómoda para ambos. No todo necesita un plan.', 'A little time resting in an embrace, in a position comfortable for both. Not everything needs a plan.'],
  'eye-contact': ['Una mirada compartida y una sonrisa. Si os sentís cómodos, dejad que el momento encuentre su ritmo.', 'A shared glance and a smile. If you feel comfortable, let the moment find its pace.'],
};
