/** Completion totals retain the existing practice-based denominator. */
export interface QuestionnaireProgress {
  readonly answered: number;
  readonly total: number;
  readonly percentage: number;
}

export function summarizeQuestionnaireProgress(entries: readonly Pick<QuestionnaireProgress, 'answered' | 'total'>[]): QuestionnaireProgress {
  const answered = entries.reduce((sum, entry) => sum + entry.answered, 0);
  const total = entries.reduce((sum, entry) => sum + entry.total, 0);
  return { answered, total, percentage: total === 0 ? 0 : Math.round(answered / total * 100) };
}
