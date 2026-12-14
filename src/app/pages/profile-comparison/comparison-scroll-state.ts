export interface ComparisonSectionPosition {
  readonly id: string;
  readonly top: number;
}

/** Select the last section whose start has crossed the reading line.
 * Before the first section use the first; near the document end use the last. */
export function activeComparisonSection(
  sections: readonly ComparisonSectionPosition[], readingLine: number, atEnd: boolean,
): string {
  if (!sections.length) return '';
  if (atEnd) return sections.at(-1)!.id;
  let active = sections[0]!.id;
  for (const section of sections) {
    if (section.top > readingLine) break;
    active = section.id;
  }
  return active;
}
