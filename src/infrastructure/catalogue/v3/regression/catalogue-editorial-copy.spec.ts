import { CATALOGUE_V3_CONTENT } from '../content/catalogue-content';
import { cataloguePresentation } from '../catalogue-presentation';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { PRACTICE_DESCRIPTION_OVERRIDES } from '../content/text/practice-description-overrides';
import { CATALOGUE_V3_SUBCATEGORIES } from '../taxonomy/taxonomy';

describe('0.4.6 catalogue editorial copy', () => {
  it('keeps complete concise bilingual category descriptions and unique identities', () => {
    expect(new Set(CATALOGUE_V3_CONTENT.map(category => category.id)).size).toBe(CATALOGUE_V3_CONTENT.length);
    expect(CATALOGUE_V3_CONTENT.flatMap(category => category.practices)).toHaveLength(510);
    for (const category of CATALOGUE_V3_CONTENT) {
      for (const copy of [category.descriptionEs, category.descriptionEn]) {
        expect(copy.trim().length, category.id).toBeGreaterThan(15);
        expect(copy.length, category.id).toBeLessThanOrEqual(95);
      }
    }
    expect(cataloguePresentation.getCategoryText('affection-intimacy')?.description.es).toBe("Una caricia, una sonrisa compartida, un beso: la calidez de sentirse cerca.");
    expect(cataloguePresentation.getCategoryText('sexual-style')?.description.es).toBe("Cada encuentro tiene su pulso: ritmo, ambiente, estilo y contexto de la relación.");
    expect(CATALOGUE_V3_SUBCATEGORIES.find(entry => entry.id === 'affectionate-contact')?.descriptionEs).toBe("Un beso, una caricia, una mano entrelazada: pequeños gestos que acercan.");
  });
});

describe('subcategory editorial coverage', () => {
  it('keeps every active subcategory distinct and concise in both locales', () => {
    const expected = ["affectionate-contact","anal-body-oral-stimulation","body-face-hair-head","body-genitals-pubic","body-hair-scent-sweat","body-limbs-abdomen-buttocks","body-torso-build-stature","body-underwear-worn","clothing-nudity","double-penetration-fisting","edge-advanced-restraint","edge-breath-smothering-water","edge-intense-genital-breast-pain","edge-ordeal-helplessness","edge-puncture-cutting-heat-electric","exhibitionism-image-digital","exhibitionism-watching-visibility","fetish-materials-accessories","fluids-food-edible","fluids-internal-sexual","fluids-saliva","fluids-semen-cleanup","fluids-semen-oral-external","fluids-sweat-substances","fluids-urine-blood-scat","genital-oral-sex","groups-larger-scenes","groups-shared-focus-activities","groups-swinging-exchange","groups-trios-small","groups-watching-relationship-dynamics","lingerie-intimate-styling","looks-roles-expression","manual-genital-anal-stimulation","masturbation-modes","orgasm-altered-overstimulation","orgasm-delay-denial","orgasm-patterns-shared","orgasm-protocol-goals","other-erogenous-manual-stimulation","penetration-depth-pace-intensity","penetration-types-targets","places-away-secluded","places-controlled-unusual-spaces","places-home-everyday","places-social-sexual-venues","places-water-private-atmosphere","positions-face-to-face-close","positions-on-top-rear","positions-oral","positions-support-angles-physical","power-authority-control","power-ownership-symbols","power-protocol-training-discipline","power-service","psychological-anticipation-fear-mindgames","psychological-humiliation-objectification","psychological-praise-worship","psychological-verbal-teasing-submission","restraint-body-positioning","restraint-cuffs-materials","restraint-furniture-confinement","restraint-gags-mouth","restraint-rope-foundations","restraint-sensory-access","roleplay-captivity-control-interrogation","roleplay-everyday-encounters","roleplay-fictional-archetypes","roleplay-pet-primal","roleplay-professions-status-authority","sensation-impact","sensation-light-sensory-modulation","sensation-rough-pressure-pinching","sensation-temperature-electric","sexual-accessories-chastity","sexual-rhythm-timing","sexual-style-planning-expression","sexual-style-relational-context","sexual-tone-atmosphere","shared-intimacy","simultaneous-multi-site-penetration","surrealism-creatures-nonhuman","surrealism-impossible-biology-reality","surrealism-transformation-anatomy-scale","taboo-control-unawareness-mortality","taboo-social-symbolic","touch-guidance","toys-anal-prostate","toys-dildos-penetrative","toys-everyday-objects","toys-machines-furniture-positioning","toys-penis-masturbators","toys-strap-ons","toys-suction-pelvic-sensation","toys-vibrators-remote"];
    expect(CATALOGUE_V3_SUBCATEGORIES.map(entry => entry.id).sort()).toEqual(expected);
    for (const locale of ['es', 'en'] as const) {
      const descriptions = CATALOGUE_V3_SUBCATEGORIES.map(entry => locale === 'es' ? entry.descriptionEs : entry.descriptionEn);
      expect(new Set(descriptions).size).toBe(descriptions.length);
      expect(descriptions.every(copy => copy.trim().length >= 15 && copy.length <= 180)).toBe(true);
      for (const entry of CATALOGUE_V3_SUBCATEGORIES) {
        const projected = cataloguePresentation.getSubcategories(entry.categoryId).find(group => group.id === entry.id);
        expect(projected?.description[locale]).toBe(locale === 'es' ? entry.descriptionEs : entry.descriptionEn);
      }
    }
  });
});

describe('individual descriptions for formerly generic practices', () => {
  it('projects the authored bilingual copy for every revised setting and sensation', () => {
    const expected = {
  "sex-in-car": [
    "A parked car in a private, lawful setting, considered for the enclosed space and change of scenery rather than the activity itself.",
    "Un coche estacionado en un entorno privado y permitido. Se valora el espacio cerrado y el cambio de escenario, no la práctica en sí."
  ],
  "sex-in-kitchen": [
    "The kitchen as a setting for intimacy, distinct from other familiar rooms at home.",
    "La cocina como escenario de intimidad: un rincón cotidiano distinto de otros espacios del hogar."
  ],
  "sex-on-sofa": [
    "A sofa as a setting for intimacy, with its familiar surroundings and particular seating arrangements.",
    "El sofá como escenario de intimidad, por la familiaridad del lugar y las posibilidades que ofrece su disposición."
  ],
  "sex-on-floor": [
    "The floor as the setting for an intimate encounter, distinct from a bed, sofa or other raised surface.",
    "El suelo como escenario de un encuentro íntimo, distinto de la cama, el sofá u otras superficies elevadas."
  ],
  "sex-in-hotel": [
    "A private hotel room as an intimate setting, away from familiar surroundings and everyday routines.",
    "Una habitación de hotel privada, lejos de los espacios familiares y las rutinas de cada día."
  ],
  "sex-outdoors-private": [
    "An outdoor setting with assured privacy, where the natural surroundings form part of the preference without involving bystanders.",
    "Un entorno al aire libre con privacidad garantizada, donde se valora el escenario natural sin implicar a terceros ajenos."
  ],
  "sex-club": [
    "An adult venue specifically intended for sexual encounters, where participation, observation and access depend on individual consent and venue rules.",
    "Local para adultos destinado a encuentros sexuales, donde participar u observar depende del consentimiento individual y las normas del recinto."
  ],
  "spanking": [
    "Hand-delivered impact directed at the buttocks. This preference concerns that form of impact rather than other body areas or implements.",
    "Impacto con la mano centrado en los glúteos. Se distingue de los golpes en otras zonas del cuerpo y del uso de instrumentos."
  ],
  "slapping-body": [
    "Slaps directed at the body, distinguished from face-specific and other separately rated impacts.",
    "Bofetadas dirigidas al cuerpo, diferenciadas de las que se centran en la cara y de otros impactos valorados aparte."
  ],
  "face-slapping": [
    "Impact directed at the face. This is a separate preference and does not establish tolerance or safety.",
    "Impacto dirigido a la cara, valorado de forma independiente. El interés no determina la tolerancia ni la seguridad."
  ],
  "whipping": [
    "Impact involving a whip, distinct from the paddle, cane, crop and multi-tailed flogger.",
    "Impacto asociado a un látigo, distinto de la pala, la vara, la fusta y el flogger de varias tiras."
  ],
  "belting": [
    "Impact involving a belt rather than purpose-made impact equipment. Interest does not establish acceptable intensity.",
    "Impacto asociado a un cinturón, en lugar de un instrumento específico. El interés no determina la intensidad aceptable."
  ],
  "wooden-spoon-impact": [
    "Impact involving a wooden spoon as a separate equipment preference, rather than a purpose-made paddle.",
    "Impacto asociado a una cuchara de madera, como preferencia diferenciada del uso de una pala específica."
  ],
  "biting": [
    "Physical contact involving the teeth. The preference concerns biting itself, not a particular degree of force or injury.",
    "Contacto físico en el que intervienen los dientes. Se valora el mordisco en sí, no un grado determinado de fuerza o lesión."
  ],
  "scratching": [
    "Contact involving fingernails against the skin, distinct from other forms of pressure or impact.",
    "Contacto de las uñas con la piel, diferenciado de otras formas de presión o impacto."
  ],
  "pinching": [
    "Localised squeezing pressure on the skin, distinct from implements or body-area-specific preferences.",
    "Presión localizada sobre la piel mediante un pellizco, distinta del uso de instrumentos o de las preferencias por zonas concretas."
  ],
  "hair-pulling": [
    "Physical contact involving traction on the hair. It is separate from affectionate hair stroking.",
    "Contacto físico que implica tirar del pelo. Se distingue de las caricias afectuosas en el cabello."
  ],
  "nipple-pinching": [
    "Pinching pressure focused on the nipples, distinct from general touch and the use of purpose-made clamps.",
    "Presión de pellizco centrada en los pezones, diferenciada del contacto general y del uso de pinzas específicas."
  ],
  "genital-slapping": [
    "Impact focused on the genitals. This is distinct from other body impact preferences and carries particular risk of injury.",
    "Impacto centrado en los genitales, distinto de los golpes en otras zonas y con un riesgo particular de lesión."
  ],
  "breast-slapping": [
    "Impact focused on breast tissue, rated separately from general body impact. Interest does not indicate tolerance.",
    "Impacto centrado en el tejido mamario, valorado aparte de los golpes en el cuerpo. El interés no indica tolerancia."
  ],
  "ice-play": [
    "Cold sensation associated with ice, distinct from general temperature contrast and from heat-related themes.",
    "Sensación de frío asociada al hielo, diferenciada del contraste de temperatura y de las temáticas relacionadas con el calor."
  ],
  "temperature-contrast": [
    "The difference between warm and cool sensations, rather than either temperature alone. It does not specify a safe temperature.",
    "El contraste entre sensaciones cálidas y frías, en lugar de una sola temperatura. No determina una temperatura segura."
  ],
  "tickling": [
    "Light contact associated with the tickling response. The interest in giving and receiving is considered separately.",
    "Contacto ligero asociado a la respuesta de las cosquillas. Hacerlas y recibirlas son preferencias distintas."
  ],
  "feather-sensation": [
    "The light tactile sensation of feathers, distinct from pressure, impact and other kinds of touch.",
    "El contacto ligero de las plumas, una sensación táctil distinta de la presión, el impacto y otras formas de contacto."
  ],
  "rough-grabbing": [
    "Firm gripping as a form of physical contact, distinguished from gentler touch and other kinds of pressure.",
    "Agarres firmes como modalidad de contacto físico, diferenciados de las caricias suaves y otras formas de presión."
  ],
  "nipple-clamp-sensation": [
    "Localised pressure associated with purpose-made nipple clamps, distinct from manual pinching or ordinary clothespins.",
    "Presión localizada asociada a pinzas específicas para pezones, distinta del pellizco manual o de las pinzas de tender."
  ]
} as const;
    for (const [id, [en, es]] of Object.entries(expected)) {
      const entry = cataloguePresentation.getPracticeText(id);
      expect(entry, id).toBeDefined();
      expect(entry?.description.en, id).toBe(en);
      expect(entry?.description.es, id).toBe(es);
    }
  });
});


describe('body-focus editorial copy', () => {
  it('projects specific bilingual descriptions for every revised physical or sensory focus', () => {
    const ids = ["feet","toes","hands","fingers","legs","thighs","buttocks","nipples","penis","vulva","testicles","pubic-hair","body-hair","armpits","neck","ears","lips","tongue","hair","bellies","navel","body-scent","sweat","underwear","worn-underwear"];
    const category = CATALOGUE_V3_CONTENT.find(entry => entry.id === 'body-fetishes')!;
    expect(category.practices).toHaveLength(27);
    for (const id of ids) {
      expect(category.practices.some(practice => practice.id === id), id).toBe(true);
      const entry = cataloguePresentation.getPracticeText(id);
      expect(entry?.description.en, id).toBe(PRACTICE_DESCRIPTION_OVERRIDES[id].en);
      expect(entry?.description.es, id).toBe(PRACTICE_DESCRIPTION_OVERRIDES[id].es);
    }
  });
});

describe('relationship-neutral practice wording', () => {
  it('does not assume an established relationship for ordinary affectionate practices', () => {
    const kissing = cataloguePresentation.getPracticeText('kissing')!;
    expect(kissing.roleLabels?.['give']?.es).toBe('Besar');
    expect(kissing.roleLabels?.['give']?.en).toBe('Kiss');
    expect(cataloguePresentation.getPracticeText('making-out')?.roleLabels?.['participate']?.es).toBe('Besarse intensamente');
    expect(cataloguePresentation.getPracticeText('hair-stroking')?.roleLabels?.['give']?.es).toBe('Acariciar el pelo');
    expect(cataloguePresentation.getPracticeText('face-caressing')?.roleLabels?.['give']?.es).toBe('Acariciar el rostro');
    for (const id of ['kissing', 'making-out', 'hair-stroking', 'face-caressing', 'holding-hands']) {
      const entry = cataloguePresentation.getPracticeText(id)!;
      expect(entry.description.es, id).not.toMatch(/\\b(?:mi|tu|la) pareja\\b/i);
      expect(entry.description.en, id).not.toMatch(/\\b(?:my|your|a|the) partner\\b/i);
    }
  });

  it('retains the established relationship when it defines the concept', () => {
    expect(cataloguePresentation.getPracticeText('couple-plus-guest')?.description.es).toContain('pareja');
    expect(cataloguePresentation.getPracticeText('erotic-compersion')?.description.es).toContain('pareja');
  });
});


describe('catalogue-wide possessive relationship wording', () => {
  it('keeps relationship status out of the wording of all 510 practices and their roles', () => {
    const forbidden = /\\b(?:mi pareja|my partner)\\b/i;
    const issues: string[] = [];
    const check = (id: string, value: string) => {
      if (forbidden.test(value)) issues.push(id + ': ' + value);
    };
    let count = 0;
    for (const category of CATALOGUE_V3_CONTENT) {
      const categoryText = cataloguePresentation.getCategoryText(category.id)!;
      for (const locale of ['es', 'en'] as const) {
        check(category.id, categoryText.label[locale]);
        check(category.id, categoryText.description[locale]);
        for (const group of cataloguePresentation.getSubcategories(category.id)) {
          check(group.id, group.label[locale]);
          check(group.id, group.description[locale]);
        }
      }
      for (const practice of category.practices) {
        count++;
        const projected = cataloguePresentation.getPracticeText(practice.id)!;
        for (const locale of ['es', 'en'] as const) {
          check(practice.id, projected.label[locale]);
          check(practice.id, projected.description[locale]);
          for (const role of Object.values(projected.roleLabels ?? {})) {
            if (role) check(practice.id, role[locale]);
          }
        }
      }
    }
    for (const practice of CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices) {
      for (const role of practice.roles) check(practice.id + ':' + role.id, role.label);
    }
    expect(count).toBe(510);
    expect(issues).toEqual([]);
  });
});
