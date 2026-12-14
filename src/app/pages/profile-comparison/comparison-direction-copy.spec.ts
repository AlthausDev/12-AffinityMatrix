import { groupDirections } from './comparison-direction-copy';

describe('compact comparison directions', () => {
  it('combines reciprocal matches at the same site and groups identical directions across sites', () => {
    expect(groupDirections([
      {direction:'left-to-right',targetSite:'anal'},{direction:'right-to-left',targetSite:'anal'},
      {direction:'left-to-right',targetSite:'mouth'},{direction:'right-to-left',targetSite:'mouth'},
      {direction:'right-to-left',targetSite:'vaginal'},{direction:'parallel',targetSite:'anal'},
    ])).toEqual([
      {direction:'bidirectional',sites:['anal','mouth']},
      {direction:'right-to-left',sites:['vaginal']},
      {direction:'parallel',sites:['anal']},
    ]);
  });
  it('never invents reciprocity across different sites or attaches unscoped evidence to a site', () => {
    expect(groupDirections([
      {direction:'left-to-right',targetSite:'anal'},{direction:'right-to-left',targetSite:'mouth'},
      {direction:'left-to-right'},
    ])).toEqual([
      {direction:'left-to-right',sites:[]},{direction:'left-to-right',sites:['anal']},
      {direction:'right-to-left',sites:['mouth']},
    ]);
  });
  it('supports unscoped mutual and parallel matches without invented arrows', () => {
    expect(groupDirections([],['mutual','parallel'])).toEqual([
      {direction:'mutual',sites:[]},{direction:'parallel',sites:[]},
    ]);
  });
});
