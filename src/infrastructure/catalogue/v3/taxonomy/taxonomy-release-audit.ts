import { CatalogueSubcategorySeed } from './taxonomy-core';

/** Final taxonomy audit after the release walkthrough additions. */
export function applyCatalogueTaxonomyReleaseAudit(
  subcategories: readonly CatalogueSubcategorySeed[],
): readonly CatalogueSubcategorySeed[] {
  const reviewed = subcategories.map((subcategory) => {
    switch (subcategory.id) {
      case 'toys-penis-masturbators':
        return { ...subcategory, categoryId: 'sexual-accessories', order: 0 };
      case 'toys-suction-pelvic-sensation':
        return { ...subcategory, categoryId: 'sexual-accessories', order: 1 };
      case 'toys-machines-furniture-positioning':
        return { ...subcategory, categoryId: 'sexual-accessories', order: 2 };
      case 'exhibitionism-watching-visibility':
        return {
          ...subcategory,
          descriptionEn: "Watching or being watched, openly or without notice when expressly agreed beforehand.",
          descriptionEs: "Mirar o dejarse ver, de forma abierta o sin aviso cuando se ha acordado expresamente antes.",
        };
      case 'places-away-secluded':
        return {
          ...subcategory,
          practiceIds: [
            ...subcategory.practiceIds,
            'sex-on-boat-private',
            'sex-in-camper-rv',
            'sex-in-train-private-cabin',
            'sex-in-secluded-forest',
            'sex-at-secluded-viewpoint',
          ],
        };
      case 'power-service':
        return {
          ...subcategory,
          en: 'Service, care & fetish attendance',
          es: 'Servicio, cuidado y atención fetichista',
          descriptionEn: "Agreed service roles: sexual, domestic, personal-care, attentive and fetish-oriented forms.",
          descriptionEs: "Roles de servicio acordados: sexuales, domésticos, de cuidado, atención y carácter fetichista.",
          practiceIds: [
            ...subcategory.practiceIds,
            'oral-service',
            'manual-pleasure-service',
            'orgasm-service',
            'intimate-grooming-service',
            'fetish-scent-service',
            'toilet-service-fantasy',
          ],
        };
      case 'fluids-sweat-substances':
        return {
          ...subcategory,
          en: 'Sweat, oil & messy substances',
          es: 'Sudor, aceites y sustancias pringosas',
          descriptionEn: "Sweat, oil and mud as distinct themes of bodily contact, texture and coating.",
          descriptionEs: "Sudor, aceite y barro como temáticas diferenciadas de contacto corporal, textura y recubrimiento.",
          order: 6,
          practiceIds: ['sweat-play', 'sweat-licking', 'oil-body-play', 'mud-body-play'],
        };
      case 'edge-intense-genital-breast-pain':
        return {
          ...subcategory,
          en: 'Genital torture & intense chest pain',
          es: 'Tortura genital y dolor intenso de pecho',
          descriptionEn: "High-intensity pain involving genitals, vaginal canal, urethra, chest or nipples.",
          descriptionEs: "Dolor de alta intensidad en genitales, canal vaginal, uretra, pecho o pezones.",
          practiceIds: [
            'pussy-torture',
            'vaginal-torture',
            'urethral-torture',
            'cock-and-ball-torture',
            'breast-torture',
            'nipple-torture',
          ],
        };
      default:
        return subcategory;
    }
  });

  return [
    ...reviewed,
    {
      id: 'sexual-style-planning-expression',
      categoryId: 'sexual-style',
      en: 'Planning, expression & energy',
      es: 'Planificación, expresión y energía',
      descriptionEn: 'Whether sex is spontaneous or planned, quiet or vocal, highly focused or physically energetic.',
      descriptionEs: 'Si el sexo surge espontáneamente o se planifica, es silencioso o vocal, muy concentrado o físicamente enérgico.',
      order: 2,
      practiceIds: [
        'spontaneous-sex',
        'planned-sex',
        'quiet-sex',
        'vocal-expressive-sex',
        'immersive-focused-sex',
        'energetic-sex',
      ],
    },
    {
      id: 'orgasm-protocol-goals',
      categoryId: 'orgasm-control',
      en: 'Permission, cues & orgasm goals',
      es: 'Permiso, señales y objetivos de orgasmo',
      descriptionEn: "Agreed orgasm control involving permission, cues or a chosen number of orgasms.",
      descriptionEs: "Control acordado del orgasmo mediante permisos, señales o un número de orgasmos establecido.",
      order: 3,
      practiceIds: ['orgasm-on-command', 'orgasm-permission', 'orgasm-count-control'],
    },
    {
      id: 'groups-shared-focus-activities',
      categoryId: 'groups',
      en: 'Shared activities & group focus',
      es: 'Actividades compartidas y foco grupal',
      descriptionEn: "Group encounters organised around a shared activity or attention focused on one person.",
      descriptionEs: "Encuentros grupales definidos por una actividad compartida o la atención centrada en una persona.",
      order: 4,
      practiceIds: [
        'group-oral-focus',
        'group-worship-focus',
        'group-masturbation-circle',
        'group-shared-toy-play',
      ],
    },
    {
      id: 'places-water-private-atmosphere',
      categoryId: 'places-settings',
      en: 'Water & private atmospheric spaces',
      es: 'Agua y espacios privados con atmósfera',
      descriptionEn: "Water, elevated settings and unusual private spaces where atmosphere is central.",
      descriptionEs: "Agua, espacios elevados y lugares privados poco habituales donde importa la atmósfera.",
      order: 3,
      practiceIds: [
        'sex-private-pool-hot-tub',
        'sex-on-rooftop-private',
        'sex-on-private-balcony',
        'sex-in-private-sauna-spa',
      ],
    },
    {
      id: 'places-controlled-unusual-spaces',
      categoryId: 'places-settings',
      en: 'Controlled unusual spaces',
      es: 'Espacios inusuales controlados',
      descriptionEn: "Unusual private or controlled settings, without involving unaware bystanders.",
      descriptionEs: "Entornos privados o controlados poco habituales, sin implicar a terceros ajenos.",
      order: 4,
      practiceIds: [
        'sex-in-changing-room-controlled',
        'sex-in-elevator-after-hours',
        'sex-in-studio-warehouse',
      ],
    },
    {
      id: 'surrealism-impossible-biology-reality',
      categoryId: 'surrealism',
      en: 'Impossible biology & altered reality',
      es: 'Biología imposible y realidad alterada',
      descriptionEn: "Fictional duplication, possession, transformation and impossible biological processes.",
      descriptionEs: "Duplicación, posesión, transformaciones y procesos biológicos imposibles dentro de la ficción.",
      order: 2,
      practiceIds: [
        'clone-duplication-fantasy',
        'possession-fantasy',
        'slime-creature-fantasy',
        'oviposition-fantasy',
        'object-transformation-fantasy',
        'living-symbiote-fantasy',
      ],
    },
    {
      id: 'toys-everyday-objects',
      categoryId: 'sexual-accessories',
      en: 'Everyday & improvised objects',
      es: 'Objetos cotidianos e improvisados',
      descriptionEn: "Everyday objects rather than purpose-made toys, with penetration distinguished by site.",
      descriptionEs: "Objetos cotidianos no diseñados como juguetes sexuales, diferenciando la penetración por zona.",
      order: 3,
      practiceIds: [
        'everyday-object-play',
        'everyday-object-vaginal-penetration',
        'everyday-object-anal-penetration',
      ],
    },
    {
      id: 'fluids-food-edible',
      categoryId: 'fluids',
      en: 'Food & edible play',
      es: 'Alimentos y juego comestible',
      descriptionEn: "Food on the body, offered or consumed, with distinct preferences for penetration involving food.",
      descriptionEs: "Alimentos sobre el cuerpo, ofrecidos o consumidos, y preferencias diferenciadas de penetración con alimentos.",
      order: 5,
      practiceIds: [
        'food-body-play',
        'erotic-feeding',
        'food-from-body',
        'food-vaginal-penetration',
        'food-anal-penetration',
      ],
    },
  ];
}
