import { CATALOGUE_V3_CONTENT } from '../content/catalogue-content';
import { cataloguePresentation } from '../catalogue-presentation';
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
