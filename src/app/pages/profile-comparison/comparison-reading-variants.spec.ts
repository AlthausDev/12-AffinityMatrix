import { chooseReading, DISTANT_READINGS, MIXED_READINGS, MUTUAL_CURIOSITY, ONE_CURIOSITY, OVERVIEW_READINGS } from './comparison-reading-variants';
import { categoryEditorial, discoveryEditorial } from './comparison-editorial-copy';

describe('comparison editorial variety', () => {
  it('is deterministic, bilingual and uses more than one variant across identities', () => {
    const pool=MUTUAL_CURIOSITY;
    const keys=Array.from({length:24},(_,i)=>'practice-'+i);
    expect(new Set(keys.map(key=>chooseReading(pool,key)[0])).size).toBeGreaterThan(1);
    expect(chooseReading(pool,'sample')).toEqual(chooseReading(pool,'sample'));
    for (const items of [DISTANT_READINGS,MIXED_READINGS,MUTUAL_CURIOSITY,ONE_CURIOSITY,...Object.values(OVERVIEW_READINGS)]) {
      for (const [es,en] of items) { expect(es.length).toBeGreaterThan(20); expect(en.length).toBeGreaterThan(20); }
    }
  });
  it('keeps distant readings independent of list order', () => {
    expect(categoryEditorial('clothing-appearance','distant',0,true)).toBe(categoryEditorial('clothing-appearance','distant',8,true));
  });
  it('keeps curiosity distinct from a recommendation and guards higher-risk subjects', () => {
    expect(discoveryEditorial('edge','example',true,true)).toMatch(/seguridad|riesgo/);
    expect(discoveryEditorial('taboo-fantasies','example',true,true)).toMatch(/ficción|temática/);
    expect(discoveryEditorial('unknown','example',false,true)).not.toBe(discoveryEditorial('unknown','example',true,true));
  });
});
