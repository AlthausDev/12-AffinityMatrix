import { CatalogueSubcategorySeed } from './taxonomy-core';

/** Final grouping edits after the last 0.2 content walkthrough. */
export function applyCatalogueTaxonomyClosingPass(
  subcategories: readonly CatalogueSubcategorySeed[],
): readonly CatalogueSubcategorySeed[] {
  return subcategories.map((subcategory) => {
    switch (subcategory.id) {
      case 'groups-watching-relationship-dynamics':
        return {
          ...subcategory,
          en: 'Partner-with-others & relationship framing',
          es: 'Pareja con terceros y marco relacional',
          descriptionEn: "Watching a partner with someone else, compersion and cuckold or cuckquean frameworks.",
          descriptionEs: "Observar a la pareja con terceros, compersión y marcos relacionales cuckold o cuckquean.",
          practiceIds: ['watching-partner-with-other', 'erotic-compersion', 'cuckold-dynamic', 'cuckquean-dynamic'],
        };
      case 'exhibitionism-watching-visibility':
        return {
          ...subcategory,
          descriptionEn: 'Watching and being seen, from openly observed moments to unannounced watching that was explicitly agreed beforehand.',
          descriptionEs: 'Mirar y ser visto, desde momentos de observación abierta hasta observación sin aviso expresamente acordada de antemano.',
          practiceIds: [
            'voyeurism',
            'preagreed-unannounced-watching',
            'watching-undressing',
            'watched-masturbation',
            'private-striptease',
            'mirrors',
            'lights-on',
            'risk-of-being-seen',
          ],
        };
      case 'places-away-secluded':
        return {
          ...subcategory,
          en: 'Away from home, secluded & atmospheric',
          es: 'Fuera de casa, apartados y con atmósfera',
          descriptionEn: "A change of scenery: private or secluded settings, landscapes and distinctive atmospheres.",
          descriptionEs: "Un cambio de escenario: lugares privados o apartados, paisajes y atmósferas particulares.",
          practiceIds: [
            'sex-in-car',
            'sex-in-hotel',
            'sex-in-office-after-hours',
            'sex-in-abandoned-place',
            'sex-outdoors-private',
            'sex-on-secluded-beach',
            'sex-while-camping',
          ],
        };
      case 'power-service':
        return {
          ...subcategory,
          en: 'Service, care & erotic attendance',
          es: 'Servicio, cuidado y atención erótica',
          descriptionEn: 'Distinct service roles: sexual pleasure, domestic tasks, personal care, attentive waiting, erotic presentation and fetish-oriented scene support.',
          descriptionEs: 'Roles de servicio diferenciados: placer sexual, tareas domésticas, cuidado personal, atención, presentación erótica y apoyo fetichista a la escena.',
          practiceIds: [
            'sexual-service',
            'domestic-service',
            'body-care-service',
            'attentive-service',
            'erotic-presentation-service',
            'footwear-service',
            'fetish-gear-service',
          ],
        };
      case 'restraint-furniture-confinement':
        return {
          ...subcategory,
          en: 'BDSM furniture, stocks & confinement',
          es: 'Mobiliario BDSM, cepos y confinamiento',
          descriptionEn: "Fixed furniture that restricts posture or access, including benches, stocks and cages.",
          descriptionEs: "Mobiliario fijo que limita la postura o el acceso, como bancos, cepos y jaulas.",
          practiceIds: [
            'st-andrews-cross-restraint',
            'bondage-bench-restraint',
            'bondage-chair-restraint',
            'stocks-restraint',
            'cage-confinement',
          ],
        };
      case 'fluids-semen-cleanup':
        return {
          ...subcategory,
          descriptionEn: "Semen cleanup, distinguishing manual, oral after external or internal ejaculation, and other forms.",
          descriptionEs: "Limpieza del semen: manual, oral tras eyaculación externa o interna y otras formas diferenciadas.",
          practiceIds: [
            'semen-cleanup-manual',
            'semen-cleanup-oral-external',
            'semen-cleanup-oral-creampie',
            'semen-cleanup-other',
          ],
        };
      default:
        return subcategory;
    }
  });
}
