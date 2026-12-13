export interface CataloguePracticeDescription {
  readonly en: string;
  readonly es: string;
}

/** Definitions for jargon or labels whose meaning is not obvious from the name alone. */
export const PRACTICE_DESCRIPTION_OVERRIDES: Readonly<Record<string, CataloguePracticeDescription>> = {
  // Individual body-focus descriptions, distinct from profile appearance ratings.
  "feet": {
    en: "The appearance of feet or the sensations associated with contact with them, distinct from individual toes.",
    es: "La forma de los pies o las sensaciones asociadas al contacto con ellos, independientemente de los dedos.",
  },
  "toes": {
    en: "Toes as a particular visual or tactile focus, rather than the foot as a whole.",
    es: "Los dedos de los pies como detalle visual o táctil, más allá del pie en su conjunto.",
  },
  "hands": {
    en: "The appearance, shape or touch of the other person’s hands, apart from any particular manual practice.",
    es: "La forma, la apariencia o el tacto de las manos de la otra persona, sin asociarlos a una práctica manual concreta.",
  },
  "fingers": {
    en: "Fingers as a specific physical detail, distinguished from the hands as a whole or particular acts of manual stimulation.",
    es: "Los dedos como detalle corporal, diferenciados de las manos en conjunto y de las prácticas de estimulación manual.",
  },
  "legs": {
    en: "The lines, shape and appearance of the other person’s legs, distinct from a preference for a particular posture or garment.",
    es: "Las líneas, la forma y el aspecto de las piernas de la otra persona, independientemente de una postura o prenda concreta.",
  },
  "thighs": {
    en: "The thighs as a particular area of interest, distinct from the legs as a whole.",
    es: "Los muslos como zona de interés particular, más allá de las piernas en su conjunto.",
  },
  "buttocks": {
    en: "The shape or appearance of the buttocks as a physical preference, without specifying size or a particular activity.",
    es: "La forma o apariencia de los glúteos como preferencia corporal, sin determinar un tamaño o práctica concreta.",
  },
  "nipples": {
    en: "Nipples as a specific anatomical focus, distinguished from attraction to the chest as a whole.",
    es: "Los pezones como foco anatómico concreto, distinto del interés por el pecho en su conjunto.",
  },
  "penis": {
    en: "Interest in the penis itself as an anatomical feature, independent of size, stimulation method or a specific practice.",
    es: "Interés por el pene como rasgo anatómico, independientemente de su tamaño o de una práctica concreta.",
  },
  "vulva": {
    en: "The external genital structures of the other person as an anatomical focus, distinct from the internal vagina.",
    es: "La vulva como foco anatómico de atracción, diferenciada de la vagina, que es el canal interno.",
  },
  "testicles": {
    en: "The testicles as a distinct anatomical focus, separate from preferences about genital stimulation or intensity.",
    es: "Los testículos como foco anatómico propio, separado de las preferencias sobre estimulación genital o intensidad.",
  },
  "pubic-hair": {
    en: "Pubic hair as a visual or tactile detail, independent of an interest in other body hair.",
    es: "El vello púbico como detalle visual o táctil, independientemente del interés por el vello de otras zonas.",
  },
  "body-hair": {
    en: "Body hair as a visual or tactile feature, apart from pubic hair and general appearance ratings.",
    es: "El vello corporal por su aspecto o tacto, aparte del vello púbico y de las valoraciones generales de apariencia.",
  },
  "armpits": {
    en: "The underarms as a specific bodily focus, distinct from a general preference for natural scent or sweat.",
    es: "Las axilas como zona corporal de interés propio, diferenciada de la preferencia general por el olor natural o el sudor.",
  },
  "neck": {
    en: "The appearance of the neck or its role in affectionate contact, distinct from preferences about restraint or pressure.",
    es: "La apariencia del cuello o su papel en el contacto afectuoso, sin implicar preferencias por la presión o la restricción.",
  },
  "ears": {
    en: "The ears as a particular visual or tactile detail, rather than hearing or a specific form of stimulation.",
    es: "Las orejas como detalle visual o táctil, independientemente de la audición o de una forma concreta de estimulación.",
  },
  "lips": {
    en: "The shape and appearance of the lips as a particular focus, separate from preferences for kissing.",
    es: "La forma y apariencia de los labios como detalle propio, aparte de las preferencias por los besos.",
  },
  "tongue": {
    en: "The tongue as a specific anatomical feature, separate from preferences about kissing or oral stimulation.",
    es: "La lengua como rasgo anatómico concreto, separado de las preferencias por los besos o la estimulación oral.",
  },
  "hair": {
    en: "The other person’s hair as a visual or tactile feature, without specifying a preferred length, colour or hairstyle.",
    es: "El pelo de la otra persona por su aspecto o tacto, sin determinar una longitud, color o peinado preferidos.",
  },
  "bellies": {
    en: "The abdomen as a physical feature, independent of general body build or a particular body shape.",
    es: "El vientre como rasgo corporal, independientemente de la complexión general o de una silueta concreta.",
  },
  "navel": {
    en: "The navel as a distinct detail of the abdomen, rather than the abdominal area as a whole.",
    es: "El ombligo como pequeño detalle del abdomen, diferenciado de la zona abdominal en su conjunto.",
  },
  "body-scent": {
    en: "The natural scent of the other person’s body, distinct from perfume, added fragrances and sweat as a separate focus.",
    es: "El olor natural del cuerpo de la otra persona, distinto del perfume, las fragancias añadidas y el sudor como interés específico.",
  },
  "sweat": {
    en: "Sweat as a specific sensory interest, separate from the other person’s natural body scent or other bodily fluids.",
    es: "El sudor como interés sensorial concreto, diferenciado del olor natural de la otra persona y de otros fluidos corporales.",
  },
  "underwear": {
    en: "Underwear as a garment of interest in itself, distinct from the personal associations of previously worn underwear.",
    es: "La ropa interior por la propia prenda, diferenciada de las asociaciones personales de la ropa interior ya usada.",
  },
  "worn-underwear": {
    en: "Previously worn underwear, where its association with a person and its sensory characteristics are the distinct focus.",
    es: "La ropa interior ya usada, donde se valora específicamente su vínculo con una persona y sus características sensoriales.",
  },
  // Individually written descriptions for previously generic setting and sensation entries.
  "sex-in-car": {
    en: "A parked car in a private, lawful setting, considered for the enclosed space and change of scenery rather than the activity itself.",
    es: "Un coche estacionado en un entorno privado y permitido. Se valora el espacio cerrado y el cambio de escenario, no la práctica en sí.",
  },
  "sex-in-kitchen": {
    en: "The kitchen as a setting for intimacy, distinct from other familiar rooms at home.",
    es: "La cocina como escenario de intimidad: un rincón cotidiano distinto de otros espacios del hogar.",
  },
  "sex-on-sofa": {
    en: "A sofa as a setting for intimacy, with its familiar surroundings and particular seating arrangements.",
    es: "El sofá como escenario de intimidad, por la familiaridad del lugar y las posibilidades que ofrece su disposición.",
  },
  "sex-on-floor": {
    en: "The floor as the setting for an intimate encounter, distinct from a bed, sofa or other raised surface.",
    es: "El suelo como escenario de un encuentro íntimo, distinto de la cama, el sofá u otras superficies elevadas.",
  },
  "sex-in-hotel": {
    en: "A private hotel room as an intimate setting, away from familiar surroundings and everyday routines.",
    es: "Una habitación de hotel privada, lejos de los espacios familiares y las rutinas de cada día.",
  },
  "sex-outdoors-private": {
    en: "An outdoor setting with assured privacy, where the natural surroundings form part of the preference without involving bystanders.",
    es: "Un entorno al aire libre con privacidad garantizada, donde se valora el escenario natural sin implicar a terceros ajenos.",
  },
  "sex-club": {
    en: "An adult venue specifically intended for sexual encounters, where participation, observation and access depend on individual consent and venue rules.",
    es: "Local para adultos destinado a encuentros sexuales, donde participar u observar depende del consentimiento individual y las normas del recinto.",
  },
  "spanking": {
    en: "Hand-delivered impact directed at the buttocks. This preference concerns that form of impact rather than other body areas or implements.",
    es: "Impacto con la mano centrado en los glúteos. Se distingue de los golpes en otras zonas del cuerpo y del uso de instrumentos.",
  },
  "slapping-body": {
    en: "Slaps directed at the body, distinguished from face-specific and other separately rated impacts.",
    es: "Bofetadas dirigidas al cuerpo, diferenciadas de las que se centran en la cara y de otros impactos valorados aparte.",
  },
  "face-slapping": {
    en: "Impact directed at the face. This is a separate preference and does not establish tolerance or safety.",
    es: "Impacto dirigido a la cara, valorado de forma independiente. El interés no determina la tolerancia ni la seguridad.",
  },
  "whipping": {
    en: "Impact involving a whip, distinct from the paddle, cane, crop and multi-tailed flogger.",
    es: "Impacto asociado a un látigo, distinto de la pala, la vara, la fusta y el flogger de varias tiras.",
  },
  "belting": {
    en: "Impact involving a belt rather than purpose-made impact equipment. Interest does not establish acceptable intensity.",
    es: "Impacto asociado a un cinturón, en lugar de un instrumento específico. El interés no determina la intensidad aceptable.",
  },
  "wooden-spoon-impact": {
    en: "Impact involving a wooden spoon as a separate equipment preference, rather than a purpose-made paddle.",
    es: "Impacto asociado a una cuchara de madera, como preferencia diferenciada del uso de una pala específica.",
  },
  "biting": {
    en: "Physical contact involving the teeth. The preference concerns biting itself, not a particular degree of force or injury.",
    es: "Contacto físico en el que intervienen los dientes. Se valora el mordisco en sí, no un grado determinado de fuerza o lesión.",
  },
  "scratching": {
    en: "Contact involving fingernails against the skin, distinct from other forms of pressure or impact.",
    es: "Contacto de las uñas con la piel, diferenciado de otras formas de presión o impacto.",
  },
  "pinching": {
    en: "Localised squeezing pressure on the skin, distinct from implements or body-area-specific preferences.",
    es: "Presión localizada sobre la piel mediante un pellizco, distinta del uso de instrumentos o de las preferencias por zonas concretas.",
  },
  "hair-pulling": {
    en: "Physical contact involving traction on the hair. It is separate from affectionate hair stroking.",
    es: "Contacto físico que implica tirar del pelo. Se distingue de las caricias afectuosas en el cabello.",
  },
  "nipple-pinching": {
    en: "Pinching pressure focused on the nipples, distinct from general touch and the use of purpose-made clamps.",
    es: "Presión de pellizco centrada en los pezones, diferenciada del contacto general y del uso de pinzas específicas.",
  },
  "genital-slapping": {
    en: "Impact focused on the genitals. This is distinct from other body impact preferences and carries particular risk of injury.",
    es: "Impacto centrado en los genitales, distinto de los golpes en otras zonas y con un riesgo particular de lesión.",
  },
  "breast-slapping": {
    en: "Impact focused on breast tissue, rated separately from general body impact. Interest does not indicate tolerance.",
    es: "Impacto centrado en el tejido mamario, valorado aparte de los golpes en el cuerpo. El interés no indica tolerancia.",
  },
  "ice-play": {
    en: "Cold sensation associated with ice, distinct from general temperature contrast and from heat-related themes.",
    es: "Sensación de frío asociada al hielo, diferenciada del contraste de temperatura y de las temáticas relacionadas con el calor.",
  },
  "temperature-contrast": {
    en: "The difference between warm and cool sensations, rather than either temperature alone. It does not specify a safe temperature.",
    es: "El contraste entre sensaciones cálidas y frías, en lugar de una sola temperatura. No determina una temperatura segura.",
  },
  "tickling": {
    en: "Light contact associated with the tickling response. The interest in giving and receiving is considered separately.",
    es: "Contacto ligero asociado a la respuesta de las cosquillas. Hacerlas y recibirlas son preferencias distintas.",
  },
  "feather-sensation": {
    en: "The light tactile sensation of feathers, distinct from pressure, impact and other kinds of touch.",
    es: "El contacto ligero de las plumas, una sensación táctil distinta de la presión, el impacto y otras formas de contacto.",
  },
  "rough-grabbing": {
    en: "Firm gripping as a form of physical contact, distinguished from gentler touch and other kinds of pressure.",
    es: "Agarres firmes como modalidad de contacto físico, diferenciados de las caricias suaves y otras formas de presión.",
  },
  "nipple-clamp-sensation": {
    en: "Localised pressure associated with purpose-made nipple clamps, distinct from manual pinching or ordinary clothespins.",
    es: "Presión localizada asociada a pinzas específicas para pezones, distinta del pellizco manual o de las pinzas de tender.",
  },
  'face-sitting': {
    en: 'A position where one person sits or kneels over the other person’s face for oral stimulation.',
    es: 'Postura en la que una persona se sienta o arrodilla sobre la cara de la otra para recibir estimulación oral.',
  },
  'guided-touch': {
    en: 'Guiding the other person’s hand or movement to show how and where you want to be touched.',
    es: 'Guiar la mano o el movimiento de la otra persona para indicar cómo y dónde quieres que te toque.',
  },
  'perineum-massage': {
    en: 'Manual stimulation of the area between the genitals and anus.',
    es: 'Estimulación manual de la zona situada entre los genitales y el ano.',
  },
  'edging-manual': {
    en: 'Manual stimulation brought close to orgasm and then reduced or stopped before climax.',
    es: 'Estimulación manual llevada cerca del orgasmo y reducida o detenida antes del clímax.',
  },
  'forced-masturbation-roleplay': {
    en: 'A roleplay where one person directs or compels the other to masturbate as part of the scene.',
    es: 'Roleplay en el que una persona dirige u obliga dentro de la escena a la otra a masturbarse.',
  },
  'oral-teasing': {
    en: 'Using brief or interrupted oral stimulation to build anticipation rather than maintaining continuous stimulation.',
    es: 'Usar estimulación oral breve o interrumpida para aumentar la anticipación en lugar de mantenerla de forma continua.',
  },
  'oral-edging': {
    en: 'Using oral stimulation to approach orgasm repeatedly without reaching it immediately.',
    es: 'Usar estimulación oral para acercarse repetidamente al orgasmo sin alcanzarlo de inmediato.',
  },
  'spitting-semen': {
    en: 'Having semen in the mouth after oral sex and choosing to spit it out rather than swallow it.',
    es: 'Tener semen en la boca tras el sexo oral y preferir escupirlo en lugar de tragarlo.',
  },
  'cowgirl': {
    en: 'A penetrative position where the receiving partner is on top and faces the penetrating partner.',
    es: 'Postura de penetración en la que quien recibe está encima y mira hacia la persona que penetra.',
  },
  'reverse-cowgirl': {
    en: 'A penetrative position where the receiving partner is on top but faces away from the penetrating partner.',
    es: 'Postura de penetración en la que quien recibe está encima pero de espaldas a la persona que penetra.',
  },
  'doggy-style': {
    en: 'Penetration from behind while the receiving partner is supported on hands, elbows or knees.',
    es: 'Penetración desde atrás mientras quien recibe se apoya sobre manos, codos o rodillas.',
  },
  'lotus-position': {
    en: 'A face-to-face seated position with bodies close together and the receiving partner around the other person’s hips.',
    es: 'Postura sentada cara a cara, con los cuerpos juntos y quien recibe rodeando con las piernas las caderas de la otra persona.',
  },
  'double-vaginal-penetration': {
    en: 'Simultaneous penetration of the vagina by two penetrating objects or partners.',
    es: 'Penetración simultánea de la vagina por dos objetos o personas.',
  },
  'double-anal-penetration': {
    en: 'Simultaneous penetration of the anus by two penetrating objects or partners.',
    es: 'Penetración simultánea del ano por dos objetos o personas.',
  },
  'fisting-vaginal': {
    en: 'Gradual insertion of part or all of a hand into the vagina.',
    es: 'Introducción gradual de parte o de toda una mano en la vagina.',
  },
  'fisting-anal': {
    en: 'Gradual insertion of part or all of a hand into the anus.',
    es: 'Introducción gradual de parte o de toda una mano en el ano.',
  },
  'cervix-contact': {
    en: 'Deep vaginal penetration where contact with the cervix is part of the desired sensation.',
    es: 'Penetración vaginal profunda en la que el contacto con el cuello uterino forma parte de la sensación buscada.',
  },
  'wand-vibrator': {
    en: 'A larger external vibrator with a broad vibrating head, commonly used on external body areas.',
    es: 'Vibrador externo de mayor tamaño con una cabeza vibratoria amplia, usado habitualmente sobre zonas externas del cuerpo.',
  },
  'bullet-vibrator': {
    en: 'A small compact vibrator designed for focused stimulation and easy positioning.',
    es: 'Vibrador pequeño y compacto diseñado para estimulación localizada y fácil colocación.',
  },
  'rabbit-vibrator': {
    en: 'A vibrator designed to stimulate the vagina internally and the external genitals at the same time.',
    es: 'Vibrador diseñado para estimular a la vez el interior de la vagina y los genitales externos.',
  },
  'double-ended-dildo': {
    en: 'A dildo with usable ends on both sides, allowing shared or differently positioned use.',
    es: 'Dildo utilizable por ambos extremos, que permite uso compartido o distintas posiciones.',
  },
  'anal-beads': {
    en: 'A sequence of connected beads designed for gradual anal insertion and removal.',
    es: 'Serie de bolas conectadas diseñada para introducción y extracción anal gradual.',
  },
  'butt-plug-tail': {
    en: 'An anal plug with an attached decorative tail, often used for appearance or roleplay.',
    es: 'Plug anal con una cola decorativa, usado a menudo por estética o en roleplay.',
  },
  'strap-on': {
    en: 'A penetrative toy worn with a harness so the wearer can penetrate the other person.',
    es: 'Juguete de penetración sujeto con un arnés para que quien lo lleva pueda penetrar a otra persona.',
  },
  'strapless-strap-on': {
    en: 'A harness-free penetrative toy designed to be retained by the wearer while another end penetrates the other person.',
    es: 'Juguete de penetración sin arnés diseñado para que quien lo lleva lo mantenga sujeto mientras el otro extremo penetra a otra persona.',
  },
  'penis-sleeve': {
    en: 'A sleeve worn over the penis to change texture, thickness or the sensation of penetration.',
    es: 'Funda que se coloca sobre el pene para modificar textura, grosor o sensación durante la penetración.',
  },
  'masturbator-sleeve': {
    en: 'A handheld sleeve that surrounds the penis and provides friction or textured stimulation.',
    es: 'Funda de mano que rodea el pene y proporciona fricción o estimulación con textura.',
  },
  'penis-pump': {
    en: 'A vacuum device placed around the penis to create temporary engorgement and pressure sensation.',
    es: 'Dispositivo de vacío que se coloca alrededor del pene para producir congestión temporal y sensación de presión.',
  },
  'kegel-balls': {
    en: 'Weighted or linked balls worn inside the vagina, often for pelvic-floor sensation or play.',
    es: 'Bolas con peso o unidas que se llevan dentro de la vagina, usadas para sensación o juego del suelo pélvico.',
  },
  'remote-control-toy': {
    en: 'A toy whose intensity or pattern can be controlled from a distance by the other person or remote device.',
    es: 'Juguete cuya intensidad o patrón puede controlarse a distancia por la otra persona o mediante un mando.',
  },
  'wearable-vibrator': {
    en: 'A vibrator designed to stay in place on or inside the body while moving or during other activity.',
    es: 'Vibrador diseñado para permanecer colocado sobre o dentro del cuerpo mientras se realizan otras actividades.',
  },
  'sex-machine': {
    en: 'A powered device that produces repeated penetrative movement with an attached toy.',
    es: 'Dispositivo motorizado que produce movimiento repetido de penetración mediante un juguete acoplado.',
  },
  pinwheel: {
    en: 'A Wartenberg wheel: a small spiked wheel rolled over the skin to create sharp, localized sensation.',
    es: 'Rueda de Wartenberg: pequeña rueda con puntas que se hace rodar sobre la piel para producir una sensación aguda y localizada.',
  },
  'vacuum-cup-toys': {
    en: 'Toys fixed to a smooth surface with a suction base for hands-free positioning.',
    es: 'Juguetes fijados a una superficie lisa mediante ventosa para poder usarlos sin sujetarlos con las manos.',
  },
  edging: {
    en: 'Repeatedly approaching orgasm and reducing or stopping stimulation before climax.',
    es: 'Acercarse repetidamente al orgasmo y reducir o detener la estimulación antes del clímax.',
  },
  'orgasm-denial': {
    en: 'Deliberately preventing or postponing orgasm for a period of time as part of the sexual dynamic.',
    es: 'Impedir o posponer deliberadamente el orgasmo durante un periodo como parte de la dinámica sexual.',
  },
  'ruined-orgasm': {
    en: 'Allowing orgasm to begin while reducing stimulation so the climax is intentionally less complete or satisfying.',
    es: 'Dejar que comience el orgasmo reduciendo la estimulación para que el clímax sea deliberadamente menos completo o satisfactorio.',
  },
  overstimulation: {
    en: 'Continuing stimulation beyond the point where it becomes unusually intense, often after orgasm.',
    es: 'Continuar la estimulación más allá del punto en que se vuelve especialmente intensa, a menudo después del orgasmo.',
  },
  swinging: {
    en: 'A couple-based context in which partners have sexual activity with other people or couples under agreed rules.',
    es: 'Contexto de pareja en el que sus miembros mantienen actividad sexual con otras personas o parejas según reglas acordadas.',
  },
  'hotwife-dynamic': {
    en: 'A relationship fantasy or dynamic centered on a woman having sex with other people while her partner knows or participates in the dynamic.',
    es: 'Fantasía o dinámica de pareja centrada en que una mujer tenga sexo con otras personas mientras su pareja lo sabe o participa en la dinámica.',
  },
  'cuckold-dynamic': {
    en: 'A dynamic centered on a man whose partner has sex with someone else, often with an erotic focus on watching, exclusion or humiliation.',
    es: 'Dinámica centrada en un hombre cuya pareja tiene sexo con otra persona, a menudo con foco erótico en mirar, quedar excluido o la humillación.',
  },
  'cuckquean-dynamic': {
    en: 'The counterpart of a cuckold dynamic centered on a woman whose partner has sex with someone else.',
    es: 'Equivalente femenino de la dinámica cuckold, centrada en una mujer cuya pareja tiene sexo con otra persona.',
  },
  'same-room-sex': {
    en: 'Two or more couples have sex in the same room while remaining primarily with their own partners.',
    es: 'Dos o más parejas mantienen relaciones en la misma habitación permaneciendo principalmente con su propia pareja.',
  },
  'pet-play': {
    en: 'Roleplay where one person adopts an animal-like role or behavior and another may act as handler or owner.',
    es: 'Roleplay en el que una persona adopta un rol o comportamiento animal y otra puede ejercer de guía o dueño/a.',
  },
  'primal-play': {
    en: 'Physical roleplay focused on instinctive behavior such as chasing, wrestling, growling or rough body interaction.',
    es: 'Roleplay físico centrado en conductas instintivas como perseguir, forcejear, gruñir o interactuar corporalmente con intensidad.',
  },
  'sleep-roleplay': {
    en: 'A scene built around the fantasy of one participant being asleep or unresponsive.',
    es: 'Escena construida alrededor de la fantasía de que una de las personas está dormida o no responde.',
  },
  voyeurism: {
    en: 'Watching sexual activity or being watched during it; the two roles are rated separately.',
    es: 'Mirar actividad sexual o ser observado/a durante ella; los dos roles se valoran por separado.',
  },
  'private-recording': {
    en: 'Recording sexual activity for private viewing, typically as video rather than still photography.',
    es: 'Grabar actividad sexual para verla de forma privada, normalmente en vídeo en lugar de fotografía fija.',
  },
  'webcam-performance-private': {
    en: 'Performing sexually for the other person through a private camera feed while the other person watches remotely.',
    es: 'Actuar sexualmente para la otra persona mediante una cámara privada mientras la otra persona mira a distancia.',
  },
  'curtains-open-private': {
    en: 'Creating the possibility or fantasy of being visible from outside while remaining in a private space.',
    es: 'Crear la posibilidad o fantasía de poder ser visto desde fuera mientras se permanece en un espacio privado.',
  },
  'dungeon-venue': {
    en: 'A venue equipped for BDSM scenes, often with dedicated furniture, restraint points and equipment.',
    es: 'Local equipado para escenas BDSM, normalmente con mobiliario, puntos de sujeción y material específico.',
  },
  'glory-hole': {
    en: 'A scenario involving sexual contact through an opening in a wall or partition that limits visual contact.',
    es: 'Escenario con contacto sexual a través de una abertura en una pared o separación que limita el contacto visual.',
  },
  protocol: {
    en: 'A structured set of expected behaviors, rituals or forms of address within a power dynamic.',
    es: 'Conjunto estructurado de conductas, rituales o formas de dirigirse a la otra persona dentro de una dinámica de poder.',
  },
  training: {
    en: 'A repeated process of teaching and reinforcing behaviors or responses within a power dynamic.',
    es: 'Proceso repetido de enseñar y reforzar conductas o respuestas dentro de una dinámica de poder.',
  },
  ownership: {
    en: 'A symbolic power dynamic in which one person is treated as belonging to or being owned by the other.',
    es: 'Dinámica simbólica de poder en la que una persona es tratada como perteneciente o propiedad de la otra.',
  },
  collaring: {
    en: 'Giving, receiving or wearing a collar as a symbol of a power relationship, commitment or role.',
    es: 'Dar, recibir o llevar un collar como símbolo de una relación de poder, compromiso o rol.',
  },
  'permission-dynamic': {
    en: 'A dynamic where selected actions require asking or receiving permission from the controlling partner.',
    es: 'Dinámica en la que determinadas acciones requieren pedir o recibir permiso de la otra persona que ejerce el control.',
  },
  'rope-bondage': {
    en: 'Using rope to restrict movement, hold a position or create decorative ties.',
    es: 'Usar cuerda para limitar el movimiento, mantener una postura o crear ataduras decorativas.',
  },
  hogtie: {
    en: 'A restraint position linking wrists and ankles behind the body.',
    es: 'Postura de inmovilización que une muñecas y tobillos por detrás del cuerpo.',
  },
  frogtie: {
    en: 'A bondage position with the legs folded so the ankles are tied close to the thighs.',
    es: 'Postura de bondage con las piernas plegadas de forma que los tobillos quedan sujetos cerca de los muslos.',
  },
  'box-tie': {
    en: 'An upper-body rope tie that holds the arms folded or positioned behind the torso.',
    es: 'Atadura de cuerda del torso que mantiene los brazos doblados o colocados detrás del cuerpo.',
  },
  'chest-harness-bondage': {
    en: 'A rope harness constructed around the chest and upper torso, for restraint, structure or attachment.',
    es: 'Arnés de cuerda construido alrededor del pecho y torso superior, usado para restricción, estructura o anclaje.',
  },
  'ball-gag': {
    en: 'A gag with a ball held in the mouth by a strap around the head.',
    es: 'Mordaza con una bola mantenida dentro de la boca mediante una correa alrededor de la cabeza.',
  },
  'bit-gag': {
    en: 'A gag with a bar or bit held between the teeth, visually similar to an equestrian bit.',
    es: 'Mordaza con una barra o bocado entre los dientes, similar visualmente a un bocado ecuestre.',
  },
  'ring-gag': {
    en: 'A gag with an open ring that holds the mouth open rather than filling it.',
    es: 'Mordaza con un aro abierto que mantiene la boca abierta en lugar de ocuparla.',
  },
  'stocks-restraint': {
    en: 'A rigid restraint that fixes the head and/or limbs through openings in a frame.',
    es: 'Restricción rígida que fija la cabeza y/o las extremidades mediante aberturas en una estructura.',
  },
  degradation: {
    en: 'Erotic treatment intended to make the receiving partner feel lowered, demeaned or reduced in status.',
    es: 'Trato erótico destinado a hacer que quien lo recibe se sienta rebajado, degradado o reducido de estatus.',
  },
  objectification: {
    en: 'Treating a person within the scene primarily as an object, body or function rather than as an equal social participant.',
    es: 'Tratar a una persona dentro de la escena principalmente como objeto, cuerpo o función en lugar de como participante social en igualdad.',
  },
  'furniture-roleplay': {
    en: 'Objectification roleplay where a person is positioned or used symbolically as a piece of furniture.',
    es: 'Roleplay de objetificación en el que una persona se coloca o utiliza simbólicamente como una pieza de mobiliario.',
  },
  'brat-dynamic': {
    en: 'A playful power dynamic where the submissive role resists, provokes or challenges and the other role responds by managing or taming it.',
    es: 'Dinámica de poder juguetona en la que el rol sumiso provoca, se resiste o desafía y el otro rol responde controlándolo o “domándolo”.',
  },
  paddling: {
    en: 'Impact play using a flat paddle, usually producing a broad, relatively blunt strike.',
    es: 'Juego de impacto con una pala plana, que normalmente produce un golpe amplio y relativamente romo.',
  },
  flogging: {
    en: 'Impact play using a multi-tailed flogger, producing repeated strokes over a wider area.',
    es: 'Juego de impacto con un flogger de varias tiras, produciendo golpes repetidos sobre una zona amplia.',
  },
  caning: {
    en: 'Impact play using a thin rigid cane, which produces a narrow and sharper line of sensation.',
    es: 'Juego de impacto con una vara fina y rígida, que produce una sensación más aguda y concentrada en una línea.',
  },
  cropping: {
    en: 'Impact play using a riding crop, a short flexible implement with a small striking tip.',
    es: 'Juego de impacto con una fusta, instrumento corto y flexible con una pequeña zona de golpeo.',
  },
  'pressure-points': {
    en: 'Applying controlled pressure to small areas of the body to create focused discomfort or intense sensation.',
    es: 'Aplicar presión controlada en zonas pequeñas del cuerpo para producir molestia localizada o sensación intensa.',
  },
  'electrostimulation-mild': {
    en: 'Using purpose-built electrical stimulation equipment at lower intensities to create tingling or muscle sensation.',
    es: 'Usar equipos específicos de electroestimulación a intensidades bajas para producir hormigueo o sensación muscular.',
  },
  'sensory-deprivation': {
    en: 'Reducing one or more senses, such as sight or hearing, to increase uncertainty and focus on other sensations.',
    es: 'Reducir uno o varios sentidos, como vista u oído, para aumentar la incertidumbre y centrar la atención en otras sensaciones.',
  },
  'sensory-overload': {
    en: 'Combining multiple strong sensations or stimuli at once so the experience becomes deliberately overwhelming.',
    es: 'Combinar varias sensaciones o estímulos intensos a la vez para que la experiencia resulte deliberadamente abrumadora.',
  },
  'creampie-cleanup': {
    en: 'Sexual play centered on cleaning or removing semen after internal ejaculation.',
    es: 'Juego sexual centrado en limpiar o retirar semen después de una eyaculación interna.',
  },
  'urine-play': {
    en: 'Sexual play involving urine, with giving and receiving roles rated separately.',
    es: 'Juego sexual que implica orina, valorando por separado los roles de dar y recibir.',
  },
  'breath-play': {
    en: 'A broad category of scenes involving deliberate restriction or alteration of breathing.',
    es: 'Categoría amplia de escenas que implican restringir o alterar deliberadamente la respiración.',
  },
  'needle-play': {
    en: 'Using sterile needles on or through the skin as the primary source of sensation or visual effect.',
    es: 'Usar agujas estériles sobre o a través de la piel como fuente principal de sensación o efecto visual.',
  },
  'piercing-play': {
    en: 'Temporary piercing during a scene, usually using needles placed through the skin and removed afterwards.',
    es: 'Piercing temporal durante una escena, normalmente colocando agujas a través de la piel y retirándolas después.',
  },
  'scarification-fantasy': {
    en: 'A fantasy centered on intentionally creating lasting decorative scars or scar patterns.',
    es: 'Fantasía centrada en crear intencionadamente cicatrices decorativas o patrones permanentes.',
  },
  'branding-fantasy': {
    en: 'A fantasy centered on creating a lasting mark through controlled burning or branding.',
    es: 'Fantasía centrada en crear una marca permanente mediante quemado o marcado controlado.',
  },
  'suspension-bondage': {
    en: 'Bondage in which some or all body weight is supported by ropes or restraint equipment above the ground.',
    es: 'Bondage en el que parte o todo el peso del cuerpo queda sostenido por cuerdas o material de sujeción por encima del suelo.',
  },
  'inversion-bondage': {
    en: 'Bondage that places the restrained person partly or fully upside down.',
    es: 'Bondage que coloca a la persona inmovilizada parcial o completamente boca abajo o invertida.',
  },
  'vacuum-bed': {
    en: 'A flexible latex enclosure from which air is removed, holding the body tightly between sheets while breathing remains externally supported.',
    es: 'Envolvente flexible de látex de la que se extrae el aire, sujetando el cuerpo entre láminas mientras la respiración se mantiene por una vía externa.',
  },
  'vacuum-cube': {
    en: 'A vacuum enclosure with a more compact cube-like shape that compresses or contains the body when air is removed.',
    es: 'Envolvente de vacío de forma más compacta o cúbica que comprime o contiene el cuerpo al extraer el aire.',
  },
};
