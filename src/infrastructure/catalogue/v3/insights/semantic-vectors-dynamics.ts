import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
type MutableWeights = Partial<Record<keyof Weights, number>>;
type Perspective = 'active' | 'receptive' | 'neutral';

const authority = (weights: Weights = {}): Weights => ({ hierarchy: 1, ...weights });
const service = (weights: Weights = {}): Weights => authority({ hierarchy: 0.75, ...weights });
const symbol = (weights: Weights = {}): Weights => authority({ belonging: 0.75, symbolism: 1, ...weights });

export const POWER_WEIGHTS: Readonly<Record<string, Weights>> = {
  domination: authority(),
  commands: authority({ structure: 0.75 }),
  rules: authority({ structure: 1 }),
  'permission-dynamic': authority({ structure: 0.75 }),
  protocol: authority({ structure: 1, rituality: 1 }),
  'addressing-with-titles': authority({ symbolism: 0.75, rituality: 0.75 }),
  training: authority({ structure: 1, rituality: 0.5 }),
  discipline: authority({ structure: 0.75, 'psychological-tension': 0.5 }),
  punishment: authority({ structure: 0.5, 'psychological-tension': 0.75 }),
  'reward-system': authority({ structure: 0.75, valuation: 0.75 }),
  'sexual-service': service(),
  'devotional-service': service({ belonging: 1 }),
  'domestic-service': service({ structure: 0.5 }),
  'body-care-service': service({ affectivity: 0.5, intimacy: 0.5, sensuality: 0.5 }),
  'attentive-service': service({ structure: 0.5 }),
  'erotic-presentation-service': service({ aesthetics: 0.75, seduction: 0.5 }),
  'footwear-service': service({ focus: 0.75 }),
  'fetish-gear-service': service({ aesthetics: 0.75, focus: 0.5 }),
  'oral-service': service(),
  'manual-pleasure-service': service(),
  'orgasm-service': service({ purpose: 0.75 }),
  'intimate-grooming-service': service({ intimacy: 0.5, sensuality: 0.5 }),
  'fetish-scent-service': service({ focus: 0.75, sensuality: 0.5 }),
  'toilet-service-fantasy': service({ fantasy: 1, transgression: 0.75, singularity: 0.75 }),
  ownership: symbol({ belonging: 1 }),
  collaring: symbol({ rituality: 0.75 }),
  'leash-control': symbol({ instrumentality: 0.75 }),
  'ownership-token': symbol(),
  'temporary-ownership-marking': symbol({ aesthetics: 0.5 }),
  'assigned-submissive-name': symbol({ expressivity: 0.5 }),
  kneeling: authority({ rituality: 0.75, symbolism: 0.5 }),
  'standing-at-attention': authority({ rituality: 0.75, structure: 0.75 }),
  inspection: authority({ structure: 0.5, focus: 0.5 }),
  'clothing-control': authority({ aesthetics: 0.75 }),
  'speech-control': authority({ restriction: 0.75 }),
  'position-control': authority({ restriction: 0.5 }),
  'financial-control-roleplay': authority({ fantasy: 1, immersion: 0.75 }),
  'brat-dynamic': authority({ play: 0.75, 'psychological-tension': 0.5 }),
};

export const ORGASM_WEIGHTS: Readonly<Record<string, Weights>> = {
  edging: { purpose: -0.75, seduction: 0.75, 'psychological-tension': 0.5 },
  'orgasm-denial': authority({ purpose: -1, restriction: 0.75 }),
  'orgasm-control': authority({ purpose: 0.5, structure: 0.75 }),
  'no-orgasm-sex': { purpose: -1 },
  'ruined-orgasm': { purpose: -0.75, 'psychological-tension': 0.5 },
  'forced-orgasm': authority({ purpose: 0.75, intensity: 0.75 }),
  'multiple-orgasms': { purpose: 1, intensity: 0.5 },
  'simultaneous-orgasm': { purpose: 0.75, reciprocity: 1 },
  'hands-free-orgasm': { purpose: 0.75, 'self-exploration': 0.75 },
  'post-orgasm-stimulation': { purpose: -0.5, intensity: 0.5 },
  overstimulation: { intensity: 1, focus: 0.5 },
  'orgasm-on-command': authority({ purpose: 0.75, structure: 0.75 }),
  'orgasm-permission': authority({ purpose: 0.5, structure: 1 }),
  'orgasm-count-control': authority({ purpose: 0.75, structure: 1 }),
};

const praise = (weights: Weights = {}): Weights => ({ valuation: 1, ...weights });
const negativeValuation = (weights: Weights = {}): Weights => ({ valuation: -1, 'psychological-tension': 0.5, ...weights });

export const PSYCHOLOGICAL_WEIGHTS: Readonly<Record<string, Weights>> = {
  'praise-kink': praise({ affectivity: 0.75, expressivity: 0.75 }),
  'body-worship': praise({ focus: 0.75, sensuality: 0.75 }),
  'foot-worship': praise({ focus: 1, sensuality: 0.5 }),
  'boot-worship': praise({ focus: 1, aesthetics: 0.75 }),
  humiliation: negativeValuation(),
  degradation: negativeValuation({ intensity: 0.75 }),
  'embarrassment-play': negativeValuation({ valuation: -0.5 }),
  'exposure-humiliation': negativeValuation({ exposure: 0.75 }),
  'small-penis-humiliation': negativeValuation({ focus: 0.75 }),
  'breast-size-humiliation': negativeValuation({ focus: 0.75 }),
  'orgasm-humiliation': negativeValuation({ purpose: 0.5 }),
  objectification: { objectification: 1, 'psychological-tension': 0.5 },
  'furniture-roleplay': authority({ objectification: 1, immersion: 1, fantasy: 0.75 }),
  begging: authority({ expressivity: 0.75, 'psychological-tension': 0.75 }),
  'teasing-verbal': { seduction: 1, expressivity: 0.75 },
  'dirty-talk': { expressivity: 1, seduction: 0.5 },
  'name-calling': { expressivity: 0.75, symbolism: 0.5 },
  mocking: negativeValuation({ play: 0.25, expressivity: 0.5 }),
  anticipation: { 'psychological-tension': 1, seduction: 0.75 },
  'fear-play': { 'psychological-tension': 1, intensity: 0.75 },
  'blackmail-roleplay': authority({ fantasy: 1, immersion: 0.75, 'psychological-tension': 1 }),
  'mind-games': { 'psychological-tension': 1, play: 0.5 },
};

/** Direction is attached only to an explicitly identified relational dynamic. */
export function refineDynamicRole(id: string, role: string, perspective: Perspective, weights: MutableWeights): void {
  const sign = perspective === 'active' ? 1 : perspective === 'receptive' ? -1 : 0;
  if (weights.hierarchy && sign) weights.control = sign * weights.hierarchy;
  if (role === 'lead' && weights.hierarchy) weights.initiative = 0.75;
  if (role === 'follow' && weights.hierarchy) weights.initiative = -0.75;

  if (id in POWER_WEIGHTS && /(^|-)service(-fantasy)?$/.test(id)) {
    if (role.startsWith('provide-') || role === 'give') {
      weights.service = 1;
      weights.control = -(weights.hierarchy ?? 0);
    } else if (role.startsWith('receive-') || role === 'receive') {
      weights.service = -1;
      weights.control = weights.hierarchy ?? 0;
    }
  }
  if (id === 'exposure-humiliation' && perspective === 'active') weights.exposure = 0;
  if (id === 'dirty-talk' && perspective === 'receptive') weights.expressivity = 0;
}
