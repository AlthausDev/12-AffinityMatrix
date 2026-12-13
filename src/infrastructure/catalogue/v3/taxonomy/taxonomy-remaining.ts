import { CatalogueSubcategorySeed } from './taxonomy-core';

const subcategory = (
  id: string,
  categoryId: string,
  en: string,
  es: string,
  descriptionEn: string,
  descriptionEs: string,
  order: number,
  practiceIds: readonly string[],
): CatalogueSubcategorySeed => ({ id, categoryId, en, es, descriptionEn, descriptionEs, order, practiceIds });

/** Final six Catalogue V3 categories completing the 0.2 questionnaire taxonomy. */
export const CATALOGUE_V3_REMAINING_SUBCATEGORIES: readonly CatalogueSubcategorySeed[] = [
  subcategory(
    'psychological-praise-worship', 'psychological', 'Praise & worship', 'Elogio y adoración',
    "Words and gestures of appreciation, admiration or symbolic worship.",
    "Palabras y gestos de aprecio, admiración o adoración simbólica.", 0,
    ['praise-kink', 'body-worship', 'foot-worship', 'boot-worship'],
  ),
  subcategory(
    'psychological-humiliation-objectification', 'psychological', 'Humiliation, degradation & objectification', 'Humillación, degradación y cosificación',
    "Agreed symbolic humiliation, degradation or objectification, distinct from real personal worth.",
    "Humillación, degradación o cosificación simbólicas acordadas, sin definir el valor real de nadie.", 1,
    ['humiliation', 'degradation', 'embarrassment-play', 'exposure-humiliation', 'small-penis-humiliation', 'breast-size-humiliation', 'orgasm-humiliation', 'objectification', 'furniture-roleplay'],
  ),
  subcategory(
    'psychological-verbal-teasing-submission', 'psychological', 'Verbal teasing & submission', 'Provocación verbal y sumisión',
    "Language in agreed dynamics: teasing, requests, verbal expression and consensual mockery.",
    "El lenguaje en dinámicas acordadas: provocación, súplicas, expresión verbal y burlas consensuadas.", 2,
    ['begging', 'teasing-verbal', 'dirty-talk', 'name-calling', 'mocking'],
  ),
  subcategory(
    'psychological-anticipation-fear-mindgames', 'psychological', 'Anticipation, fear & mind games', 'Anticipación, miedo y juegos mentales',
    "Anticipation, fictional suspense and controlled uncertainty in agreed psychological play.",
    "Expectación, suspense ficticio e incertidumbre controlada dentro del juego psicológico acordado.", 3,
    ['anticipation', 'fear-play', 'blackmail-roleplay', 'mind-games'],
  ),

  subcategory(
    'sensation-impact', 'sensation', 'Impact play', 'Juego de impacto',
    "Impact sensations involving hands or implements, with separate interests in different forms.",
    "Sensaciones de impacto con las manos o instrumentos, diferenciando las distintas formas.", 0,
    ['spanking', 'slapping-body', 'face-slapping', 'paddling', 'flogging', 'whipping', 'caning', 'cropping', 'belting', 'wooden-spoon-impact'],
  ),
  subcategory(
    'sensation-rough-pressure-pinching', 'sensation', 'Rough touch, pressure & pinching', 'Contacto brusco, presión y pellizcos',
    "Direct physical contact involving pressure, gripping, biting, scratching or pinching.",
    "Contacto físico directo mediante presión, agarres, mordiscos, arañazos o pellizcos.", 1,
    ['rough-grabbing', 'biting', 'scratching', 'pinching', 'hair-pulling', 'nipple-pinching', 'breast-slapping', 'genital-slapping', 'pressure-points', 'clothespins', 'nipple-clamp-sensation'],
  ),
  subcategory(
    'sensation-temperature-electric', 'sensation', 'Temperature & mild electrostimulation', 'Temperatura y electroestimulación suave',
    "Warmth, cold, temperature contrasts and lower-intensity electrical stimulation.",
    "Calor, frío, contrastes de temperatura y electroestimulación de menor intensidad.", 2,
    ['ice-play', 'warm-wax', 'temperature-contrast', 'electrostimulation-mild'],
  ),
  subcategory(
    'sensation-light-sensory-modulation', 'sensation', 'Light touch & sensory modulation', 'Contacto ligero y modulación sensorial',
    "Light touch, tickling, feathers and changes in sensory input, including deprivation or overload.",
    "Contacto ligero, cosquillas, plumas y cambios sensoriales, incluida la privación o sobrecarga.", 3,
    ['tickling', 'feather-sensation', 'sensory-deprivation', 'sensory-overload'],
  ),

  subcategory(
    'fluids-saliva', 'fluids', 'Saliva & spitting', 'Saliva y escupir',
    "Saliva as a distinct theme, including different forms of contact and exchange.",
    "La saliva como temática diferenciada, incluidas distintas formas de contacto e intercambio.", 0,
    ['spitting-on-body', 'spitting-in-mouth', 'saliva-sharing', 'drooling'],
  ),
  subcategory(
    'fluids-semen-oral-external', 'fluids', 'Semen: external & oral', 'Semen: externo y oral',
    "Interests involving semen, distinguished by external contact and oral outcomes.",
    "Intereses relacionados con el semen, diferenciados por contacto externo y variantes orales.", 1,
    ['semen-on-face', 'semen-on-breasts', 'semen-on-buttocks', 'semen-in-mouth', 'swallowing', 'spitting-semen', 'snowballing'],
  ),
  subcategory(
    'fluids-internal-sexual', 'fluids', 'Internal ejaculation & sexual fluids', 'Eyaculación interna y fluidos sexuales',
    'Internal ejaculation, cleanup and female ejaculation or squirting where the sexual fluid itself is a meaningful part of the preference.',
    'Eyaculación interna, limpieza y eyaculación femenina o squirting donde el propio fluido sexual forma una parte significativa de la preferencia.', 2,
    ['creampie-vaginal', 'creampie-anal', 'creampie-cleanup', 'female-ejaculation', 'squirting-on-partner'],
  ),
  subcategory(
    'fluids-urine-blood-scat', 'fluids', 'Urine, blood & scat', 'Orina, sangre y scat',
    'Higher-taboo bodily-fluid and waste themes involving urine, blood or feces, including contact and ingestion variants where present.',
    'Temas corporales más tabú relacionados con orina, sangre o heces, incluidas variantes de contacto e ingestión cuando existen.', 3,
    ['urine-play', 'urine-drinking', 'blood-play', 'blood-on-body', 'blood-drinking', 'scat-on-body', 'scat-in-mouth', 'scat-ingestion'],
  ),
  subcategory(
    'fluids-sweat-substances', 'fluids', 'Sweat & messy substances', 'Sudor y sustancias corporales',
    'Sweat plus food, oil or mud used on the body where texture, coating or deliberate messiness shapes the experience.',
    'Sudor junto con comida, aceite o barro utilizados sobre el cuerpo cuando la textura, el recubrimiento o ensuciarse deliberadamente dan forma a la experiencia.', 4,
    ['sweat-play', 'sweat-licking', 'food-body-play', 'oil-body-play', 'mud-body-play'],
  ),

  subcategory(
    'taboo-social-symbolic', 'taboo-fantasies', 'Social, identity & symbolic taboos', 'Tabúes sociales, de identidad y simbólicos',
    "Fictional adult taboo themes involving social conventions, identity, religion or symbolism.",
    "Temáticas tabú ficticias entre adultos relacionadas con convenciones sociales, identidad, religión o símbolos.", 0,
    ['adult-taboo-fantasy', 'cheating-fantasy', 'adult-ageplay-roleplay', 'caregiver-little-adult-roleplay', 'family-role-taboo-fantasy', 'religious-taboo-fantasy', 'extremist-war-symbolism-fantasy'],
  ),
  subcategory(
    'taboo-control-unawareness-mortality', 'taboo-fantasies', 'Control, unawareness & mortality fantasies', 'Fantasías de control, inconsciencia y mortalidad',
    "Previously agreed adult fiction about apparent absence of permission, unawareness or mortality.",
    "Ficción adulta previamente acordada sobre aparente falta de permiso, inconsciencia o mortalidad.", 1,
    ['consensual-non-consent-roleplay', 'free-use-unaware-roleplay', 'sleep-roleplay', 'public-use-fantasy', 'death-corpse-roleplay'],
  ),

  subcategory(
    'surrealism-transformation-anatomy-scale', 'surrealism', 'Transformation, anatomy & scale', 'Transformación, anatomía y escala',
    "Imagined bodies, impossible anatomy and changes of form or scale, confined to fiction.",
    "Cuerpos imaginados, anatomías imposibles y cambios de forma o escala, dentro de la ficción.", 0,
    ['surreal-fantasy-roleplay', 'futanari-fantasy', 'transformation-fantasy', 'size-change-fantasy', 'extra-anatomy-fantasy'],
  ),
  subcategory(
    'surrealism-creatures-nonhuman', 'surrealism', 'Creatures & non-human fantasy', 'Criaturas y fantasía no humana',
    "Impossible creatures and nonhuman characters in explicitly fictional adult fantasies.",
    "Criaturas imposibles y personajes no humanos en fantasías adultas explícitamente ficticias.", 1,
    ['tentacle-fantasy', 'furry-anthro-fantasy', 'monster-roleplay', 'alien-fantasy', 'vore-fantasy'],
  ),

  subcategory(
    'edge-breath-smothering-water', 'edge', 'Breath, smothering & water fantasies', 'Respiración, asfixia y fantasías con agua',
    "Higher-risk themes involving breath restriction, suffocation or water-related restraint.",
    "Temáticas de mayor riesgo relacionadas con la restricción respiratoria, la asfixia o el agua.", 0,
    ['breath-play', 'choking-fantasy', 'smothering', 'water-bondage-fantasy'],
  ),
  subcategory(
    'edge-puncture-cutting-heat-electric', 'edge', 'Puncture, cutting, marking, heat & electricity', 'Punción, corte, marcas, calor y electricidad',
    "Higher-risk themes involving puncture, cutting, marks, intense heat or electricity.",
    "Temáticas de mayor riesgo relacionadas con punción, cortes, marcas, calor intenso o electricidad.", 1,
    ['needle-play', 'piercing-play', 'cutting-play', 'scarification-fantasy', 'branding-fantasy', 'hot-wax-intense', 'fire-play', 'electrostimulation-intense'],
  ),
  subcategory(
    'edge-intense-genital-breast-pain', 'edge', 'Intense genital & breast pain play', 'Dolor intenso genital y de pecho',
    'High-intensity pain-focused play directed specifically at external genitals, breasts or nipples.',
    'Juego de dolor de alta intensidad dirigido específicamente a genitales externos, pecho o pezones.', 2,
    ['pussy-torture', 'cock-and-ball-torture', 'breast-torture', 'nipple-torture'],
  ),
  subcategory(
    'edge-advanced-restraint', 'edge', 'Advanced restraint & confinement', 'Restricción y confinamiento avanzados',
    "Higher-risk restraint themes involving suspension, inversion, prolonged restraint or confinement.",
    "Restricción de mayor riesgo: suspensión, inversión, inmovilización prolongada o confinamiento.", 3,
    ['suspension-bondage', 'inversion-bondage', 'predicament-bondage', 'long-duration-restraint', 'vacuum-bed', 'vacuum-cube'],
  ),
] as const;
