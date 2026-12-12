import { CatalogueSnapshot } from '../../domain/catalogue/models/catalogue-snapshot';
import { createProfile } from '../../domain/profile/models/profile';
import { createAnswerKey } from '../../domain/profile/models/profile-answer';
import { DeclaredQuestionScopePolicy } from '../../domain/catalogue/policies/question-scope-policy';
import { QuestionnaireService } from './questionnaire-service';

const snapshot: CatalogueSnapshot = {
  version: 3,
  catalogue: {
    categories: [
      { id: 'general', label: 'General', order: 0 },
      { id: 'oral', label: 'Oral', order: 1 },
      { id: 'restraint', label: 'Restraint', order: 2 },
      { id: 'toys', label: 'Toys', order: 3 },
    ],
    practices: [
      {
        id: 'kissing',
        categoryId: 'general',
        label: 'Kissing',
        roles: [{ id: 'mutual', label: 'Participate', perspective: 'neutral', contextAxes: ['counterpartSex'] }],
        compatibleRolePairs: [{ leftRoleId: 'mutual', rightRoleId: 'mutual' }],
      },
      {
        id: 'cunnilingus',
        categoryId: 'oral',
        label: 'Cunnilingus',
        roles: [
          {
            id: 'give', label: 'Give', perspective: 'active',
            applicability: { partnerSex: ['female'] }, contextAxes: ['counterpartSex'],
          },
          {
            id: 'receive', label: 'Receive', perspective: 'receptive',
            applicability: { selfSex: ['female'] }, contextAxes: ['counterpartSex'],
          },
        ],
        compatibleRolePairs: [{ leftRoleId: 'give', rightRoleId: 'receive' }],
      },
      {
        id: 'bondage',
        categoryId: 'restraint',
        label: 'Bondage',
        roles: [
          { id: 'restrain', label: 'Restrain', perspective: 'active', contextAxes: ['counterpartSex'] },
          { id: 'be-restrained', label: 'Be restrained', perspective: 'receptive', contextAxes: ['counterpartSex'] },
        ],
        compatibleRolePairs: [{ leftRoleId: 'restrain', rightRoleId: 'be-restrained' }],
      },
      {
        id: 'dildo',
        categoryId: 'toys',
        label: 'Dildo',
        roles: [
          {
            id: 'use-on-self', label: 'Use on myself', perspective: 'neutral',
            contextAxes: ['targetSite'],
            contextValues: { targetSite: ['mouth', 'vaginal', 'anal'] },
            targetOwner: 'self',
          },
          {
            id: 'use-on-partner', label: 'Use on partner', perspective: 'active',
            contextAxes: ['counterpartSex', 'targetSite'],
            contextValues: { targetSite: ['mouth', 'vaginal', 'anal'] },
            targetOwner: 'partner',
          },
          {
            id: 'partner-uses-on-me', label: 'Partner uses on me', perspective: 'receptive',
            contextAxes: ['counterpartSex', 'targetSite'],
            contextValues: { targetSite: ['mouth', 'vaginal', 'anal'] },
            targetOwner: 'self',
          },
        ],
        compatibleRolePairs: [
          { leftRoleId: 'use-on-self', rightRoleId: 'use-on-self' },
          { leftRoleId: 'use-on-partner', rightRoleId: 'partner-uses-on-me' },
        ],
      },
    ],
  },
};

const service = new QuestionnaireService();

function profile(
  sex: 'male' | 'female',
  orientation: 'heterosexual' | 'homosexual' | 'bisexual',
) {
  return createProfile({
    id: 'profile-1',
    now: '2026-08-19T08:00:00.000Z',
    metadata: { sex, orientation },
  });
}

describe('QuestionnaireService', () => {
  it('expands a bisexual role into independently answerable counterpart-sex variants', () => {
    const current = profile('female', 'bisexual');
    const general = service.getCategory(snapshot, current, 'general');
    const roles = general?.practices[0]?.roles ?? [];

    expect(roles.map((item) => item.counterpartSex)).toEqual(['male', 'female']);
    expect(roles.map((item) => item.answerKey)).toEqual([
      createAnswerKey('kissing', 'mutual', { counterpartSex: 'male' }),
      createAnswerKey('kissing', 'mutual', { counterpartSex: 'female' }),
    ]);
    expect(general?.total).toBe(1);
    expect(general?.filtered).toBe(0);
  });

  it('shows only the relevant counterpart variant for heterosexual and homosexual profiles by default', () => {
    const heterosexualWoman = service.getCategory(snapshot, profile('female', 'heterosexual'), 'restraint');
    expect(heterosexualWoman?.practices[0]?.roles.map((item) => `${item.role.id}:${item.counterpartSex}`)).toEqual([
      'restrain:male',
      'be-restrained:male',
    ]);
    expect(heterosexualWoman?.filtered).toBe(2);

    const homosexualWoman = service.getCategory(snapshot, profile('female', 'homosexual'), 'restraint');
    expect(homosexualWoman?.practices[0]?.roles.map((item) => item.counterpartSex)).toEqual(['female', 'female']);
  });

  it('can reveal filtered counterpart variants without merging their identities', () => {
    const current = profile('female', 'heterosexual');
    const restraint = service.getCategory(snapshot, current, 'restraint', true);
    const roles = restraint?.practices[0]?.roles ?? [];

    expect(roles).toHaveLength(4);
    expect(roles.filter((item) => item.filtered).map((item) => item.counterpartSex)).toEqual(['female', 'female']);
    expect(new Set(roles.map((item) => item.answerKey)).size).toBe(4);
    expect(restraint?.total).toBe(1);
  });

  it('counts a practice as answered as soon as any of its independent variants is answered', () => {
    const current = profile('female', 'bisexual');
    const maleKey = createAnswerKey('kissing', 'mutual', { counterpartSex: 'male' });
    const answered = {
      ...current,
      answers: {
        [maleKey]: {
          practiceId: 'kissing',
          roleId: 'mutual',
          scope: { counterpartSex: 'male' as const },
          preference: 'curious' as const,
        },
      },
    };

    const general = service.getCategory(snapshot, answered, 'general');
    expect(general?.answered).toBe(1);
    expect(general?.total).toBe(1);
    expect(general?.completionPercentage).toBe(100);
    expect(general?.practices[0]?.roles.find((item) => item.counterpartSex === 'female')?.answer).toBeUndefined();
  });

  it('expands target-site scopes and excludes impossible anatomy variants', () => {
    const woman = profile('female', 'bisexual');
    const toys = service.getCategory(snapshot, woman, 'toys');
    const dildo = toys?.practices.find((item) => item.practice.id === 'dildo');

    expect(dildo?.roles
      .filter((item) => item.role.id === 'use-on-self')
      .map((item) => item.scope?.targetSite))
      .toEqual(['mouth', 'vaginal', 'anal']);

    expect(dildo?.roles
      .filter((item) => item.role.id === 'use-on-partner' && item.scope?.counterpartSex === 'male')
      .map((item) => item.scope?.targetSite))
      .toEqual(['mouth', 'anal']);

    expect(dildo?.roles
      .filter((item) => item.role.id === 'use-on-partner' && item.scope?.counterpartSex === 'female')
      .map((item) => item.scope?.targetSite))
      .toEqual(['mouth', 'vaginal', 'anal']);
  });

  it('never reveals anatomically impossible variants through includeFiltered', () => {
    const oral = service.getCategory(snapshot, profile('male', 'heterosexual'), 'oral', true);
    const cunnilingus = oral?.practices.find((item) => item.practice.id === 'cunnilingus');

    expect(cunnilingus?.roles.map((item) => `${item.role.id}:${item.counterpartSex ?? 'none'}`))
      .toEqual(['give:female']);
    expect(oral?.filtered).toBe(0);
    expect(oral?.total).toBe(1);
  });

  it('excludes hidden categories only from summaries and neighbours, not direct category lookup', () => {
    const current = profile('female', 'bisexual');
    const summaries = service.getCategorySummaries(snapshot, current, false, ['oral', 'restraint']);

    expect(summaries.map((item) => item.category.id)).toEqual(['general', 'toys']);
    expect(service.getNeighbours(snapshot, 'general', ['oral', 'restraint'])).toEqual({ nextCategoryId: 'toys' });
    expect(service.getCategory(snapshot, current, 'oral')).toBeDefined();
  });

  it('treats a legacy unscoped answer to a newly scoped role as preserved unknown data', () => {
    const current = profile('female', 'bisexual');
    const legacyKey = createAnswerKey('kissing', 'mutual');
    const candidate = {
      ...current,
      catalogueVersion: 1,
      answers: {
        [legacyKey]: {
          practiceId: 'kissing', roleId: 'mutual', preference: 'like' as const,
        },
      },
    };

    expect(service.countUnknownAnswers(snapshot, candidate)).toBe(1);
    expect(service.getCatalogueRelationship(snapshot, candidate)).toBe('profile-older');
  });
});


describe('Questionnaire projection contract', () => {
  it('keeps category summary and detail counts identical across metadata and filter modes', () => {
    for (const sex of ['male', 'female'] as const) {
      for (const orientation of ['heterosexual', 'homosexual', 'bisexual'] as const) {
        for (const filterQuestionnaireByMetadata of [true, false]) {
          for (const includeFiltered of [true, false]) {
            const current = {
              ...profile(sex, orientation),
              settings: { filterQuestionnaireByMetadata },
              answers: {
                [createAnswerKey('kissing', 'mutual', { counterpartSex: 'male' })]: {
                  practiceId: 'kissing', roleId: 'mutual',
                  scope: { counterpartSex: 'male' as const }, preference: 'boundary' as const,
                },
              },
            };
            for (const summary of service.getCategorySummaries(snapshot, current, includeFiltered)) {
              const view = service.getCategory(snapshot, current, summary.category.id, includeFiltered);
              expect(view).toBeDefined();
              const { practices = [], ...counts } = view ?? {};
              expect(counts).toEqual(summary);
              expect(practices.length).toBe(summary.total);
              expect(practices.filter(item => item.roles.some(role => role.answer)).length).toBe(summary.answered);
            }
          }
        }
      }
    }
  });

  it('preserves hidden-only answers, empty categories and unknown category navigation', () => {
    const current = {
      ...profile('female', 'heterosexual'),
      answers: {
        [createAnswerKey('kissing', 'mutual', { counterpartSex: 'female' })]: {
          practiceId: 'kissing', roleId: 'mutual', scope: { counterpartSex: 'female' as const }, preference: 'like' as const,
        },
      },
    };
    expect(service.getCategory(snapshot, current, 'general')).toMatchObject({ answered: 0, total: 1, filtered: 1 });
    expect(service.getCategory(snapshot, current, 'general', true)).toMatchObject({ answered: 1, total: 1, filtered: 1 });
    const empty = { ...snapshot, catalogue: { ...snapshot.catalogue, practices: [] } };
    expect(service.getCategory(empty, current, 'general')).toMatchObject({ answered: 0, total: 0, filtered: 0, completionPercentage: 0, practices: [] });
    expect(service.getCategory(snapshot, current, 'unknown')).toBeUndefined();
    expect(service.getNeighbours(snapshot, 'unknown')).toEqual({});
  });
});


it('projects category detail with one scope expansion per role', () => {
  const scopePolicy = new DeclaredQuestionScopePolicy();
  const expand = vi.spyOn(scopePolicy, 'getScopes');
  const questionnaire = new QuestionnaireService(undefined, scopePolicy);
  const view = questionnaire.getCategory(snapshot, profile('female', 'bisexual'), 'toys');
  expect(view?.practices).toHaveLength(1);
  expect(expand).toHaveBeenCalledTimes(3);
});
