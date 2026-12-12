import { isOneOf } from '../../shared/utils/type.utils';
import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { AnswerScope, TARGET_SITE_VALUES } from '../models/profile-answer';
import { SEX_VALUES } from '../models/profile-metadata';

const SCOPE_KEYS = ['counterpartSex', 'targetSite'] as const;

export class AnswerScopeValidator extends Validator<AnswerScope> {
  override validate(value: unknown, scopePath: string = 'scope'): ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: scopePath, message: 'Answer scope must be an object.' }];
    const issues = this.validateAllowedKeys(value, SCOPE_KEYS, scopePath);
    const counterpartSex = value['counterpartSex'];
    const targetSite = value['targetSite'];
    if (counterpartSex === undefined && targetSite === undefined) issues.push({ path: scopePath, message: 'Answer scope cannot be empty.' });
    if (counterpartSex !== undefined && !isOneOf(counterpartSex, SEX_VALUES)) {
      issues.push({ path: `${scopePath}.counterpartSex`, message: 'Counterpart sex uses an unsupported value.' });
    }
    if (targetSite !== undefined && !isOneOf(targetSite, TARGET_SITE_VALUES)) {
      issues.push({ path: `${scopePath}.targetSite`, message: 'Target site uses an unsupported value.' });
    }
    return issues;
  }
}

export const answerScopeValidator = new AnswerScopeValidator();
