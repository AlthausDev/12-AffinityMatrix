import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { createProfile } from '../../domain/profile/models/profile';
import { AnswerScope, createAnswerKey, ProfileAnswers } from '../../domain/profile/models/profile-answer';
import { Preference } from '../../domain/profile/models/preference';
import { createSemanticVector, SemanticWeights } from '../../domain/catalogue/models/semantic-vector';
import { ProfileComparator } from '../../domain/comparison/profile-comparator';
import { resolveSemanticEvidence } from '../profile/analysis/semantic-evidence';
import { ProjectedSemanticQuestion, VectorProjection } from '../profile/analysis/vector-profile-analysis';
import { buildComparisonOverview, projectCounterpartEvidence, sharedSemanticThemes } from './comparison-overview';

const groups = {
  close: ['a', 'b', 'c', 'd'],
  distant: ['secret-1', 'secret-2', 'secret-3'],
  sparse: ['secret-single'],
  boundaries: ['secret-boundary'],
} as const;
const snapshot: CatalogueSnapshot = {
  version: 3,
  catalogue: {
    categories: Object.keys(groups).map((id, order) => ({ id, label: id, order })),
    practices: Object.entries(groups).flatMap(([categoryId, ids]) => ids.map(id => ({
      id, categoryId, label: id,
      roles: [{ id: 'mutual', label: 'Participate', perspective: 'neutral' as const }],
      compatibleRolePairs: [{ leftRoleId: 'mutual', rightRoleId: 'mutual' }],
    }))),
  },
};

function answers(values: Readonly<Record<string, Preference>>): ProfileAnswers {
  return Object.fromEntries(Object.entries(values).map(([practiceId, preference]) =>
    [createAnswerKey(practiceId, 'mutual'), { practiceId, roleId: 'mutual', preference }]));
}

function compare(left: Readonly<Record<string, Preference>>, right: Readonly<Record<string, Preference>>) {
  const subject = (id: string, values: Readonly<Record<string, Preference>>) =>
    createProfile({ id, now: '2026-12-14T00:00:00Z', answers: answers(values) });
  return new ProfileComparator().compare(snapshot, subject('left', left), subject('right', right));
}

function projection(rows: readonly {id: string; weights: SemanticWeights; preference?: Preference; categoryId?: string; scope?: AnswerScope}[]): VectorProjection {
  const questions: ProjectedSemanticQuestion[] = rows.map(row => ({
    key: createAnswerKey(row.id, 'mutual', row.scope), practiceId: row.id, roleId: 'mutual',
    vector: createSemanticVector(row.weights), tags: [],
    ...(row.categoryId ? { categoryId: row.categoryId } : {}),
    ...(row.scope ? { scope: row.scope } : {}),
  }));
  const responses: ProfileAnswers = Object.fromEntries(rows.flatMap(row => row.preference ? [[
    createAnswerKey(row.id, 'mutual', row.scope), {
      practiceId: row.id, roleId: 'mutual', preference: row.preference,
      ...(row.scope ? { scope: row.scope } : {}),
    }]] : []));
  return { questions, evidence: resolveSemanticEvidence(questions, responses) };
}

describe('Comparator 2.0 collective overview', () => {
  it('uses the existing pair scores, excludes boundaries and never exposes mismatched practice IDs', () => {
    const left = { a: 'favorite', b: 'favorite', c: 'favorite', d: 'favorite',
      'secret-1': 'favorite', 'secret-2': 'favorite', 'secret-3': 'favorite',
      'secret-single': 'favorite', 'secret-boundary': 'favorite' } as const;
    const right = { a: 'favorite', b: 'favorite', c: 'favorite', d: 'curious',
      'secret-1': 'not-interested', 'secret-2': 'not-interested', 'secret-3': 'not-interested',
      'secret-single': 'not-interested', 'secret-boundary': 'boundary' } as const;
    const result = compare(left, right);
    const overview = buildComparisonOverview(result);
    expect(overview.compatibilityPercentage).toBe(Math.round((100 + 100 + 100 + 55) / 8));
    expect(overview.scoredInteractionCount).toBe(8);
    expect(overview.boundaryCount).toBe(1);
    expect(overview.sharedPractices).toEqual([{ categoryId: 'close', practiceIds: ['a', 'b', 'c'], preliminary: false }]);
    expect(overview.categories).toEqual([{ categoryId: 'close', band: 'aligned' }, { categoryId: 'distant', band: 'distant' }]);
    expect(overview.limitedCategoryCount).toBe(2);
    expect(JSON.stringify(overview.practiceAffinity)).not.toContain('secret-');
    expect(overview.discovery.differences.map(row => row.practiceId)).toContain('secret-boundary');
    expect(JSON.stringify(overview)).not.toContain('answerKey');
    expect(JSON.stringify(overview)).not.toContain('preference');
    const reversed = buildComparisonOverview(compare(right, left));
    expect(reversed.discovery.differences.find(row => row.practiceId === 'secret-boundary')?.boundarySide).toBe('left');
    expect(overview.discovery.differences.find(row => row.practiceId === 'secret-boundary')?.boundarySide).toBe('right');
    const swap = (side: 'left' | 'right' | 'both' | 'equal' | 'mixed') => side === 'left' ? 'right' : side === 'right' ? 'left' : side;
    expect({...reversed, interestDetails: Object.fromEntries(Object.entries(reversed.interestDetails).map(([id,rows]) =>
      [id,rows?.map(row => ({...row,leftIntensity:row.rightIntensity,rightIntensity:row.leftIntensity}))])),
      discovery: {...reversed.discovery,
      opportunities: reversed.discovery.opportunities.map(row => ({...row,curiousSide:swap(row.curiousSide)})),
      differences: reversed.discovery.differences.map(row =>
        ({...row, ...(row.boundarySide ? {boundarySide:swap(row.boundarySide)} : {}),
          ...(row.greaterInterest ? {greaterInterest:swap(row.greaterInterest)} : {})}))}}).toEqual(overview);
  });

  it('keeps absent and boundary-only evidence distinct from a measured zero', () => {
    expect(buildComparisonOverview(compare({}, {})).compatibilityPercentage).toBeNull();
    expect(buildComparisonOverview(compare({a: 'favorite'}, {a: 'boundary'}))).toMatchObject({
      compatibilityPercentage: null, boundaryCount: 1, scoredPracticeCount: 0, sharedPractices: [],
    });
    expect(buildComparisonOverview(compare({a: 'favorite'}, {a: 'not-interested'}))).toMatchObject({
      compatibilityPercentage: 0, scoredPracticeCount: 1, sharedPractices: [],
    });
    expect(buildComparisonOverview(compare({a: 'favorite'}, {a: 'like'})).sharedPractices).toEqual([
      { categoryId: 'close', practiceIds: ['a'], preliminary: true },
    ]);
  });

  it('withholds a named practice when another comparable interaction for it is not a strong match', () => {
    const result = compare({ a: 'favorite', b: 'favorite', c: 'favorite' }, { a: 'favorite', b: 'favorite', c: 'favorite' });
    const category = result.categories[0]!;
    const extra = { ...category.interactions[0]!, id: 'extra', compatibility: {
      classification: 'boundary' as const, score: 0, commonGround: false, requiresConversation: true,
    }};
    const synthetic = { ...result, interactions: [...result.interactions, extra],
      categories: [{ ...category, interactions: [...category.interactions, extra] }, ...result.categories.slice(1)] };
    expect(buildComparisonOverview(synthetic).sharedPractices[0]?.practiceIds).toEqual(['b', 'c']);
  });
});

describe('Comparator 2.0 semantic overlap', () => {
  const positive = (id: string, weights: SemanticWeights) => ({id, weights, preference: 'favorite' as const});
  it('shows only jointly positive, sufficiently supported themes and resolves bipolar poles separately', () => {
    const left = projection([positive('a', {intimacy: 1, pace: 1}), positive('b', {intimacy: 1, pace: 1})]);
    const right = projection([positive('c', {intimacy: 1, pace: -1}), positive('d', {intimacy: 1, pace: -1})]);
    expect(sharedSemanticThemes(left, right)).toEqual([{dimension: 'intimacy', level: 'very-strong'}]);
    expect(sharedSemanticThemes(left, left)).toContainEqual({dimension: 'pace', direction: 1, level: 'very-strong'});
    expect(sharedSemanticThemes(left, projection([positive('c', {intimacy: 1}), {id: 'd', weights: {intimacy: 1}, preference: 'not-interested'}]))).toEqual([]);
    expect(sharedSemanticThemes(left, projection([]))).toEqual([]);
  });

  it('filters incompatible counterpart contexts without creating new evidence', () => {
    const source = projection([
      {...positive('a', {intimacy: 1}), scope: {counterpartSex: 'male'}},
      {...positive('b', {intimacy: 1}), scope: {counterpartSex: 'female'}},
      positive('c', {intimacy: 1}),
    ]);
    expect(projectCounterpartEvidence(source, 'female').evidence.map(e => e.answer.practiceId)).toEqual(['b', 'c']);
    expect(projectCounterpartEvidence(source, undefined).evidence.map(e => e.answer.practiceId)).toEqual(['c']);
    expect(source.evidence).toHaveLength(3);
  });

  it('does not highlight themes supported only by a reserved distant category', () => {
    const left = projection(groups.distant.map(id => ({...positive(id, {fantasy: 1}), categoryId: 'distant'})));
    const right = projection(groups.distant.map(id => ({...positive(id, {fantasy: 1}), categoryId: 'distant'})));
    const comparison = compare({'secret-1': 'favorite', 'secret-2': 'favorite', 'secret-3': 'favorite'},
      {'secret-1': 'not-interested', 'secret-2': 'not-interested', 'secret-3': 'not-interested'});
    expect(sharedSemanticThemes(left, right)).toContainEqual({dimension: 'fantasy', level: 'very-strong'});
    expect(buildComparisonOverview(comparison, left, right).sharedThemes).toEqual([]);
  });
});


describe('shared everyday activity suggestions', () => {
  it('only suggests curated strong matches and excludes fantasy, conditions and other reserved evidence', () => {
    const original = compare({ a: 'favorite', b: 'favorite', c: 'favorite' }, { a: 'favorite', b: 'favorite', c: 'favorite' });
    const category = original.categories[0]!;
    const matches = category.interactions.map((entry, index) => {
      const practiceId = ['kissing', 'holding-hands', 'cuddling'][index]!;
      return { ...entry, practiceId,
        left: { ...entry.left, answer: { ...entry.left.answer, practiceId,
          ...(index === 1 ? { details: { context: 'fantasy-only' as const } } : index === 2 ? { details: { dependsOn: 'Private condition' } } : {}) }},
        right: { ...entry.right, answer: { ...entry.right.answer, practiceId } },
      };
    });
    const result = { ...original, interactions: matches, categories: [{ ...category, interactions: matches }, ...original.categories.slice(1)] };
    const overview = buildComparisonOverview(result);
    expect(overview.sharedActivityIdeas).toEqual(['kissing']);
    expect(overview.sharedPractices[0]?.practiceIds).toEqual(['kissing', 'holding-hands', 'cuddling']);
    expect(JSON.stringify(overview)).not.toContain('Private condition');
    const reserved = projection([{id: 'kissing', weights: {affectivity: 1}, preference: 'boundary'}]);
    expect(buildComparisonOverview(result, reserved).sharedActivityIdeas).toEqual([]);
  });

  it('never promotes an arbitrary matching catalogue practice to an activity suggestion', () => {
    expect(buildComparisonOverview(compare({a: 'favorite', b: 'favorite', c: 'favorite'},
      {a: 'favorite', b: 'favorite', c: 'favorite'})).sharedActivityIdeas).toEqual([]);
  });
});

 it('reports a collective interest band rather than individual semantic scores', () => {
    const rows = ['a', 'b'].map(id => ({id, weights: {affectivity: 1}, preference: 'like' as const}));
    expect(sharedSemanticThemes(projection(rows), projection(rows))).toEqual([{dimension: 'affectivity', level: 'strong'}]);
 });


describe('counterpart dependency isolation', () => {
  it('does not let an excluded scoped answer promote a retained unscoped prerequisite', () => {
    const source = projection([
      {id: 'general', weights: {affectivity: 1}, preference: 'not-interested'},
      {id: 'specific', weights: {affectivity: 1}, preference: 'favorite', scope: {counterpartSex: 'female'}},
    ]);
    const prerequisite = createAnswerKey('general', 'mutual');
    const questions = source.questions.map(q => q.practiceId === 'specific' ? {...q, requires: [prerequisite]} : q);
    const original: ProfileAnswers = Object.fromEntries(source.evidence.map(e => [e.question.key, e.answer]));
    const complete = {questions, evidence: resolveSemanticEvidence(questions, original)};
    expect(complete.evidence[0]?.effectivePreference).toBe('depends');
    const selected = projectCounterpartEvidence(complete, 'male');
    expect(selected.evidence).toHaveLength(1);
    expect(selected.evidence[0]).toMatchObject({effectivePreference: 'not-interested', weight: 0, inferredFrom: []});
    expect(projectCounterpartEvidence(complete, undefined).evidence).toEqual(selected.evidence);
    expect(projectCounterpartEvidence(complete, 'female').evidence[0]?.effectivePreference).toBe('depends');
    expect(complete.evidence[0]?.effectivePreference).toBe('depends');
    expect(original[prerequisite]?.preference).toBe('not-interested');
  });

  it('retains valid same-context dependencies and never changes an explicit boundary', () => {
    const scope = {counterpartSex: 'male'} as const;
    const source = projection([
      {id: 'general', weights: {affectivity: 1}, preference: 'not-interested', scope},
      {id: 'specific', weights: {affectivity: 1}, preference: 'favorite', scope},
      {id: 'limit', weights: {affectivity: 1}, preference: 'boundary', scope},
    ]);
    const prerequisite = createAnswerKey('general', 'mutual', scope);
    const boundary = createAnswerKey('limit', 'mutual', scope);
    const questions = source.questions.map(q => q.practiceId === 'specific' ? {...q, requires: [prerequisite, boundary]} : q);
    const original: ProfileAnswers = Object.fromEntries(source.evidence.map(e => [e.question.key, e.answer]));
    const complete = {questions, evidence: resolveSemanticEvidence(questions, original)};
    const selected = projectCounterpartEvidence(complete, 'male');
    expect(selected.evidence[0]).toMatchObject({effectivePreference: 'depends', weight: .38});
    expect(selected.evidence[2]).toMatchObject({effectivePreference: 'boundary', weight: 0, inferredFrom: []});
    expect(projectCounterpartEvidence(complete, 'female').evidence).toEqual([]);
  });
});


describe('concrete shared preference intensity', () => {
  it('distinguishes favorite, like and conditional matches independently of role compatibility', () => {
    const overview = buildComparisonOverview(compare(
      {a:'favorite', b:'like', c:'depends', d:'favorite'},
      {a:'favorite', b:'like', c:'favorite', d:'not-interested'}));
    expect(overview.practiceAffinity.practices).toEqual([
      {practiceId:'a',categoryId:'close',percentage:100,conditional:false,exploratory:false,directions:['mutual']},
      {practiceId:'b',categoryId:'close',percentage:78,conditional:false,exploratory:false,directions:['mutual']},
      {practiceId:'c',categoryId:'close',percentage:38,conditional:true,exploratory:false,directions:['mutual']},
    ]);
  });
  it('preserves isolated positive matches even in distant categories without inferring physical attraction', () => {
    const original = compare({a:'favorite', b:'favorite', c:'favorite', 'secret-1':'favorite','secret-2':'favorite','secret-3':'favorite'},
      {a:'favorite', b:'favorite', c:'favorite', 'secret-1':'favorite','secret-2':'not-interested','secret-3':'not-interested'});
    const physical = {...original, interactions: original.interactions.map(entry => entry.categoryId === 'close' ? {...entry,categoryId:'body-fetishes'} : entry),
      categories: original.categories.map(category => category.categoryId === 'close' ? {...category,categoryId:'body-fetishes'} : category)};
    expect(buildComparisonOverview(physical).practiceAffinity).toEqual({practices:[{practiceId:'secret-1',categoryId:'distant',percentage:100,conditional:false,exploratory:false,directions:['mutual']}],physicalInterestCount:3});
    expect(buildComparisonOverview(original).categoryEvidence).toContainEqual({band:'distant',size:'small'});
    expect(buildComparisonOverview(original).alignedCategoryScores).toEqual({close:100});
  });
});


describe('shared discoveries and final differences', () => {
  it('distinguishes mutual curiosity, shared positive intensity and differences', () => {
    const overview = buildComparisonOverview(compare({a:'curious',b:'favorite',c:'favorite',d:'not-interested'}, {a:'curious',b:'favorite',c:'favorite',d:'not-interested'}));
    expect(overview.discovery.opportunities).toEqual([{practiceId:'a',categoryId:'close',percentage:50,bothCurious:true,curiousSide:'both',directions:['mutual']}]);
    expect(overview.discovery.differences).toEqual([{practiceId:'d',categoryId:'close',kind:'both-uninterested',interactionCount:1,greaterInterest:'equal'}]);
    expect(overview.discovery.intensityBands).toEqual([{band:'high',count:2},{band:'medium',count:1},{band:'low',count:0}]);
  });
  it('never promotes a bounded or rejected practice as a discovery', () => {
    const overview = buildComparisonOverview(compare({a:'curious',b:'favorite',c:'favorite',d:'favorite'}, {a:'boundary',b:'favorite',c:'favorite',d:'not-interested'}));
    expect(overview.discovery.opportunities).toEqual([]);
    expect(overview.discovery.differences.map(row=>row.kind)).toEqual(['boundary','different-interest']);
  });
});

it('includes explicit want-to-try evidence but excludes fantasy-only and conditional topics from discovery cards', () => {
  const original=compare({a:'curious',b:'favorite',c:'favorite',d:'depends'}, {a:'curious',b:'favorite',c:'favorite',d:'favorite'});
  const matches=original.interactions.map(entry=> {
    if(entry.practiceId!=='b' && entry.practiceId!=='c') return entry;
    return {...entry,left:{...entry.left,answer:{...entry.left.answer,details:{context:entry.practiceId==='b'?'want-to-try' as const:'fantasy-only' as const}}}};
  });
  const result={...original,interactions:matches,categories:original.categories.map(category=>({...category,interactions:matches.filter(entry=>entry.categoryId===category.categoryId)}))};
  expect(buildComparisonOverview(result).discovery.opportunities.map(row=>row.practiceId)).toEqual(['a','b']);
});


describe('category map and explicit boundary attribution', () => {
  it('uses the existing compatibility and mean positive practice intensity, distinguishing absent intensity', () => {
    const overview = buildComparisonOverview(compare(
      {a:'favorite',b:'like',c:'curious','secret-1':'favorite','secret-2':'favorite','secret-3':'favorite'},
      {a:'favorite',b:'like',c:'curious','secret-1':'not-interested','secret-2':'not-interested','secret-3':'not-interested'}));
    expect(overview.categoryMap).toContainEqual({categoryId:'close',band:'aligned',compatibility:92,intensity:76,scoredPracticeCount:3,sharedPracticeCount:3});
    expect(overview.categoryMap).toContainEqual({categoryId:'distant',band:'distant',compatibility:0,intensity:null,scoredPracticeCount:3,sharedPracticeCount:0});
  });
  it('attributes explicit limits to each side, including both, without attributing disinterest', () => {
    const overview = buildComparisonOverview(compare({a:'boundary',b:'favorite',c:'boundary',d:'not-interested'},
      {a:'favorite',b:'boundary',c:'boundary',d:'favorite'}));
    expect(overview.discovery.differences).toEqual(expect.arrayContaining([
      expect.objectContaining({practiceId:'a',boundarySide:'left'}),
      expect.objectContaining({practiceId:'b',boundarySide:'right'}),
      expect.objectContaining({practiceId:'c',boundarySide:'both'}),
      {practiceId:'d',categoryId:'close',kind:'different-interest',interactionCount:1,greaterInterest:'right'},
    ]));
  });
  it('never fills remaining slots by repeating a category', () => {
    const original = compare({a:'favorite',b:'favorite',c:'favorite'}, {a:'favorite',b:'favorite',c:'favorite'});
    const category = original.categories[0]!;
    const matches = category.interactions.map((entry,index) => {
      const practiceId = ['kissing','holding-hands','cuddling'][index]!;
      return {...entry,practiceId,left:{...entry.left,answer:{...entry.left.answer,practiceId}},
        right:{...entry.right,answer:{...entry.right.answer,practiceId}}};
    });
    const result = {...original,interactions:matches,categories:[{...category,interactions:matches},...original.categories.slice(1)]};
    expect(buildComparisonOverview(result).sharedActivityIdeas).toEqual(['kissing']);
  });
});


describe('direction and relative interest', () => {
  it('projects active and receptive roles in the real profile order and retains both orientations', () => {
    const catalogue = { ...snapshot.catalogue, practices: snapshot.catalogue.practices.map(practice => practice.id === 'a'
      ? {...practice, roles:[{id:'give',label:'Give',perspective:'active' as const},{id:'receive',label:'Receive',perspective:'receptive' as const}],
        compatibleRolePairs:[{leftRoleId:'give',rightRoleId:'receive'}]} : practice) };
    const subject = (id:string, roles:readonly string[]) => createProfile({id,now:'2026-12-14T00:00:00Z',
      answers:Object.fromEntries(roles.map(roleId => [createAnswerKey('a',roleId),{practiceId:'a',roleId,preference:'curious' as const}]))});
    const result = (left:readonly string[],right:readonly string[]) => buildComparisonOverview(
      new ProfileComparator().compare({...snapshot,catalogue},subject('left',left),subject('right',right)),undefined,undefined,catalogue);
    expect(result(['give'],['receive']).practiceAffinity.practices[0]?.directions).toEqual(['left-to-right']);
    expect(result(['receive'],['give']).discovery.opportunities[0]?.directions).toEqual(['right-to-left']);
    expect(result(['give','receive'],['give','receive']).practiceAffinity.practices[0]?.directions).toEqual(['left-to-right','right-to-left']);
  });
  it('keeps all eligible discoveries rather than truncating the application result', () => {
    const original = compare({a:'curious',b:'curious',c:'curious',d:'curious'},{a:'curious',b:'curious',c:'curious',d:'curious'});
    const category = original.categories[0]!;
    const matches = Array.from({length:8},(_,index) => ({...category.interactions[0]!,id:'discovery-'+index,practiceId:'discovery-'+index}));
    const result = {...original,interactions:matches,categories:[{...category,interactions:matches},...original.categories.slice(1)]};
    expect(buildComparisonOverview(result).discovery.opportunities).toHaveLength(8);
  });
  it('does not claim one profile is more interested when the disinterest is mutual', () => {
    const overview = buildComparisonOverview(compare({a:'like',b:'not-interested',c:'not-interested'},{a:'not-interested',b:'favorite',c:'not-interested'}));
    expect(overview.discovery.differences).toEqual(expect.arrayContaining([
      expect.objectContaining({practiceId:'a',greaterInterest:'left'}),
      expect.objectContaining({practiceId:'b',greaterInterest:'right'}),
      expect.objectContaining({practiceId:'c',greaterInterest:'equal'}),
    ]));
  });
});


describe('partial practice overlap across role and target-site contexts', () => {
  const practice = {
    id:'scoped-example',categoryId:'close',label:'Scoped example',
    roles:[
      {id:'use-on-self',label:'Self',perspective:'neutral' as const,contextAxes:['targetSite'] as const,contextValues:{targetSite:['anal','body'] as const}},
      {id:'use-on-partner',label:'Active',perspective:'active' as const,contextAxes:['counterpartSex','targetSite'] as const,contextValues:{targetSite:['anal','body'] as const}},
      {id:'partner-uses-on-me',label:'Receive',perspective:'receptive' as const,contextAxes:['counterpartSex','targetSite'] as const,contextValues:{targetSite:['anal','body'] as const}},
    ],
    compatibleRolePairs:[{leftRoleId:'use-on-self',rightRoleId:'use-on-self'},{leftRoleId:'use-on-partner',rightRoleId:'partner-uses-on-me'}],
  };
  const catalogue = {...snapshot.catalogue,practices:[practice]};
  type ScopedRow = {roleId:string; preference:Preference; scope:AnswerScope};
  const subject = (id:string,sex:'male'|'female',rows:readonly ScopedRow[]) => createProfile({
    id,now:'2026-12-14T00:00:00Z',metadata:{sex},
    answers:Object.fromEntries(rows.map(row => [createAnswerKey(practice.id,row.roleId,row.scope),{practiceId:practice.id,...row}])),
  });
  const result = (left:readonly ScopedRow[],right:readonly ScopedRow[]) => {
    const comparison = new ProfileComparator().compare({...snapshot,catalogue},subject('left','female',left),subject('right','male',right));
    return buildComparisonOverview(comparison,undefined,undefined,catalogue);
  };
  const row = (roleId:string,preference:Preference,targetSite:'anal'|'body',counterpartSex?:'male'|'female'):ScopedRow =>
    ({roleId,preference,scope:{targetSite,...(counterpartSex?{counterpartSex}:{})}});
  it('retains the compatible direction even when self and the reverse direction are rejected', () => {
    const left = [row('use-on-self','like','anal'),row('use-on-partner','like','anal','male'),
      row('partner-uses-on-me','like','anal','male')];
    const right = [row('use-on-self','not-interested','anal'),row('use-on-partner','favorite','anal','female'),
      row('partner-uses-on-me','not-interested','anal','female')];
    const overview = result(left,right);
    expect(overview.practiceAffinity.practices).toEqual([
      {practiceId:practice.id,categoryId:'close',percentage:78,conditional:false,exploratory:false,directions:['right-to-left'],
        partial:true,matchContexts:[{direction:'right-to-left',targetSite:'anal'}]},
    ]);
    expect(overview.discovery.differences).toContainEqual(expect.objectContaining({practiceId:practice.id,kind:'different-interest',
      greaterInterest:'left',interactionCount:2,partial:true,matchContexts:[{direction:'left-to-right',targetSite:'anal'},{direction:'parallel',targetSite:'anal'}]}));
    expect(overview.compatibilityPercentage).toBe(30);
  });
  it('retains a positive site without suggesting the same direction at a bounded site', () => {
    const overview = result(
      [row('use-on-partner','favorite','anal','male'),row('use-on-partner','favorite','body','male')],
      [row('partner-uses-on-me','like','anal','female'),row('partner-uses-on-me','boundary','body','female')]);
    expect(overview.practiceAffinity.practices[0]).toMatchObject({percentage:78,partial:true,matchContexts:[{direction:'left-to-right',targetSite:'anal'}]});
    expect(overview.discovery.differences[0]).toMatchObject({kind:'boundary',boundarySide:'right',partial:true,
      matchContexts:[{direction:'left-to-right',targetSite:'body'}]});
    expect(overview.sharedActivityIdeas).toEqual([]);
  });
  it('uses only positive, eligible exploratory interactions for discovery intensity and direction', () => {
    const overview = result(
      [row('use-on-partner','curious','anal','male'),row('use-on-partner','depends','body','male'),row('partner-uses-on-me','boundary','anal','male')],
      [row('partner-uses-on-me','favorite','anal','female'),row('partner-uses-on-me','favorite','body','female'),row('use-on-partner','favorite','anal','female')]);
    expect(overview.practiceAffinity.practices[0]).toMatchObject({percentage:44,partial:true,conditional:true});
    expect(overview.discovery.opportunities[0]).toMatchObject({percentage:50,curiousSide:'left',partial:true,
      directions:['left-to-right'],matchContexts:[{direction:'left-to-right',targetSite:'anal'}]});
  });
  it('never pairs a different counterpart or target site to manufacture a match', () => {
    const overview = result([row('use-on-partner','favorite','anal','female'),row('use-on-partner','favorite','body','male')],
      [row('partner-uses-on-me','favorite','anal','female')]);
    expect(overview.practiceAffinity.practices).toEqual([]);
    expect(overview.discovery.opportunities).toEqual([]);
  });
});


describe('optional matched interest detail', () => {
  it('distinguishes existing preference weights, shared intensity and compatibility', () => {
    const overview = buildComparisonOverview(compare({a:'favorite',b:'favorite',c:'favorite',d:'not-interested'},
      {a:'like',b:'not-interested',c:'boundary',d:'not-interested'}));
    expect(overview.interestDetails['a']).toEqual([{context:{direction:'mutual'},kind:'positive',leftIntensity:100,
      rightIntensity:78,sharedIntensity:78,compatibility:90,interactionCount:1}]);
    expect(overview.interestDetails['b']).toEqual([{context:{direction:'mutual'},kind:'different-interest',leftIntensity:100,
      rightIntensity:0,sharedIntensity:0,compatibility:0,interactionCount:1}]);
    expect(overview.interestDetails['c']).toBeUndefined();
    expect(overview.interestDetails['d']).toBeUndefined();
  });
  it('keeps reversed compatible roles separate instead of averaging the two directions', () => {
    const catalogue = {...snapshot.catalogue, practices:[{id:'a',categoryId:'close',label:'Example',
      roles:[{id:'give',label:'Give',perspective:'active' as const},{id:'receive',label:'Receive',perspective:'receptive' as const}],
      compatibleRolePairs:[{leftRoleId:'give',rightRoleId:'receive'}]}]};
    const subject = (id:string,give:Preference,receive:Preference) => createProfile({id,now:'2026-12-14T00:00:00Z',
      answers:Object.fromEntries([['give',give],['receive',receive]].map(([roleId,value]) =>
        [createAnswerKey('a',roleId!),{practiceId:'a',roleId:roleId!,preference:value as Preference}]))});
    const result = new ProfileComparator().compare({...snapshot,catalogue},subject('left','favorite','curious'),subject('right','like','like'));
    const overview = buildComparisonOverview(result,undefined,undefined,catalogue);
    expect(overview.interestDetails['a']).toEqual([
      {context:{direction:'left-to-right'},kind:'positive',leftIntensity:100,rightIntensity:78,sharedIntensity:78,compatibility:90,interactionCount:1},
      {context:{direction:'right-to-left'},kind:'positive',leftIntensity:50,rightIntensity:78,sharedIntensity:50,compatibility:65,interactionCount:1},
    ]);
  });
});


describe('distinct editorial categories', () => {
  it('selects at most six ideas and never repeats a category', () => {
    const ids = ['kissing','holding-hands','cosplay','suits','first-date-roleplay','praise-kink','feather-sensation','feather-tickler','eye-contact'];
    const categoryIds = ['affection','affection','clothing','clothing','roleplay','psychological','sensation','toys','style'];
    const catalogue = {categories:[...new Set(categoryIds)].map((id,order)=>({id,label:id,order})),
      practices:ids.map((id,index)=>({id,categoryId:categoryIds[index]!,label:id,
        roles:[{id:'mutual',label:'Mutual',perspective:'neutral' as const}],compatibleRolePairs:[{leftRoleId:'mutual',rightRoleId:'mutual'}]}))};
    const values = Object.fromEntries(ids.map(id=>[id,'favorite' as const]));
    const subject = (id:string) => createProfile({id,now:'2026-12-14T00:00:00Z',answers:answers(values)});
    const result = new ProfileComparator().compare({...snapshot,catalogue},subject('left'),subject('right'));
    const ideas = buildComparisonOverview(result,undefined,undefined,catalogue).sharedActivityIdeas;
    expect(ideas).toHaveLength(6);
    expect(new Set(ideas.map(id=>catalogue.practices.find(practice=>practice.id===id)?.categoryId)).size).toBe(6);
  });
});
