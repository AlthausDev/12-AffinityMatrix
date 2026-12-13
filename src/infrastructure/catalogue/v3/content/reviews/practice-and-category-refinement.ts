import { describeCataloguePractice } from '../text/practice-description';
import { CatalogueCategorySeed, CataloguePracticeSeed } from '../catalogue-seed';

const CATEGORY_ORDER = [
  'affection-intimacy',
  'sexual-style',
  'clothing-appearance',
  'manual-masturbation',
  'oral',
  'penetration',
  'sexual-positions',
  'toys',
  'orgasm-control',
  'body-fetishes',
  'groups',
  'roleplay',
  'exhibitionism',
  'places-settings',
  'power',
  'restraint',
  'psychological',
  'sensation',
  'fluids',
  'edge',
] as const;

const SEXUAL_POSITIONS: Omit<CatalogueCategorySeed, 'order' | 'practices'> = {
  id: 'sexual-positions',
  en: 'Sexual positions',
  es: 'Posturas sexuales',
  descriptionEn: 'Body arrangements and positions used during sexual activity, independently of the underlying practice.',
  descriptionEs: 'Formas de colocar los cuerpos durante la actividad sexual, separadas de la práctica concreta que se realiza.',
};

const CATEGORY_MOVES: Readonly<Record<string, string>> = {
  missionary: 'sexual-positions',
  cowgirl: 'sexual-positions',
  'reverse-cowgirl': 'sexual-positions',
  'doggy-style': 'sexual-positions',
  'spooning-penetration': 'sexual-positions',
  'standing-penetration': 'sexual-positions',
  'seated-penetration': 'sexual-positions',
  'against-wall': 'sexual-positions',
  'legs-on-shoulders': 'sexual-positions',
  'lotus-position': 'sexual-positions',
  'sixty-nine': 'sexual-positions',
  'face-sitting': 'sexual-positions',
  'blood-play': 'fluids',
};

const ADDITIONAL_PRACTICES: Readonly<Record<string, readonly CataloguePracticeSeed[]>> = {
  fluids: [
    {
      id: 'blood-on-body',
      en: 'Blood on the body',
      es: 'Sangre sobre el cuerpo',
      kind: 'directed',
      descriptionEn: 'Applying or receiving blood on the skin or body as part of sexual play, without implying how the blood was obtained.',
      descriptionEs: 'Aplicar o recibir sangre sobre la piel o el cuerpo como parte del juego sexual, sin presuponer cómo se ha obtenido.',
      roleLabels: {
        give: { en: 'Put blood on the other person', es: 'Poner sangre sobre la otra persona' },
        receive: { en: 'Have blood put on me', es: 'Que pongan sangre sobre mí' },
      },
    },
    {
      id: 'blood-drinking',
      en: 'Drinking blood',
      es: 'Beber sangre',
      kind: 'directed',
      counterpartScoped: true,
      descriptionEn: 'Drinking the other person’s blood or having the other person drink yours as part of the sexual dynamic.',
      descriptionEs: 'Beber sangre de la otra persona o que la otra persona beba la propia como parte de la dinámica sexual.',
      roleLabels: {
        give: { en: 'Drink the other person’s blood', es: 'Beber sangre de la otra persona' },
        receive: { en: 'Have the other person drink my blood', es: 'Que la otra persona beba mi sangre' },
      },
    },
    {
      id: 'scat-on-body',
      en: 'Feces on the body',
      es: 'Heces sobre el cuerpo',
      kind: 'directed',
      descriptionEn: 'Having feces placed or smeared on the skin or body as part of sexual play.',
      descriptionEs: 'Colocar o extender heces sobre la piel o el cuerpo como parte del juego sexual.',
      roleLabels: {
        give: { en: 'Put feces on the other person', es: 'Poner heces sobre la otra persona' },
        receive: { en: 'Have feces put on me', es: 'Que pongan heces sobre mí' },
      },
    },
    {
      id: 'scat-in-mouth',
      en: 'Feces in the mouth',
      es: 'Heces en la boca',
      kind: 'directed',
      counterpartScoped: true,
      descriptionEn: 'Putting feces in the other person’s mouth or receiving them in the mouth, without necessarily swallowing.',
      descriptionEs: 'Poner heces en la boca de la otra persona o recibirlas en la boca, sin implicar necesariamente tragarlas.',
      roleLabels: {
        give: { en: 'Put them in the other person’s mouth', es: 'Ponerlas en la boca de la otra persona' },
        receive: { en: 'Receive them in my mouth', es: 'Recibirlas en mi boca' },
      },
    },
    {
      id: 'scat-ingestion',
      en: 'Feces ingestion',
      es: 'Ingesta de heces',
      kind: 'directed',
      counterpartScoped: true,
      descriptionEn: 'Swallowing the other person’s feces or having the other person swallow yours as part of sexual play.',
      descriptionEs: 'Tragar heces de la otra persona o que la otra persona trague las propias como parte del juego sexual.',
      roleLabels: {
        give: { en: 'Ingest the other person’s feces', es: 'Ingerir heces de la otra persona' },
        receive: { en: 'Have the other person ingest mine', es: 'Que la otra persona ingiera las mías' },
      },
    },
  ],
};

const PRACTICE_OVERRIDES: Readonly<Record<string, Partial<CataloguePracticeSeed>>> = {
  kissing: {
    descriptionEn: "A kiss can say a great deal without words, from a brief gesture of affection to a longer moment together. Giving and receiving are rated separately.",
    descriptionEs: "Un beso puede decir mucho sin palabras, desde un gesto breve de cariño hasta un momento compartido más largo. Besar y recibir besos se valoran por separado.",
    roleLabels: {
      give: { en: 'Kiss someone', es: 'Besar a alguien' },
      receive: { en: 'Be kissed', es: 'Que me besen' },
    },
  },
  'making-out': {
    descriptionEn: "Spending time kissing and sharing close contact, where the kisses themselves are the focus.",
    descriptionEs: "Dedicar un rato a los besos y la cercanía, sin que haga falta que el encuentro vaya más allá.",
  },
  'verbal-affection': {
    descriptionEn: "A tender word, a compliment or an expression of desire. Saying it and hearing it are separate preferences.",
    descriptionEs: "Una palabra tierna, un cumplido o una expresión de deseo. Decirlo y escucharlo son preferencias distintas.",
    roleLabels: {
      give: { en: 'Express affection', es: 'Expresar afecto' },
      receive: { en: 'Receive verbal affection', es: 'Recibir afecto verbal' },
    },
  },
  'holding-hands': {
    descriptionEn: "A simple gesture of affection: holding hands while sharing a moment together.",
    descriptionEs: "Un gesto de cariño tan sencillo como cogerse de la mano y compartir un momento.",
  },
  'hair-stroking': {
    descriptionEn: "Gently stroking or playing with the other person’s hair as a sign of affection or tenderness.",
    descriptionEs: "Juguetear con el pelo de la otra persona o acariciarlo suavemente, como gesto de cariño o ternura.",
    roleLabels: {
      give: { en: 'Stroke the other person’s hair', es: 'Acariciar el pelo de la otra persona' },
      receive: { en: 'Have my hair stroked', es: 'Que me acaricien el pelo' },
    },
  },
  'face-caressing': {
    descriptionEn: "A gentle touch to the other person’s face as a sign of affection and closeness.",
    descriptionEs: "Una caricia suave en el rostro de la otra persona, como gesto de cariño y cercanía.",
    roleLabels: {
      give: { en: 'Caress the other person’s face', es: 'Acariciar la cara de la otra persona' },
      receive: { en: 'Have my face caressed', es: 'Que me acaricien la cara' },
    },
  },
  'back-rubs': {
    descriptionEn: "Gentle rubbing or stroking of the other person’s back, for relaxation, affection or closeness.",
    descriptionEs: "Caricias o masajes suaves en la espalda de la otra persona, por relajación, cariño o cercanía.",
    roleLabels: {
      give: { en: 'Caress the other person’s back', es: 'Acariciar la espalda de la otra persona' },
      receive: { en: 'Have my back caressed', es: 'Que me acaricien la espalda' },
    },
  },
  'skin-to-skin-contact': {
    descriptionEn: "Resting together with bare skin in contact, simply for the closeness, without requiring sexual activity.",
    descriptionEs: "Descansar juntos, piel con piel, por la propia cercanía y sin necesidad de actividad sexual.",
  },
  cuddling: {
    descriptionEn: "Sharing the warmth of an embrace, cuddling or affectionate physical comfort. Giving and receiving are rated separately.",
    descriptionEs: "Compartir la calidez de un abrazo, acurrucarse o darse mimos. Ofrecer y recibir ese cariño se valora por separado.",
    roleLabels: {
      give: { en: 'Hold / cuddle the other person', es: 'Abrazar / mimar a otra persona' },
      receive: { en: 'Be held / cuddled', es: 'Recibir abrazos / mimos' },
    },
  },
  spooning: {
    descriptionEn: "Resting side by side in a spooning embrace, without implying penetration.",
    descriptionEs: "Descansar abrazados de lado, en cucharita, sin que implique penetración.",
  },
  'sleeping-naked-together': {
    descriptionEn: "Sleeping or resting together without clothes, independently of whether there is sexual activity.",
    descriptionEs: "Dormir o descansar juntos sin ropa, independientemente de que haya actividad sexual.",
  },
  'showering-together': {
    descriptionEn: "Sharing a shower as a moment of closeness, independently of any sexual activity.",
    descriptionEs: "Compartir una ducha como momento de cercanía, con independencia de que haya actividad sexual.",
  },
  'bathing-together': {
    descriptionEn: "Sharing a bath, taking time to relax together, without necessarily having sex.",
    descriptionEs: "Compartir un baño y un rato de calma juntos, sin que necesariamente haya sexo.",
  },
  'sensual-massage': {
    descriptionEn: 'Giving or receiving a massage whose purpose is erotic or sensual touch rather than ordinary therapeutic massage.',
    descriptionEs: 'Dar o recibir un masaje cuyo propósito es el contacto erótico o sensual, no un masaje terapéutico corriente.',
    roleLabels: {
      give: { en: 'Give a sensual massage', es: 'Dar un masaje sensual' },
      receive: { en: 'Receive a sensual massage', es: 'Recibir un masaje sensual' },
    },
  },

  missionary: {
    descriptionEn: 'A face-to-face position with one partner lying on their back and the other positioned above or between their legs.',
    descriptionEs: 'Postura cara a cara en la que una persona está tumbada boca arriba y la otra se coloca encima o entre sus piernas.',
  },
  cowgirl: {
    descriptionEn: 'A position where the receiving partner is on top and faces the penetrating partner.',
    descriptionEs: 'Postura en la que quien recibe está encima y de frente a la persona que penetra.',
  },
  'reverse-cowgirl': {
    descriptionEn: 'A position where the receiving partner is on top while facing away from the penetrating partner.',
    descriptionEs: 'Postura en la que quien recibe está encima pero de espaldas a la persona que penetra.',
  },
  'doggy-style': {
    descriptionEn: 'A rear-entry position where the receiving partner is supported on knees, hands or elbows.',
    descriptionEs: 'Postura de entrada desde atrás en la que quien recibe se apoya sobre rodillas, manos o codos.',
  },
  'spooning-penetration': {
    descriptionEn: 'A penetration position where both partners lie on their sides facing the same direction, close together like spoons.',
    descriptionEs: 'Postura de penetración en la que ambas personas están tumbadas de lado, orientadas en la misma dirección y juntas en cucharita.',
  },
  'standing-penetration': {
    descriptionEn: 'Penetrative sex performed while one or both partners remain standing.',
    descriptionEs: 'Sexo con penetración realizado mientras una o ambas personas permanecen de pie.',
  },
  'seated-penetration': {
    descriptionEn: 'Penetrative sex where at least one partner remains seated, allowing upright or face-to-face variations.',
    descriptionEs: 'Sexo con penetración en el que al menos una persona permanece sentada, permitiendo variantes erguidas o cara a cara.',
  },
  'against-wall': {
    descriptionEn: 'A sexual position where one partner is supported or pressed against a wall while the other engages from the front or behind.',
    descriptionEs: 'Postura sexual en la que una persona se apoya o queda contra una pared mientras la otra se coloca delante o detrás.',
  },
  'legs-on-shoulders': {
    descriptionEn: 'A lying penetration position where the receiving partner places one or both legs on the other partner’s shoulders.',
    descriptionEs: 'Postura de penetración tumbada en la que quien recibe coloca una o ambas piernas sobre los hombros de la otra persona.',
  },
  'lotus-position': {
    descriptionEn: 'A seated face-to-face position with the partners close together and the receiving partner wrapping their legs around the other.',
    descriptionEs: 'Postura sentada cara a cara con los cuerpos juntos y quien recibe rodeando con las piernas a la otra persona.',
  },
  'sixty-nine': {
    descriptionEn: 'A position where both partners can give and receive oral stimulation at the same time.',
    descriptionEs: 'Postura en la que ambas personas pueden dar y recibir estimulación oral al mismo tiempo.',
  },
  'face-sitting': {
    descriptionEn: 'A position where one person sits or kneels over the other person’s face to receive oral stimulation.',
    descriptionEs: 'Postura en la que una persona se sienta o arrodilla sobre la cara de la otra para recibir estimulación oral.',
  },

  vibrator: {
    targetSites: ['external-genitals', 'vaginal', 'anal'],
    descriptionEn: 'A general-purpose vibrating toy used for external-genital stimulation or, when its shape allows it, vaginal or anal use.',
    descriptionEs: 'Juguete vibratorio de uso general para estimular los genitales externos o, si su forma lo permite, para uso vaginal o anal.',
  },
  'wand-vibrator': {
    targetSites: ['external-genitals', 'nipples'],
    descriptionEn: 'A broad-headed external vibrator designed mainly for strong surface stimulation, especially external genitals and sometimes nipples.',
    descriptionEs: 'Vibrador externo de cabeza ancha pensado sobre todo para una estimulación superficial intensa, especialmente de genitales externos y en ocasiones pezones.',
  },
  'bullet-vibrator': {
    targetSites: ['external-genitals', 'vaginal', 'anal', 'nipples'],
    descriptionEn: 'A small compact vibrator used for focused stimulation and easy positioning on external genitals, nipples or compatible internal sites.',
    descriptionEs: 'Vibrador pequeño y compacto para estimulación localizada y fácil colocación en genitales externos, pezones o zonas internas compatibles.',
  },
  'rabbit-vibrator': {
    targetSites: ['external-genitals', 'vaginal'],
    descriptionEn: 'A vibrator designed to combine vaginal insertion with simultaneous stimulation of the external genitals.',
    descriptionEs: 'Vibrador diseñado para combinar inserción vaginal con estimulación simultánea de los genitales externos.',
  },
  dildo: {
    targetSites: ['mouth', 'vaginal', 'anal'],
    descriptionEn: 'A non-motorized penetrative toy used orally, vaginally or anally depending on its shape and intended use.',
    descriptionEs: 'Juguete de penetración sin motor que puede usarse por vía oral, vaginal o anal según su forma y uso previsto.',
  },
  'realistic-dildo': {
    targetSites: ['mouth', 'vaginal', 'anal'],
    descriptionEn: 'A dildo shaped to resemble a penis more closely in form, proportions or surface detail.',
    descriptionEs: 'Dildo diseñado para parecerse más a un pene en forma, proporciones o detalles de superficie.',
  },
  'glass-dildo': {
    targetSites: ['mouth', 'vaginal', 'anal'],
    descriptionEn: 'A rigid dildo made from body-safe glass, valued for firmness, smoothness and temperature response.',
    descriptionEs: 'Dildo rígido de vidrio apto para uso corporal, apreciado por su firmeza, superficie lisa y respuesta a la temperatura.',
  },
  'metal-dildo': {
    targetSites: ['mouth', 'vaginal', 'anal'],
    descriptionEn: 'A rigid metal dildo that provides substantial weight, firmness and strong temperature conduction.',
    descriptionEs: 'Dildo rígido de metal que aporta peso, firmeza y una marcada conducción de la temperatura.',
  },
  'double-ended-dildo': {
    targetSites: ['mouth', 'vaginal', 'anal'],
    descriptionEn: 'A dildo with usable ends on both sides, allowing shared use or penetration from different orientations.',
    descriptionEs: 'Dildo utilizable por ambos extremos, que permite uso compartido o penetración desde distintas orientaciones.',
  },
  'anal-plug': {
    targetSites: ['anal'],
    descriptionEn: 'A toy designed to remain inserted anally for sustained pressure, fullness or decorative use.',
    descriptionEs: 'Juguete diseñado para permanecer introducido analmente y proporcionar presión, sensación de llenado o uso decorativo.',
  },
  'vibrating-anal-plug': {
    targetSites: ['anal'],
    descriptionEn: 'An anal plug that adds vibration to the sustained pressure and fullness of a conventional plug.',
    descriptionEs: 'Plug anal que añade vibración a la presión y sensación de llenado de un plug convencional.',
  },
  'anal-beads': {
    targetSites: ['anal'],
    descriptionEn: 'A sequence of connected beads inserted and removed gradually for changing anal pressure and sensation.',
    descriptionEs: 'Serie de bolas conectadas que se introducen y extraen gradualmente para variar la presión y sensación anal.',
  },
  'prostate-massager': {
    targetSites: ['anal'],
    descriptionEn: 'An anal toy shaped to apply focused pressure to the prostate.',
    descriptionEs: 'Juguete anal diseñado para aplicar presión localizada sobre la próstata.',
  },
  'butt-plug-tail': {
    targetSites: ['anal'],
    descriptionEn: 'An anal plug fitted with a decorative tail, combining anal insertion with a visible roleplay or aesthetic element.',
    descriptionEs: 'Plug anal con una cola decorativa que combina inserción anal con un elemento visible de estética o roleplay.',
  },
  'strap-on': {
    targetSites: ['mouth', 'vaginal', 'anal'],
    descriptionEn: 'A penetrative toy held by a harness so the wearer can penetrate the other person orally, vaginally or anally as appropriate.',
    descriptionEs: 'Juguete de penetración sujeto mediante un arnés para que quien lo lleva pueda penetrar a otra persona por vía oral, vaginal o anal según corresponda.',
  },
  'strapless-strap-on': {
    targetSites: ['vaginal', 'anal'],
    descriptionEn: 'A harness-free penetrative toy retained by the wearer while another end is used to penetrate the other person.',
    descriptionEs: 'Juguete de penetración sin arnés que quien lo lleva mantiene sujeto mientras el otro extremo se utiliza para penetrar a otra persona.',
  },
  'penis-sleeve': {
    targetSites: ['penis'],
    descriptionEn: 'A sleeve worn over the penis to change thickness, texture or the sensations produced during stimulation or penetration.',
    descriptionEs: 'Funda colocada sobre el pene para modificar grosor, textura o las sensaciones durante la estimulación o penetración.',
  },
  'cock-ring': {
    targetSites: ['penis'],
    descriptionEn: 'A ring worn around the penis, or penis and testicles depending on the design, to create pressure and alter sensation.',
    descriptionEs: 'Anillo que se coloca alrededor del pene, o del pene y testículos según el diseño, para generar presión y modificar la sensación.',
  },
  'vibrating-cock-ring': {
    targetSites: ['penis'],
    descriptionEn: 'A cock ring that adds vibration, usually providing stimulation to the wearer and potentially to the other person during contact.',
    descriptionEs: 'Anillo para pene que añade vibración, normalmente estimulando a quien lo lleva y potencialmente a otra persona durante el contacto.',
  },
  'masturbator-sleeve': {
    targetSites: ['penis'],
    descriptionEn: 'A handheld sleeve that surrounds the penis to provide friction, pressure or textured stimulation.',
    descriptionEs: 'Funda de mano que rodea el pene para proporcionar fricción, presión o estimulación con textura.',
  },
  'automatic-masturbator': {
    targetSites: ['penis'],
    descriptionEn: 'A powered masturbator that produces repeated movement, vibration or pressure around the penis automatically.',
    descriptionEs: 'Masturbador motorizado que produce automáticamente movimiento repetido, vibración o presión alrededor del pene.',
  },
  'penis-pump': {
    targetSites: ['penis'],
    descriptionEn: 'A vacuum device placed around the penis to create temporary engorgement and a pressure sensation.',
    descriptionEs: 'Dispositivo de vacío colocado alrededor del pene para producir congestión temporal y sensación de presión.',
  },
  'clitoral-suction-toy': {
    targetSites: ['external-genitals'],
    descriptionEn: 'A toy designed to stimulate the clitoral area with pulses of air or localized suction-like pressure.',
    descriptionEs: 'Juguete diseñado para estimular la zona del clítoris mediante pulsos de aire o una presión localizada similar a la succión.',
  },
  'kegel-balls': {
    targetSites: ['vaginal'],
    descriptionEn: 'Weighted or linked balls worn inside the vagina for internal sensation and pelvic-floor play.',
    descriptionEs: 'Bolas con peso o unidas que se llevan dentro de la vagina para sensación interna y juego con el suelo pélvico.',
  },
  'remote-control-toy': {
    targetSites: ['external-genitals', 'vaginal', 'anal'],
    descriptionEn: 'A vibrator or motorized toy whose intensity or pattern can be controlled remotely by the other person or an app.',
    descriptionEs: 'Vibrador o juguete motorizado cuya intensidad o patrón puede controlarse a distancia por la otra persona o mediante una aplicación.',
  },
  'wearable-vibrator': {
    targetSites: ['external-genitals', 'vaginal', 'anal'],
    descriptionEn: 'A vibrator designed to remain positioned on or inside the genitals while moving or during other activity.',
    descriptionEs: 'Vibrador diseñado para permanecer colocado sobre o dentro de los genitales mientras se camina o se realiza otra actividad.',
  },
  'sex-machine': {
    targetSites: ['vaginal', 'anal'],
    descriptionEn: 'A powered machine that drives an attached penetrative toy in repeated motion for vaginal or anal use.',
    descriptionEs: 'Máquina motorizada que mueve repetidamente un juguete de penetración acoplado para uso vaginal o anal.',
  },
  'nipple-suction-cups': {
    targetSites: ['nipples'],
    descriptionEn: 'Small suction cups placed over the nipples to create sustained vacuum pressure and sensitivity.',
    descriptionEs: 'Pequeñas ventosas colocadas sobre los pezones para producir presión de vacío sostenida y aumentar la sensibilidad.',
  },
  pinwheel: {
    targetSites: ['body'],
    descriptionEn: 'A Wartenberg wheel rolled over the skin to create a narrow line of sharp, localized sensation.',
    descriptionEs: 'Rueda de Wartenberg que se hace rodar sobre la piel para producir una línea estrecha de sensación aguda y localizada.',
  },
  'sex-swing': {
    descriptionEn: 'A suspended seat or support used to hold or vary sexual positions while reducing how much body weight the partners must support.',
    descriptionEs: 'Asiento o soporte suspendido utilizado para mantener o variar posturas sexuales reduciendo el peso que deben sostener las personas.',
  },
  'positioning-pillow': {
    descriptionEn: 'A firm wedge or shaped cushion used to support the body and change angles during sexual activity.',
    descriptionEs: 'Cojín firme, en cuña o con forma, utilizado para sostener el cuerpo y modificar ángulos durante la actividad sexual.',
  },
  'vacuum-cup-toys': {
    targetSites: ['vaginal', 'anal'],
    descriptionEn: 'Penetrative toys with a suction base that fixes them to a smooth surface for hands-free vaginal or anal use.',
    descriptionEs: 'Juguetes de penetración con base de ventosa que se fijan a una superficie lisa para uso vaginal o anal sin sujetarlos con las manos.',
  },

  'spitting-on-body': {
    descriptionEn: 'Spitting saliva onto the other person’s skin or body, with doing it and receiving it rated separately.',
    descriptionEs: 'Escupir saliva sobre la piel o el cuerpo de la otra persona, valorando por separado hacerlo y recibirlo.',
  },
  'spitting-in-mouth': {
    descriptionEn: 'Spitting saliva directly into the other person’s mouth or receiving it in the mouth.',
    descriptionEs: 'Escupir saliva directamente en la boca de la otra persona o recibirla en la propia boca.',
  },
  'saliva-sharing': {
    descriptionEn: 'Deliberately exchanging saliva between mouths, usually through kissing or mouth-to-mouth contact.',
    descriptionEs: 'Intercambiar saliva deliberadamente entre las bocas, normalmente mediante besos o contacto boca a boca.',
  },
  drooling: {
    descriptionEn: 'Letting saliva drip onto the other person or having the other person drool onto you as part of sexual play.',
    descriptionEs: 'Dejar caer saliva sobre la otra persona o que la otra persona babee sobre ti como parte del juego sexual.',
  },
  'semen-on-face': {
    descriptionEn: 'Ejaculating semen onto the other person’s face or receiving semen on the face.',
    descriptionEs: 'Eyacular semen sobre la cara de la otra persona o recibir semen sobre la propia cara.',
  },
  'semen-on-breasts': {
    descriptionEn: 'Ejaculating semen onto the other person’s breasts or receiving semen on the chest or breasts.',
    descriptionEs: 'Eyacular semen sobre el pecho de la otra persona o recibir semen sobre el propio pecho.',
  },
  'semen-on-buttocks': {
    descriptionEn: 'Ejaculating semen onto the other person’s buttocks or receiving semen on the buttocks.',
    descriptionEs: 'Eyacular semen sobre los glúteos de la otra persona o recibir semen sobre los propios glúteos.',
  },
  'semen-in-mouth': {
    descriptionEn: 'Ejaculating semen into the other person’s mouth or receiving semen in the mouth, independently of swallowing it.',
    descriptionEs: 'Eyacular semen en la boca de la otra persona o recibir semen en la propia boca, independientemente de tragarlo.',
  },
  swallowing: {
    descriptionEn: 'Swallowing semen after receiving it in the mouth, or having the other person swallow yours.',
    descriptionEs: 'Tragar semen después de recibirlo en la boca o que la otra persona trague el propio.',
  },
  snowballing: {
    descriptionEn: 'Passing semen from one mouth to another, commonly through kissing or direct mouth-to-mouth transfer.',
    descriptionEs: 'Pasar semen de una boca a otra, normalmente mediante besos o transferencia directa boca a boca.',
  },
  'creampie-vaginal': {
    descriptionEn: 'Ejaculation inside the vagina, distinguished from anal internal ejaculation and from semen placed externally.',
    descriptionEs: 'Eyaculación dentro de la vagina, diferenciada de la eyaculación interna anal y del semen depositado externamente.',
  },
  'creampie-anal': {
    descriptionEn: 'Ejaculation inside the anus or rectum, distinguished from vaginal internal ejaculation and external semen play.',
    descriptionEs: 'Eyaculación dentro del ano o recto, diferenciada de la eyaculación interna vaginal y del juego externo con semen.',
  },
  'creampie-cleanup': {
    descriptionEn: 'Sexual play focused on licking, removing or otherwise cleaning semen after internal ejaculation.',
    descriptionEs: 'Juego sexual centrado en lamer, retirar o limpiar de otra forma el semen después de una eyaculación interna.',
  },
  'female-ejaculation': {
    descriptionEn: 'Female ejaculation or squirting, rated separately as something that happens to you and something that happens to the other person.',
    descriptionEs: 'Eyaculación femenina o squirting, valorada por separado como algo que ocurre en ti o en la otra persona.',
  },
  'urine-play': {
    descriptionEn: 'Sexual play involving urine on the body or between partners, with giving and receiving treated as distinct preferences.',
    descriptionEs: 'Juego sexual con orina sobre el cuerpo o entre las personas, diferenciando las preferencias por dar y recibir.',
  },
  'urine-drinking': {
    descriptionEn: 'Drinking the other person’s urine or having the other person drink yours as a distinct fluid-play preference.',
    descriptionEs: 'Beber la orina de la otra persona o que la otra persona beba la propia como preferencia específica dentro del juego con fluidos.',
  },
  'blood-play': {
    descriptionEn: 'Sexual interest in the presence, sight or handling of blood, without requiring cutting or another specific method of producing it.',
    descriptionEs: 'Interés sexual por la presencia, visión o manipulación de sangre, sin requerir cortes ni un método concreto para obtenerla.',
  },
  'sweat-licking': {
    descriptionEn: 'Licking sweat from the other person’s skin or having the other person lick sweat from yours.',
    descriptionEs: 'Lamer el sudor de la piel de la otra persona o que la otra persona lama el de la propia piel.',
  },
  'food-body-play': {
    descriptionEn: 'Putting food on the body and incorporating its texture, taste or removal into sexual play.',
    descriptionEs: 'Colocar comida sobre el cuerpo e incorporar su textura, sabor o retirada al juego sexual.',
  },
  'oil-body-play': {
    descriptionEn: 'Using body oil to create slippery skin, massage or sustained body-to-body contact during sexual play.',
    descriptionEs: 'Usar aceite corporal para crear piel resbaladiza, masaje o contacto prolongado cuerpo a cuerpo durante el juego sexual.',
  },
  'mud-body-play': {
    descriptionEn: 'Using mud or other messy non-bodily substances on the body for texture, messiness or sensory play.',
    descriptionEs: 'Usar barro u otras sustancias pringosas no corporales sobre el cuerpo por su textura, suciedad o componente sensorial.',
  },
};

const PRACTICE_ORDER: Readonly<Record<string, readonly string[]>> = {
  'affection-intimacy': [
    'kissing',
    'making-out',
    'verbal-affection',
    'holding-hands',
    'hair-stroking',
    'face-caressing',
    'back-rubs',
    'skin-to-skin-contact',
    'cuddling',
    'spooning',
    'sleeping-naked-together',
    'showering-together',
    'bathing-together',
    'sensual-massage',
  ],
  oral: [
    'cunnilingus',
    'fellatio',
    'deep-throat',
    'oral-teasing',
    'oral-anal',
    'oral-nipples',
    'oral-breasts',
    'oral-fingers',
    'oral-toes',
  ],
  penetration: [
    'vaginal-penetration',
    'anal-penetration',
    'shallow-penetration',
    'deep-penetration',
    'slow-penetration',
    'rough-penetration',
    'double-vaginal-penetration',
    'double-anal-penetration',
    'fisting-vaginal',
    'fisting-anal',
    'prostate-penetration',
    'cervix-contact',
  ],
  'sexual-positions': [
    'missionary',
    'legs-on-shoulders',
    'cowgirl',
    'reverse-cowgirl',
    'doggy-style',
    'spooning-penetration',
    'seated-penetration',
    'lotus-position',
    'standing-penetration',
    'against-wall',
    'sixty-nine',
    'face-sitting',
  ],
  toys: [
    'vibrator',
    'wand-vibrator',
    'bullet-vibrator',
    'rabbit-vibrator',
    'wearable-vibrator',
    'remote-control-toy',
    'dildo',
    'realistic-dildo',
    'glass-dildo',
    'metal-dildo',
    'double-ended-dildo',
    'anal-plug',
    'vibrating-anal-plug',
    'anal-beads',
    'prostate-massager',
    'butt-plug-tail',
    'strap-on',
    'strapless-strap-on',
    'penis-sleeve',
    'cock-ring',
    'vibrating-cock-ring',
    'masturbator-sleeve',
    'automatic-masturbator',
    'penis-pump',
    'clitoral-suction-toy',
    'kegel-balls',
    'sex-machine',
    'vacuum-cup-toys',
    'nipple-suction-cups',
    'pinwheel',
    'sex-swing',
    'positioning-pillow',
  ],
  fluids: [
    'spitting-on-body',
    'spitting-in-mouth',
    'saliva-sharing',
    'drooling',
    'semen-on-face',
    'semen-on-breasts',
    'semen-on-buttocks',
    'semen-in-mouth',
    'swallowing',
    'spitting-semen',
    'snowballing',
    'creampie-vaginal',
    'creampie-anal',
    'creampie-cleanup',
    'female-ejaculation',
    'urine-play',
    'urine-drinking',
    'blood-play',
    'blood-on-body',
    'blood-drinking',
    'scat-on-body',
    'scat-in-mouth',
    'scat-ingestion',
    'sweat-licking',
    'food-body-play',
    'oil-body-play',
    'mud-body-play',
  ],
};

interface PracticeEntry {
  readonly sourceCategoryId: string;
  readonly targetCategoryId: string;
  readonly practice: CataloguePracticeSeed;
  readonly sourceIndex: number;
}

export function polishCatalogue(
  content: readonly CatalogueCategorySeed[],
): readonly CatalogueCategorySeed[] {
  const baseCategories = new Map(content.map((category) => [category.id, category]));
  const entries: PracticeEntry[] = content.flatMap((category) =>
    category.practices.map((practice, sourceIndex) => ({
      sourceCategoryId: category.id,
      targetCategoryId: CATEGORY_MOVES[practice.id] ?? category.id,
      practice: finalizePractice({ ...practice, ...(PRACTICE_OVERRIDES[practice.id] ?? {}) }),
      sourceIndex,
    })),
  );

  for (const [categoryId, practices] of Object.entries(ADDITIONAL_PRACTICES)) {
    practices.forEach((practice, sourceIndex) => entries.push({
      sourceCategoryId: categoryId,
      targetCategoryId: categoryId,
      practice: finalizePractice(practice),
      sourceIndex: content.length + sourceIndex,
    }));
  }

  return CATEGORY_ORDER.map((categoryId, order) => {
    const base = baseCategories.get(categoryId) ?? (categoryId === 'sexual-positions' ? SEXUAL_POSITIONS : undefined);
    if (!base) throw new Error(`Missing polished Catalogue V3 category: ${categoryId}`);
    const practices = entries
      .filter((entry) => entry.targetCategoryId === categoryId)
      .sort((left, right) => comparePracticeOrder(categoryId, left, right))
      .map((entry) => entry.practice);

    return {
      ...base,
      id: categoryId,
      order,
      practices,
    };
  });
}

function finalizePractice(seed: CataloguePracticeSeed): CataloguePracticeSeed {
  return {
    ...seed,
    descriptionEn: describeCataloguePractice(seed, 'en'),
    descriptionEs: describeCataloguePractice(seed, 'es'),
  };
}

function comparePracticeOrder(categoryId: string, left: PracticeEntry, right: PracticeEntry): number {
  const preferred = PRACTICE_ORDER[categoryId];
  if (!preferred) return left.sourceIndex - right.sourceIndex;
  const leftIndex = preferred.indexOf(left.practice.id);
  const rightIndex = preferred.indexOf(right.practice.id);
  const normalizedLeft = leftIndex < 0 ? Number.MAX_SAFE_INTEGER : leftIndex;
  const normalizedRight = rightIndex < 0 ? Number.MAX_SAFE_INTEGER : rightIndex;
  if (normalizedLeft !== normalizedRight) return normalizedLeft - normalizedRight;
  return left.sourceIndex - right.sourceIndex;
}
