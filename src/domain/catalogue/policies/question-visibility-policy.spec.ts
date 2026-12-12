import { AnswerScope } from '../../profile/models/profile-answer';
import { ProfileMetadata } from '../../profile/models/profile-metadata';
import { PracticeRole } from '../models/practice';
import { ProfileQuestionContext, QuestionVisibilityPolicy } from './question-visibility-policy';

class TestVisibilityPolicy extends QuestionVisibilityPolicy {
  relevanceChecks: number = 0;

  constructor(
    private readonly applicable: boolean,
    private readonly relevant: boolean,
  ) { super(); }

  override isRoleApplicable(_role: PracticeRole, _context: ProfileQuestionContext, _scope?: AnswerScope): boolean {
    return this.applicable;
  }

  protected override isRoleRelevant(_role: PracticeRole, _metadata: ProfileMetadata, _scope?: AnswerScope): boolean {
    this.relevanceChecks++;
    return this.relevant;
  }
}

const role: PracticeRole = { id: 'synthetic', label: 'Synthetic', perspective: 'neutral' };
const context = (enabled: boolean): ProfileQuestionContext => ({
  metadata: {}, settings: { filterQuestionnaireByMetadata: enabled },
});

describe('QuestionVisibilityPolicy template', () => {
  it('never applies the soft filter to an inapplicable role', () => {
    const policy = new TestVisibilityPolicy(false, true);
    expect(policy.isRoleVisible(role, context(false))).toBe(false);
    expect(policy.isRoleVisible(role, context(true))).toBe(false);
    expect(policy.relevanceChecks).toBe(0);
  });

  it('bypasses relevance only when the optional filter is disabled', () => {
    const policy = new TestVisibilityPolicy(true, false);
    expect(policy.isRoleVisible(role, context(false))).toBe(true);
    expect(policy.relevanceChecks).toBe(0);
    expect(policy.isRoleVisible(role, context(true))).toBe(false);
    expect(policy.relevanceChecks).toBe(1);
  });

  it('keeps visible an applicable role that satisfies the selected relevance policy', () => {
    const policy = new TestVisibilityPolicy(true, true);
    expect(policy.isRoleVisible(role, context(true))).toBe(true);
    expect(policy.relevanceChecks).toBe(1);
  });
});
