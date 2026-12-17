import type { ComparisonOverview } from '../../../application/comparison/comparison-overview';

/** Keep the screen and both report renderers on the same mutually exclusive groups. */
export function comparisonDistribution(result:ComparisonOverview) {
  return [
    {kind:'common',key:'comparison.chart.common',count:result.commonGroundCount-result.discussionCount},
    {kind:'discuss',key:'comparison.chart.discuss',count:result.discussionCount},
    {kind:'unshared',key:'comparison.chart.unshared',count:result.answeredInteractionCount-result.commonGroundCount-result.boundaryCount},
    {kind:'boundaries',key:'comparison.chart.boundaries',count:result.boundaryCount},
  ] as const;
}
