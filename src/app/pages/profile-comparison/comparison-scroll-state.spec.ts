import { activeComparisonSection } from './comparison-scroll-state';

describe('comparison scroll reading position', () => {
  const sections = [{id:'first',top:-200},{id:'second',top:110},{id:'third',top:650}];
  it('uses the reading line and handles sections above the viewport', () => {
    expect(activeComparisonSection(sections,96,false)).toBe('first');
    expect(activeComparisonSection(sections,120,false)).toBe('second');
    expect(activeComparisonSection(sections,700,false)).toBe('third');
  });
  it('handles short final sections and missing optional sections', () => {
    expect(activeComparisonSection(sections,96,true)).toBe('third');
    expect(activeComparisonSection([sections[1]!],0,false)).toBe('second');
    expect(activeComparisonSection([],96,true)).toBe('');
  });
});
