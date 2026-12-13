import { CatalogueCategorySeed, CataloguePracticeSeed } from '../catalogue-seed';

export const FINAL_PASS_RETIRED_PRACTICE_IDS = new Set<string>([
  // Superseded before the 0.2 release by clearer/non-duplicated entries.
  'partner-erotic-photography',
  'hospitality-service',
  'ritual-attendance-service',
  'creampie-cleanup',
  'own-urine-play',
  'own-blood-play',
  'own-scat-play',
]);

const PRACTICE_OVERRIDES: Readonly<Record<string, Partial<CataloguePracticeSeed>>> = {
  'watching-partner-with-other': {
    descriptionEn: 'My partner has sex with someone else and I knowingly watch or know about it, without adding a specific hotwife, cuckold or cuckquean role to the scenario.',
    descriptionEs: 'Mi pareja tiene sexo con otra persona y yo lo veo o lo sé, sin añadir necesariamente un marco concreto de hotwife, cuckold o cuckquean.',
  },
  'hotwife-dynamic': {
    descriptionEn: 'The woman is the focus: she has sex with other people with her partner’s knowledge or encouragement. If the erotic focus is instead the male partner’s role as the partner of someone who has sex with others, that is the cuckold framing.',
    descriptionEs: 'El foco está en la mujer: ella tiene sexo con otras personas con conocimiento o estímulo de su pareja. Si el atractivo está en el papel del hombre como pareja de alguien que tiene sexo con terceros, el marco es cuckold.',
  },
  'cuckold-dynamic': {
    descriptionEn: 'The man is the focus: his partner has sex with other people and his role as the cuckolded male partner is itself part of the appeal. Jealousy, exclusion, submission or humiliation can appear, but are not required. If the focus is mainly the woman having other partners, hotwife is clearer.',
    descriptionEs: 'El foco está en el hombre: su pareja tiene sexo con otras personas y su papel como hombre cuckold forma parte del atractivo. Puede incluir celos erotizados, exclusión, sumisión o humillación, pero no es obligatorio. Si el foco está principalmente en la mujer y sus encuentros con terceros, hotwife es más claro.',
  },
  'cuckquean-dynamic': {
    descriptionEn: 'The woman is the focus as the partner whose partner has sex with other people. Jealousy, exclusion, submission or humiliation may be part of the fantasy, but are not required.',
    descriptionEs: 'El foco está en la mujer como pareja de una persona que tiene sexo con terceros. Puede haber celos erotizados, exclusión, sumisión o humillación, pero no es obligatorio.',
  },
  'sexual-service': {
    descriptionEn: 'A broad sexual-service role where pleasing or sexually attending to the other person is deliberately framed as service within the power dynamic.',
    descriptionEs: 'Rol amplio de servicio sexual donde complacer o atender sexualmente a otra persona se vive deliberadamente como servicio dentro de la dinámica de poder.',
  },
  'pussy-torture': {
    en: 'Intense vulva pain play',
    es: 'Juego intenso de dolor vulvar',
    descriptionEn: 'High-intensity pain play focused specifically on the vulva or external female genitals. It is the female-anatomy counterpart to genital pain practices such as CBT, not a reference to the vagina itself.',
    descriptionEs: 'Juego de dolor de alta intensidad centrado específicamente en la vulva o genitales externos femeninos. Es el equivalente para anatomía femenina de otros juegos de dolor genital como CBT; no se refiere a la vagina interna.',
  },

  // Own urine/blood/scat variants live inside the relevant practice instead of separate questions.
  'urine-play': directedSelf(
    'Use my urine with the other person', 'Usar mi orina con otra persona',
    'Receive the other person’s urine', 'Recibir orina de la otra persona',
    'Use my own urine on/with myself', 'Usar mi propia orina conmigo',
    'Urine-focused play, separating using your urine with the other person, receiving the other person’s urine and using your own urine with yourself.',
    'Juego centrado en la orina, diferenciando usar la propia con otra persona, recibir orina de la otra persona y usar la propia orina con uno/a mismo/a.',
  ),
  'urine-drinking': directedSelf(
    'Have the other person drink my urine', 'Que la otra persona beba mi orina',
    'Drink the other person’s urine', 'Beber orina de la otra persona',
    'Drink my own urine', 'Beber mi propia orina',
    'Drinking urine, distinguishing your own urine from the other person’s and the reciprocal partner role.',
    'Beber orina, diferenciando claramente beber la propia, beber la de la otra persona o que la otra persona beba la tuya.',
  ),
  'blood-play': directedSelf(
    'Use my blood with the other person', 'Usar mi sangre con otra persona',
    'Interact with the other person’s blood', 'Interactuar con la sangre de la otra persona',
    'Use my own blood with myself', 'Usar mi propia sangre conmigo',
    'General blood-focused fantasy or play, separating your own blood from the other person’s. It does not imply any particular method of obtaining blood.',
    'Fantasía o juego general centrado en sangre, diferenciando la propia de la de la otra persona. No implica ninguna forma concreta de obtenerla.',
  ),
  'blood-on-body': directedSelf(
    'Put my blood on the other person’s body', 'Poner mi sangre sobre el cuerpo de la otra persona',
    'Have the other person’s blood on my body', 'Recibir sangre de la otra persona sobre mi cuerpo',
    'Use my own blood on my body', 'Usar mi propia sangre sobre mi cuerpo',
    'Blood on the body, separating whose blood it is and whose body it is on.',
    'Sangre sobre el cuerpo, diferenciando de quién es la sangre y sobre quién se encuentra.',
  ),
  'blood-drinking': directedSelf(
    'Have the other person drink my blood', 'Que la otra persona beba mi sangre',
    'Drink the other person’s blood', 'Beber sangre de la otra persona',
    'Drink my own blood', 'Beber mi propia sangre',
    'Blood-drinking interest, separating your own blood from the other person’s. No method of obtaining blood is implied.',
    'Interés por beber sangre, diferenciando la propia de la de la otra persona. No se presupone ninguna forma de obtenerla.',
  ),
  'scat-on-body': directedSelf(
    'Put my feces on the other person’s body', 'Poner mis heces sobre el cuerpo de la otra persona',
    'Have the other person’s feces on my body', 'Recibir heces de la otra persona sobre mi cuerpo',
    'Use my own feces on my body', 'Usar mis propias heces sobre mi cuerpo',
    'Scat/feces on the body, separating your own material from the other person’s.',
    'Heces o scat sobre el cuerpo, diferenciando el material propio del de la otra persona.',
  ),
  'scat-in-mouth': directedSelf(
    'Put my feces in the other person’s mouth', 'Poner mis heces en la boca de la otra persona',
    'Have the other person’s feces in my mouth', 'Recibir heces de la otra persona en mi boca',
    'Put my own feces in my mouth', 'Usar mis propias heces en mi boca',
    'Mouth contact with scat/feces, separating your own material from the other person’s.',
    'Contacto de heces o scat con la boca, diferenciando el material propio del de la otra persona.',
  ),
  'scat-ingestion': directedSelf(
    'Have the other person ingest my feces', 'Que la otra persona ingiera mis heces',
    'Ingest the other person’s feces', 'Ingerir heces de la otra persona',
    'Ingest my own feces', 'Ingerir mis propias heces',
    'Ingestion-focused scat interest, separating your own material from the other person’s.',
    'Interés por ingestión de scat, diferenciando el material propio del de la otra persona.',
  ),
};

const ADDITIONS: Readonly<Record<string, readonly CataloguePracticeSeed[]>> = {
  exhibitionism: [
    paired(
      'erotic-media-exchange',
      'Exchanging erotic photos or videos',
      'Intercambiar fotos o vídeos eróticos',
      'Sending erotic photos or short videos directly to the other person and receiving them from that partner, as a private exchange rather than a live video call or a recording made together.',
      'Enviar fotos o vídeos eróticos directamente a otra persona y recibirlos de ella, como intercambio privado y distinto de una videollamada o una grabación hecha juntos.',
      'send-erotic-media', 'Send erotic photos/videos to the other person', 'Enviar fotos/vídeos eróticos a otra persona',
      'receive-erotic-media', 'Receive erotic photos/videos from the other person', 'Recibir fotos/vídeos eróticos de la otra persona',
    ),
    {
      id: 'private-striptease',
      en: 'Private striptease for the other person',
      es: 'Striptease privado para la otra persona',
      kind: 'directed', counterpartScoped: true,
      descriptionEn: 'A deliberate erotic performance for one partner, distinct from simply being watched while undressing.',
      descriptionEs: 'Actuación erótica deliberada para la otra persona, distinta de simplemente ser observado/a mientras uno se desnuda.',
      roleLabels: {
        give: { en: 'Perform a private striptease for the other person', es: 'Hacer un striptease privado para la otra persona' },
        receive: { en: 'Watch the other person perform a private striptease', es: 'Ver a otra persona hacer un striptease privado' },
      },
    },
    {
      id: 'watched-masturbation',
      en: 'Watching / being watched masturbating',
      es: 'Mirar / ser mirado al masturbarse',
      kind: 'watch', counterpartScoped: true,
      descriptionEn: 'Erotic interest in watching the other person masturbate or deliberately masturbating while that partner watches.',
      descriptionEs: 'Interés erótico en observar a otra persona mientras se masturba o masturbarse deliberadamente mientras la otra persona observa.',
      roleLabels: {
        watch: { en: 'Watch the other person masturbate', es: 'Ver masturbarse a otra persona' },
        'be-watched': { en: 'Have the other person watch me masturbate', es: 'Que la otra persona me vea masturbarme' },
      },
    },
  ],
  power: [
    service(
      'attentive-service',
      'Attentive / waiting service',
      'Servicio de atención / espera',
      'Being deliberately available to bring things, attend to comfort or carry out small requests as an ongoing service role.',
      'Estar deliberadamente disponible para traer cosas, atender al confort o cumplir pequeñas peticiones como rol continuado de servicio.',
    ),
    service(
      'pleasure-focused-service',
      'Pleasure-focused erotic service',
      'Servicio erótico centrado en el placer',
      'Erotic service centred on prioritising the other person’s physical pleasure without requiring reciprocal stimulation in that moment.',
      'Servicio erótico centrado en priorizar el placer físico de la otra persona sin exigir estimulación recíproca en ese momento.',
    ),
    service(
      'erotic-presentation-service',
      'Erotic presentation service',
      'Servicio de presentación erótica',
      'Dressing, undressing, posing or presenting yourself in a way requested by the other person because the act of presentation is part of the service dynamic.',
      'Vestirse, desvestirse, posar o presentarse como pida la otra persona porque esa presentación forma parte de la dinámica de servicio.',
    ),
  ],
  fluids: [
    cleanup(
      'semen-cleanup-manual',
      'Manual semen cleanup',
      'Limpieza manual del semen',
      'Cleaning semen from the other person’s body with the hands after external ejaculation or a creampie, where the cleanup itself is part of the erotic interest.',
      'Limpiar con las manos semen del cuerpo de la otra persona tras una eyaculación externa o un creampie, cuando la propia limpieza forma parte del interés erótico.',
      'Manually clean semen from the other person', 'Limpiar manualmente semen de la otra persona',
      'Have the other person manually clean semen from me', 'Que la otra persona limpie manualmente semen de mi cuerpo',
    ),
    cleanup(
      'semen-cleanup-oral',
      'Oral semen cleanup',
      'Limpieza oral del semen',
      'Cleaning semen from the other person’s body with the mouth or tongue after external ejaculation or a creampie.',
      'Limpiar con la boca o la lengua semen del cuerpo de la otra persona tras una eyaculación externa o un creampie.',
      'Orally clean semen from the other person', 'Limpiar oralmente semen de la otra persona',
      'Have the other person orally clean semen from me', 'Que la otra persona limpie oralmente semen de mi cuerpo',
    ),
    cleanup(
      'semen-cleanup-other',
      'Other erotic semen cleanup',
      'Otra limpieza erótica del semen',
      'Other erotic cleanup of semen after external ejaculation or a creampie when neither manual nor oral cleanup describes the fantasy well.',
      'Otra forma erótica de limpiar semen tras una eyaculación externa o un creampie cuando ni la limpieza manual ni la oral describen bien la fantasía.',
      'Erotically clean semen from the other person in another way', 'Limpiar eróticamente semen de la otra persona de otra forma',
      'Have the other person clean semen from me in another erotic way', 'Que la otra persona limpie semen de mi cuerpo de otra forma erótica',
    ),
  ],
};

export function applyCatalogueFinalPass(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => {
    const practices = category.practices
      .filter((practice) => !FINAL_PASS_RETIRED_PRACTICE_IDS.has(practice.id))
      .map((practice) => ({ ...practice, ...(PRACTICE_OVERRIDES[practice.id] ?? {}) }));
    const existing = new Set(practices.map((practice) => practice.id));
    return {
      ...category,
      practices: [
        ...practices,
        ...(ADDITIONS[category.id] ?? []).filter((practice) => !existing.has(practice.id)),
      ],
    };
  });
}

function directedSelf(
  giveEn: string, giveEs: string,
  receiveEn: string, receiveEs: string,
  selfEn: string, selfEs: string,
  descriptionEn: string, descriptionEs: string,
): Partial<CataloguePracticeSeed> {
  return {
    kind: 'directed-self', counterpartScoped: true, descriptionEn, descriptionEs,
    roleLabels: {
      give: { en: giveEn, es: giveEs },
      receive: { en: receiveEn, es: receiveEs },
      self: { en: selfEn, es: selfEs },
    },
  };
}

function paired(
  id: string, en: string, es: string, descriptionEn: string, descriptionEs: string,
  leftId: string, leftEn: string, leftEs: string,
  rightId: string, rightEn: string, rightEs: string,
): CataloguePracticeSeed {
  return {
    id, en, es, descriptionEn, descriptionEs, kind: 'paired', counterpartScoped: true,
    pairedRoles: [
      { id: leftId, en: leftEn, es: leftEs, perspective: 'active' },
      { id: rightId, en: rightEn, es: rightEs, perspective: 'receptive' },
    ],
  };
}

function service(
  id: string, en: string, es: string, descriptionEn: string, descriptionEs: string,
): CataloguePracticeSeed {
  return paired(
    id, en, es, descriptionEn, descriptionEs,
    'provide-service', 'Provide this service to the other person', 'Prestar este servicio a otra persona',
    'receive-service', 'Receive this service from the other person', 'Recibir este servicio de la otra persona',
  );
}

function cleanup(
  id: string, en: string, es: string, descriptionEn: string, descriptionEs: string,
  giveEn: string, giveEs: string, receiveEn: string, receiveEs: string,
): CataloguePracticeSeed {
  return {
    id, en, es, descriptionEn, descriptionEs, kind: 'directed', counterpartScoped: true,
    roleLabels: {
      give: { en: giveEn, es: giveEs },
      receive: { en: receiveEn, es: receiveEs },
    },
  };
}
