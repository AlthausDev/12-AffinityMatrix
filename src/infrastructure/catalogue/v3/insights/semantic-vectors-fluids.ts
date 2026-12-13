import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
interface EditorialEntry { readonly weights: Weights; readonly tags: readonly string[]; }
const entry = (tags: readonly string[], weights: Weights): EditorialEntry => ({ tags, weights });
const bodily = (tags: readonly string[], weights: Weights = {}): EditorialEntry =>
  entry(tags, { 'bodily-fluids': 1, ...weights });
const semen = (tags: readonly string[], weights: Weights = {}): EditorialEntry =>
  bodily(['semen', 'sexual-fluids', ...tags], weights);

/** Subject and action are independent: contact does not imply ingestion.
 * Catalogue metadata describes an interest, not a way of carrying out an activity. */
export const FLUID_EDITORIAL: Readonly<Record<string, EditorialEntry>> = {
  'spitting-on-body': bodily(['saliva', 'contact'], { sensuality: 0.25, transgression: 0.25 }),
  'spitting-in-mouth': bodily(['saliva', 'mouth', 'contact'], { transgression: 0.5 }),
  'saliva-sharing': bodily(['saliva', 'mouth'], { reciprocity: 0.75, sensuality: 0.5 }),
  drooling: bodily(['saliva'], { focus: 0.75 }),
  'semen-on-face': semen(['face', 'contact'], { focus: 0.75 }),
  'semen-on-breasts': semen(['chest', 'contact'], { focus: 0.75 }),
  'semen-on-buttocks': semen(['buttocks', 'contact'], { focus: 0.75 }),
  'semen-on-other-body': semen(['contact'], { focus: 0.5 }),
  'semen-in-mouth': semen(['mouth', 'contact']),
  swallowing: semen(['mouth', 'ingestion'], { consumption: 1 }),
  'spitting-semen': semen(['mouth', 'contact']),
  snowballing: semen(['mouth'], { reciprocity: 0.75, singularity: 0.5 }),
  'creampie-vaginal': semen(['internal', 'vaginal'], { focus: 0.5 }),
  'creampie-anal': semen(['internal', 'anal'], { focus: 0.5 }),
  'semen-cleanup-manual': semen(['cleanup', 'contact']),
  'semen-cleanup-oral-external': semen(['cleanup', 'mouth', 'contact']),
  'semen-cleanup-oral-creampie': semen(['cleanup', 'mouth', 'internal']),
  'semen-cleanup-other': semen(['cleanup']),
  'female-ejaculation': bodily(['sexual-fluids', 'female-ejaculation'], { focus: 0.5 }),
  'squirting-on-partner': bodily(['sexual-fluids', 'female-ejaculation', 'contact'], { focus: 0.75 }),
  'urine-play': bodily(['urine', 'contact'], { transgression: 0.75, singularity: 0.75, 'sensory-inversion': 0.5 }),
  'urine-drinking': bodily(['urine', 'ingestion'], { consumption: 1, transgression: 1, singularity: 0.75, 'sensory-inversion': 0.75 }),
  'blood-play': bodily(['blood'], { transgression: 0.75, singularity: 0.75 }),
  'blood-on-body': bodily(['blood', 'contact'], { transgression: 0.75, singularity: 0.75 }),
  'blood-drinking': bodily(['blood', 'ingestion'], { consumption: 1, transgression: 1, singularity: 1 }),
  'scat-on-body': bodily(['scat', 'contact'], { transgression: 1, singularity: 1, 'sensory-inversion': 0.75 }),
  'scat-in-mouth': bodily(['scat', 'mouth', 'contact'], { transgression: 1, singularity: 1, 'sensory-inversion': 0.75 }),
  'scat-ingestion': bodily(['scat', 'ingestion'], { consumption: 1, transgression: 1, singularity: 1, 'sensory-inversion': 1 }),
  'sweat-play': bodily(['sweat', 'contact'], { sensuality: 0.5, focus: 0.75 }),
  'sweat-licking': bodily(['sweat', 'mouth', 'contact'], { focus: 0.75, sensuality: 0.5 }),
  'food-body-play': entry(['food', 'contact'], { food: 1, sensuality: 0.75, play: 0.5, consumption: 0 }),
  'erotic-feeding': entry(['food', 'ingestion'], { food: 1, consumption: 1, sensuality: 0.5 }),
  'food-from-body': entry(['food', 'ingestion', 'contact'], { food: 1, consumption: 1, sensuality: 0.75 }),
  'sexual-fluids-in-food-drink': bodily(['sexual-fluids', 'food', 'ingestion'], { food: 1, consumption: 1 }),
  'food-vaginal-penetration': entry(['food', 'vaginal'], { food: 1, instrumentality: 0.75, singularity: 0.75, consumption: 0 }),
  'food-anal-penetration': entry(['food', 'anal'], { food: 1, instrumentality: 0.75, singularity: 0.75, consumption: 0 }),
  'oil-body-play': entry(['oil', 'contact'], { sensuality: 0.75, focus: 0.5 }),
  'mud-body-play': entry(['mud', 'contact'], { sensuality: 0.5, focus: 0.75, singularity: 0.5 }),
};

/** Consumption here is the subject's own action. Offering a substance remains a
 * separate role, including when a counterpart consumes it. */
export function refineFluidRole(practiceId: string, roleId: string, weights: Partial<Record<keyof Weights, number>>): void {
  if (weights.consumption !== 1) return;
  const ownConsumerRole: Readonly<Record<string, string>> = {
    swallowing: 'self-state',
    'urine-drinking': 'self-state',
    'blood-drinking': 'give',
    'scat-ingestion': 'give',
    'food-from-body': 'give',
    'erotic-feeding': 'receive',
    'sexual-fluids-in-food-drink': 'receive',
  };
  if (practiceId === 'sexual-fluids-in-food-drink' && roleId === 'self') return;
  if (roleId !== ownConsumerRole[practiceId]) weights.consumption = 0;
}
