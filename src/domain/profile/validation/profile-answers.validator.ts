import { ValidationIssue } from '../../shared/validation/validation-contract';
import { Validator } from '../../shared/validation/validator';
import { ProfileAnswers } from '../models/profile-answer';
import { PracticeAnswerValidator, practiceAnswerValidator } from './practice-answer.validator';

const MAX_ANSWER_COUNT = 10_000;

export class ProfileAnswersValidator extends Validator<ProfileAnswers> {
  constructor(private readonly answerValidator: PracticeAnswerValidator = practiceAnswerValidator) { super(); }

  override validate(value: unknown): readonly ValidationIssue[] {
    if (!this.isRecord(value)) return [{ path: 'answers', message: 'Answers must be an object.' }];
    const entries: [string, unknown][] = Object.entries(value);
    if (entries.length > MAX_ANSWER_COUNT) return [{ path: 'answers', message: `A profile cannot contain more than ${MAX_ANSWER_COUNT} answers.` }];
    return entries.flatMap(([key, answer]): readonly ValidationIssue[] =>
      this.answerValidator.validate(answer, `answers.${key}`, key),
    );
  }
}

export const profileAnswersValidator = new ProfileAnswersValidator();
