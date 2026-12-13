import { SemanticRoleDefinition, SemanticVectorSource } from '../../../../application/catalogue/semantic-vector-source';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_PRACTICE_INSIGHTS } from './insights';
import { AFFECTION_SEMANTIC_DEFINITIONS } from './semantic-vectors-affection';
import { refineSemanticWeights, explicitContrasts } from './semantic-vector-calibration';
import { STYLE_WEIGHTS, APPEARANCE_WEIGHTS } from './semantic-vectors-style';
import { GROUP_WEIGHTS, refineGroupRole } from './semantic-vectors-groups';
import { FLUID_EDITORIAL, refineFluidRole } from './semantic-vectors-fluids';
import { VISIBILITY_WEIGHTS, SETTING_WEIGHTS, refineVisibilityRole } from './semantic-vectors-visibility';
import { EQUIPMENT_WEIGHTS, EQUIPMENT_TAGS, refineEquipmentRole } from './semantic-vectors-equipment';
import { BODY_WEIGHTS } from './semantic-vectors-body';
import { MANUAL_WEIGHTS, ORAL_WEIGHTS, PENETRATION_WEIGHTS, POSITION_WEIGHTS, refinePhysicalRole } from './semantic-vectors-physical';
import { POWER_WEIGHTS, ORGASM_WEIGHTS, PSYCHOLOGICAL_WEIGHTS, refineDynamicRole } from './semantic-vectors-dynamics';
import { RESTRAINT_WEIGHTS, SENSATION_WEIGHTS, EDGE_WEIGHTS, refineRestrictionRole } from './semantic-vectors-sensation';
import { ROLEPLAY_WEIGHTS, TABOO_WEIGHTS, SURREAL_WEIGHTS, refineFictionRole } from './semantic-vectors-fiction';

type Practice = (typeof CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices)[number];
type Role = Practice['roles'][number];
type Signals = (typeof CATALOGUE_V3_PRACTICE_INSIGHTS)[number]['signals'];
type Dimension = keyof SemanticRoleDefinition['weights'];
type Weights = Partial<Record<Dimension, number>>;

/** Initial editorial calibration. Legacy strengths seed only corresponding coordinates;
 * explicit practice/role rules refine their meaning. No legacy tag is an analytic result. */
const DIRECT_SIGNALS: Readonly<Partial<Record<keyof Signals, Dimension>>> = {
  connection: 'intimacy', tenderness: 'affectivity', romance: 'affectivity',
  sensuality: 'sensuality', intensity: 'intensity', playfulness: 'play',
  exploration: 'exploration', 'aesthetic-presentation': 'aesthetics',
  'role-immersion': 'immersion', reciprocity: 'reciprocity', physicality: 'physicality',
  'physical-restraint': 'restriction', 'sensory-restriction': 'restriction', 'pain-sensation': 'pain',
  transgression: 'transgression', 'fantasy-imagination': 'fantasy', 'group-social': 'plurality',
  'anatomy-focus': 'focus', 'orgasm-focus': 'purpose', 'recording-media': 'audiovisual',
  'fluid-focus': 'bodily-fluids', 'ownership-symbolism': 'belonging',
};

const AFFECTION = new Map(AFFECTION_SEMANTIC_DEFINITIONS.map(entry => [entry.practiceId, entry]));
const LEGACY = new Map(CATALOGUE_V3_PRACTICE_INSIGHTS.map(entry => [entry.practiceId, entry.signals]));
const PRACTICES = new Map(CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.map(p => [p.id, p]));

function magnitude(weights: Weights, dimension: Dimension, value: number): void {
  if (Math.abs(value) > Math.abs(weights[dimension] ?? 0)) weights[dimension] = value;
}

function roleDirection(role: Role): number {
  return role.perspective === 'active' ? 1 : role.perspective === 'receptive' ? -1 : 0;
}

export function explicitPracticeWeights(practiceId: string): SemanticRoleDefinition['weights'] | undefined {
  return AFFECTION.get(practiceId)?.weights ?? STYLE_WEIGHTS[practiceId] ?? APPEARANCE_WEIGHTS[practiceId] ?? GROUP_WEIGHTS[practiceId] ?? FLUID_EDITORIAL[practiceId]?.weights
    ?? VISIBILITY_WEIGHTS[practiceId] ?? SETTING_WEIGHTS[practiceId] ?? EQUIPMENT_WEIGHTS[practiceId] ?? BODY_WEIGHTS[practiceId]
    ?? MANUAL_WEIGHTS[practiceId] ?? ORAL_WEIGHTS[practiceId] ?? PENETRATION_WEIGHTS[practiceId] ?? POSITION_WEIGHTS[practiceId]
    ?? POWER_WEIGHTS[practiceId] ?? ORGASM_WEIGHTS[practiceId] ?? PSYCHOLOGICAL_WEIGHTS[practiceId]
    ?? RESTRAINT_WEIGHTS[practiceId] ?? SENSATION_WEIGHTS[practiceId] ?? EDGE_WEIGHTS[practiceId]
    ?? ROLEPLAY_WEIGHTS[practiceId] ?? TABOO_WEIGHTS[practiceId] ?? SURREAL_WEIGHTS[practiceId];
}

function deriveWeights(practice: Practice, role: Role, signals: Signals): Weights {
  const explicit = explicitPracticeWeights(practice.id);
  if (explicit) {
    const weights: Weights = { ...explicit };
    if (practice.categoryId === 'groups') refineGroupRole(practice.id, role.id, weights);
    if (practice.categoryId === 'fluids') refineFluidRole(practice.id, role.id, weights);
    if (practice.categoryId === 'exhibitionism') refineVisibilityRole(practice.id, role.id, weights);
    if (practice.categoryId === 'toys' || practice.categoryId === 'sexual-accessories') refineEquipmentRole(practice.id, role.id, weights);
    if (['manual-masturbation', 'oral', 'penetration', 'sexual-positions'].includes(practice.categoryId)) refinePhysicalRole(practice.id, role.id, weights);
    if (['power', 'orgasm-control', 'psychological'].includes(practice.categoryId)) refineDynamicRole(practice.id, role.id, role.perspective, weights);
    refineRestrictionRole(practice.categoryId, role.perspective, weights);
    refineFictionRole(practice.categoryId, role.perspective, weights);
    // Preserve the distinction between an explicitly absent feature and an unknown feature.
    if (practice.categoryId === 'affection-intimacy') { weights.control = 0; weights.hierarchy = 0; }
    return weights;
  }
  const weights: Weights = {};
  const id = practice.id;
  const category = practice.categoryId;
  const direction = roleDirection(role);
  for (const [signal, dimension] of Object.entries(DIRECT_SIGNALS)) {
    if (dimension) magnitude(weights, dimension, signals[signal as keyof Signals] ?? 0);
  }
  const pace = (signals['fast-pace'] ?? 0) - (signals['slow-pace'] ?? 0);
  if (pace) weights.pace = pace;
  const structure = (signals.structure ?? 0) - (signals.spontaneity ?? 0);
  if (structure) weights.structure = structure;
  if (signals.anonymity) weights.familiarity = -signals.anonymity;
  if (signals['non-monogamy']) weights.exclusivity = -signals['non-monogamy'];
  if (signals['power-exchange']) {
    weights.hierarchy = signals['power-exchange'];
    weights.control = direction * signals['power-exchange'];
  }
  if (signals['service-orientation']) weights.service = direction * signals['service-orientation'];
  if (signals['voyeuristic-focus'] || signals['exhibitionistic-focus']) {
    weights.exposure = role.id === 'watch' ? -(signals['voyeuristic-focus'] ?? signals['exhibitionistic-focus'] ?? 0)
      : role.id === 'be-watched' ? (signals['exhibitionistic-focus'] ?? signals['voyeuristic-focus'] ?? 0)
      : (signals['exhibitionistic-focus'] ?? 0) - (signals['voyeuristic-focus'] ?? 0);
  }
  if (signals['ownership-symbolism']) magnitude(weights, 'symbolism', signals['ownership-symbolism']);
  if (category === 'sexual-style') {
    if (/foreplay|teasing/.test(id)) magnitude(weights, 'seduction', 1);
    if (/romantic/.test(id)) magnitude(weights, 'affectivity', 1);
    if (/quiet/.test(id)) weights.expressivity = -1;
    if (/vocal|expressive/.test(id)) weights.expressivity = 1;
    if (/novelty/.test(id)) weights.exploration = 1;
    if (/immersive/.test(id)) weights.immersion = 0.75;
  }
  if (category === 'clothing-appearance') {
    magnitude(weights, 'aesthetics', 0.75);
    if (/cosplay|cross-dressing|body-paint/.test(id)) magnitude(weights, 'transformation', 0.75);
    if (/leather|latex|pvc|lace|silk|satin|boots/.test(id)) magnitude(weights, 'focus', 0.75);
  }
  if (role.id === 'self' || role.id === 'use-on-self' || id === 'solo-masturbation') {
    magnitude(weights, 'self-exploration', 0.75);
  }
  if (category === 'toys' || category === 'sexual-accessories') {
    magnitude(weights, 'instrumentality', 1);
  }
  if (category === 'body-fetishes') magnitude(weights, 'focus', 1);
  if (category === 'groups') {
    magnitude(weights, 'plurality', 0.75);
    magnitude(weights, 'exclusivity', -0.75);
    if (id === 'erotic-compersion') weights.compersion = 1;
    if (/cuckold|cuckquean/.test(id)) magnitude(weights, 'psychological-tension', 0.5);
  }
  if (category === 'places-settings') {
    weights.setting = 1;
    if (/private|secluded|abandoned|after-hours/.test(id)) magnitude(weights, 'privacy', 0.75);
  }
  if (category === 'exhibitionism') {
    if (/record|photo|selfie|media|webcam|video/.test(id)) magnitude(weights, 'audiovisual', 1);
    if (role.id === 'watch') weights.exposure = -1;
    if (role.id === 'be-watched') weights.exposure = 1;
    if (/private/.test(id)) magnitude(weights, 'privacy', 0.75);
  }
  if (/semi-public|sex-club|risk-of-being-seen|public-use/.test(id)) weights.publicity = 0.75;
  if (category === 'power') {
    magnitude(weights, 'hierarchy', 0.75);
    if (direction) magnitude(weights, 'control', direction * 0.75);
    if (/service/.test(id)) weights.service = direction;
    if (/ownership|collaring|leash|submissive-name/.test(id)) {
      magnitude(weights, 'belonging', 0.75);
      magnitude(weights, 'symbolism', 0.75);
    }
    if (/protocol|kneeling|titles|collaring|ritual/.test(id)) magnitude(weights, 'rituality', 0.75);
  }
  if (category === 'restraint') {
    magnitude(weights, 'restriction', 0.75);
    if (role.perspective === 'receptive') magnitude(weights, 'vulnerability', 0.75);
    if (direction) {
      magnitude(weights, 'hierarchy', 0.5);
      magnitude(weights, 'control', direction * 0.5);
    }
  }
  if (category === 'psychological') {
    if (/humiliat|degrad|mock|name-calling|embarrass/.test(id)) weights.valuation = -1;
    if (/praise|worship/.test(id)) weights.valuation = 1;
    if (/objectification|furniture-roleplay/.test(id)) weights.objectification = 1;
    if (/fear|blackmail|mind-games|anticipation/.test(id)) magnitude(weights, 'psychological-tension', 0.75);
    if (/teasing|anticipation/.test(id)) magnitude(weights, 'seduction', 0.75);
  }
  if (category === 'orgasm-control') {
    if (/denial|edging|no-orgasm|ruined/.test(id)) weights.purpose = -0.75;
    if (/permission|command|count-control|denial/.test(id) && direction) {
      magnitude(weights, 'hierarchy', 0.75);
      magnitude(weights, 'control', direction * 0.75);
    }
  }
  if (category === 'roleplay' || category === 'taboo-fantasies' || category === 'surrealism') {
    magnitude(weights, 'fantasy', 0.75);
    magnitude(weights, 'immersion', 0.75);
    if (/ritual/.test(id)) magnitude(weights, 'rituality', 1);
  }
  if (category === 'surrealism') {
    weights.unreality = 1;
    magnitude(weights, 'singularity', 0.75);
    if (/transform|size-change|extra-anatomy|duplication|clone|possession|symbiote/.test(id)) {
      magnitude(weights, 'transformation', 0.75);
    }
  }
  if (category === 'taboo-fantasies') {
    magnitude(weights, 'transgression', 0.75);
    magnitude(weights, 'singularity', 0.75);
  }
  if (category === 'fluids') {
    if (/semen|swallowing|creampie|snowballing|saliva|spitting|drooling|ejaculation|squirt|urine|blood|scat|sweat|sexual-fluids/.test(id)) {
      weights['bodily-fluids'] = 1;
    }
    if (/food|feeding/.test(id)) weights.food = 1;
    if (/^(swallowing|urine-drinking|blood-drinking|scat-ingestion|erotic-feeding|food-from-body|sexual-fluids-in-food-drink)$/.test(id)) {
      weights.consumption = 1;
    }
    if (/urine|blood|scat/.test(id)) magnitude(weights, 'singularity', 0.75);
    if (/scat|urine/.test(id)) magnitude(weights, 'sensory-inversion', 0.75);
    if (/oil|mud/.test(id)) magnitude(weights, 'focus', 0.5);
  }
  if (category === 'edge') {
    magnitude(weights, 'singularity', 0.75);
    magnitude(weights, 'intensity', 0.75);
    if (role.perspective === 'receptive') magnitude(weights, 'vulnerability', 0.75);
  }
  refineSemanticWeights(practice, role, weights);
  // Familiarity or plural participation are distinct from a need for a private dyad.
  // Optional or fictional circumstances do not establish an opposite preference.
  if (weights.control) magnitude(weights, 'hierarchy', Math.abs(weights.control));
  return weights;
}

function sharedTags(practice: Practice): readonly string[] {
  const id = practice.id;
  const explicitFluid = FLUID_EDITORIAL[id];
  if (explicitFluid) return explicitFluid.tags;
  const tags = new Set([...(AFFECTION.get(id)?.tags ?? []), ...(EQUIPMENT_TAGS[id] ?? [])]);
  const groups: readonly [RegExp, string][] = [
    [/semen|swallowing|creampie|snowballing/, 'semen'],
    [/sexual-fluids-in-food-drink/, 'sexual-fluids'],
    [/food|feeding/, 'food'], [/saliva|spitting|drooling/, 'saliva'],
    [/urine/, 'urine'], [/blood/, 'blood'], [/scat/, 'scat'], [/sweat/, 'sweat'],
    [/nippl/, 'nipples'], [/breast|chest/, 'chest'], [/foot|feet|toe|boot/, 'feet'],
    [/hair/, 'hair'], [/mouth|oral|kissing|making-out/, 'mouth'],
    [/latex/, 'latex'], [/leather/, 'leather'], [/rope|shibari/, 'rope'],
    [/collar|choker/, 'collar'], [/orgasm|edging/, 'orgasm'], [/photo|record|webcam|video/, 'media'],
  ];
  for (const [pattern, tag] of groups) if (pattern.test(id)) tags.add(tag);
  return [...tags];
}

/** Only actual specializations, not similar items or activities which merely share a subject. */
const REQUIRED_GENERAL_PRACTICES: Readonly<Record<string, string>> = {
  'wand-vibrator': 'vibrator',
  'bullet-vibrator': 'vibrator',
  'rabbit-vibrator': 'vibrator',
  'wearable-vibrator': 'vibrator',
  'special-material-dildo': 'dildo',
  'fantasy-shaped-dildo': 'dildo',
  'vibrating-anal-plug': 'anal-plug',
  'butt-plug-tail': 'anal-plug',
  'vibrating-cock-ring': 'cock-ring',
};

function requirements(practice: Practice, role: Role): NonNullable<SemanticRoleDefinition['requires']> {
  const prerequisiteId = REQUIRED_GENERAL_PRACTICES[practice.id];
  if (!prerequisiteId) return [];
  const prerequisite = PRACTICES.get(prerequisiteId);
  const target = prerequisite?.roles.find(candidate => candidate.id === role.id
    && candidate.perspective === role.perspective
    && JSON.stringify(candidate.contextAxes ?? []) === JSON.stringify(role.contextAxes ?? []));
  return target ? [{ practiceId: prerequisiteId, roleId: target.id, scope: 'same' }] : [];
}

function definition(practice: Practice, role: Role): SemanticRoleDefinition {
  const signals = LEGACY.get(practice.id) ?? {};
  const weights = deriveWeights(practice, role, signals);
  const contrasts = explicitContrasts(practice.id);
  return {
    practiceId: practice.id, roleId: role.id, weights, tags: sharedTags(practice),
    requires: requirements(practice, role), contrasts,
    ...(practice.categoryId === 'edge' ? { extremity: 0.75 } : {}),
    ...(signals['edge-risk'] !== undefined ? { risk: signals['edge-risk'] } : {}),
  };
}

export const CATALOGUE_V3_SEMANTIC_DEFINITIONS: readonly SemanticRoleDefinition[] =
  CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.flatMap(practice =>
    practice.roles.map(role => definition(practice, role)));

export const CATALOGUE_V3_VECTOR_SOURCE: SemanticVectorSource = {
  getDefinitions: () => CATALOGUE_V3_SEMANTIC_DEFINITIONS,
};
