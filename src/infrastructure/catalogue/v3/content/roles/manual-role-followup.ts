import { CatalogueCategorySeed, CataloguePracticeSeed, CatalogueRoleLabelsSeed } from '../catalogue-seed';

const wording = (
  activeEn: string,
  activeEs: string,
  receptiveEn: string,
  receptiveEs: string,
): CatalogueRoleLabelsSeed => ({
  give: { en: activeEn, es: activeEs },
  receive: { en: receptiveEn, es: receptiveEs },
  lead: { en: activeEn, es: activeEs },
  follow: { en: receptiveEn, es: receptiveEs },
  watch: { en: activeEn, es: activeEs },
  'be-watched': { en: receptiveEn, es: receptiveEs },
});

const ROLE_WORDING: Readonly<Record<string, CatalogueRoleLabelsSeed>> = {
  service: wording('Provide service within the power dynamic', 'Prestar servicio dentro de la dinámica de poder', 'Receive service', 'Recibir atención o servicio'),
  'sexual-service': wording('Provide sexual service', 'Prestar servicio sexual', 'Receive sexual service', 'Recibir servicio sexual'),
  'domestic-service': wording('Provide domestic service within the dynamic', 'Prestar servicio doméstico dentro de la dinámica', 'Receive domestic service within the dynamic', 'Recibir servicio doméstico dentro de la dinámica'),
  ownership: wording('Take the owner / dominant role', 'Llevar el rol de propietario/a o dominante', 'Take the owned / submissive role', 'Llevar el rol de pertenencia o sumisión'),
  collaring: wording('Place or define the collar as the dominant / owner role', 'Entregar o definir el collar desde el rol dominante / propietario', 'Receive or wear the collar as the submissive / owned role', 'Recibir o llevar el collar desde el rol sumiso / de pertenencia'),
  'leash-control': wording('Guide / control the other person with a leash', 'Guiar / controlar a otra persona con una correa', 'Be guided / controlled with a leash', 'Ser guiado/a / controlado/a con una correa'),

  voyeurism: wording('Watch the other person erotically with their knowledge', 'Observar eróticamente a otra persona con su conocimiento', 'Be watched erotically by the other person', 'Ser observado/a eróticamente por la otra persona'),
  'taking-erotic-photos': wording('Take erotic photos', 'Hacer fotos eróticas', 'Have erotic photos taken of me', 'Que me hagan fotos eróticas'),
  'webcam-performance-private': wording('Perform privately on webcam for the other person', 'Actuar en webcam de forma privada para la otra persona', 'Watch the other person’s private webcam performance', 'Ver la actuación privada de la otra persona por webcam'),

  'hand-over-mouth': wording('Cover the mouth within the restraint scene', 'Tapar la boca dentro de la escena de restricción', 'Have my mouth covered within the scene', 'Que la otra persona me tape la boca dentro de la escena'),

  'scarification-fantasy': wording('Take the marking role in the scarification fantasy', 'Llevar el rol de marcado activo en la fantasía de escarificación', 'Take the marked role in the scarification fantasy', 'Llevar el rol de persona marcada en la fantasía de escarificación'),
  'branding-fantasy': wording('Take the marking / owner role in the branding fantasy', 'Llevar el rol de marcado / pertenencia activo en la fantasía de branding', 'Take the marked / owned role in the branding fantasy', 'Llevar el rol de persona marcada / de pertenencia en la fantasía de branding'),
  'suspension-bondage': wording('Suspend the other person within an advanced bondage scene', 'Suspender a otra persona dentro de una escena avanzada de bondage', 'Be suspended within an advanced bondage scene', 'Ser suspendido/a dentro de una escena avanzada de bondage'),
  'inversion-bondage': wording('Restrain the other person in an inverted-position scene', 'Inmovilizar a otra persona en una escena de posición invertida', 'Be restrained in an inverted-position scene', 'Ser inmovilizado/a en una escena de posición invertida'),
  'predicament-bondage': wording('Set the predicament restraint for the other person', 'Plantear la restricción de predicament para la otra persona', 'Take the restrained role in predicament bondage', 'Llevar el rol restringido en predicament bondage'),
  'long-duration-restraint': wording('Keep the other person restrained for the extended scene', 'Mantener a otra persona inmovilizada durante la escena prolongada', 'Be restrained for the extended scene', 'Permanecer inmovilizado/a durante la escena prolongada'),
  'vacuum-bed': wording('Take the controlling role in a vacuum-bed scene', 'Llevar el rol de control en una escena con cama de vacío', 'Take the enclosed role in a vacuum-bed scene', 'Llevar el rol encerrado/inmovilizado en una escena con cama de vacío'),
  'vacuum-cube': wording('Take the controlling role in a vacuum-cube scene', 'Llevar el rol de control en una escena con cubo de vacío', 'Take the enclosed role in a vacuum-cube scene', 'Llevar el rol encerrado/inmovilizado en una escena con cubo de vacío'),
};

const ROLE_LABEL_ONLY: Readonly<Record<string, CatalogueRoleLabelsSeed>> = {
  'private-recording': {
    participate: { en: 'Make a private sexual recording together', es: 'Hacer juntos una grabación sexual privada' },
  },
  'video-call-sex': {
    participate: { en: 'Have sexual interaction together by video call', es: 'Tener interacción sexual juntos por videollamada' },
  },
};

export function applyManualRoleFollowup(content: readonly CatalogueCategorySeed[]): readonly CatalogueCategorySeed[] {
  return content.map((category) => ({
    ...category,
    practices: category.practices.map((practice) => applyRoleWording(practice)),
  }));
}

function applyRoleWording(practice: CataloguePracticeSeed): CataloguePracticeSeed {
  const defaults = humanDefaults(practice);
  const extra = ROLE_WORDING[practice.id] ?? ROLE_LABEL_ONLY[practice.id];
  if (!defaults && !extra) return practice;

  return {
    ...practice,
    roleLabels: {
      ...(defaults ?? {}),
      ...(practice.roleLabels ?? {}),
      ...(extra ?? {}),
    },
  };
}

function humanDefaults(practice: CataloguePracticeSeed): CatalogueRoleLabelsSeed | undefined {
  switch (practice.kind) {
    case 'directed':
      return {
        give: {
          en: `Give / do “${practice.en}”`,
          es: `Hacer «${practice.es}»`,
        },
        receive: {
          en: `Receive “${practice.en}”`,
          es: `Recibir «${practice.es}»`,
        },
      };
    case 'power':
      return {
        lead: {
          en: `Take the active / controlling role in “${practice.en}”`,
          es: `Llevar el rol activo / de control en «${practice.es}»`,
        },
        follow: {
          en: `Take the receptive / following role in “${practice.en}”`,
          es: `Llevar el rol receptivo / de seguimiento en «${practice.es}»`,
        },
      };
    case 'watch':
      return {
        watch: {
          en: `Watch in “${practice.en}”`,
          es: `Observar en «${practice.es}»`,
        },
        'be-watched': {
          en: `Be watched in “${practice.en}”`,
          es: `Que me observen en «${practice.es}»`,
        },
      };
    default:
      return undefined;
  }
}
