export interface CatalogueSubcategorySeed {
  readonly id: string;
  readonly categoryId: string;
  readonly en: string;
  readonly es: string;
  readonly descriptionEn: string;
  readonly descriptionEs: string;
  readonly order: number;
  /** Stable practice ids. Moving an id between subcategories never changes answer identity. */
  readonly practiceIds: readonly string[];
}

const subcategory = (
  id: string,
  categoryId: string,
  en: string,
  es: string,
  descriptionEn: string,
  descriptionEs: string,
  order: number,
  practiceIds: readonly string[],
): CatalogueSubcategorySeed => ({ id, categoryId, en, es, descriptionEn, descriptionEs, order, practiceIds });

/**
 * 0.2 questionnaire taxonomy.
 *
 * Taxonomy is deliberately separate from practice identity: practice/role/scope remain the
 * persistence keys, while these groups may evolve as the catalogue is reorganised.
 * Categories are migrated incrementally; categories without entries continue to render flat.
 */
export const CATALOGUE_V3_SUBCATEGORIES: readonly CatalogueSubcategorySeed[] = [
  subcategory(
    'affectionate-contact', 'affection-intimacy', 'Affection & closeness', 'Afecto y cercanía',
    "A kiss, a tender touch, a hand held: small gestures that bring people closer.",
    "Un beso, una caricia, una mano entrelazada: pequeños gestos que acercan.", 0,
    ['kissing', 'making-out', 'verbal-affection', 'holding-hands', 'hair-stroking', 'face-caressing', 'back-rubs', 'skin-to-skin-contact', 'cuddling', 'spooning'],
  ),
  subcategory(
    'shared-intimacy', 'affection-intimacy', 'Shared intimacy', 'Intimidad compartida',
    "Quiet moments together, from sharing a bath to resting close or enjoying a massage.",
    "Compartir un baño, descansar juntos o disfrutar de un masaje: momentos de intimidad.", 1,
    ['sleeping-naked-together', 'showering-together', 'bathing-together', 'sensual-massage'],
  ),

  subcategory(
    'sexual-tone-atmosphere', 'sexual-style', 'Tone & atmosphere', 'Tono y ambiente',
    "Romance, humour, passion or competition: the mood that gives an encounter its character.",
    "Romanticismo, humor, pasión o competición: el ambiente que da carácter al encuentro.", 0,
    ['romantic-sex', 'passionate-sex', 'playful-sex', 'competitive-sex', 'eye-contact'],
  ),
  subcategory(
    'sexual-rhythm-timing', 'sexual-style', 'Rhythm & timing', 'Ritmo y momento',
    "Taking your time or keeping things brief: duration, foreplay and timing.",
    "Sin prisas o en un encuentro breve: duración, preliminares y momentos del día.", 1,
    ['slow-sex', 'quickies', 'extended-foreplay', 'morning-sex', 'sleepy-sex'],
  ),

  subcategory(
    'clothing-nudity', 'clothing-appearance', 'Clothing & nudity', 'Vestimenta y desnudez',
    "Fully dressed, partly undressed or naked: different ways of presenting the body.",
    "Con ropa, con parte del cuerpo al descubierto o sin prendas: distintas formas de mostrarse.", 0,
    ['clothed-sex', 'partial-nudity', 'full-nudity'],
  ),
  subcategory(
    'lingerie-intimate-styling', 'clothing-appearance', 'Lingerie & intimate styling', 'Lencería y estilismo íntimo',
    "Lingerie, stockings, lace and satin: the visual appeal and feel of intimate clothing.",
    "Lencería, medias, encaje y satén: la estética y el tacto de las prendas íntimas.", 1,
    ['lingerie', 'stockings', 'thigh-highs', 'garter-belts', 'corsets', 'bodysuits', 'lace-clothing', 'silk-satin'],
  ),
  subcategory(
    'fetish-materials-accessories', 'clothing-appearance', 'Fetish materials & accessories', 'Materiales y accesorios fetichistas',
    "Leather, latex, footwear and accessories: materials and details with a character of their own.",
    "Cuero, látex, calzado y accesorios: materiales y detalles con una estética propia.", 2,
    ['high-heels', 'boots', 'leather-clothing', 'latex-clothing', 'pvc-clothing', 'harnesses-fashion', 'chokers', 'collars-fashion', 'masks', 'gloves'],
  ),
  subcategory(
    'looks-roles-expression', 'clothing-appearance', 'Looks, roles & expression', 'Estética, roles y expresión',
    "From everyday outfits to costumes and body paint: appearance as a form of expression.",
    "De la ropa cotidiana al disfraz y la pintura corporal: la apariencia como forma de expresión.", 3,
    ['suits', 'uniforms', 'sportswear', 'cosplay', 'cross-dressing', 'body-paint'],
  ),

  subcategory(
    'masturbation-modes', 'manual-masturbation', 'Solo & shared masturbation', 'Masturbación individual y compartida',
    "Masturbation alone or together, including hands-free forms and consensual observation.",
    "Masturbación a solas o en compañía, incluidas las formas sin manos y la observación acordada.", 0,
    ['solo-masturbation', 'hands-free-masturbation', 'masturbating-together', 'watch-partner-masturbate'],
  ),
  subcategory(
    'touch-guidance', 'manual-masturbation', 'Touch & guidance', 'Tacto y guía',
    "Touch over or under clothing, and preferences about guiding a partner's touch.",
    "Caricias por encima o debajo de la ropa y distintas formas de guiar el contacto de la pareja.", 1,
    ['guided-touch', 'touching-over-clothes', 'touching-under-clothes'],
  ),
  subcategory(
    'manual-genital-anal-stimulation', 'manual-masturbation', 'Genital & anal manual stimulation', 'Estimulación manual genital y anal',
    "Manual genital and anal stimulation, including mutual forms and distinct roles.",
    "Estimulación manual genital y anal, incluidas las formas mutuas y sus distintos roles.", 2,
    ['mutual-handjobs', 'handjob', 'vulva-hand-stimulation', 'clitoral-stimulation', 'fingering-vaginal', 'fingering-anal'],
  ),
  subcategory(
    'other-erogenous-manual-stimulation', 'manual-masturbation', 'Other erogenous stimulation', 'Otras zonas erógenas',
    "Manual stimulation of other sensitive areas, including the chest and perineum.",
    "Estimulación manual de otras zonas sensibles, entre ellas el pecho y el perineo.", 3,
    ['breast-stimulation-by-hand', 'nipple-stimulation-by-hand', 'perineum-massage', 'prostate-massage-manual'],
  ),

  subcategory(
    'genital-oral-sex', 'oral', 'Genital oral sex', 'Sexo oral genital',
    "Genital oral stimulation, with distinct practices, roles and intensity preferences.",
    "Estimulación oral de los genitales, con distintas prácticas, roles e intensidades.", 0,
    ['cunnilingus', 'fellatio', 'deep-throat', 'oral-teasing'],
  ),
  subcategory(
    'anal-body-oral-stimulation', 'oral', 'Anal & body-focused oral stimulation', 'Estimulación oral anal y corporal',
    "Oral stimulation of the anus and other sensitive areas beyond the genitals.",
    "Estimulación oral del ano y otras zonas sensibles del cuerpo, más allá de los genitales.", 1,
    ['oral-anal', 'oral-nipples', 'oral-breasts', 'oral-fingers', 'oral-toes'],
  ),

  subcategory(
    'penetration-types-targets', 'penetration', 'Types & target areas', 'Tipos y zonas de penetración',
    "Vaginal and anal penetration, including preferences focused on particular internal areas.",
    "Penetración vaginal y anal, incluidas las preferencias centradas en zonas internas concretas.", 0,
    ['vaginal-penetration', 'anal-penetration', 'prostate-penetration', 'cervix-contact'],
  ),
  subcategory(
    'penetration-depth-pace-intensity', 'penetration', 'Depth, pace & intensity', 'Profundidad, ritmo e intensidad',
    "Depth, pace and physical intensity as separate aspects of penetration.",
    "Profundidad, ritmo e intensidad física como aspectos diferenciados de la penetración.", 1,
    ['shallow-penetration', 'deep-penetration', 'slow-penetration', 'rough-penetration'],
  ),
  subcategory(
    'double-penetration-fisting', 'penetration', 'Double penetration & fisting', 'Doble penetración y fisting',
    "Double penetration and fisting within a single vaginal or anal site, rated separately.",
    "Doble penetración y fisting en una misma zona vaginal o anal, valorados por separado.", 2,
    ['double-vaginal-penetration', 'double-anal-penetration', 'fisting-vaginal', 'fisting-anal'],
  ),
  subcategory(
    'simultaneous-multi-site-penetration', 'penetration', 'Simultaneous multi-site penetration', 'Penetración simultánea en varias zonas',
    "Simultaneous penetration involving combinations of vaginal, anal and oral sites.",
    "Penetración simultánea que combina distintas zonas: vaginal, anal y oral.", 3,
    ['simultaneous-vaginal-anal-penetration', 'simultaneous-vaginal-oral-penetration', 'simultaneous-anal-oral-penetration', 'simultaneous-vaginal-anal-oral-penetration'],
  ),

  subcategory(
    'positions-face-to-face-close', 'sexual-positions', 'Face-to-face & close contact', 'Cara a cara y cercanía',
    "Face-to-face positions, shared eye contact and physical closeness.",
    "Posturas cara a cara, donde la cercanía física y la posibilidad de mirarse tienen protagonismo.", 0,
    ['missionary', 'side-by-side-face-to-face', 'kneeling-face-to-face', 'seated-penetration', 'lotus-position'],
  ),
  subcategory(
    'positions-on-top-rear', 'sexual-positions', 'On top & from behind', 'Encima y desde atrás',
    "Positions with one person on top or with a rear-entry arrangement.",
    "Posturas con una persona encima o con una disposición corporal desde atrás.", 1,
    ['cowgirl', 'reverse-cowgirl', 'doggy-style', 'prone-rear-entry', 'spooning-penetration'],
  ),
  subcategory(
    'positions-support-angles-physical', 'sexual-positions', 'Support, angles & physical positions', 'Apoyo, ángulos y posiciones físicas',
    "Positions shaped by support, elevation, angles, balance or active physical coordination.",
    "Posturas en las que los apoyos, la altura, los ángulos o el equilibrio marcan la diferencia.", 2,
    ['legs-on-shoulders', 'butterfly-position', 't-position', 'standing-penetration', 'against-wall', 'standing-carry', 'wheelbarrow-position', 'bridge-position'],
  ),
  subcategory(
    'positions-oral', 'sexual-positions', 'Oral positions', 'Posturas orales',
    'Body arrangements whose defining geometry centres on giving or receiving oral stimulation.',
    'Colocaciones corporales cuya geometría se centra en dar o recibir estimulación oral.', 3,
    ['sixty-nine', 'face-sitting'],
  ),

  subcategory(
    'toys-vibrators-remote', 'toys', 'Vibrators & remote stimulation', 'Vibradores y estimulación remota',
    "Vibrators of different shapes and sizes, including wearable and remote-controlled devices.",
    "Vibradores de distintas formas y tamaños, incluidos los dispositivos llevables y de control remoto.", 0,
    ['vibrator', 'wand-vibrator', 'bullet-vibrator', 'rabbit-vibrator', 'wearable-vibrator', 'remote-control-toy'],
  ),
  subcategory(
    'toys-dildos-penetrative', 'toys', 'Dildos & penetrative toys', 'Dildos y juguetes de penetración',
    "Penetrative toys distinguished by shape, material, fantasy design or mounting.",
    "Juguetes de penetración que se distinguen por su forma, material, diseño o sistema de sujeción.", 1,
    ['dildo', 'special-material-dildo', 'fantasy-shaped-dildo', 'double-ended-dildo', 'vacuum-cup-toys'],
  ),
  subcategory(
    'toys-anal-prostate', 'toys', 'Anal & prostate toys', 'Juguetes anales y de próstata',
    'Toys designed primarily for anal insertion, graduated anal stimulation or targeted prostate stimulation.',
    'Juguetes diseñados principalmente para inserción anal, estimulación anal progresiva o estimulación dirigida de la próstata.', 2,
    ['anal-plug', 'vibrating-anal-plug', 'anal-beads', 'prostate-massager', 'butt-plug-tail'],
  ),
  subcategory(
    'toys-strap-ons', 'toys', 'Strap-ons & wearable penetration', 'Strap-ons y penetración llevable',
    "Wearable penetrative toys, with or without a harness, and their different roles.",
    "Juguetes de penetración llevables, con o sin arnés, y sus distintos roles.", 3,
    ['strap-on', 'strapless-strap-on'],
  ),
  subcategory(
    'toys-penis-masturbators', 'toys', 'Penis toys & masturbators', 'Juguetes para pene y masturbadores',
    "Sleeves, rings, pumps and manual or powered masturbators for penile stimulation or support.",
    "Fundas, anillos, bombas y masturbadores manuales o motorizados para el pene.", 4,
    ['penis-sleeve', 'cock-ring', 'vibrating-cock-ring', 'masturbator-sleeve', 'automatic-masturbator', 'penis-pump'],
  ),
  subcategory(
    'toys-suction-pelvic-sensation', 'toys', 'Suction, pelvic-floor & sensation toys', 'Succión, suelo pélvico y juguetes de sensación',
    "Accessories for localised sensations, suction, air pulses or pelvic-floor resistance.",
    "Accesorios de sensación localizada, succión, pulsos de aire o resistencia del suelo pélvico.", 5,
    ['clitoral-suction-toy', 'kegel-balls', 'nipple-suction-cups', 'pinwheel'],
  ),
  subcategory(
    'toys-machines-furniture-positioning', 'toys', 'Machines, furniture & positioning', 'Máquinas, mobiliario y posicionamiento',
    "Machines, furniture and supports for movement, positioning or body weight.",
    "Máquinas, mobiliario y apoyos relacionados con el movimiento, la postura o el peso corporal.", 6,
    ['sex-machine', 'sex-swing', 'positioning-pillow'],
  ),

  subcategory(
    'orgasm-delay-denial', 'orgasm-control', 'Edging, delay & denial', 'Edging, retraso y negación',
    "The timing of orgasm: edging, delay, agreed denial or experiences without climax.",
    "El tiempo del orgasmo: edging, retraso, negación acordada o encuentros sin clímax.", 0,
    ['edging', 'orgasm-denial', 'orgasm-control', 'no-orgasm-sex'],
  ),
  subcategory(
    'orgasm-altered-overstimulation', 'orgasm-control', 'Altered climax & overstimulation', 'Clímax alterado y sobreestimulación',
    "Altered or interrupted orgasm and continued stimulation, as distinct preferences.",
    "Orgasmo alterado o interrumpido y estimulación continuada, como preferencias diferenciadas.", 1,
    ['ruined-orgasm', 'forced-orgasm', 'post-orgasm-stimulation', 'overstimulation'],
  ),
  subcategory(
    'orgasm-patterns-shared', 'orgasm-control', 'Orgasm patterns & coordination', 'Patrones y coordinación del orgasmo',
    "Repeated, simultaneous or hands-free orgasms, with different patterns of coordination.",
    "Orgasmos repetidos, simultáneos o sin manos: distintas formas de coordinación del clímax.", 2,
    ['multiple-orgasms', 'simultaneous-orgasm', 'hands-free-orgasm'],
  ),

  subcategory(
    'body-face-hair-head', 'body-fetishes', 'Face, hair & head', 'Rostro, pelo y cabeza',
    'Attraction focused on facial features, hair length or style, facial hair and nearby head or neck features.',
    'Atracción centrada en rasgos faciales, longitud o estilo del pelo, vello facial y zonas cercanas de cabeza o cuello.', 0,
    ['lips', 'tongue', 'hair', 'hair-length-short', 'hair-length-medium', 'hair-length-long', 'shaved-bald-head', 'facial-hair', 'ears', 'neck'],
  ),
  subcategory(
    'body-torso-build-stature', 'body-fetishes', 'Torso, build & stature', 'Torso, complexión y estatura',
    'Attraction to the chest, breasts, nipples, musculature, overall body build or perceived height.',
    'Atracción por el torso, pecho, pezones, musculatura, complexión general o estatura percibida.', 1,
    ['chest-general', 'breast-size-small', 'breast-size-average', 'breast-size-large', 'nipples', 'muscles', 'slim-build', 'curvy-build', 'stocky-build', 'stature-short', 'stature-average', 'stature-tall'],
  ),
  subcategory(
    'body-limbs-abdomen-buttocks', 'body-fetishes', 'Limbs, abdomen & buttocks', 'Extremidades, abdomen y glúteos',
    'Attraction focused on hands, abdomen, buttocks, legs, thighs, feet and related proportions or details.',
    'Atracción centrada en manos, abdomen, glúteos, piernas, muslos, pies y sus proporciones o detalles relacionados.', 2,
    ['hands', 'fingers', 'bellies', 'navel', 'buttocks', 'buttocks-size-small', 'buttocks-size-average', 'buttocks-size-large', 'legs', 'thighs', 'feet', 'toes'],
  ),
  subcategory(
    'body-genitals-pubic', 'body-fetishes', 'Genitals & pubic traits', 'Genitales y rasgos púbicos',
    'Attraction focused on genital anatomy, perceived penis size and pubic hair.',
    'Atracción centrada en la anatomía genital, el tamaño percibido del pene y el vello púbico.', 3,
    ['penis', 'penis-size-small', 'penis-size-average', 'penis-size-large', 'testicles', 'vulva', 'pubic-hair'],
  ),
  subcategory(
    'body-hair-scent-sweat', 'body-fetishes', 'Body hair, scent & sweat', 'Vello corporal, olor y sudor',
    "Natural body hair, scent and sweat as distinct sensory interests.",
    "Vello corporal, olor natural y sudor como intereses sensoriales diferenciados.", 4,
    ['body-hair', 'armpits', 'body-scent', 'sweat'],
  ),
  subcategory(
    'body-underwear-worn', 'body-fetishes', 'Underwear & worn clothing', 'Ropa interior y prendas usadas',
    "The appeal of underwear itself or the personal and sensory associations of worn garments.",
    "La atracción por la ropa interior o por los detalles personales y sensoriales de prendas usadas.", 5,
    ['underwear', 'worn-underwear'],
  ),
  subcategory(
    'body-tattoos-piercings', 'body-fetishes', 'Tattoos & piercings', 'Tatuajes y piercings',
    'Attraction to tattoos and piercings, including their placement on the face, body, nipples or genitals.',
    'Atracción por tatuajes y piercings, incluida su colocación en el rostro, cuerpo, pezones o genitales.', 6,
    ['tattoos', 'piercings', 'facial-piercings', 'body-piercings', 'nipple-piercings', 'genital-piercings'],
  ),

  subcategory(
    'groups-trios-small', 'groups', 'Threesomes & small groups', 'Tríos y grupos pequeños',
    "Three- and four-person encounters, including couples who agree to invite another adult.",
    "Encuentros de tres o cuatro personas, incluida la pareja que acuerda invitar a otra persona adulta.", 0,
    ['couple-plus-guest', 'threesome-mmf', 'threesome-mff', 'threesome-mmm', 'threesome-fff', 'foursome'],
  ),
  subcategory(
    'groups-larger-scenes', 'groups', 'Larger group scenes', 'Escenas de grupo amplias',
    "Larger group encounters, shared focus on one person and consensual anonymity.",
    "Encuentros de grupo más amplios, atención centrada en una persona y anonimato consensuado.", 1,
    ['group-sex', 'gangbang', 'anonymous-group-scene'],
  ),
  subcategory(
    'groups-swinging-exchange', 'groups', 'Swinging & partner exchange', 'Swinging e intercambio de parejas',
    "Agreed non-monogamous arrangements, from sharing a room to different forms of partner exchange.",
    "Acuerdos no monógamos, desde compartir habitación hasta distintas formas de intercambio de parejas.", 2,
    ['swinging', 'soft-swap', 'full-swap', 'same-room-sex'],
  ),
  subcategory(
    'groups-watching-relationship-dynamics', 'groups', 'Watching & third-person relationship dynamics', 'Observación y dinámicas de pareja con terceros',
    'Consensual dynamics where seeing a partner with someone else, or the relationship framing around that experience, is central.',
    'Dinámicas consensuadas donde ver a la pareja con otra persona, o el marco relacional alrededor de esa experiencia, es central.', 3,
    ['watching-partner-with-other', 'hotwife-dynamic', 'cuckold-dynamic', 'cuckquean-dynamic'],
  ),

  subcategory(
    'roleplay-everyday-encounters', 'roleplay', 'Everyday encounters & situations', 'Encuentros y situaciones cotidianas',
    "Familiar settings and imagined adult encounters, without a hierarchy defining the scene.",
    "Escenarios familiares y encuentros adultos imaginados, sin que una jerarquía defina la escena.", 0,
    ['roleplay-general', 'strangers-roleplay', 'first-date-roleplay', 'massage-roleplay', 'delivery-person-roleplay', 'hotel-roleplay', 'office-roleplay'],
  ),
  subcategory(
    'roleplay-professions-status-authority', 'roleplay', 'Professions, status & authority', 'Profesiones, estatus y autoridad',
    "Fictional adult roles shaped by a profession, social status or a contrast in authority.",
    "Papeles adultos ficticios definidos por una profesión, un estatus o un contraste de autoridad.", 1,
    ['boss-employee-roleplay', 'teacher-student-adult-roleplay', 'medical-professional-patient-roleplay', 'doctor-nurse-roleplay', 'police-roleplay', 'royalty-servant-roleplay', 'celebrity-fan-roleplay'],
  ),
  subcategory(
    'roleplay-captivity-control-interrogation', 'roleplay', 'Captivity, control & interrogation', 'Cautiverio, control e interrogatorio',
    "Previously agreed adult fiction involving captivity, surveillance, interrogation or control.",
    "Ficción adulta previamente acordada sobre cautiverio, vigilancia, interrogatorio o control.", 2,
    ['prisoner-guard-roleplay', 'captor-captive-roleplay', 'interrogation-roleplay'],
  ),
  subcategory(
    'roleplay-fictional-archetypes', 'roleplay', 'Fictional characters & archetypes', 'Personajes y arquetipos ficticios',
    "Imagined characters, supernatural figures and scenes with a ceremonial atmosphere.",
    "Personajes imaginarios, figuras sobrenaturales y escenas con una atmósfera ceremonial.", 3,
    ['superhero-roleplay', 'vampire-roleplay', 'ritual-roleplay'],
  ),
  subcategory(
    'roleplay-pet-primal', 'roleplay', 'Pet & primal roles', 'Roles pet y primal',
    "Agreed adult roleplay inspired by animal behaviour, pet roles or primal themes.",
    "Interpretación acordada entre adultos inspirada en roles de mascota o temáticas primal.", 4,
    ['pet-play-soft', 'pet-play-intense', 'primal-play'],
  ),

  subcategory(
    'exhibitionism-watching-visibility', 'exhibitionism', 'Watching & being seen', 'Mirar y ser visto',
    'Visual exposure inside a consensual intimate setting, from watching each other to deliberately increasing how visible the encounter feels.',
    'Exposición visual dentro de un contexto íntimo consensuado, desde observarse hasta aumentar deliberadamente cuánto se siente visible el encuentro.', 0,
    ['voyeurism', 'mirrors', 'lights-on', 'risk-of-being-seen'],
  ),
  subcategory(
    'exhibitionism-image-digital', 'exhibitionism', 'Images, recording & digital distance', 'Imagen, grabación y distancia digital',
    'Consensual erotic images, recordings and live remote interaction where a camera or screen becomes part of the sexual context.',
    'Imágenes eróticas consensuadas, grabaciones e interacción remota en directo donde una cámara o pantalla forma parte del contexto sexual.', 1,
    ['private-recording', 'taking-erotic-photos', 'video-call-sex', 'webcam-performance-private'],
  ),

  subcategory(
    'places-home-everyday', 'places-settings', 'Home & everyday spaces', 'Espacios cotidianos del hogar',
    "The different corners of home and the role they play in intimate preferences.",
    "Los distintos rincones del hogar y el papel que tienen en la intimidad.", 0,
    ['sex-in-shower', 'sex-in-bath', 'sex-in-kitchen', 'sex-on-sofa', 'sex-on-floor'],
  ),
  subcategory(
    'places-away-secluded', 'places-settings', 'Away from home & secluded settings', 'Fuera de casa y entornos apartados',
    "Settings away from home, including secluded or private places.",
    "Escenarios fuera de casa, incluidos los lugares apartados o reservados.", 1,
    ['sex-in-car', 'sex-in-hotel', 'sex-outdoors-private'],
  ),
  subcategory(
    'places-social-sexual-venues', 'places-settings', 'Social & sexual venues', 'Entornos sociales y locales sexuales',
    "Agreed social settings and venues, where visibility or anonymity is part of the context.",
    "Entornos sociales y locales acordados donde la visibilidad o el anonimato forman parte del contexto.", 2,
    ['semi-public-consensual-scene', 'sex-club', 'dungeon-venue', 'glory-hole'],
  ),

  subcategory(
    'power-authority-control', 'power', 'Authority & control', 'Autoridad y control',
    "Orders, rules, permissions and decisions as elements of agreed dominance and submission.",
    "Órdenes, reglas, permisos y decisiones dentro de dinámicas acordadas de dominación y sumisión.", 0,
    ['domination', 'commands', 'rules', 'permission-dynamic', 'clothing-control', 'speech-control', 'position-control', 'financial-control-roleplay', 'brat-dynamic'],
  ),
  subcategory(
    'power-protocol-training-discipline', 'power', 'Protocol, training & discipline', 'Protocolo, entrenamiento y disciplina',
    "Titles, rituals, training, correction and rewards within an agreed hierarchy.",
    "Títulos, rituales, entrenamiento, corrección y recompensa dentro de una jerarquía acordada.", 1,
    ['protocol', 'addressing-with-titles', 'training', 'discipline', 'punishment', 'reward-system', 'kneeling', 'standing-at-attention', 'inspection'],
  ),
  subcategory(
    'power-service', 'power', 'Service dynamics', 'Dinámicas de servicio',
    'General, sexual and domestic service where doing things for another person is itself a meaningful part of the power dynamic.',
    'Servicio general, sexual y doméstico donde hacer cosas para otra persona constituye en sí mismo una parte significativa de la dinámica de poder.', 2,
    ['service', 'sexual-service', 'domestic-service'],
  ),
  subcategory(
    'power-ownership-symbols', 'power', 'Ownership & symbolic submission', 'Pertenencia y sumisión simbólica',
    'Consensual ownership-style dynamics and symbols such as collaring or leash control that make an ongoing power role explicit.',
    'Dinámicas consensuadas de pertenencia y símbolos como el collaring o el control con correa que hacen explícito un rol continuado de poder.', 3,
    ['ownership', 'collaring', 'leash-control'],
  ),

  subcategory(
    'restraint-rope-foundations', 'restraint', 'Bondage & rope foundations', 'Bondage y fundamentos con cuerdas',
    "Rope bondage, including its aesthetic, structure and restriction of movement.",
    "Bondage con cuerdas, tanto por su estética y estructura como por la limitación del movimiento.", 0,
    ['bondage', 'rope-bondage', 'shibari', 'chest-harness-bondage'],
  ),
  subcategory(
    'restraint-cuffs-materials', 'restraint', 'Cuffs & restraint materials', 'Esposas y materiales de restricción',
    "Cuffs, straps, tape, chains and other equipment that restrict movement.",
    "Esposas, correas, cinta, cadenas y otros elementos que restringen el movimiento.", 1,
    ['wrist-cuffs', 'ankle-cuffs', 'handcuffs', 'thumb-cuffs', 'leather-restraints', 'velcro-restraints', 'tape-restraint', 'chain-restraint', 'bondage-mitts'],
  ),
  subcategory(
    'restraint-body-positioning', 'restraint', 'Body positioning & immobilisation', 'Posicionamiento e inmovilización corporal',
    "Restraint focused on the position of limbs or the body as a whole.",
    "Restricción centrada en la posición de las extremidades o del cuerpo en su conjunto.", 2,
    ['bed-restraints', 'under-bed-restraints', 'spreader-bar', 'hogtie', 'frogtie', 'box-tie', 'full-body-bondage', 'mummification', 'straightjacket'],
  ),
  subcategory(
    'restraint-sensory-access', 'restraint', 'Sensory restriction & access', 'Restricción sensorial y de acceso',
    "Restrictions on vision, hearing or physical access, within agreed boundaries.",
    "Limitaciones de la visión, la audición o el acceso físico, dentro de límites acordados.", 3,
    ['blindfold', 'earplugs-sensory-deprivation', 'hood', 'hand-over-mouth'],
  ),
  subcategory(
    'restraint-gags-mouth', 'restraint', 'Gags & mouth restraint', 'Mordazas y restricción de la boca',
    "Gags and other forms of mouth or speech restriction, assessed as distinct interests.",
    "Mordazas y otras formas de restricción de la boca o del habla, valoradas como intereses distintos.", 4,
    ['gag', 'ball-gag', 'bit-gag', 'ring-gag', 'rope-gag'],
  ),
  subcategory(
    'restraint-furniture-confinement', 'restraint', 'Furniture & confinement', 'Mobiliario y confinamiento',
    'Restraint using fixed furniture, stocks or cages where the environment itself limits movement, position or freedom of physical access.',
    'Restricción mediante mobiliario fijo, cepos o jaulas donde el propio entorno limita el movimiento, la postura o la libertad de acceso físico.', 5,
    ['furniture-restraint', 'stocks-restraint', 'cage-confinement'],
  ),
];
