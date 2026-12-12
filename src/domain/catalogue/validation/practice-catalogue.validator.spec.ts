import { PracticeCatalogue } from '../models/catalogue';
import { PracticeCatalogueValidator, PracticeValidator } from './practice-catalogue.validator';
import { Practice } from '../models/practice';

function validPractice(): Practice {
  return {
    id: 'bondage',
    categoryId: 'restraint',
    label: 'Bondage',
    roles: [
      { id: 'tie', label: 'Tie partner', perspective: 'active', contextAxes: ['counterpartSex'] },
      { id: 'be-tied', label: 'Be tied', perspective: 'receptive', contextAxes: ['counterpartSex'] },
    ],
    compatibleRolePairs: [{ leftRoleId: 'tie', rightRoleId: 'be-tied' }],
  };
}

describe('PracticeValidator', () => {
  const validator = new PracticeValidator();

  it('accepts explicit semantic roles, declared context axes, and compatibility pairs', () => {
    expect(validator.validate(validPractice())).toEqual([]);
  });

  it('accepts fixed group composition and required participant-sex applicability', () => {
    const practice: Practice = {
      ...validPractice(),
      roles: [
        {
          ...validPractice().roles[0],
          applicability: {
            groupComposition: ['male', 'male', 'female'],
            requiresAnyParticipantSex: ['male'],
          },
        },
        validPractice().roles[1],
      ],
    };
    expect(validator.validate(practice)).toEqual([]);
  });

  it('accepts profile exclusions with optional target-site scoping', () => {
    const practice: Practice = {
      ...validPractice(),
      roles: [
        {
          ...validPractice().roles[0],
          applicability: {
            selfProfileExclusions: [
              { sex: 'male', orientation: 'heterosexual', targetSites: ['mouth', 'anal'] },
            ],
          },
        },
        validPractice().roles[1],
      ],
    };
    expect(validator.validate(practice)).toEqual([]);
  });

  it('rejects unsupported values in profile exclusions', () => {
    const candidate = {
      ...validPractice(),
      roles: [
        {
          ...validPractice().roles[0],
          applicability: {
            selfProfileExclusions: [
              { sex: 'male', orientation: 'unsupported', targetSites: ['unsupported'] },
            ],
          },
        },
        validPractice().roles[1],
      ],
    };
    const issues = validator.validate(candidate);
    expect(issues.some((issue) => issue.path.endsWith('orientation'))).toBe(true);
    expect(issues.some((issue) => issue.path.endsWith('targetSites'))).toBe(true);
  });

  it('rejects unsupported sex values in extended applicability', () => {
    const candidate = {
      ...validPractice(),
      roles: [
        {
          ...validPractice().roles[0],
          applicability: {
            groupComposition: ['male', 'unsupported'],
            requiresAnyParticipantSex: ['unsupported'],
          },
        },
        validPractice().roles[1],
      ],
    };
    const issues = validator.validate(candidate);
    expect(issues.some((issue) => issue.path.endsWith('groupComposition'))).toBe(true);
    expect(issues.some((issue) => issue.path.endsWith('requiresAnyParticipantSex'))).toBe(true);
  });

  it('rejects duplicate role ids', () => {
    const practice = validPractice();
    const candidate = { ...practice, roles: [practice.roles[0], { ...practice.roles[1], id: 'tie' }] };
    expect(validator.validate(candidate).some((issue) => issue.message.includes('Role ids'))).toBe(true);
  });

  it('rejects unsupported or duplicated context axes', () => {
    const unsupported = {
      ...validPractice(),
      roles: [{ ...validPractice().roles[0], contextAxes: ['counterpartAge'] }, validPractice().roles[1]],
    };
    expect(validator.isValid(unsupported)).toBe(false);

    const duplicated = {
      ...validPractice(),
      roles: [{ ...validPractice().roles[0], contextAxes: ['counterpartSex', 'counterpartSex'] }, validPractice().roles[1]],
    };
    expect(validator.validate(duplicated).some((issue) => issue.message.includes('duplicates'))).toBe(true);
  });

  it('rejects compatibility pairs referencing roles that do not exist', () => {
    const candidate = { ...validPractice(), compatibleRolePairs: [{ leftRoleId: 'tie', rightRoleId: 'missing' }] };
    expect(validator.validate(candidate).some((issue) => issue.path.endsWith('rightRoleId'))).toBe(true);
  });

  it('rejects duplicate compatibility pairs regardless of direction', () => {
    const candidate = {
      ...validPractice(),
      compatibleRolePairs: [
        { leftRoleId: 'tie', rightRoleId: 'be-tied' },
        { leftRoleId: 'be-tied', rightRoleId: 'tie' },
      ],
    };
    expect(validator.validate(candidate).some((issue) => issue.message.includes('duplicated'))).toBe(true);
  });
});

describe('PracticeCatalogueValidator', () => {
  const validator = new PracticeCatalogueValidator();

  it('accepts a coherent category/practice aggregate', () => {
    const catalogue: PracticeCatalogue = {
      categories: [{ id: 'restraint', label: 'Restraint', order: 0 }],
      practices: [validPractice()],
    };
    expect(validator.validate(catalogue)).toEqual([]);
  });

  it('rejects practices whose category does not exist', () => {
    const catalogue: PracticeCatalogue = {
      categories: [{ id: 'other', label: 'Other', order: 0 }],
      practices: [validPractice()],
    };
    expect(validator.validate(catalogue).some((issue) => issue.path.endsWith('categoryId'))).toBe(true);
  });

  it('rejects duplicate category ordering to keep navigation deterministic', () => {
    const catalogue: PracticeCatalogue = {
      categories: [
        { id: 'one', label: 'One', order: 0 },
        { id: 'two', label: 'Two', order: 0 },
      ],
      practices: [],
    };
    expect(validator.validate(catalogue).some((issue) => issue.path.endsWith('order'))).toBe(true);
  });
});

describe('Optional catalogue taxonomy contract', () => {
  const validator = new PracticeCatalogueValidator();
  const categories = [{ id: 'restraint', label: 'Restraint', order: 0 }, { id: 'other', label: 'Other', order: 1 }];
  const subcategory = { id: 'sub', categoryId: 'restraint', label: 'Subcategory', order: 0 };

  it('accepts model-declared subcategories and references without requiring taxonomy in legacy snapshots', () => {
    expect(validator.validate({ categories, practices: [validPractice()] })).toEqual([]);
    expect(validator.validate({ categories, subcategories: [subcategory], practices: [{ ...validPractice(), subcategoryId: 'sub' }] })).toEqual([]);
  });

  it('rejects missing and cross-category references', () => {
    expect(validator.validate({ categories, subcategories: [subcategory], practices: [
      { ...validPractice(), subcategoryId: 'missing' },
      { ...validPractice(), id: 'second', categoryId: 'other', subcategoryId: 'sub' },
    ] })).toEqual([
      { path: 'practices.0.subcategoryId', message: 'Practice must reference an existing subcategory.' },
      { path: 'practices.1.subcategoryId', message: 'Practice subcategory must belong to its category.' },
    ]);
  });

  it('rejects invalid taxonomy and duplicate ids or orders within a category', () => {
    expect(validator.validate({ categories, subcategories: [subcategory, { ...subcategory }, { ...subcategory, id: 'unknown', categoryId: 'missing' }], practices: [] })).toEqual([
      { path: 'subcategories.1.id', message: 'Subcategory ids must be unique.' },
      { path: 'subcategories.1.order', message: 'Subcategory order values must be unique within a category.' },
      { path: 'subcategories.2.categoryId', message: 'Subcategory must reference an existing category.' },
    ]);
    expect(validator.validate({ categories, subcategories: [subcategory, { ...subcategory, id: 'other-sub', categoryId: 'other' }], practices: [] })).toEqual([]);
    expect(validator.isValid({ categories, subcategories: {}, practices: [] })).toBe(false);
  });

  it('rejects sparse arrays rather than skipping missing roles or rules', () => {
    const practiceValidator = new PracticeValidator();
    expect(practiceValidator.isValid({ ...validPractice(), roles: new Array(1) })).toBe(false);
    expect(practiceValidator.isValid({ ...validPractice(), compatibleRolePairs: new Array(1) })).toBe(false);
    expect(practiceValidator.isValid({ ...validPractice(), roles: [{ id: 'role', label: 'Role', perspective: 'active', applicability: { groupComposition: new Array(1) } }], compatibleRolePairs: [] })).toBe(false);
    expect(practiceValidator.isValid({ ...validPractice(), roles: [{ id: 'role', label: 'Role', perspective: 'active', contextAxes: new Array(1) }], compatibleRolePairs: [] })).toBe(false);
    expect(validator.isValid({ categories: new Array(1), practices: [] })).toBe(false);
  });
});
