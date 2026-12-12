import { PracticeCatalogueValidator, PracticeValidator } from './practice-catalogue.validator';
import { ValidationIssue } from '../../shared/validation/validation-contract';

const practice = {
  id: 'synthetic', categoryId: 'category', label: 'Synthetic',
  roles: [{ id: 'role', label: 'Role', perspective: 'active' }],
  compatibleRolePairs: [],
};

describe('Catalogue validation contract characterization', () => {
  it('preserves ordered contextual, applicability and compatibility issues', () => {
    const issues: readonly ValidationIssue[] = new PracticeValidator().validate({
      ...practice,
      roles: [
        { ...practice.roles[0], applicability: {
          selfSex: ['male', 'male', 'invalid'], groupComposition: ['invalid'],
          selfProfileExclusions: [{}],
        }, contextAxes: ['targetSite'], contextValues: { targetSite: [] }, targetOwner: 'invalid' },
        { ...practice.roles[0], targetOwner: 'self' },
      ],
      compatibleRolePairs: [
        { leftRoleId: 'role', rightRoleId: 'missing' },
        { leftRoleId: 'missing', rightRoleId: 'role' },
      ],
    });
    expect(issues).toEqual([
      { path: 'roles.0.applicability.selfSex', message: 'Sex applicability cannot contain duplicates.' },
      { path: 'roles.0.applicability.selfSex', message: 'Sex applicability contains an unsupported value.' },
      { path: 'roles.0.applicability.groupComposition', message: 'Group composition contains an unsupported sex value.' },
      { path: 'roles.0.applicability.selfProfileExclusions.0', message: 'Self-profile exclusion must declare at least one criterion.' },
      { path: 'roles.0.contextValues.targetSite', message: 'Target-site values must be a non-empty array.' },
      { path: 'roles.0.contextValues.targetSite', message: 'Target-site context requires explicit allowed values.' },
      { path: 'roles.0.targetOwner', message: 'Target owner uses an unsupported value.' },
      { path: 'roles.1.id', message: 'Role ids must be unique within a practice.' },
      { path: 'roles.1.targetOwner', message: 'Target owner only applies to target-site scoped roles.' },
      { path: 'compatibleRolePairs.0.rightRoleId', message: 'Compatibility pair must reference an existing role.' },
      { path: 'compatibleRolePairs.1.leftRoleId', message: 'Compatibility pair must reference an existing role.' },
      { path: 'compatibleRolePairs.1', message: 'Compatibility pairs cannot be duplicated in either direction.' },
    ]);
  });

  it('preserves aggregate error prefixes and duplicate checks even for invalid entries', () => {
    expect(new PracticeCatalogueValidator().validate({
      categories: [{ id: 'category', label: '', order: 0 }, { id: 'category', label: 'Valid', order: 0 }],
      practices: [practice, { ...practice, categoryId: 'missing', roles: [] }],
    })).toEqual([
      { path: 'categories.0.label', message: 'Label must contain 1 to 160 characters.' },
      { path: 'categories.1.id', message: 'Category ids must be unique.' },
      { path: 'categories.1.order', message: 'Category order values must be unique.' },
      { path: 'practices.1.roles', message: 'Practice must contain between 1 and 32 roles.' },
      { path: 'practices.1.id', message: 'Practice ids must be unique.' },
      { path: 'practices.1.categoryId', message: 'Practice must reference an existing category.' },
    ]);
  });
});
