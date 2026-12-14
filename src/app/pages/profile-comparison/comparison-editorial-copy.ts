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
  affectivity: ['La ternura también tiene su manera de coquetear. Vuestras respuestas sugieren que sabéis apreciar los pequeños detalles que hacen especial a alguien.', 'Tenderness has its own way of flirting. Your answers suggest you appreciate the little details that make someone special.'],
  intimacy: ['La cercanía personal parece importante en ambos perfiles. Un rato de tranquilidad compartida puede tener mucho valor.', 'Personal closeness seems important in both profiles. A little quiet time together can mean a great deal.'],
  seduction: ['Os atrae el arte de insinuar sin decirlo todo. Una mirada, un detalle inesperado y el encanto de seguir conquistándoos.', 'You share an interest in the art of hinting without saying everything. A glance, an unexpected detail, and the charm of continuing to court each other.'],
  play: ['La complicidad también sabe reírse. Compartís una veta juguetona que puede hacer de una cita corriente algo mucho más vuestro.', 'Connection has a sense of humor too. You share a playful streak that can make an ordinary date feel much more your own.'],
  aesthetics: ['Compartís cierta debilidad por los mismos detalles. Qué interesante cuando una elección de estilo consigue robar una segunda mirada.', 'You share a weakness for certain details. How interesting when a choice of style earns a second glance.'],
  setting: ['También coincidís en el encanto del escenario. Una luz bonita, un poco de misterio y el mundo puede quedarse fuera un rato.', 'You also share a taste for the charm of a setting. A lovely light, a little mystery, and the world can stay outside for a while.'],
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
    : band === 'mixed' ? ['No todo tiene el mismo encanto para los dos. Descubrid qué coincidencias merecen una conversación y dejad respirar los demás gustos.', 'Not everything holds the same charm for both of you. Discover which matches deserve a conversation and give the other tastes some room.'] as const
    : CATEGORY_READINGS[id] ?? ['Vuestras respuestas comparables tienen una sintonía clara en esta área. Las coincidencias no sustituyen los acuerdos.', 'Your comparable answers align clearly in this area. Matches do not replace agreements.'];
  return copy[es ? 0 : 1];
}

export const ACTIVITY_IDEAS: Readonly<Record<SharedActivityId, Copy>> = {
  suits: ['Una cita de etiqueta, una mirada cómplice y un detalle secreto. Que la elegancia también sepa coquetear.', 'A dress-up date, a knowing glance and a secret detail. Let elegance flirt a little.'],
  gloves: ['Un detalle de vestuario inesperado puede cambiar el carácter de un conjunto. Elegid uno que os haga sonreír a ambos.', 'An unexpected wardrobe detail can change the character of an outfit. Pick one that makes you both smile.'],
  uniforms: ['Compartís una preferencia estética. Podéis explorar juntos referencias de vestuario o preparar una sesión de disfraces divertida.', 'You share an aesthetic preference. Explore outfit references together or plan a fun costume session.'],
  cosplay: ['Elegid una estética que os fascine y dejad que el vestuario cuente una historia. A veces basta un detalle para despertar una sonrisa traviesa.', 'Pick an aesthetic you adore and let the outfit tell a story. Sometimes one detail is enough to spark a playful smile.'],
  'silk-satin': ['Compartís el gusto por estos tejidos. Podéis elegir juntos un detalle de seda o satén para una ocasión especial.', 'You share a liking for these fabrics. Choose a silk or satin detail together for a special occasion.'],
  'lace-clothing': ['Una elección de estilo compartida puede ser una pequeña sorpresa. Dejad que cada persona elija lo que le resulte cómodo.', 'A shared style choice can be a little surprise. Let each person choose what feels comfortable.'],
  'first-date-roleplay': ['Una primera cita, otra vez: elegid un lugar agradable y preguntad algo que nunca os hayáis preguntado. A veces resulta divertido volver a ser desconocidos.', 'A first date all over again: pick a pleasant place and ask something you have never asked each other. Sometimes it is fun to be strangers again.'],
  kissing: ['Un beso que interrumpe una conversación, una sonrisa que la retoma. Hay maneras deliciosamente sencillas de seguir flirteando.', 'A kiss that interrupts a conversation, a smile that picks it up again. There are delightfully simple ways to keep flirting.'],
  'holding-hands': ['Una mano entrelazada con la otra durante un paseo. Un gesto pequeño, con mucho que decir.', 'Hands intertwined on a walk. A small gesture with plenty to say.'],
  'verbal-affection': ['Deciros algo bonito que normalmente se queda sin pronunciar. Una sorpresa agradable no necesita grandes preparativos.', 'Tell each other something lovely that usually goes unsaid. A pleasant surprise needs little preparation.'],
  cuddling: ['Reservad un momento tranquilo para un abrazo, si ambos lo queréis. El reloj puede esperar un ratito.', 'Make a little time for a quiet hug, if you both want one. The clock can wait.'],
  'hair-stroking': ['Una caricia en el pelo, preguntando antes si apetece. Los detalles también cuentan.', 'A gentle touch to the hair, asking first if it is welcome. Details matter too.'],
  'face-caressing': ['Una caricia suave en el rostro, si es bienvenida. Hay gestos que no necesitan demasiadas palabras.', 'A gentle touch to the face, if welcome. Some gestures need few words.'],
  'back-rubs': ['Un masaje suave en la espalda, si os resulta agradable a ambos. Un pequeño descanso compartido.', 'A gentle back rub, if you both find it comfortable. A little shared respite.'],
  spooning: ['Un rato de descanso abrazados, en una postura cómoda para ambos. No todo necesita un plan.', 'A little time resting in an embrace, in a position comfortable for both. Not everything needs a plan.'],
  'eye-contact': ['Esa mirada que parece tener un secreto. ¿Cuánto podéis decir sin pronunciar una sola palabra?', 'That glance that seems to hold a secret. How much can you say without a single word?'],
  'strangers-roleplay': ['Inventad dos nombres y una historia para una cita imaginaria. Lo divertido es redescubrir aquello que ya os gusta del otro.', 'Invent two names and a story for an imaginary date. The fun lies in rediscovering what you already like about each other.'],
  'fantasy-character-roleplay': ['Dos personajes, un escenario y una historia que solo vosotros conocéis. Que vuestra imaginación escriba la invitación.', 'Two characters, a setting and a story only you know. Let your imagination write the invitation.'],
  'praise-kink': ['Un cumplido bien elegido tiene una puntería extraordinaria. Decidle al otro qué detalle suyo os sigue conquistando.', 'A well-chosen compliment has extraordinary aim. Tell each other which little detail keeps winning you over.'],
  'teasing-verbal': ['Una conversación con dobles sentidos y sonrisas cómplices. Lo interesante es descubrir qué clase de humor compartís.', 'A conversation full of double meanings and knowing smiles. Discover which kind of humor you share.'],
  'feather-sensation': ['Una afinidad por los contrastes delicados. Comparad qué texturas os resultan agradables y cuáles os dejan indiferentes.', 'A shared taste for delicate contrasts. Compare which textures you enjoy and which leave you indifferent.'],
  'feather-tickler': ['Hasta los pequeños accesorios tienen su estética. Contaros qué os atrae de esos detalles y qué os resulta divertido.', 'Even small accessories have an aesthetic. Share what appeals to you about those details and what you find playful.'],
};

/** Non-explicit prompts for compatible curiosity. Catalogue labels describe the topic;
 * the copy invites communication, never extrapolates intent from the score. */
const DISCOVERY_READINGS: Readonly<Record<string, Copy>> = {
  'affection-intimacy': ['Quizá tengáis un gesto pendiente de descubrir. Contaros qué os hace sentir cerca puede ser un comienzo encantador.', 'Perhaps there is a gesture you have yet to discover. Sharing what makes you feel close can be a lovely beginning.'],
  'clothing-appearance': ['Una excusa perfecta para descubrir qué detalle del vestuario le roba una mirada al otro. ¿Coincidiréis también en el color?', 'A perfect excuse to discover which wardrobe detail catches the other person’s eye. Will you agree on the color too?'],
  'places-settings': ['¿Qué tiene de especial ese escenario para cada uno? Imaginad juntos un ambiente que os resulte cómodo y agradable.', 'What makes that setting special for each of you? Imagine an atmosphere together that feels comfortable and pleasant.'],
  'sexual-style': ['El mismo tema puede tener ritmos muy distintos. Conversad sobre el ambiente, la frecuencia y el significado que le dais.', 'The same topic can have very different rhythms. Discuss atmosphere, frequency and what it means to you.'],
  'roleplay': ['Un pequeño secreto de vuestra imaginación. ¿Os fascina la historia, la estética o el personaje? No toda ficción necesita convertirse en realidad.', 'A little secret from your imagination. Is it the story, the aesthetics or the character that fascinates you? Not every fantasy needs to become reality.'],
  'toys': ['Puede ser interesante comparar qué características os despiertan curiosidad y cuáles preferís descartar. El interés no determina la seguridad.', 'It can be interesting to compare which characteristics spark your curiosity and which you would rather rule out. Interest does not establish safety.'],
  'sexual-accessories': ['A veces el detalle que despierta curiosidad es muy concreto. Comparad qué entendéis por él y qué condiciones consideráis importantes.', 'Sometimes curiosity centers on a very specific detail. Compare what you mean by it and which conditions matter to you.'],
  'power': ['Compartís interés por el tema, pero quizá no por el mismo significado. Conviene hablar de roles, acuerdos y límites, sin presuponer permisos.', 'You share interest in the topic, but perhaps not its meaning. Discuss roles, agreements and boundaries without assuming permission.'],
  'restraint': ['La coincidencia es un punto de partida para entender vuestras respuestas, no una indicación de seguridad ni una propuesta de realizar la práctica.', 'The match is a starting point for understanding your answers, not an indication of safety or a suggestion to enact the activity.'],
  'sensation': ['Las sensaciones son muy personales. Hablad de lo que os intriga y de las diferencias entre curiosidad, comodidad y tolerancia.', 'Sensations are very personal. Discuss what intrigues you and the differences between curiosity, comfort and tolerance.'],
  'groups': ['El contexto cambia mucho el significado de una respuesta. Comparad vuestras expectativas sin asumir que otras personas participan ni están de acuerdo.', 'Context changes the meaning of an answer considerably. Compare expectations without assuming anyone else participates or agrees.'],
  'surrealism': ['Una coincidencia en la imaginación puede dar lugar a una conversación curiosa. No necesita salir del terreno ficticio.', 'An overlap in imagination can spark an interesting conversation. It need not leave the fictional realm.'],
  'taboo-fantasies': ['Coincidencia temática en ficción. No se interpreta como una propuesta para llevarla a la realidad.', 'Thematic overlap in fiction. It is not interpreted as a proposal to enact it.'],
  'edge': ['Un interés coincidente no demuestra seguridad ni conveniencia. Podéis aclarar qué significa la respuesta sin convertirla en un reto.', 'Shared interest does not establish safety or suitability. You can clarify what the answer means without making it a challenge.'],
};

export function discoveryEditorial(categoryId:string, practiceId:string, both:boolean, es:boolean):string {
  const idea=Object.hasOwn(ACTIVITY_IDEAS,practiceId) ? ACTIVITY_IDEAS[practiceId as SharedActivityId] : undefined;
  const copy=idea ?? DISCOVERY_READINGS[categoryId] ?? (both
    ? ['Dos curiosidades, un secreto por descubrir. ¿Qué detalle os intriga más y qué preferís dejar en la imaginación?', 'Two curiosities, one secret to uncover. Which detail intrigues you most, and what would you rather leave to imagination?']
    : ['Hay un punto de encuentro interesante. Comparad qué os despierta curiosidad y qué condiciones necesita cada persona.', 'There is an interesting point of connection. Compare what sparks curiosity and what conditions each person needs.']);
  return copy[es?0:1];
}
