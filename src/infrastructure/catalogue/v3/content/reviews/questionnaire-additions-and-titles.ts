import { CatalogueCategorySeed, CataloguePracticeSeed } from '../catalogue-seed';

export const QUESTIONNAIRE_FOLLOWUP_POSITION_IDS = [
  'coital-alignment-position',
  'standing-rear-entry-position',
  'mating-press-position',
  'piledriver-position',
] as const;

export const QUESTIONNAIRE_FOLLOWUP_CHASTITY_ID = 'chastity-device';

export const RELATIONAL_CONTEXT_IDS = ['familiar-partner-context', 'exclusive-partner-context'] as const;
export const DEVOTIONAL_SERVICE_ID = 'devotional-service';

const RELATIONAL_CONTEXT_ADDITIONS: readonly CataloguePracticeSeed[] = [
  {
    id: RELATIONAL_CONTEXT_IDS[0], en: 'Intimacy with a familiar partner', es: 'Intimidad con una persona conocida',
    kind: 'mutual', counterpartScoped: true,
    descriptionEn: 'Preference for encounters with someone already known well, independently of affection, exclusivity or the activity itself.',
    descriptionEs: 'Preferencia por encuentros con una persona a la que ya se conoce bien, independientemente del afecto, la exclusividad o la actividad concreta.',
    roleLabels: { participate: { en: 'Preference for this context', es: 'Preferencia por este contexto' } },
  },
  {
    id: RELATIONAL_CONTEXT_IDS[1], en: 'Sexual exclusivity with a partner', es: 'Exclusividad sexual con la pareja',
    kind: 'mutual', counterpartScoped: false,
    descriptionEn: 'Preference for a mutually agreed exclusive sexual relationship, independently of affection or which activities are shared.',
    descriptionEs: 'Preferencia por una relación sexual exclusiva acordada mutuamente, independientemente del afecto o de las prácticas compartidas.',
    roleLabels: { participate: { en: 'Preference for this relationship model', es: 'Preferencia por este modelo de relación' } },
  },
];

const DEVOTIONAL_SERVICE: CataloguePracticeSeed = {
  id: DEVOTIONAL_SERVICE_ID, en: 'Service expressing a bond of belonging', es: 'Servicio como expresión de pertenencia',
  kind: 'paired', counterpartScoped: true,
  descriptionEn: 'A consensual service dynamic where symbolic belonging to the other person is an explicit part of the appeal, separate from ordinary service or affection.',
  descriptionEs: 'Dinámica de servicio en la que el vínculo simbólico de pertenencia a otra persona forma parte explícita del atractivo, distinta del servicio ordinario o del afecto.',
  pairedRoles: [
    { id: 'provide-service', en: 'Express belonging through service', es: 'Expresar pertenencia mediante el servicio', perspective: 'active' },
    { id: 'receive-service', en: 'Receive service expressing belonging', es: 'Recibir servicio que expresa pertenencia', perspective: 'receptive' },
  ],
};

const POSITION_ADDITIONS: readonly CataloguePracticeSeed[] = [
  {
    id: QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[0],
    en: 'Coital alignment position (CAT)',
    es: 'Postura de alineación coital (CAT)',
    kind: 'mutual',
    counterpartScoped: true,
    descriptionEn: 'A close face-to-face position related to missionary where body alignment and sustained pelvic contact are the defining features rather than a different sexual act.',
    descriptionEs: 'Postura cercana cara a cara relacionada con el misionero en la que la alineación corporal y el contacto pélvico sostenido son los elementos definitorios, no una práctica sexual distinta.',
  },
  {
    id: QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[1],
    en: 'Standing rear-entry position',
    es: 'Postura de pie desde atrás',
    kind: 'mutual',
    counterpartScoped: true,
    descriptionEn: 'Both partners remain standing while one is positioned behind the other, making the upright rear-entry arrangement itself part of the preference.',
    descriptionEs: 'Ambas personas permanecen de pie mientras una se coloca detrás de la otra, haciendo de la disposición erguida desde atrás la característica principal de la postura.',
  },
  {
    id: QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[2],
    en: 'Mating press position',
    es: 'Postura mating press',
    kind: 'mutual',
    counterpartScoped: true,
    descriptionEn: 'A compact face-to-face position where the receiving partner lies back with the legs drawn high and the bodies remain closely folded together, creating a more compressed angle.',
    descriptionEs: 'Postura compacta cara a cara en la que quien recibe permanece tumbado/a con las piernas elevadas y los cuerpos quedan muy recogidos, creando un ángulo más cerrado.',
  },
  {
    id: QUESTIONNAIRE_FOLLOWUP_POSITION_IDS[3],
    en: 'Piledriver position',
    es: 'Postura piledriver',
    kind: 'mutual',
    counterpartScoped: true,
    descriptionEn: 'A physically demanding folded or partly inverted position where the receiving partner’s hips are raised high, making the unusual body angle and support the defining preference.',
    descriptionEs: 'Postura físicamente exigente, muy plegada o parcialmente invertida, en la que la cadera de quien recibe queda elevada; el ángulo corporal y el apoyo inusuales son lo que define la preferencia.',
  },
] as const;

const CHASTITY_DEVICE: CataloguePracticeSeed = {
  id: QUESTIONNAIRE_FOLLOWUP_CHASTITY_ID,
  en: 'Chastity belt / device',
  es: 'Cinturón / dispositivo de castidad',
  kind: 'paired',
  counterpartScoped: true,
  descriptionEn: 'A wearable chastity belt, cage or similar device used as part of erotic access control, denial or anticipation. The roles distinguish wearing the device from controlling the other person’s device or key.',
  descriptionEs: 'Cinturón, jaula u otro dispositivo de castidad llevado como parte del control erótico del acceso, la negación o la anticipación. Los roles distinguen entre llevarlo y controlar el dispositivo o la llave de la otra persona.',
  pairedRoles: [
    {
      id: 'wear-chastity',
      en: 'Wear a chastity belt / device',
      es: 'Llevar un cinturón / dispositivo de castidad',
      perspective: 'receptive',
    },
    {
      id: 'control-chastity',
      en: "Control the other person’s chastity device / key",
      es: 'Controlar el dispositivo de castidad / llave de la otra persona',
      perspective: 'active',
    },
  ],
};

const TITLE_OVERRIDES: Readonly<Record<string, Pick<CataloguePracticeSeed, 'en' | 'es'>>> = {
  'adult-ageplay-roleplay': {
    en: 'Ageplay',
    es: 'Ageplay',
  },
  'caregiver-little-adult-roleplay': {
    en: 'Caregiver / Little dynamic',
    es: 'Dinámica Caregiver / Little',
  },
};

/** Small final follow-up kept separate from the historical catalogue review passes. */
export function applyFinalQuestionnaireFollowup(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => {
    const practices = category.practices.map((practice) => ({
      ...practice,
      ...(TITLE_OVERRIDES[practice.id] ?? {}),
    }));
    const existingIds = new Set(practices.map((practice) => practice.id));

    if (category.id === 'sexual-style') {
      return { ...category, practices: [...practices, ...RELATIONAL_CONTEXT_ADDITIONS.filter(p => !existingIds.has(p.id))] };
    }
    if (category.id === 'power' && !existingIds.has(DEVOTIONAL_SERVICE.id)) {
      const index = practices.findIndex(p => p.id === 'toilet-service-fantasy') + 1;
      return { ...category, practices: [...practices.slice(0, index), DEVOTIONAL_SERVICE, ...practices.slice(index)] };
    }

    if (category.id === 'sexual-positions') {
      return {
        ...category,
        practices: [
          ...practices,
          ...POSITION_ADDITIONS.filter((practice) => !existingIds.has(practice.id)),
        ],
      };
    }

    if (category.id === 'sexual-accessories' && !existingIds.has(CHASTITY_DEVICE.id)) {
      return { ...category, practices: [...practices, CHASTITY_DEVICE] };
    }

    return { ...category, practices };
  });
}
