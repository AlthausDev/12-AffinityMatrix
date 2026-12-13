import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
type MutableWeights = Partial<Record<keyof Weights, number>>;

const equipment = (weights: Weights = {}): Weights => ({ instrumentality: 1, ...weights });

/** Equipment interest does not imply a power dynamic. */
export const EQUIPMENT_WEIGHTS: Readonly<Record<string, Weights>> = {
  vibrator: equipment({ sensuality: 0.5 }),
  'wand-vibrator': equipment({ intensity: 0.75 }),
  'bullet-vibrator': equipment({ focus: 0.75 }),
  'rabbit-vibrator': equipment({ focus: 0.5 }),
  'wearable-vibrator': equipment({ setting: 0.5 }),
  'remote-control-toy': equipment({ 'psychological-tension': 0.5 }),
  dildo: equipment(),
  'special-material-dildo': equipment({ focus: 0.75, sensuality: 0.5 }),
  'fantasy-shaped-dildo': equipment({ aesthetics: 0.75, singularity: 0.75, fantasy: 0.5 }),
  'double-ended-dildo': equipment({ reciprocity: 0.5 }),
  'anal-plug': equipment({ focus: 0.75 }),
  'vibrating-anal-plug': equipment({ focus: 0.75, sensuality: 0.5 }),
  'anal-beads': equipment({ focus: 0.75 }),
  'prostate-massager': equipment({ focus: 1 }),
  'butt-plug-tail': equipment({ aesthetics: 0.75, symbolism: 0.5, immersion: 0.5 }),
  'strap-on': equipment({ transformation: 0.5 }),
  'strapless-strap-on': equipment({ transformation: 0.5, reciprocity: 0.5 }),
  'vacuum-cup-toys': equipment({ 'self-exploration': 0.75, structure: 0.5 }),
  'penis-sleeve': equipment({ focus: 0.75, transformation: 0.5 }),
  'cock-ring': equipment({ focus: 0.75 }),
  'vibrating-cock-ring': equipment({ focus: 0.75, sensuality: 0.5 }),
  'masturbator-sleeve': equipment({ focus: 0.75 }),
  'automatic-masturbator': equipment({ focus: 0.75 }),
  'penis-pump': equipment({ focus: 0.75 }),
  'clitoral-suction-toy': equipment({ focus: 1 }),
  'kegel-balls': equipment({ focus: 0.75 }),
  'nipple-suction-cups': equipment({ focus: 1 }),
  pinwheel: equipment({ sensuality: 0.5, focus: 0.5 }),
  'sex-machine': equipment({ intensity: 0.5 }),
  'sex-swing': equipment({ setting: 0.75 }),
  'positioning-pillow': equipment({ setting: 0.5 }),
  'everyday-object-play': equipment({ singularity: 0.75, exploration: 0.5 }),
  'everyday-object-vaginal-penetration': equipment({ singularity: 0.75, focus: 0.5 }),
  'everyday-object-anal-penetration': equipment({ singularity: 0.75, focus: 0.5 }),
  'chastity-device': equipment({ restriction: 1, purpose: -0.75 }),
};

export function refineEquipmentRole(id: string, role: string, weights: MutableWeights): void {
  if (role === 'use-on-self' || role === 'self') {
    weights['self-exploration'] = Math.max(weights['self-exploration'] ?? 0, 0.5);
    // Shared use and solo use are different contexts.
    if (id === 'double-ended-dildo') weights.reciprocity = 0;
  }
  if (id === 'chastity-device') {
    if (role === 'wear-chastity') { weights.control = -0.75; weights.hierarchy = 0.75; }
    if (role === 'control-chastity') { weights.control = 0.75; weights.hierarchy = 0.75; }
  }
  if (id === 'remote-control-toy') {
    if (role === 'use-on-partner') { weights.control = 0.75; weights.hierarchy = 0.75; }
    if (role === 'partner-uses-on-me') { weights.control = -0.75; weights.hierarchy = 0.75; }
  }
}

export const EQUIPMENT_TAGS: Readonly<Record<string, readonly string[]>> = {
  vibrator: ['vibration'], 'wand-vibrator': ['vibration'], 'bullet-vibrator': ['vibration'],
  'rabbit-vibrator': ['vibration'], 'wearable-vibrator': ['vibration'],
  dildo: ['dildo'], 'special-material-dildo': ['dildo', 'material'],
  'fantasy-shaped-dildo': ['dildo', 'fantasy-shape'], 'double-ended-dildo': ['dildo'],
  'anal-plug': ['anal-plug'], 'vibrating-anal-plug': ['anal-plug', 'vibration'],
  'butt-plug-tail': ['anal-plug', 'tail'], 'cock-ring': ['ring'],
  'vibrating-cock-ring': ['ring', 'vibration'],
  'everyday-object-play': ['everyday-object'], 'everyday-object-vaginal-penetration': ['everyday-object'],
  'everyday-object-anal-penetration': ['everyday-object'],
};
