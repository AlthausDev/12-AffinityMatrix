import { CATALOGUE_V3_CONTENT } from '../../../infrastructure/catalogue/v3/content/catalogue-content';
import {
  FINAL_CATALOGUE_GLOSSARY,
  splitFinalCatalogueGlossaryText,
} from './complete-glossary';
import { Locale } from '../locale';
import { cataloguePresentation } from '../../../infrastructure/catalogue/v3/catalogue-presentation';
import { CATALOGUE_V3_SUBCATEGORIES } from '../../../infrastructure/catalogue/v3/taxonomy/taxonomy';

function catalogueCopy(locale: Locale): readonly string[] {
  return CATALOGUE_V3_CONTENT.flatMap((category) => {
    const categoryCopy = locale === 'es'
      ? [category.es, category.descriptionEs]
      : [category.en, category.descriptionEn];

    const practiceCopy = category.practices.flatMap((practice) => {
      const copy: string[] = locale === 'es'
        ? [practice.es, practice.descriptionEs ?? '']
        : [practice.en, practice.descriptionEn ?? ''];

      for (const role of practice.pairedRoles ?? []) copy.push(locale === 'es' ? role.es : role.en);
      for (const role of Object.values(practice.roleLabels ?? {})) {
        if (role) copy.push(locale === 'es' ? role.es : role.en);
      }
      return copy;
    });

    return [...categoryCopy, ...practiceCopy].filter((value) => value.length > 0);
  });
}

function usedGlossaryIds(locale: Locale): ReadonlySet<string> {
  return new Set(
    catalogueCopy(locale).flatMap((copy) =>
      splitFinalCatalogueGlossaryText(copy, locale)
        .flatMap((segment) => segment.termId ? [segment.termId] : []),
    ),
  );
}

function normalized(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
}

function usesCanonicalTitle(locale: Locale, title: string): boolean {
  const canonical = normalized(title);
  return catalogueCopy(locale).some((copy) => normalized(copy).includes(canonical));
}

describe('catalogue glossary consistency', () => {
  for (const locale of ['es', 'en'] as const) {
    it(`uses every final ${locale} glossary concept in current catalogue copy`, () => {
      const used = usedGlossaryIds(locale);
      const missing = FINAL_CATALOGUE_GLOSSARY
        .filter((entry) => !used.has(entry.id))
        .map((entry) => `${entry.id}: ${locale === 'es' ? entry.titleEs : entry.titleEn}`);

      expect(missing).toEqual([]);
    });

    it(`uses every final ${locale} glossary title literally in current catalogue copy`, () => {
      const missing = FINAL_CATALOGUE_GLOSSARY
        .filter((entry) => !usesCanonicalTitle(locale, locale === 'es' ? entry.titleEs : entry.titleEn))
        .map((entry) => `${entry.id}: ${locale === 'es' ? entry.titleEs : entry.titleEn}`);

      expect(missing).toEqual([]);
    });
  }
});


describe('rendered catalogue glossary and editorial inventory', () => {
  for (const locale of ['es', 'en'] as const) {
    it(`audits all 510 projected practices and taxonomy copy in ${locale}`, () => {
      const known = new Set(FINAL_CATALOGUE_GLOSSARY.map(entry => entry.id));
      const ids = new Set<string>();
      const report = CATALOGUE_V3_CONTENT.map(category => {
        const counts = { category: category.id, practices: 0, withHints: 0, withoutHints: 0, genericDescriptions: 0 };
        for (const practice of category.practices) {
          expect(ids.has(practice.id)).toBe(false);
          ids.add(practice.id);
          const projected = cataloguePresentation.getPracticeText(practice.id)!;
          expect(projected, practice.id).toBeDefined();
          expect(projected.description[locale].trim().length, practice.id).toBeGreaterThan(0);
          const copy = [projected.label[locale], projected.description[locale], ...Object.values(projected.roleLabels ?? {}).flatMap(role => role ? [role[locale]] : [])];
          const segments = copy.flatMap(value => {
            const parts = splitFinalCatalogueGlossaryText(value, locale);
            expect(parts.map(part => part.text).join(''), practice.id).toBe(value);
            return parts;
          });
          for (const part of segments) if (part.termId) {
            expect(known.has(part.termId), practice.id).toBe(true);
            expect(part.definition?.trim().length, practice.id).toBeGreaterThan(0);
          }
          counts.practices++;
          if (segments.some(part => part.termId)) counts.withHints++; else counts.withoutHints++;
          if (/^(?:«[^»]+» (?:describe|expresa|se valora)|“[^”]+” (?:describes|expresses|is rated)|(?:Interés|Preferencia) por «|(?:Interest in|Preference for) “)/u.test(projected.description[locale])) counts.genericDescriptions++;
        }
        return counts;
      });
      expect(ids.size).toBe(510);
      expect(report.reduce((sum, category) => sum + category.genericDescriptions, 0)).toBe(0);
      for (const group of CATALOGUE_V3_SUBCATEGORIES) {
        const projected = cataloguePresentation.getSubcategories(group.categoryId).find(entry => entry.id === group.id)!;
        expect(projected.description[locale].trim().length, group.id).toBeGreaterThan(0);
      }
      console.log('CATALOGUE_COPY_AUDIT_046 ' + JSON.stringify({ locale, report }));
    });
  }
});
