import { SemanticRoleDefinition, SemanticVectorSource } from '../../../../application/catalogue/semantic-vector-source';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { AFFECTION_SEMANTIC_DEFINITIONS } from './semantic-vectors-affection';
import { explicitContrasts } from './semantic-vector-calibration';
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
import { specialProperties } from './semantic-special-properties';

type Practice = (typeof CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices)[number];
type Role = Practice['roles'][number];
type Dimension = keyof SemanticRoleDefinition['weights'];
type Weights = Partial<Record<Dimension, number>>;

const AFFECTION = new Map(AFFECTION_SEMANTIC_DEFINITIONS.map(entry => [entry.practiceId, entry]));
const PRACTICES = new Map(CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.map(p => [p.id, p]));

const EDITORIAL_BATCHES: readonly Readonly<Record<string, SemanticRoleDefinition['weights']>>[] = [
  Object.fromEntries(AFFECTION_SEMANTIC_DEFINITIONS.map(entry => [entry.practiceId, entry.weights])),
  STYLE_WEIGHTS, APPEARANCE_WEIGHTS, GROUP_WEIGHTS,
  Object.fromEntries(Object.entries(FLUID_EDITORIAL).map(([id, entry]) => [id, entry.weights])),
  VISIBILITY_WEIGHTS, SETTING_WEIGHTS, EQUIPMENT_WEIGHTS, BODY_WEIGHTS,
  MANUAL_WEIGHTS, ORAL_WEIGHTS, PENETRATION_WEIGHTS, POSITION_WEIGHTS,
  POWER_WEIGHTS, ORGASM_WEIGHTS, PSYCHOLOGICAL_WEIGHTS,
  RESTRAINT_WEIGHTS, SENSATION_WEIGHTS, EDGE_WEIGHTS, ROLEPLAY_WEIGHTS, TABOO_WEIGHTS, SURREAL_WEIGHTS,
];

function buildEditorialRegistry(): ReadonlyMap<string, SemanticRoleDefinition['weights']> {
  const registry = new Map<string, SemanticRoleDefinition['weights']>();
  for (const batch of EDITORIAL_BATCHES) {
    for (const [id, weights] of Object.entries(batch)) {
      if (registry.has(id)) throw new Error('Duplicate editorial vector: ' + id);
      if (!PRACTICES.has(id)) throw new Error('Orphan editorial vector: ' + id);
      registry.set(id, weights);
    }
  }
  for (const id of PRACTICES.keys()) {
    if (!registry.has(id)) throw new Error('Missing editorial vector: ' + id);
  }
  return registry;
}

const EDITORIAL_REGISTRY = buildEditorialRegistry();

export function explicitPracticeWeights(practiceId: string): SemanticRoleDefinition['weights'] | undefined {
  return EDITORIAL_REGISTRY.get(practiceId);
}

function deriveWeights(practice: Practice, role: Role): Weights {
  const explicit = explicitPracticeWeights(practice.id);
  if (!explicit) throw new Error('Missing editorial vector: ' + practice.id);
  const weights: Weights = { ...explicit };
  switch (practice.categoryId) {
    case 'groups': refineGroupRole(practice.id, role.id, weights); break;
    case 'fluids': refineFluidRole(practice.id, role.id, weights); break;
    case 'exhibitionism': refineVisibilityRole(practice.id, role.id, weights); break;
    case 'toys':
    case 'sexual-accessories': refineEquipmentRole(practice.id, role.id, weights); break;
    case 'manual-masturbation':
    case 'oral':
    case 'penetration':
    case 'sexual-positions': refinePhysicalRole(practice.id, role.id, weights); break;
    case 'power':
    case 'orgasm-control':
    case 'psychological': refineDynamicRole(practice.id, role.id, role.perspective, weights); break;
    case 'restraint':
    case 'edge': refineRestrictionRole(practice.categoryId, role.perspective, weights); break;
    case 'roleplay': refineFictionRole(practice.categoryId, role.perspective, weights); break;
    case 'affection-intimacy': weights.control = 0; weights.hierarchy = 0; break;
  }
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
  const weights = deriveWeights(practice, role);
  const contrasts = explicitContrasts(practice.id);
  return {
    practiceId: practice.id, roleId: role.id, weights, tags: sharedTags(practice),
    requires: requirements(practice, role), contrasts,
    ...specialProperties(practice.id, practice.categoryId),
  };
}

export const CATALOGUE_V3_SEMANTIC_DEFINITIONS: readonly SemanticRoleDefinition[] =
  CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.flatMap(practice =>
    practice.roles.map(role => definition(practice, role)));

export const CATALOGUE_V3_VECTOR_SOURCE: SemanticVectorSource = {
  getDefinitions: () => CATALOGUE_V3_SEMANTIC_DEFINITIONS,
};
