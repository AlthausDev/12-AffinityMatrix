import { CatalogueCategorySeed, CataloguePracticeSeed } from '../catalogue-seed';

/** Practice ids intentionally restored after an earlier pre-release semantic retirement. */
export const REACTIVATED_V3_PRACTICE_IDS = new Set<string>([
  'squirting-on-partner',
  'orgasm-on-command',
]);

const SQUIRTING_ON_PARTNER: CataloguePracticeSeed = {
  id: 'squirting-on-partner',
  en: 'Squirting on the other person',
  es: 'Squirting sobre la otra persona',
  kind: 'directed',
  counterpartScoped: true,
  actorSex: 'female',
  descriptionEn: 'Squirting directly onto the other person. This is separate from simply experiencing squirting because the fluid landing on the other person is part of the preference.',
  descriptionEs: 'Hacer squirting directamente sobre la otra persona. Se separa de simplemente experimentar squirting porque que el fluido caiga sobre la otra persona forma parte de la preferencia.',
  roleLabels: {
    give: { en: 'Squirt on the other person', es: 'Hacer squirting sobre la otra persona' },
    receive: { en: 'Have the other person squirt on me', es: 'Que la otra persona haga squirting sobre mí' },
  },
};

export function addFinalRolePractices(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => {
    if (category.id !== 'fluids') return category;
    const withoutDuplicate = category.practices.filter((practice) => practice.id !== SQUIRTING_ON_PARTNER.id);
    return { ...category, practices: [...withoutDuplicate, SQUIRTING_ON_PARTNER] };
  });
}
