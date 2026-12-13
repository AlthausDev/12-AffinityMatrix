import { RoleApplicability, SelfProfileApplicabilityExclusion } from '../../../../../domain/catalogue/models/practice';
import { CatalogueCategorySeed, CataloguePracticeSeed } from '../catalogue-seed';

const HETEROSEXUAL_MALE_EXCLUSION: readonly SelfProfileApplicabilityExclusion[] = [
  { sex: 'male', orientation: 'heterosexual' },
];
const HETEROSEXUAL_FEMALE_EXCLUSION: readonly SelfProfileApplicabilityExclusion[] = [
  { sex: 'female', orientation: 'heterosexual' },
];

export const FINAL_ROLE_POLISH_RETIRED_PRACTICE_IDS = new Set<string>([
  'genital-torture',
]);

const PUSSY_TORTURE: CataloguePracticeSeed = {
  id: 'pussy-torture',
  en: 'Pussy / vulva pain play',
  es: 'Pussy torture / dolor vulvar',
  kind: 'directed',
  counterpartScoped: true,
  anatomySex: 'female',
  descriptionEn: 'Intense pain-focused play directed specifically at the vulva or external female genitals, such as pressure, impact, pinching or controlled rough stimulation. It is separated from cock-and-ball torture because the anatomy and techniques differ.',
  descriptionEs: 'Juego intenso centrado específicamente en dolor sobre la vulva o genitales externos femeninos, por ejemplo mediante presión, impacto, pellizcos o estimulación brusca controlada. Se separa del cock and ball torture porque la anatomía y las técnicas son distintas.',
  roleLabels: {
    give: { en: 'Apply vulva pain play to the other person', es: 'Aplicar dolor vulvar a otra persona' },
    receive: { en: 'Receive vulva pain play', es: 'Recibir dolor vulvar' },
  },
};

const PRACTICE_OVERRIDES: Readonly<Record<string, Partial<CataloguePracticeSeed>>> = {
  snowballing: {
    roleApplicability: {
      participate: { selfProfileExclusions: HETEROSEXUAL_MALE_EXCLUSION },
    },
  },
  'creampie-cleanup': {
    descriptionEn: 'Cleaning semen from the other person after internal ejaculation, for example orally or manually. The two roles distinguish doing the cleanup from being the person whose body is cleaned.',
    descriptionEs: 'Limpiar semen de la otra persona después de una eyaculación interna, por ejemplo de forma oral o manual. Los dos roles distinguen entre realizar la limpieza y ser la persona cuyo cuerpo se limpia.',
    roleLabels: {
      give: { en: 'Clean the other person after a creampie', es: 'Limpiar a otra persona después de un creampie' },
      receive: { en: 'Be cleaned after a creampie', es: 'Que me limpien después de un creampie' },
    },
    roleApplicability: {
      receive: { selfProfileExclusions: HETEROSEXUAL_MALE_EXCLUSION },
    },
  },
  'female-ejaculation': {
    kind: 'state',
    counterpartScoped: false,
    anatomySex: 'female',
    descriptionEn: 'Experiencing female ejaculation or squirting. The options distinguish experiencing it yourself from being interested in a female partner experiencing it.',
    descriptionEs: 'Experimentar eyaculación femenina o squirting. Las opciones distinguen entre experimentarlo tú y que lo experimente una pareja femenina.',
  },
  'squirting-on-partner': {
    kind: 'directed',
    counterpartScoped: true,
    anatomySex: undefined,
    actorSex: 'female',
    descriptionEn: 'Squirting directly onto the other person. This is separate from simply experiencing squirting because the fluid landing on the other person is part of the preference.',
    descriptionEs: 'Hacer squirting directamente sobre la otra persona. Se separa de simplemente experimentar squirting porque que el fluido caiga sobre la otra persona forma parte de la preferencia.',
    roleLabels: {
      give: { en: 'Squirt on the other person', es: 'Hacer squirting sobre la otra persona' },
      receive: { en: 'Have the other person squirt on me', es: 'Que la otra persona haga squirting sobre mí' },
    },
  },
  gangbang: {
    roleApplicability: {
      center: { selfProfileExclusions: HETEROSEXUAL_MALE_EXCLUSION },
      participate: { selfProfileExclusions: HETEROSEXUAL_FEMALE_EXCLUSION },
    },
  },
  'double-vaginal-penetration': {
    requiresAnyParticipantSex: ['female'],
  },
  'double-ended-dildo': {
    kind: 'dual-use-toy',
    counterpartScoped: false,
    targetSites: undefined,
    descriptionEn: 'A double-ended dildo used either jointly by two partners, with each person using one end, or by one woman using both ends on herself at the same time. The shared-use option is available regardless of partner sex.',
    descriptionEs: 'Dildo de dos extremos que puede usarse conjuntamente entre dos personas, usando cada una un extremo, o por una mujer usando ambos extremos sobre sí misma al mismo tiempo. La opción de uso compartido puede tener sentido independientemente del sexo de la otra persona.',
    roleLabels: {
      'use-together': { en: 'Use it together with the other person', es: 'Usarlo conjuntamente con otra persona' },
      'use-on-self': { en: 'Use both ends on myself', es: 'Usar ambos extremos conmigo' },
    },
    roleApplicability: {
      'use-on-self': { selfSex: ['female'] },
    },
  },
  'vacuum-cup-toys': {
    toyRoles: ['use-on-self'],
    descriptionEn: 'Penetrative toys fixed to a stable surface with a suction base so they can be used hands-free. The suction mount is the point of the setup, so this entry is rated as self-use rather than the other person holding or using the toy.',
    descriptionEs: 'Juguetes penetrativos fijados a una superficie estable mediante una ventosa para poder usarlos sin sujetarlos con la mano. La fijación es precisamente la característica de esta práctica, por lo que se valora como uso propio y no como que la otra persona sostenga o use el juguete.',
  },
  'cock-and-ball-torture': {
    counterpartScoped: true,
    anatomySex: 'male',
    descriptionEn: 'Intense pain-focused play directed specifically at the penis and testicles, using controlled pressure, impact, squeezing, stretching or similar stimulation. It is the male-genital counterpart to vulva-focused pain play.',
    descriptionEs: 'Juego intenso centrado específicamente en dolor sobre pene y testículos mediante presión, impacto, compresión, estiramiento u otros estímulos controlados. Es la variante sobre genitales masculinos frente al juego de dolor vulvar.',
  },
  'breast-torture': {
    en: 'Chest / breast pain play',
    es: 'Juego de dolor en el pecho',
    anatomySex: undefined,
    descriptionEn: 'Pain-focused play applied to the chest or breast tissue, such as squeezing, pressure or controlled impact. It can be relevant to people of any sex; intense nipple-specific play is rated separately.',
    descriptionEs: 'Juego de dolor aplicado al pecho o tejido mamario, por ejemplo mediante presión, compresión o impacto controlado. Puede ser relevante para personas de cualquier sexo; el juego intenso centrado específicamente en pezones se valora aparte.',
  },
};

const SURREAL_ROLE_OVERRIDES: Readonly<Record<string, Partial<CataloguePracticeSeed>>> = {
  'futanari-fantasy': pairedFantasy(
    'Have the fantasy anatomy', 'Tener esa anatomía fantástica',
    'Be with someone who has it', 'Estar con alguien que la tenga',
  ),
  'transformation-fantasy': pairedFantasy(
    'Be transformed', 'Ser transformado/a',
    'Be with someone transformed', 'Estar con alguien transformado/a',
  ),
  'size-change-fantasy': pairedFantasy(
    'Experience the size change', 'Experimentar el cambio de tamaño',
    'Be with someone whose size changes', 'Estar con alguien cuyo tamaño cambie',
  ),
  'extra-anatomy-fantasy': pairedFantasy(
    'Have the impossible / extra anatomy', 'Tener la anatomía imposible / adicional',
    'Be with someone who has it', 'Estar con alguien que la tenga',
  ),
  'furry-anthro-fantasy': pairedFantasy(
    'Be the anthropomorphic character', 'Ser el personaje antropomórfico',
    'Be with an anthropomorphic character', 'Estar con un personaje antropomórfico',
  ),
  'monster-roleplay': pairedFantasy(
    'Be the fictional creature / monster', 'Ser la criatura / monstruo ficticio',
    'Be with the fictional creature / monster', 'Estar con la criatura / monstruo ficticio',
  ),
  'alien-fantasy': pairedFantasy(
    'Be the alien / extraterrestrial character', 'Ser el personaje alienígena / extraterrestre',
    'Be with an alien / extraterrestrial character', 'Estar con un personaje alienígena / extraterrestre',
  ),
  'vore-fantasy': {
    kind: 'paired',
    counterpartScoped: false,
    pairedRoles: [
      { id: 'swallow', en: 'Swallow the other person', es: 'Tragar a la otra persona', perspective: 'active' },
      { id: 'be-swallowed', en: 'Be swallowed', es: 'Ser tragado/a', perspective: 'receptive' },
    ],
  },
  'tentacle-fantasy': {
    kind: 'paired',
    counterpartScoped: false,
    pairedRoles: [
      { id: 'watch-tentacles', en: 'Watch tentacles act on someone', es: 'Observar cómo los tentáculos actúan sobre alguien', perspective: 'active' },
      { id: 'tentacles-on-me', en: 'Have the tentacles act on me', es: 'Que los tentáculos actúen sobre mí', perspective: 'receptive' },
    ],
  },
};

const SHORT_CATEGORY_COPY: Readonly<Record<string, { readonly en: string; readonly es: string }>> = {
  "affection-intimacy": { en: "A tender touch, a shared smile, a kiss: the warmth of feeling close.", es: "Una caricia, una sonrisa compartida, un beso: la calidez de sentirse cerca." },
  "sexual-style": { en: "Every encounter has its own pulse: pace, mood, style and relationship context.", es: "Cada encuentro tiene su pulso: ritmo, ambiente, estilo y contexto de la relación." },
  "clothing-appearance": { en: "The character of an outfit: lingerie, fabrics, appearance and degrees of nudity.", es: "El encanto de un conjunto: lencería, tejidos, apariencia y grados de desnudez." },
  "manual-masturbation": { en: "Manual stimulation and masturbation, alone or with the other person.", es: "El tacto de las manos: estimulación manual y masturbación, a solas o en compañía." },
  "oral": { en: "Oral sex and mouth-focused practices, with different roles and preferences.", es: "Sexo oral y otras prácticas centradas en la boca, con distintos roles y preferencias." },
  "penetration": { en: "Explore different types of penetration, combinations, depth and pace.", es: "Distintas formas de penetración, combinaciones, profundidad y ritmo." },
  "sexual-positions": { en: "Different ways of sharing physical space: positions, support and angles.", es: "Distintas formas de compartir el espacio: posturas, apoyos y ángulos." },
  "toys": { en: "Sex toys and their different uses, individually or together.", es: "Juguetes sexuales y sus distintas formas de uso, a solas o en compañía." },
  "orgasm-control": { en: "Anticipation, orgasm, edging, denial and agreed control.", es: "La espera y el clímax: edging, negación del orgasmo y control acordado." },
  "body-fetishes": { en: "Body areas and sensory details that may catch your attention.", es: "Zonas del cuerpo y detalles sensoriales que pueden llamar tu atención." },
  "groups": { en: "Threesomes, groups, partner exchange and agreed relationship dynamics.", es: "Tríos, grupos, intercambio de parejas y distintas formas de compartir experiencias." },
  "roleplay": { en: "Imagine another role: adult characters, fictional settings and scenarios.", es: "Imaginar otro papel: personajes adultos, situaciones y escenarios ficticios." },
  "exhibitionism": { en: "Watching, being watched and recording, with the consent of everyone involved.", es: "Mirar, ser observado o grabar, con el consentimiento de todas las personas implicadas." },
  "places-settings": { en: "A familiar corner or a change of scenery: places and settings for intimacy.", es: "Un rincón familiar o un cambio de escenario: lugares y entornos para la intimidad." },
  "power": { en: "Dominance, submission, service and agreed authority, each role rated separately.", es: "Dominación, sumisión, servicio y autoridad acordada, con cada rol valorado por separado." },
  "restraint": { en: "Bondage and physical or sensory restrictions within agreed limits.", es: "Bondage, inmovilización y restricción física o sensorial dentro de límites acordados." },
  "psychological": { en: "The mind also plays a part: praise, humiliation, anticipation and agreed control.", es: "La mente también cuenta: elogio, humillación, expectación y control acordado." },
  "sensation": { en: "A world of sensations: texture, temperature, touch, pressure and impact.", es: "Un mundo de sensaciones: texturas, temperatura, contacto, presión e impacto." },
  "fluids": { en: "Bodily fluids, food and other substances, with distinct preferences.", es: "Fluidos corporales, alimentos y otras sustancias, con preferencias diferenciadas." },
  "taboo-fantasies": { en: "Fictional adult taboo scenarios; fantasy does not imply real-world intent.", es: "Escenarios tabú ficticios entre adultos; imaginar no implica querer hacerlo realidad." },
  "surrealism": { en: "Worlds of imagination: fictional creatures, impossible bodies and transformations.", es: "Mundos imaginarios: criaturas ficticias, cuerpos imposibles y transformaciones." },
  "edge": { en: "High-intensity or higher-risk themes, distinct from real limits and tolerance.", es: "Temáticas de mayor intensidad o riesgo, distintas de los límites y la tolerancia reales." },
};

export function applyFinalRolePolish(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => {
    let practices = category.practices
      .filter((practice) => !FINAL_ROLE_POLISH_RETIRED_PRACTICE_IDS.has(practice.id))
      .map((practice) => applyPracticeOverride(practice));

    if (category.id === 'edge') practices = [...practices, PUSSY_TORTURE];
    return { ...category, practices };
  });
}

export function applyConciseCategoryCopy(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => {
    const copy = SHORT_CATEGORY_COPY[category.id];
    return copy ? { ...category, descriptionEn: copy.en, descriptionEs: copy.es } : category;
  });
}

function applyPracticeOverride(practice: CataloguePracticeSeed): CataloguePracticeSeed {
  const override = {
    ...(PRACTICE_OVERRIDES[practice.id] ?? {}),
    ...(SURREAL_ROLE_OVERRIDES[practice.id] ?? {}),
  };
  const merged = { ...practice, ...override } as CataloguePracticeSeed;

  const roleApplicability = mergeRoleApplicabilityMaps(
    practice.roleApplicability,
    override.roleApplicability,
  );
  return roleApplicability ? { ...merged, roleApplicability } : merged;
}

function pairedFantasy(
  selfEn: string,
  selfEs: string,
  partnerEn: string,
  partnerEs: string,
): Partial<CataloguePracticeSeed> {
  return {
    kind: 'paired',
    counterpartScoped: false,
    pairedRoles: [
      { id: 'be-role', en: selfEn, es: selfEs, perspective: 'neutral' },
      { id: 'be-with-role', en: partnerEn, es: partnerEs, perspective: 'neutral' },
    ],
  };
}

function mergeRoleApplicabilityMaps(
  base?: Readonly<Record<string, RoleApplicability | undefined>>,
  override?: Readonly<Record<string, RoleApplicability | undefined>>,
): Readonly<Record<string, RoleApplicability | undefined>> | undefined {
  if (!base && !override) return undefined;
  const result: Record<string, RoleApplicability | undefined> = { ...(base ?? {}) };
  for (const [roleId, applicability] of Object.entries(override ?? {})) {
    if (!applicability) continue;
    const current = result[roleId];
    result[roleId] = {
      ...(current ?? {}),
      ...applicability,
      ...(current?.selfProfileExclusions || applicability.selfProfileExclusions
        ? {
            selfProfileExclusions: [
              ...(current?.selfProfileExclusions ?? []),
              ...(applicability.selfProfileExclusions ?? []),
            ],
          }
        : {}),
    };
  }
  return result;
}
