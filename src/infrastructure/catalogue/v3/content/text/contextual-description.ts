import { PRACTICE_DESCRIPTION_OVERRIDES } from './practice-description-overrides';
import { describeCataloguePractice } from './practice-description';
import { CatalogueCategorySeed, CataloguePracticeSeed } from '../catalogue-seed';

/**
 * Materializes category-aware descriptions before the final content pass. Explicit definitions and
 * glossary entries always win; only otherwise-obvious labels use these contextual sentences.
 */
export function materializeContextualDescriptions(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => ({
    ...category,
    practices: category.practices.map((practice) => materializePractice(practice, category.id)),
  }));
}

function materializePractice(seed: CataloguePracticeSeed, categoryId: string): CataloguePracticeSeed {
  if (seed.descriptionEn || seed.descriptionEs || PRACTICE_DESCRIPTION_OVERRIDES[seed.id]) {
    return {
      ...seed,
      descriptionEn: describeCataloguePractice(seed, 'en'),
      descriptionEs: describeCataloguePractice(seed, 'es'),
    };
  }

  return {
    ...seed,
    descriptionEn: contextualEnglish(seed, categoryId),
    descriptionEs: contextualSpanish(seed, categoryId),
  };
}

function contextualSpanish(seed: CataloguePracticeSeed, categoryId: string): string {
  const label = `«${seed.es}»`;
  switch (categoryId) {
    case 'affection-intimacy':
      return `${label} forma parte de las distintas maneras de compartir cercanía y afecto.`;
    case 'sexual-style':
      return `${label} se refiere al ritmo, momento, tono o ambiente del encuentro, no a una técnica específica.`;
    case 'clothing-appearance':
      return `${label} se valora por su estilo y apariencia, tanto al llevarlo como al verlo en la otra persona.`;
    case 'manual-masturbation':
      return `${label} se refiere a una modalidad de estimulación manual o masturbación, individual o compartida.`;
    case 'oral':
      return `${label} es una modalidad de estimulación oral.`;
    case 'penetration':
      return `${label} se valora como modalidad de penetración, según la zona, profundidad o intensidad correspondiente.`;
    case 'toys':
      return `${label} se valora según quién utiliza el juguete y las zonas corporales compatibles.`;
    case 'orgasm-control':
      return `${label} se refiere al momento, intensidad o control del orgasmo.`;
    case 'body-fetishes':
      return `Atracción por ${label.toLocaleLowerCase('es')} de la otra persona.`;
    case 'groups':
      return `${label} se refiere a una dinámica o composición con más de dos personas.`;
    case 'roleplay':
      return `${label} es una premisa de ficción para un roleplay entre adultos.`;
    case 'exhibitionism':
      return `${label} se refiere a una forma de observación, visibilidad o registro acordado.`;
    case 'places-settings':
      return `${label} se valora por el lugar o ambiente del encuentro.`;
    case 'power':
      return `${label} se refiere a una dinámica acordada de autoridad, servicio o control.`;
    case 'restraint':
      return `${label} se refiere a una modalidad de restricción física o de movimiento.`;
    case 'psychological':
      return `${label} se refiere a un componente psicológico, verbal o emocional de una dinámica acordada.`;
    case 'sensation':
      return `${label} se valora por la sensación física que representa: textura, presión, temperatura u otro estímulo.`;
    case 'fluids':
      return `${label} se refiere al interés por una sustancia o fluido en el contexto de la práctica.`;
    case 'edge':
      return `${label} es una temática de mayor intensidad o riesgo; el interés no determina los límites ni la tolerancia reales.`;
    default:
      return describeCataloguePractice(seed, 'es');
  }
}

function contextualEnglish(seed: CataloguePracticeSeed, categoryId: string): string {
  const label = `“${seed.en}”`;
  switch (categoryId) {
    case 'affection-intimacy':
      return `${label} is one way of sharing physical or affectionate closeness.`;
    case 'sexual-style':
      return `${label} concerns the pace, timing, mood or setting of an encounter, rather than a particular technique.`;
    case 'clothing-appearance':
      return `${label} is rated for its style and appearance, whether worn yourself or by the other person.`;
    case 'manual-masturbation':
      return `${label} concerns manual stimulation or masturbation, individually or together.`;
    case 'oral':
      return `${label} is a form of oral stimulation.`;
    case 'penetration':
      return `${label} is rated as a form of penetration, with its relevant site, depth or intensity.`;
    case 'toys':
      return `${label} is rated by who uses the toy and the compatible body sites.`;
    case 'orgasm-control':
      return `${label} concerns the timing, intensity or control of orgasm.`;
    case 'body-fetishes':
      return `Attraction to ${label.toLocaleLowerCase('en')} in the other person.`;
    case 'groups':
      return `${label} concerns a composition or dynamic involving more than two people.`;
    case 'roleplay':
      return `${label} is a fictional premise for adult roleplay.`;
    case 'exhibitionism':
      return `${label} concerns a form of agreed observation, visibility or recording.`;
    case 'places-settings':
      return `${label} is rated for the place or atmosphere of the encounter.`;
    case 'power':
      return `${label} concerns an agreed dynamic of authority, service or control.`;
    case 'restraint':
      return `${label} concerns a form of physical or movement restriction.`;
    case 'psychological':
      return `${label} concerns a psychological, verbal or emotional element of an agreed dynamic.`;
    case 'sensation':
      return `${label} is rated for the physical sensation it represents: texture, pressure, temperature or another stimulus.`;
    case 'fluids':
      return `${label} concerns interest in a substance or fluid in the context of the practice.`;
    case 'edge':
      return `${label} is a higher-intensity or higher-risk theme; interest does not establish real boundaries or tolerance.`;
    default:
      return describeCataloguePractice(seed, 'en');
  }
}
