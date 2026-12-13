import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
type MutableWeights = Partial<Record<keyof Weights, number>>;
type Perspective = 'active' | 'receptive' | 'neutral';

const restraint = (weights: Weights = {}): Weights => ({ restriction: 0.75, instrumentality: 0.75, ...weights });
const sensory = (weights: Weights = {}): Weights => ({ sensuality: 0.75, ...weights });
const impact = (weights: Weights = {}): Weights => ({ physicality: 0.75, intensity: 0.75, pain: 0.75, ...weights });

export const RESTRAINT_WEIGHTS: Readonly<Record<string, Weights>> = {
  bondage: restraint({ restriction: 1, instrumentality: 0.5 }),
  'rope-bondage': restraint({ structure: 0.5, aesthetics: 0.5 }),
  shibari: restraint({ structure: 0.75, aesthetics: 1, symbolism: 0.25 }),
  'wrist-cuffs': restraint(),
  'ankle-cuffs': restraint(),
  handcuffs: restraint(),
  'thumb-cuffs': restraint({ focus: 0.75 }),
  'leather-restraints': restraint({ aesthetics: 0.75 }),
  'velcro-restraints': restraint(),
  'tape-restraint': restraint(),
  'chain-restraint': restraint({ aesthetics: 0.5 }),
  'bed-restraints': restraint({ setting: 0.5 }),
  'under-bed-restraints': restraint({ setting: 0.5 }),
  'spreader-bar': restraint({ physicality: 0.5 }),
  hogtie: restraint({ restriction: 1, physicality: 0.5 }),
  frogtie: restraint({ restriction: 1, physicality: 0.5 }),
  'box-tie': restraint({ restriction: 1, structure: 0.75 }),
  'chest-harness-bondage': restraint({ aesthetics: 0.75, focus: 0.5 }),
  'full-body-bondage': restraint({ restriction: 1, structure: 0.75 }),
  mummification: restraint({ restriction: 1, singularity: 0.75 }),
  straightjacket: restraint({ restriction: 1, singularity: 0.5 }),
  'bondage-mitts': restraint({ focus: 0.5 }),
  blindfold: restraint({ 'psychological-tension': 0.5, sensuality: 0.5 }),
  'earplugs-sensory-deprivation': restraint({ 'psychological-tension': 0.5 }),
  hood: restraint({ 'psychological-tension': 0.5, aesthetics: 0.5 }),
  'hand-over-mouth': restraint({ instrumentality: 0, physicality: 0.5 }),
  gag: restraint(),
  'ball-gag': restraint({ focus: 0.5 }),
  'bit-gag': restraint({ aesthetics: 0.5 }),
  'ring-gag': restraint({ focus: 0.5 }),
  'rope-gag': restraint({ aesthetics: 0.5 }),
  'st-andrews-cross-restraint': restraint({ setting: 0.75, restriction: 1 }),
  'bondage-bench-restraint': restraint({ setting: 0.75 }),
  'bondage-chair-restraint': restraint({ setting: 0.75 }),
  'stocks-restraint': restraint({ setting: 0.75, restriction: 1 }),
  'cage-confinement': restraint({ setting: 0.75, restriction: 1, 'psychological-tension': 0.5 }),
};

export const SENSATION_WEIGHTS: Readonly<Record<string, Weights>> = {
  'feather-sensation': sensory({ instrumentality: 0.5 }),
  tickling: sensory({ play: 0.75 }),
  'sensory-deprivation': { restriction: 0.75, 'psychological-tension': 0.75 },
  'sensory-overload': { intensity: 1, 'psychological-tension': 0.5 },
  'ice-play': sensory({ intensity: 0.5, focus: 0.5 }),
  'temperature-contrast': sensory({ intensity: 0.5, exploration: 0.5 }),
  'warm-wax': sensory({ intensity: 0.5, instrumentality: 0.75 }),
  'electrostimulation-mild': { intensity: 0.5, instrumentality: 1, focus: 0.75 },
  'rough-grabbing': impact({ pain: 0.25 }),
  scratching: impact({ pain: 0.5 }),
  biting: impact({ pain: 0.5 }),
  pinching: impact({ pain: 0.5, focus: 0.75 }),
  'hair-pulling': impact({ pain: 0.5, focus: 0.75 }),
  'pressure-points': sensory({ intensity: 0.5, focus: 1 }),
  'nipple-pinching': impact({ pain: 0.5, focus: 1 }),
  clothespins: impact({ instrumentality: 0.75, focus: 0.75 }),
  'nipple-clamp-sensation': impact({ instrumentality: 1, focus: 1 }),
  'breast-slapping': impact({ focus: 1 }),
  'genital-slapping': impact({ focus: 1 }),
  spanking: impact(),
  'wooden-spoon-impact': impact({ instrumentality: 1 }),
  'slapping-body': impact(),
  paddling: impact({ instrumentality: 1 }),
  flogging: impact({ instrumentality: 1 }),
  cropping: impact({ instrumentality: 1 }),
  belting: impact({ instrumentality: 1 }),
  'face-slapping': impact({ focus: 0.75 }),
  whipping: impact({ instrumentality: 1, intensity: 1 }),
  caning: impact({ instrumentality: 1, intensity: 1 }),
};

/** Catalogue classification only. No risk score authorizes any activity. */
export const EDGE_WEIGHTS: Readonly<Record<string, Weights>> = {
  'breath-play': { restriction: 1, intensity: 1 },
  'choking-fantasy': { fantasy: 1, restriction: 0.75 },
  smothering: { restriction: 1, intensity: 1 },
  'water-bondage-fantasy': { fantasy: 1, restriction: 1 },
  'needle-play': { pain: 1, intensity: 1, instrumentality: 0.75 },
  'piercing-play': { pain: 1, intensity: 1, instrumentality: 0.75 },
  'cutting-play': { pain: 1, intensity: 1 },
  'scarification-fantasy': { fantasy: 1, symbolism: 0.75 },
  'branding-fantasy': { fantasy: 1, symbolism: 0.75 },
  'hot-wax-intense': { intensity: 1, pain: 0.75, instrumentality: 0.75 },
  'fire-play': { intensity: 1, instrumentality: 0.75 },
  'electrostimulation-intense': { intensity: 1, pain: 0.75, instrumentality: 1 },
  'pussy-torture': { intensity: 1, pain: 1, focus: 1 },
  'vaginal-torture': { intensity: 1, pain: 1, focus: 1 },
  'cock-and-ball-torture': { intensity: 1, pain: 1, focus: 1 },
  'urethral-torture': { intensity: 1, pain: 1, focus: 1 },
  'breast-torture': { intensity: 1, pain: 1, focus: 1 },
  'nipple-torture': { intensity: 1, pain: 1, focus: 1 },
  'suspension-bondage': { restriction: 1, physicality: 0.75, instrumentality: 1 },
  'inversion-bondage': { restriction: 1, physicality: 0.75, instrumentality: 1 },
  'predicament-bondage': { restriction: 1, 'psychological-tension': 0.75 },
  'long-duration-restraint': { restriction: 1, structure: 0.75 },
  'vacuum-bed': { restriction: 1, instrumentality: 1 },
  'vacuum-cube': { restriction: 1, instrumentality: 1 },
  'ordeal-scene': { intensity: 1, 'psychological-tension': 1 },
  'extreme-helplessness-fantasy': { fantasy: 1, restriction: 1, 'psychological-tension': 0.75 },
};

export function refineRestrictionRole(category: string, perspective: Perspective, weights: MutableWeights): void {
  if (category !== 'restraint' && category !== 'edge') return;
  if (perspective === 'receptive') weights.vulnerability = category === 'edge' ? 0.75 : 0.5;
  if (category === 'restraint' && perspective !== 'neutral') {
    weights.hierarchy = 0.5;
    weights.control = perspective === 'active' ? 0.5 : -0.5;
  }
}
