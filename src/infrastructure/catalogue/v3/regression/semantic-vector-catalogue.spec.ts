import { SEMANTIC_DIMENSIONS, createSemanticVector } from '../../../../domain/catalogue/models/semantic-vector';
import { createProfile } from '../../../../domain/profile/models/profile';
import { createAnswerKey } from '../../../../domain/profile/models/profile-answer';
import { SemanticAnalysisService } from '../../../../application/profile/analysis/semantic-analysis-service';
import { projectVectorTag, compareVectorInteraction, VectorProfileAnalysis } from '../../../../application/profile/analysis/vector-profile-analysis';
import { StaticCatalogueProvider } from '../../static-catalogue.provider';
import { CURRENT_CATALOGUE_SNAPSHOT } from '../catalogue';
import { CATALOGUE_V3_SEMANTIC_DEFINITIONS, CATALOGUE_V3_VECTOR_SOURCE, explicitPracticeWeights } from '../insights/semantic-vectors';

describe('complete vector catalogue and live analysis', () => {
  it('replaces legacy signals for the explicitly calibrated categories', () => {
    const practices = CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices;
    const reviewed = practices.filter(p => explicitPracticeWeights(p.id) !== undefined);
    expect(practices.filter(p => !explicitPracticeWeights(p.id)).map(p => p.id)).toEqual([]);
    expect(reviewed.length).toBe(practices.length);
    expect(reviewed).toHaveLength(510);
    for (const practice of practices.filter(p => p.categoryId === 'affection-intimacy' || p.categoryId === 'sexual-style')) {
      expect(explicitPracticeWeights(practice.id), practice.id).toBeDefined();
    }
    const defs = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    expect(defs.find(d => d.practiceId === 'planned-sex')?.weights).toEqual({ structure: 1 });
    expect(defs.find(d => d.practiceId === 'spontaneous-sex')?.weights).toEqual({ structure: -1 });
    expect(defs.find(d => d.practiceId === 'collars-fashion')?.weights.hierarchy).toBeUndefined();
    expect(defs.find(d => d.practiceId === 'same-room-sex')?.weights.exclusivity).toBe(0);
    console.log('SEMANTIC_EDITORIAL_COVERAGE ' + JSON.stringify({
      reviewed: reviewed.length, pending: practices.filter(p => !explicitPracticeWeights(p.id)).map(p => p.id),
    }));
  });
  it('distinguishes ingestion, contact and combined food without inventing substance identity', () => {
    const defs = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    const contact = defs.find(d => d.practiceId === 'semen-in-mouth' && d.roleId === 'receive');
    const ingestion = defs.find(d => d.practiceId === 'swallowing' && d.roleId === 'self-state');
    const combined = defs.find(d => d.practiceId === 'sexual-fluids-in-food-drink' && d.roleId === 'receive');
    const providing = defs.find(d => d.practiceId === 'sexual-fluids-in-food-drink' && d.roleId === 'give');
    expect(contact?.weights.consumption ?? 0).toBe(0);
    expect(ingestion?.weights.consumption).toBe(1);
    expect(defs.find(d => d.practiceId === 'swallowing' && d.roleId === 'partner-state')?.weights.consumption).toBe(0);
    expect(combined?.weights).toMatchObject({ consumption: 1, food: 1, 'bodily-fluids': 1 });
    expect(providing?.weights.consumption).toBe(0);
    expect(combined?.tags).toContain('sexual-fluids');
    expect(combined?.tags).not.toContain('semen');
    expect(combined?.requires).toEqual([]);
    const blank = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00Z' });
    const analysis = new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE);
    const prepared = analysis.prepare(CURRENT_CATALOGUE_SNAPSHOT, blank);
    const direct = prepared.questions.find(q => q.practiceId === 'swallowing' && q.roleId === 'self-state');
    const food = prepared.questions.find(q => q.practiceId === 'sexual-fluids-in-food-drink' && q.roleId === 'receive');
    if (!direct || !food) throw new Error('Missing ingestion questions');
    const profile = { ...blank, answers: {
      [direct.key]: { practiceId: direct.practiceId, roleId: direct.roleId,
        ...(direct.scope ? { scope: direct.scope } : {}), preference: 'not-interested' as const },
      [food.key]: { practiceId: food.practiceId, roleId: food.roleId,
        ...(food.scope ? { scope: food.scope } : {}), preference: 'favorite' as const },
    } };
    const result = analysis.prepare(CURRENT_CATALOGUE_SNAPSHOT, profile);
    const comparison = compareVectorInteraction(projectVectorTag(result, 'sexual-fluids'),
      { dimension: 'consumption' }, { dimension: 'food' });
    expect(comparison.combined.score).toBe(100);
    expect(comparison.leftOnly.score).toBe(0);
    // Generic combined fluid preference does not identify a particular substance.
    expect(result.evidence.find(e => e.question.key === direct.key)?.effectivePreference).toBe('not-interested');
  });

  it('resolves a real catalogue specialization only in its matching answer scope', () => {
    const analysis = new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE);
    const blank = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00Z',
      metadata: { sex: 'female', orientation: 'bisexual' } });
    const initial = analysis.prepare(CURRENT_CATALOGUE_SNAPSHOT, blank);
    const variant = initial.questions.find(q => q.practiceId === 'wand-vibrator' && q.roleId === 'use-on-self'
      && q.scope?.targetSite === 'external-genitals');
    const general = initial.questions.find(q => q.practiceId === 'vibrator' && q.roleId === 'use-on-self'
      && q.scope?.targetSite === 'external-genitals');
    const other = initial.questions.find(q => q.practiceId === 'vibrator' && q.roleId === 'use-on-self'
      && q.scope?.targetSite === 'vaginal');
    if (!variant || !general || !other) throw new Error('Missing specialization test rows');
    expect(variant.requires).toContain(general.key);
    const known = new Set(initial.questions.map(q => q.key));
    expect(initial.questions.every(q => (q.requires ?? []).every(key => known.has(key)))).toBe(true);
    const profile = { ...blank, answers: {
      [variant.key]: { practiceId: variant.practiceId, roleId: variant.roleId, ...(variant.scope ? { scope: variant.scope } : {}), preference: 'favorite' as const },
      [general.key]: { practiceId: general.practiceId, roleId: general.roleId, ...(general.scope ? { scope: general.scope } : {}), preference: 'not-interested' as const },
      [other.key]: { practiceId: other.practiceId, roleId: other.roleId, ...(other.scope ? { scope: other.scope } : {}), preference: 'not-interested' as const },
    } };
    const result = analysis.prepare(CURRENT_CATALOGUE_SNAPSHOT, profile);
    expect(result.evidence.find(e => e.question.key === general.key)?.effectivePreference).toBe('depends');
    expect(result.evidence.find(e => e.question.key === other.key)?.effectivePreference).toBe('not-interested');
    expect(profile.answers[general.key]?.preference).toBe('not-interested');
  });

  it('separates observation, privacy, equipment and body focus', () => {
    const defs = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    expect(defs.find(d => d.practiceId === 'voyeurism' && d.roleId === 'watch')?.weights.exposure).toBe(-1);
    expect(defs.find(d => d.practiceId === 'voyeurism' && d.roleId === 'be-watched')?.weights.exposure).toBe(1);
    expect(defs.find(d => d.practiceId === 'private-recording')?.weights).toEqual({ audiovisual: 1, privacy: 1 });
    expect(defs.find(d => d.practiceId === 'vibrator' && d.roleId === 'use-on-self')?.weights)
      .toMatchObject({ instrumentality: 1, 'self-exploration': 0.5 });
    expect(defs.find(d => d.practiceId === 'vibrator' && d.roleId === 'use-on-partner')?.weights.control).toBeUndefined();
    expect(defs.find(d => d.practiceId === 'feet')?.weights).toEqual({ focus: 1 });
    expect(defs.find(d => d.practiceId === 'sex-in-hotel')?.weights.publicity).toBeUndefined();
  });

  it('does not equate physical activity with authority', () => {
    const defs = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    for (const id of ['missionary', 'cowgirl', 'doggy-style', 'fellatio', 'handjob']) {
      const roles = defs.filter(d => d.practiceId === id);
      expect(roles.length, id).toBeGreaterThan(0);
      expect(roles.every(d => !d.weights.control && !d.weights.hierarchy), id).toBe(true);
    }
    expect(defs.find(d => d.practiceId === 'slow-penetration')?.weights.pace).toBe(-1);
    expect(defs.find(d => d.practiceId === 'sixty-nine')?.weights.reciprocity).toBe(1);
    expect(defs.find(d => d.practiceId === 'solo-masturbation')?.weights['self-exploration']).toBe(1);
  });

  it('separates deliberate service, positive valuation and hierarchical control', () => {
    const defs = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    expect(defs.find(d => d.practiceId === 'domination' && d.roleId === 'dominant')?.weights.control).toBe(1);
    expect(defs.find(d => d.practiceId === 'domination' && d.roleId === 'submissive')?.weights.control).toBe(-1);
    expect(defs.find(d => d.practiceId === 'sexual-service' && d.roleId === 'provide-sexual-service')?.weights)
      .toMatchObject({ service: 1, control: -0.75 });
    expect(defs.find(d => d.practiceId === 'sexual-service' && d.roleId === 'receive-sexual-service')?.weights)
      .toMatchObject({ service: -1, control: 0.75 });
    const services = CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices.filter(p =>
      p.categoryId === 'power' && /(^|-)service(-fantasy)?$/.test(p.id));
    expect(services).toHaveLength(14);
    for (const practice of services) {
      const roles = defs.filter(d => d.practiceId === practice.id);
      expect(roles.some(d => d.weights.service === 1 && (d.weights.control ?? 0) < 0), practice.id).toBe(true);
      expect(roles.some(d => d.weights.service === -1 && (d.weights.control ?? 0) > 0), practice.id).toBe(true);
    }
    expect(defs.find(d => d.practiceId === 'praise-kink')?.weights).toMatchObject({ valuation: 1, affectivity: 0.75 });
    expect(defs.find(d => d.practiceId === 'multiple-orgasms')?.weights.control).toBeUndefined();
  });

  it('keeps fiction, restraint, sensation and special catalogue properties separate', () => {
    const defs = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    expect(defs.find(d => d.practiceId === 'shibari')?.weights).toMatchObject({ restriction: 0.75, aesthetics: 1 });
    expect(defs.find(d => d.practiceId === 'tickling')?.weights.control).toBeUndefined();
    expect(defs.find(d => d.practiceId === 'transformation-fantasy')?.weights)
      .toMatchObject({ fantasy: 1, unreality: 1, transformation: 1 });
    expect(defs.find(d => d.practiceId === 'surreal-fantasy-roleplay')?.weights.physicality).toBeUndefined();
    expect(defs.find(d => d.practiceId === 'breath-play')?.extremity).toBeDefined();
  });

  it('distinguishes service, authority, initiative and compersion by actual role', () => {
    const definitions = CATALOGUE_V3_SEMANTIC_DEFINITIONS;
    const provider = definitions.find(d => d.roleId === 'provide-service');
    const recipient = definitions.find(d => d.roleId === 'receive-service' && d.practiceId === provider?.practiceId);
    expect(provider?.weights).toMatchObject({ service: 1, control: -0.75 });
    expect(recipient?.weights).toMatchObject({ service: -1, control: 0.75 });
    expect(definitions.find(d => d.roleId === 'lead')?.weights).toMatchObject({ control: 1, initiative: 0.75 });
    expect(definitions.find(d => d.roleId === 'follow')?.weights).toMatchObject({ control: -1, initiative: -0.75 });
    expect(definitions.find(d => d.practiceId === 'erotic-compersion' && d.roleId === 'experience-compersion')?.weights)
      .toMatchObject({ compersion: 1, exposure: 0, valuation: 0 });
    expect(definitions.filter(d => d.contrasts?.includes('intimacy')).every(d => d.practiceId === 'anonymous-group-scene')).toBe(true);
    expect(definitions.filter(d => d.practiceId === 'kissing').every(d => d.weights.control === 0)).toBe(true);
  });
  it('records actual coordinate support without balancing the editorial distribution', () => {
    const vectors = CATALOGUE_V3_SEMANTIC_DEFINITIONS.map(d => createSemanticVector(d.weights));
    const inventory = SEMANTIC_DIMENSIONS.map((id, index) => {
      const weights = vectors.map(v => v[index] ?? 0);
      return { id, positive: weights.filter(w => w > 0).length,
        negative: weights.filter(w => w < 0).length,
        mass: weights.reduce((sum, w) => sum + Math.abs(w), 0) };
    });
    expect(vectors.every(v => v.some(w => w !== 0))).toBe(true);
    console.log('SEMANTIC_DIMENSION_INVENTORY ' + JSON.stringify(inventory));
  });

  it('covers every actual practice and role with valid 49-coordinate vectors', () => {
    const practices = CURRENT_CATALOGUE_SNAPSHOT.catalogue.practices;
    const keys = practices.flatMap(p => p.roles.map(r => createAnswerKey(p.id, r.id)));
    expect(CATALOGUE_V3_SEMANTIC_DEFINITIONS.map(d => createAnswerKey(d.practiceId, d.roleId ?? '')).sort())
      .toEqual(keys.sort());
    for (const definition of CATALOGUE_V3_SEMANTIC_DEFINITIONS) {
      expect(createSemanticVector(definition.weights)).toHaveLength(49);
    }
    for (const sex of ['male', 'female'] as const) {
      const profile = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00Z', metadata: { sex, orientation: 'bisexual' } });
      expect(new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE).prepare(CURRENT_CATALOGUE_SNAPSHOT, profile).unreviewedKeys).toEqual([]);
    }
  });

  it('uses the vector model in the dashboard service without modifying the profile', () => {
    const provider = new StaticCatalogueProvider();
    const snapshot = provider.getVectorDataset().snapshot;
    const blank = createProfile({ id: 'synthetic', now: '2026-12-13T00:00:00Z',
      metadata: { sex: 'female', orientation: 'bisexual' } });
    const prepared = new VectorProfileAnalysis(CATALOGUE_V3_VECTOR_SOURCE).prepare(snapshot, blank);
    const question = prepared.questions.find(q => q.practiceId === 'kissing');
    if (!question) throw new Error('Missing kissing question');
    const profile = { ...blank, answers: { [question.key]: {
      practiceId: question.practiceId, roleId: question.roleId, ...(question.scope ? { scope: question.scope } : {}),
      preference: 'favorite' as const,
    } } };
    const before = JSON.stringify(profile);
    const result = new SemanticAnalysisService(provider).analyze(profile);
    expect(result.dimensions).toHaveLength(49);
    expect(result.dimensions?.find(d => d.dimension === 'intimacy')?.score).toBe(100);
    expect(result.vectorProfile?.unreviewedKeys).toEqual([]);
    expect(result.themes.find(t => t.theme.id === 'connection')?.score).toBe(100);
    expect(result.complexes?.length).toBeGreaterThan(0);
    expect(JSON.stringify(profile)).toBe(before);
  });
});
