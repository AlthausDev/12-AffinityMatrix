import { SemanticRoleDefinition } from '../../../../application/catalogue/semantic-vector-source';

type Weights = SemanticRoleDefinition['weights'];

/** Shared presence, openness, watching and emotional connection are separate coordinates. */
export const GROUP_WEIGHTS: Readonly<Record<string, Weights>> = {
  'couple-plus-guest': { plurality: 0.75, exclusivity: -0.75, reciprocity: 0.5 },
  'threesome-mmf': { plurality: 0.75, exclusivity: -0.75 },
  'threesome-mff': { plurality: 0.75, exclusivity: -0.75 },
  'threesome-mmm': { plurality: 0.75, exclusivity: -0.75 },
  'threesome-fff': { plurality: 0.75, exclusivity: -0.75 },
  foursome: { plurality: 0.75, exclusivity: -0.75 },
  'group-sex': { plurality: 1, exclusivity: -0.75 },
  gangbang: { plurality: 1, exclusivity: -0.75, focus: 0.75, intensity: 0.75 },
  swinging: { plurality: 0.75, exclusivity: -1, reciprocity: 0.5 },
  'soft-swap': { plurality: 0.75, exclusivity: -0.75 },
  'full-swap': { plurality: 0.75, exclusivity: -1 },
  'same-room-sex': { plurality: 0.75, exposure: 0, exclusivity: 0, setting: 0.5 },
  'watching-partner-with-other': { plurality: 0.75, exclusivity: -0.75 },
  'erotic-compersion': { plurality: 0.5, exclusivity: -0.75, exposure: 0, valuation: 0, 'psychological-tension': 0, compersion: 0 },
  'cuckold-dynamic': { plurality: 0.75, exclusivity: -0.75, 'psychological-tension': 0.75 },
  'cuckquean-dynamic': { plurality: 0.75, exclusivity: -0.75, 'psychological-tension': 0.75 },
  'anonymous-group-scene': { familiarity: -1, plurality: 1, exclusivity: -1 },
  'group-oral-focus': { plurality: 1, exclusivity: -0.75, focus: 0.75 },
  'group-worship-focus': { plurality: 1, exclusivity: -0.75, focus: 0.75, valuation: 1 },
  'group-masturbation-circle': { plurality: 1, 'self-exploration': 0.5 },
  'group-shared-toy-play': { plurality: 1, instrumentality: 1, reciprocity: 0.5 },
};

export function refineGroupRole(practiceId: string, roleId: string, weights: Partial<Record<keyof Weights, number>>): void {
  if (practiceId === 'watching-partner-with-other') {
    if (roleId === 'watch') weights.exposure = -1;
    if (roleId === 'be-watched') weights.exposure = 1;
  }
  if (practiceId === 'erotic-compersion') weights.compersion = roleId === 'experience-compersion' ? 1 : 0;
  if (roleId === 'center' && (practiceId === 'group-oral-focus' || practiceId === 'group-worship-focus' || practiceId === 'gangbang')) {
    weights.vulnerability = 0.5;
  }
}
