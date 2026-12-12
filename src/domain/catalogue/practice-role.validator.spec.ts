import { PracticeRoleValidator } from './practice-role.validator';

const validator = new PracticeRoleValidator();
const role = { id: 'role', label: 'Role', perspective: 'active' };

describe('PracticeRoleValidator', () => {
  it('accepts a role independently of its owning practice', () => {
    expect(validator.inspect(role)).toEqual({ valid: true, value: role });
  });

  it('checks uniqueness against context without mutating it', () => {
    const roleIds = new Set(['role']);
    expect(validator.validate({ ...role, perspective: 'invalid' }, 'roles.2', roleIds)).toEqual([
      { path: 'roles.2.id', message: 'Role ids must be unique within a practice.' },
      { path: 'roles.2.perspective', message: 'Role perspective uses an unsupported value.' },
    ]);
    expect(validator.validate({ ...role, id: 'other' }, 'roles.3', roleIds)).toEqual([]);
    expect([...roleIds]).toEqual(['role']);
  });
});
