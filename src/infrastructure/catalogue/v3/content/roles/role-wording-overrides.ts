import { CatalogueCategorySeed, CatalogueRoleLabelsSeed } from '../catalogue-seed';

const PRACTICE_ROLE_WORDING: Readonly<Record<string, CatalogueRoleLabelsSeed>> = {
  'solo-masturbation': selfRole('Masturbate on my own', 'Masturbarme en solitario'),
  'hands-free-masturbation': selfRole('Masturbate without using my hands', 'Masturbarme sin usar las manos'),
  handjob: roles('Stimulate the other person’s penis by hand', 'Estimular manualmente el pene de la otra persona', 'Have my penis stimulated by hand', 'Que estimulen manualmente mi pene'),
  'vulva-hand-stimulation': roles('Stimulate the other person’s vulva by hand', 'Estimular manualmente la vulva de la otra persona', 'Have my vulva stimulated by hand', 'Que estimulen manualmente mi vulva'),
  'clitoral-stimulation': roles('Stimulate the other person’s clitoris', 'Estimular el clítoris de la otra persona', 'Have my clitoris stimulated', 'Que estimulen mi clítoris'),
  'fingering-vaginal': roles('Use fingers vaginally on the other person', 'Estimular vaginalmente a otra persona con los dedos', 'Receive vaginal fingering', 'Recibir estimulación vaginal con los dedos'),
  'fingering-anal': roles('Use fingers anally on the other person', 'Estimular analmente a otra persona con los dedos', 'Receive anal fingering', 'Recibir estimulación anal con los dedos'),
  'hand-over-mouth': roles('Cover the other person’s mouth with my hand', 'Tapar la boca de la otra persona con la mano', 'Have my mouth covered by hand', 'Que me tapen la boca con la mano'),
  'touching-over-clothes': roles('Touch the other person over clothing', 'Tocar a otra persona sobre la ropa', 'Be touched over clothing', 'Que me toquen sobre la ropa'),
  'touching-under-clothes': roles('Touch the other person under clothing', 'Tocar a otra persona bajo la ropa', 'Be touched under clothing', 'Que me toquen bajo la ropa'),
  'breast-stimulation-by-hand': roles('Stimulate the other person’s breasts by hand', 'Estimular manualmente el pecho de la otra persona', 'Have my breasts stimulated by hand', 'Que estimulen manualmente mi pecho'),
  'nipple-stimulation-by-hand': roles('Stimulate the other person’s nipples by hand', 'Estimular manualmente los pezones de la otra persona', 'Have my nipples stimulated by hand', 'Que estimulen manualmente mis pezones'),
  'perineum-massage': roles('Massage the other person’s perineum', 'Masajear el perineo de la otra persona', 'Receive perineum massage', 'Recibir masaje en el perineo'),
  'prostate-massage-manual': roles('Massage the other person’s prostate manually', 'Masajear manualmente la próstata de la otra persona', 'Receive manual prostate massage', 'Recibir masaje manual de próstata'),

  cunnilingus: roles('Perform cunnilingus', 'Hacer cunnilingus', 'Receive cunnilingus', 'Recibir cunnilingus'),
  fellatio: roles('Perform fellatio', 'Hacer una felación', 'Receive fellatio', 'Recibir una felación'),
  'deep-throat': roles('Deep-throat the other person', 'Hacer garganta profunda a otra persona', 'Have the other person deep-throat me', 'Que la otra persona me haga garganta profunda'),
  'oral-teasing': roles('Tease the other person orally', 'Provocar oralmente a otra persona', 'Receive oral teasing', 'Recibir provocación oral'),
  'oral-anal': roles('Perform anilingus / rimming', 'Hacer anilingus / rimming', 'Receive anilingus / rimming', 'Recibir anilingus / rimming'),
  'oral-nipples': roles('Stimulate the other person’s nipples orally', 'Estimular oralmente los pezones de la otra persona', 'Receive oral nipple stimulation', 'Recibir estimulación oral de pezones'),
  'oral-breasts': roles('Stimulate the other person’s breasts orally', 'Estimular oralmente el pecho de la otra persona', 'Receive oral breast stimulation', 'Recibir estimulación oral del pecho'),
  'oral-fingers': roles('Suck the other person’s fingers', 'Chupar los dedos de la otra persona', 'Have my fingers sucked', 'Que me chupen los dedos'),
  'oral-toes': roles('Suck the other person’s toes', 'Chupar los dedos de los pies de la otra persona', 'Have my toes sucked', 'Que me chupen los dedos de los pies'),

  'vaginal-penetration': roles('Penetrate the other person vaginally', 'Penetrar vaginalmente a otra persona', 'Be penetrated vaginally', 'Recibir penetración vaginal'),
  'anal-penetration': roles('Penetrate the other person anally', 'Penetrar analmente a otra persona', 'Be penetrated anally', 'Recibir penetración anal'),
  'shallow-penetration': roles('Use shallow penetration on the other person', 'Penetrar superficialmente a otra persona', 'Receive shallow penetration', 'Recibir penetración superficial'),
  'deep-penetration': roles('Penetrate the other person deeply', 'Penetrar profundamente a otra persona', 'Receive deep penetration', 'Recibir penetración profunda'),
  'slow-penetration': roles('Penetrate the other person slowly', 'Penetrar lentamente a otra persona', 'Receive slow penetration', 'Recibir penetración lenta'),
  'rough-penetration': roles('Use intense penetration on the other person', 'Penetrar intensamente a otra persona', 'Receive intense penetration', 'Recibir penetración intensa'),
  'fisting-vaginal': roles('Perform vaginal fisting on the other person', 'Hacer fisting vaginal a otra persona', 'Receive vaginal fisting', 'Recibir fisting vaginal'),
  'fisting-anal': roles('Perform anal fisting on the other person', 'Hacer fisting anal a otra persona', 'Receive anal fisting', 'Recibir fisting anal'),
  'prostate-penetration': roles('Use prostate-focused penetration on the other person', 'Penetrar a otra persona buscando estimular la próstata', 'Receive prostate-focused penetration', 'Recibir penetración orientada a la próstata'),
  'cervix-contact': roles('Use deep penetration with cervical contact', 'Penetrar profundamente buscando contacto cervical', 'Receive penetration with cervical contact', 'Recibir penetración con contacto cervical'),

  'clothed-sex': stateRoles('Be fully clothed', 'Estar completamente vestido/a', 'The other person is fully clothed', 'Que la otra persona esté completamente vestida'),
  'partial-nudity': stateRoles('Keep some clothing on', 'Mantener parte de la ropa puesta', 'The other person keeps some clothing on', 'Que la otra persona mantenga parte de la ropa puesta'),
  'full-nudity': stateRoles('Be fully nude', 'Estar completamente desnudo/a', 'The other person is fully nude', 'Que la otra persona esté completamente desnuda'),

  'hands-free-orgasm': selfRole('Have an orgasm without using my hands', 'Tener un orgasmo sin usar las manos'),
  swallowing: stateRoles('Swallow semen', 'Tragar semen', 'The other person swallows semen', 'Que la otra persona trague semen'),
  'spitting-semen': stateRoles('Spit semen out', 'Escupir semen', 'The other person spits semen out', 'Que la otra persona escupa semen'),
  'urine-drinking': stateRoles('Drink urine', 'Beber orina', 'The other person drinks urine', 'Que la otra persona beba orina'),
  'female-ejaculation': stateRoles('Experience squirting / female ejaculation', 'Experimentar squirting / eyaculación femenina', 'The other person experiences squirting / female ejaculation', 'Que la otra persona experimente squirting / eyaculación femenina'),

  'spitting-on-body': roles('Spit on the other person’s body', 'Escupir sobre el cuerpo de la otra persona', 'Be spat on', 'Que escupan sobre mi cuerpo'),
  'spitting-in-mouth': roles('Spit into the other person’s mouth', 'Escupir en la boca de la otra persona', 'Receive saliva in my mouth', 'Recibir saliva en mi boca'),
  drooling: roles('Drool onto the other person', 'Babear sobre la otra persona', 'Have the other person drool on me', 'Que la otra persona babee sobre mí'),
  'semen-on-face': roles('Ejaculate on the other person’s face', 'Eyacular sobre la cara de la otra persona', 'Receive semen on my face', 'Recibir semen en la cara'),
  'semen-on-breasts': roles('Ejaculate on the other person’s chest', 'Eyacular sobre el pecho de la otra persona', 'Receive semen on my chest', 'Recibir semen en el pecho'),
  'semen-on-buttocks': roles('Ejaculate on the other person’s buttocks', 'Eyacular sobre los glúteos de la otra persona', 'Receive semen on my buttocks', 'Recibir semen en los glúteos'),
  'semen-in-mouth': roles('Ejaculate into the other person’s mouth', 'Eyacular en la boca de la otra persona', 'Receive semen in my mouth', 'Recibir semen en mi boca'),
  'urine-play': roles('Urinate on the other person', 'Orinar sobre la otra persona', 'Be urinated on', 'Que orinen sobre mí'),
  'blood-play': roles('Use blood with the other person', 'Usar sangre con otra persona', 'Have blood used with me', 'Que usen sangre conmigo'),
  'sweat-licking': roles('Lick sweat from the other person', 'Lamer el sudor de la otra persona', 'Have my sweat licked', 'Que laman mi sudor'),
  'food-body-play': roles('Put food on the other person’s body', 'Poner comida sobre el cuerpo de la otra persona', 'Have food used on my body', 'Que usen comida sobre mi cuerpo'),
  'oil-body-play': roles('Use body oil on the other person', 'Usar aceite corporal sobre la otra persona', 'Have body oil used on me', 'Que usen aceite corporal sobre mí'),
};

export function applyRoleWordingOverrides(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  return content.map((category) => ({
    ...category,
    practices: category.practices.map((practice) => ({
      ...practice,
      ...(PRACTICE_ROLE_WORDING[practice.id]
        ? { roleLabels: { ...practice.roleLabels, ...PRACTICE_ROLE_WORDING[practice.id] } }
        : {}),
    })),
  }));
}

function roles(
  giveEn: string,
  giveEs: string,
  receiveEn: string,
  receiveEs: string,
): CatalogueRoleLabelsSeed {
  return {
    give: { en: giveEn, es: giveEs },
    receive: { en: receiveEn, es: receiveEs },
  };
}

function stateRoles(
  selfEn: string,
  selfEs: string,
  partnerEn: string,
  partnerEs: string,
): CatalogueRoleLabelsSeed {
  return {
    'self-state': { en: selfEn, es: selfEs },
    'partner-state': { en: partnerEn, es: partnerEs },
  };
}

function selfRole(en: string, es: string): CatalogueRoleLabelsSeed {
  return { self: { en, es } };
}
