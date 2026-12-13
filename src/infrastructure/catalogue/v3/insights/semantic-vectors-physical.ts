import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];
type MutableWeights = Partial<Record<keyof Weights, number>>;

/** Physical contact, intensity and intimacy are independent from authority. */
const physical = (weights: Weights = {}): Weights => ({ physicality: 0.75, ...weights });
const contact = (weights: Weights = {}): Weights => ({ physicality: 0.5, ...weights });

export const MANUAL_WEIGHTS: Readonly<Record<string, Weights>> = {
  'solo-masturbation': contact({ 'self-exploration': 1, privacy: 0.5 }),
  'hands-free-masturbation': contact({ 'self-exploration': 1, exploration: 0.5 }),
  'masturbating-together': contact({ 'self-exploration': 0.5, reciprocity: 0.75 }),
  'watch-partner-masturbate': {},
  'mutual-handjobs': contact({ reciprocity: 1 }),
  'guided-touch': contact({ sensuality: 0.75, reciprocity: 0.5 }),
  'touching-over-clothes': contact({ sensuality: 0.75, seduction: 0.75, aesthetics: 0.25 }),
  'touching-under-clothes': contact({ sensuality: 0.75, seduction: 0.5 }),
  handjob: contact(),
  'vulva-hand-stimulation': contact(),
  'clitoral-stimulation': contact({ focus: 0.75 }),
  'fingering-vaginal': contact(),
  'fingering-anal': contact({ focus: 0.5 }),
  'breast-stimulation-by-hand': contact({ focus: 0.75, sensuality: 0.5 }),
  'nipple-stimulation-by-hand': contact({ focus: 0.75, sensuality: 0.5 }),
  'perineum-massage': contact({ focus: 0.75, sensuality: 0.5 }),
  'prostate-massage-manual': contact({ focus: 1 }),
};

export const ORAL_WEIGHTS: Readonly<Record<string, Weights>> = {
  cunnilingus: contact({ sensuality: 0.5 }),
  fellatio: contact({ sensuality: 0.5 }),
  'deep-throat': physical({ intensity: 0.75 }),
  'oral-teasing': contact({ seduction: 1, sensuality: 0.75, purpose: -0.5 }),
  'oral-anal': contact({ focus: 0.75, singularity: 0.5 }),
  'oral-nipples': contact({ focus: 0.75, sensuality: 0.75 }),
  'oral-breasts': contact({ focus: 0.75, sensuality: 0.75 }),
  'oral-fingers': contact({ focus: 0.75, sensuality: 0.5 }),
  'oral-toes': contact({ focus: 0.75, sensuality: 0.5 }),
};

export const PENETRATION_WEIGHTS: Readonly<Record<string, Weights>> = {
  'vaginal-penetration': physical(),
  'anal-penetration': physical(),
  'shallow-penetration': physical({ intensity: 0.25, sensuality: 0.5 }),
  'deep-penetration': physical({ intensity: 0.75 }),
  'slow-penetration': physical({ pace: -1, sensuality: 0.75 }),
  'rough-penetration': physical({ intensity: 1 }),
  'double-vaginal-penetration': physical({ intensity: 0.75, singularity: 0.75 }),
  'double-anal-penetration': physical({ intensity: 0.75, singularity: 0.75 }),
  'simultaneous-vaginal-anal-penetration': physical({ intensity: 0.75, singularity: 0.75 }),
  'simultaneous-vaginal-oral-penetration': physical({ intensity: 0.75, singularity: 0.75 }),
  'simultaneous-anal-oral-penetration': physical({ intensity: 0.75, singularity: 0.75 }),
  'simultaneous-vaginal-anal-oral-penetration': physical({ intensity: 1, singularity: 1 }),
  'fisting-vaginal': physical({ intensity: 1, singularity: 0.75 }),
  'fisting-anal': physical({ intensity: 1, singularity: 0.75 }),
  'prostate-penetration': physical({ focus: 1 }),
  'cervix-contact': physical({ focus: 1 }),
};

export const POSITION_WEIGHTS: Readonly<Record<string, Weights>> = {
  missionary: physical({ intimacy: 0.5 }),
  'side-by-side-face-to-face': contact({ intimacy: 0.75, sensuality: 0.5 }),
  'kneeling-face-to-face': physical({ intimacy: 0.5 }),
  'seated-penetration': physical({ intimacy: 0.5 }),
  'lotus-position': contact({ intimacy: 0.75, sensuality: 0.75, pace: -0.5 }),
  cowgirl: physical(),
  'reverse-cowgirl': physical(),
  'doggy-style': physical(),
  'prone-rear-entry': physical(),
  'spooning-penetration': contact({ sensuality: 0.75, intimacy: 0.75, pace: -0.5 }),
  'legs-on-shoulders': physical({ intensity: 0.5 }),
  'butterfly-position': physical(),
  't-position': physical({ singularity: 0.25 }),
  'standing-penetration': physical({ physicality: 1 }),
  'against-wall': physical({ physicality: 1 }),
  'standing-carry': physical({ physicality: 1, intensity: 0.5 }),
  'wheelbarrow-position': physical({ physicality: 1, singularity: 0.5 }),
  'bridge-position': physical({ physicality: 1, singularity: 0.5 }),
  'sixty-nine': contact({ reciprocity: 1 }),
  'face-sitting': physical(),
  'oral-kneeling-standing-position': contact(),
  'oral-lying-between-legs-position': contact(),
  'oral-side-lying-position': contact({ pace: -0.25 }),
  'oral-edge-position': contact(),
  'coital-alignment-position': contact({ focus: 0.75, reciprocity: 0.5 }),
  'standing-rear-entry-position': physical({ physicality: 1 }),
  'mating-press-position': physical({ intensity: 0.75 }),
  'piledriver-position': physical({ physicality: 1, intensity: 0.75, singularity: 0.5 }),
};

export function refinePhysicalRole(id: string, role: string, weights: MutableWeights): void {
  if (id === 'watch-partner-masturbate') {
    if (role === 'watch') weights.exposure = -1;
    if (role === 'be-watched') { weights.exposure = 1; weights['self-exploration'] = 0.5; }
  }
  if (role === 'self' || role === 'use-on-self') {
    weights['self-exploration'] = Math.max(weights['self-exploration'] ?? 0, 0.5);
  }
  // Body positioning and physical agency are not evidence of hierarchy.
}
