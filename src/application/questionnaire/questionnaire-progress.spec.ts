import { summarizeQuestionnaireProgress } from './questionnaire-progress';

describe('Questionnaire completion', () => {
  it('aggregates counts before rounding rather than averaging percentages', () => {
    expect(summarizeQuestionnaireProgress([{ answered: 1, total: 1 }, { answered: 1, total: 9 }]))
      .toEqual({ answered: 2, total: 10, percentage: 20 });
    expect(summarizeQuestionnaireProgress([])).toEqual({ answered: 0, total: 0, percentage: 0 });
    expect(summarizeQuestionnaireProgress([{ answered: 2, total: 3 }]).percentage).toBe(67);
  });
});
