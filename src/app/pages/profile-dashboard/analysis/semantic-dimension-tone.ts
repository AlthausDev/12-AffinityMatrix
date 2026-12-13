import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';

type Dimension = DimensionResult['dimension'];
type Copy = readonly [es: string, en: string];
/** Four individually authored readings: low, moderate, high, very high.
 * Zero and very-low readings remain explicit and dimension-specific.
 * These texts interpret affinity, never consent, experience or necessity. */
type Readings = readonly [Copy, Copy, Copy, Copy];

export const DIMENSION_TONE: Readonly<Partial<Record<Dimension, Readings>>> = {
  hierarchy: [
    ['La autoridad reconocida parece tener poco atractivo para ti.', 'Recognized authority seems to hold little appeal for you.'],
    ['Una jerarquía clara puede añadir interés a ciertas dinámicas.', 'A clear hierarchy can add interest to certain dynamics.'],
    ['Te atraen las dinámicas donde la autoridad tiene un lugar reconocido.', 'Dynamics with a recognized place for authority appeal to you.'],
    ['La autoridad y el lugar que ocupa cada persona destacan entre tus preferencias.', 'Authority and each person’s place within a dynamic stand out among your preferences.'],
  ],
  reciprocity: [
    ['Los intercambios mutuos parecen despertar poco interés en ti.', 'Mutual exchanges seem to hold little interest for you.'],
    ['Encuentras cierto atractivo en compartir y corresponder.', 'You find some appeal in sharing and reciprocating.'],
    ['Te atrae el intercambio mutuo: compartir el placer y corresponder a la otra persona.', 'Mutual exchange appeals to you: sharing pleasure and reciprocating with another person.'],
    ['El placer compartido tiene un atractivo especial para ti; dar y recibir forman parte de ese encanto.', 'Shared pleasure holds a special appeal for you; giving and receiving are part of its charm.'],
  ],
  belonging: [
    ['Los símbolos de pertenencia parecen tener poco atractivo para ti.', 'Symbols of belonging seem to hold little appeal for you.'],
    ['Encuentras cierto encanto en expresar la pertenencia mediante símbolos.', 'You find some charm in expressing belonging through symbols.'],
    ['Te atrae dar al vínculo una expresión simbólica de pertenencia.', 'Giving a bond a symbolic expression of belonging appeals to you.'],
    ['Los símbolos que expresan pertenencia despiertan un interés especialmente marcado en ti.', 'Symbols that express belonging hold a particularly strong appeal for you.'],
  ],
  compersion: [
    ['El disfrute de tu pareja con otras personas parece despertar poco interés en ti.', 'Your partner’s enjoyment with others seems to hold little appeal for you.'],
    ['El bienestar de tu pareja en experiencias con otras personas puede suscitarte cierto interés.', 'Your partner’s well-being in experiences with others can hold some appeal.'],
    ['Encuentras atractivo en disfrutar del bienestar de tu pareja con otras personas.', 'You find appeal in enjoying your partner’s well-being with others.'],
    ['El bienestar y el disfrute de tu pareja con otras personas destacan entre tus intereses.', 'Your partner’s well-being and enjoyment with others stand out among your interests.'],
  ],
  affectivity: [
    ['Las muestras de cariño tienen un atractivo más bien discreto en tus respuestas.', 'Expressions of affection have rather limited appeal in your answers.'],
    ['Los gestos de cariño pueden aportar un matiz agradable a la experiencia.', 'Affectionate gestures can add a pleasant touch to an experience.'],
    ['Te atrae la calidez de las muestras de cariño, tanto al darlas como al recibirlas.', 'You are drawn to the warmth of affection, whether giving or receiving it.'],
    ['La ternura y el cariño ocupan un lugar destacado entre las experiencias que te atraen.', 'Tenderness and affection occupy a prominent place among the experiences that appeal to you.'],
  ],
  intimacy: [
    ['La cercanía personal y emocional parece tener poco peso entre tus intereses.', 'Personal and emotional closeness seems to carry little weight among your interests.'],
    ['Encuentras cierto atractivo en compartir momentos de cercanía emocional.', 'You find some appeal in sharing moments of emotional closeness.'],
    ['La cercanía emocional da un atractivo especial a las experiencias que valoras.', 'Emotional closeness gives a special appeal to the experiences you rate positively.'],
    ['La posibilidad de compartir una cercanía profunda destaca con fuerza entre tus preferencias.', 'The prospect of sharing deep closeness stands out strongly among your preferences.'],
  ],
  sensuality: [
    ['El componente sensorial parece despertar poco interés en ti.', 'The sensory aspect seems to hold little interest for you.'],
    ['Los pequeños matices sensoriales pueden añadir encanto a la experiencia.', 'Subtle sensory details can add charm to an experience.'],
    ['Te atrae saborear las sensaciones y los matices del contacto.', 'You are drawn to savouring sensations and the nuances of contact.'],
    ['El mundo de las sensaciones tiene un atractivo muy marcado para ti, más allá del ritmo de la experiencia.', 'The world of sensation holds a strong appeal for you, regardless of the pace of an experience.'],
  ],
  seduction: [
    ['El juego de despertar el deseo parece tener poco atractivo para ti.', 'The interplay of awakening desire seems to hold little appeal for you.'],
    ['La insinuación y el juego de la atracción pueden despertar tu interés.', 'Hints and the interplay of attraction can spark your interest.'],
    ['Te atrae cultivar el deseo, dejar que la expectativa y la atracción ganen terreno.', 'You are drawn to cultivating desire and letting anticipation and attraction build.'],
    ['El arte de despertar el deseo destaca entre tus gustos; la propia seducción tiene mucho encanto para ti.', 'The art of awakening desire stands out among your tastes; seduction itself holds great charm for you.'],
  ],
  play: [
    ['El componente juguetón parece tener poco peso entre tus preferencias.', 'Playfulness seems to carry little weight among your preferences.'],
    ['Un toque de humor y picardía puede añadir interés a la experiencia.', 'A touch of humour and playfulness can add interest to an experience.'],
    ['Te atraen las experiencias que dejan espacio al juego y la complicidad.', 'You are drawn to experiences that leave room for play and complicity.'],
    ['La picardía, el juego y la diversión destacan con fuerza entre tus gustos.', 'Playfulness, teasing and fun stand out strongly among your tastes.'],
  ],
  exploration: [
    ['Descubrir experiencias nuevas parece despertar poco interés en ti.', 'Discovering new experiences seems to hold little interest for you.'],
    ['La novedad puede despertar tu curiosidad en algunas ocasiones.', 'Novelty can spark your curiosity on some occasions.'],
    ['Te atrae descubrir posibilidades que todavía no has explorado.', 'You are drawn to discovering possibilities you have not yet explored.'],
    ['La novedad y el descubrimiento tienen un atractivo especialmente marcado para ti.', 'Novelty and discovery hold a particularly strong appeal for you.'],
  ],
  'self-exploration': [
    ['La exploración de tus propias sensaciones parece atraerte poco.', 'Exploring your own sensations seems to hold little appeal for you.'],
    ['Sientes cierta curiosidad por conocerte mejor a través de tus sensaciones.', 'You show some curiosity about knowing yourself through your sensations.'],
    ['Te atrae descubrir los matices de tus propias sensaciones y preferencias.', 'You are drawn to discovering the nuances of your own sensations and preferences.'],
    ['El descubrimiento de tus propios gustos y sensaciones ocupa un lugar destacado entre tus intereses.', 'Discovering your own tastes and sensations occupies a prominent place among your interests.'],
  ],
  transgression: [
    ['Los temas que desafían convenciones parecen suscitarte poco interés.', 'Themes that challenge conventions seem to hold little interest for you.'],
    ['Algunas temáticas imaginadas que se apartan de las convenciones despiertan tu curiosidad.', 'Some imagined themes that depart from conventions spark your curiosity.'],
    ['Te atraen las temáticas simbólicas que cuestionan lo convencional.', 'You are drawn to symbolic themes that challenge the conventional.'],
    ['Las temáticas transgresoras destacan entre tus intereses imaginados o simbólicos.', 'Transgressive themes stand out among your imagined or symbolic interests.'],
  ],
  singularity: [
    ['Los elementos menos habituales del catálogo parecen tener poco atractivo para ti.', 'Less common elements in the catalogue seem to hold little appeal for you.'],
    ['Algunos detalles poco habituales pueden despertar tu curiosidad.', 'Some unusual details can spark your curiosity.'],
    ['Encuentras un atractivo especial en elementos que se apartan de lo habitual en el catálogo.', 'You find a special appeal in elements outside the catalogue’s usual themes.'],
    ['Lo singular y poco habitual dentro del catálogo destaca con fuerza entre tus gustos.', 'Unusual and distinctive elements within the catalogue stand out strongly among your tastes.'],
  ],
  privacy: [
    ['Los contextos reservados tienen poco peso entre tus afinidades.', 'Private settings carry little weight among your affinities.'],
    ['Un entorno discreto puede añadir atractivo a la experiencia.', 'A discreet setting can add appeal to an experience.'],
    ['Te atrae disfrutar de experiencias al abrigo de miradas ajenas.', 'You are drawn to enjoying experiences away from other people’s gaze.'],
    ['La discreción y los entornos reservados destacan con fuerza entre las experiencias que valoras.', 'Discretion and private settings stand out strongly among the experiences you value.'],
  ],
  plurality: [
    ['Las experiencias con varias personas parecen atraerte poco.', 'Experiences with multiple participants seem to hold little appeal for you.'],
    ['La participación de varias personas puede despertar cierta curiosidad.', 'The involvement of multiple participants can spark some curiosity.'],
    ['Encuentras atractivo en las experiencias compartidas entre varias personas.', 'You find appeal in experiences shared among multiple participants.'],
    ['La participación de varias personas destaca claramente entre tus intereses.', 'The involvement of multiple participants stands out clearly among your interests.'],
  ],
  publicity: [
    ['La presencia de espectadores consentidores parece despertar poco interés en ti.', 'The presence of consenting spectators seems to hold little interest for you.'],
    ['La presencia de un público consentidor puede suscitarte cierta curiosidad.', 'The presence of a consenting audience can spark some curiosity.'],
    ['Te atrae el componente de exposición ante un público que consiente.', 'The element of exposure before a consenting audience appeals to you.'],
    ['Las experiencias con espectadores que consienten destacan entre tus afinidades.', 'Experiences involving consenting spectators stand out among your affinities.'],
  ],
  audiovisual: [
    ['Las imágenes y grabaciones tienen poco atractivo en tus respuestas.', 'Images and recordings hold little appeal in your answers.'],
    ['Los recursos audiovisuales pueden añadir interés a algunas experiencias.', 'Audiovisual elements can add interest to some experiences.'],
    ['Te atrae incorporar imágenes o comunicación audiovisual a la experiencia.', 'You are drawn to incorporating images or audiovisual communication into an experience.'],
    ['El componente audiovisual destaca con fuerza entre tus preferencias.', 'The audiovisual aspect stands out strongly among your preferences.'],
  ],
  setting: [
    ['Los lugares y situaciones concretos parecen tener poco peso en tus gustos.', 'Particular places and situations seem to carry little weight among your tastes.'],
    ['Un lugar, un momento o una situación concreta puede añadir atractivo.', 'A particular place, moment or situation can add appeal.'],
    ['Te atrae lo que determinados lugares y circunstancias aportan a una experiencia.', 'You are drawn to what particular places and circumstances bring to an experience.'],
    ['El dónde, el cuándo y las circunstancias de una experiencia tienen un atractivo especial para ti.', 'The where, when and circumstances of an experience hold a special appeal for you.'],
  ],
  intensity: [
    ['Las experiencias de mayor intensidad parecen atraerte poco.', 'More intense experiences seem to hold little appeal for you.'],
    ['Cierto grado de intensidad puede despertar tu interés.', 'A degree of intensity can spark your interest.'],
    ['Te atraen las experiencias con una intensidad marcada.', 'You are drawn to experiences with pronounced intensity.'],
    ['La intensidad destaca con fuerza entre las experiencias que te atraen.', 'Intensity stands out strongly among the experiences that appeal to you.'],
  ],
  pain: [
    ['Las prácticas asociadas a sensaciones dolorosas parecen suscitarte poco interés.', 'Practices associated with painful sensations seem to hold little interest for you.'],
    ['Algunas temáticas relacionadas con sensaciones dolorosas despiertan tu curiosidad.', 'Some themes involving painful sensations spark your curiosity.'],
    ['Tus respuestas muestran afinidad por prácticas asociadas a sensaciones dolorosas.', 'Your answers show affinity for practices associated with painful sensations.'],
    ['Las temáticas vinculadas a sensaciones dolorosas destacan entre tus afinidades, sin determinar tu tolerancia.', 'Themes involving painful sensations stand out among your affinities, without determining your tolerance.'],
  ],
  restriction: [
    ['Las limitaciones de movimiento o de acceso sensorial tienen poco atractivo para ti.', 'Restrictions on movement or sensory access hold little appeal for you.'],
    ['Algunos escenarios con restricciones pueden despertar tu curiosidad.', 'Some scenarios involving restrictions can spark your curiosity.'],
    ['Te atraen las dinámicas imaginadas o acordadas que incorporan restricciones.', 'You are drawn to imagined or agreed dynamics involving restrictions.'],
    ['Las dinámicas con restricciones de movimiento o acceso sensorial destacan entre tus preferencias.', 'Dynamics involving restricted movement or sensory access stand out among your preferences.'],
  ],
  focus: [
    ['Los rasgos, prendas y objetos concretos parecen tener poco peso en tus gustos.', 'Specific features, clothing and objects seem to carry little weight among your tastes.'],
    ['Algunos rasgos físicos, prendas u objetos captan especialmente tu atención.', 'Some physical features, clothing or objects catch your attention.'],
    ['Encuentras atractivo en los detalles concretos, desde la apariencia hasta los objetos asociados a una experiencia.', 'You find appeal in specific details, from appearance to objects associated with an experience.'],
    ['Los detalles concretos tienen un encanto especial para ti; determinados rasgos, prendas u objetos destacan en tus gustos.', 'Specific details hold a special charm for you; particular features, clothing or objects stand out among your tastes.'],
  ],
  physicality: [
    ['La implicación corporal marcada parece despertar poco interés en ti.', 'Pronounced physical involvement seems to hold little interest for you.'],
    ['Las experiencias con participación corporal despiertan cierto interés.', 'Experiences involving physical participation hold some interest for you.'],
    ['Te atraen las experiencias en las que el cuerpo tiene un papel destacado.', 'You are drawn to experiences in which the body plays a prominent role.'],
    ['La participación corporal tiene un atractivo especialmente marcado entre tus preferencias.', 'Physical participation holds a particularly strong appeal among your preferences.'],
  ],
  instrumentality: [
    ['Los instrumentos y accesorios parecen tener poco atractivo para ti.', 'Instruments and accessories seem to hold little appeal for you.'],
    ['Algunos accesorios pueden aportar un matiz interesante a la experiencia.', 'Some accessories can add an interesting element to an experience.'],
    ['Te atrae incorporar instrumentos y accesorios a las experiencias.', 'You are drawn to incorporating instruments and accessories into experiences.'],
    ['Los instrumentos y accesorios destacan como elementos atractivos dentro de tus preferencias.', 'Instruments and accessories stand out as appealing elements within your preferences.'],
  ],
  fantasy: [
    ['Los escenarios imaginados parecen tener un atractivo discreto para ti.', 'Imagined scenarios seem to hold limited appeal for you.'],
    ['Hay escenarios imaginarios que despiertan tu curiosidad.', 'Some imagined scenarios spark your curiosity.'],
    ['Te atrae lo que la imaginación puede aportar a una experiencia.', 'You are drawn to what imagination can bring to an experience.'],
    ['La imaginación abre un territorio especialmente atractivo para ti, sin que eso implique querer hacerlo realidad.', 'Imagination opens up a particularly appealing territory for you, without implying a wish to make it real.'],
  ],
  aesthetics: [
    ['La apariencia y la presentación visual parecen tener poco peso en tus gustos.', 'Appearance and visual presentation seem to carry little weight among your tastes.'],
    ['Ciertos detalles visuales pueden añadir encanto a una experiencia.', 'Certain visual details can add charm to an experience.'],
    ['Encuentras un atractivo especial en la apariencia y el cuidado de la presentación.', 'You find a special appeal in appearance and thoughtful presentation.'],
    ['La belleza visual y la presentación destacan con fuerza entre los elementos que te atraen.', 'Visual beauty and presentation stand out strongly among the elements that appeal to you.'],
  ],
  symbolism: [
    ['Los significados simbólicos parecen despertar poco interés en ti.', 'Symbolic meanings seem to hold little interest for you.'],
    ['Algunos objetos o gestos con significado pueden despertar tu interés.', 'Some meaningful objects or gestures can spark your interest.'],
    ['Te atraen los elementos que adquieren un significado más allá de su apariencia.', 'You are drawn to elements that take on meaning beyond their appearance.'],
    ['El significado que encierran los gestos y los símbolos tiene un atractivo muy marcado para ti.', 'The meaning carried by gestures and symbols holds a strong appeal for you.'],
  ],
  immersion: [
    ['La inmersión en escenas y papeles parece atraerte poco.', 'Immersion in scenes and roles seems to hold little appeal for you.'],
    ['Implicarte en ciertas escenas o papeles puede despertar tu curiosidad.', 'Engaging in certain scenes or roles can spark your curiosity.'],
    ['Te atrae sumergirte en una escena o un papel y darle profundidad.', 'You are drawn to immersing yourself in a scene or role and giving it depth.'],
    ['La posibilidad de sumergirte plenamente en una escena o un papel destaca entre tus intereses.', 'The prospect of becoming fully immersed in a scene or role stands out among your interests.'],
  ],
  transformation: [
    ['Los cambios imaginados de apariencia o identidad parecen atraerte poco.', 'Imagined changes in appearance or identity seem to hold little appeal for you.'],
    ['Algunas transformaciones representadas despiertan tu curiosidad.', 'Some represented transformations spark your curiosity.'],
    ['Te atrae imaginar cambios de apariencia, identidad o forma.', 'You are drawn to imagining changes in appearance, identity or form.'],
    ['La posibilidad de imaginar otras apariencias, identidades o formas tiene un atractivo muy marcado para ti.', 'The prospect of imagining other appearances, identities or forms holds a strong appeal for you.'],
  ],
  rituality: [
    ['Los gestos ceremoniales parecen tener poco peso en tus preferencias.', 'Ceremonial gestures seem to carry little weight among your preferences.'],
    ['Ciertas ceremonias y gestos con significado pueden añadir interés.', 'Certain ceremonies and meaningful gestures can add interest.'],
    ['Te atrae que algunos gestos adquieran un carácter ceremonial y significativo.', 'You are drawn to gestures that take on a meaningful, ceremonial character.'],
    ['Las acciones ceremoniales cargadas de significado destacan entre tus afinidades.', 'Meaningful ceremonial actions stand out among your affinities.'],
  ],
  unreality: [
    ['Los escenarios imposibles parecen despertar poco interés en ti.', 'Impossible scenarios seem to hold little interest for you.'],
    ['Algunas ideas ajenas a la realidad cotidiana despiertan tu curiosidad.', 'Some ideas outside everyday reality spark your curiosity.'],
    ['Te atrae imaginar situaciones que escapan a las reglas de lo real.', 'You are drawn to imagining situations that escape the rules of reality.'],
    ['Los mundos imposibles y las situaciones irreales destacan con fuerza entre tus intereses imaginativos.', 'Impossible worlds and unreal situations stand out strongly among your imaginative interests.'],
  ],
  objectification: [
    ['La representación simbólica de un papel de objeto parece atraerte poco.', 'Symbolic representations of an object role seem to hold little appeal for you.'],
    ['Algunas representaciones ficticias de un papel de objeto despiertan tu curiosidad.', 'Some fictional representations of an object role spark your curiosity.'],
    ['Te atrae la representación simbólica de un papel de objeto dentro de una dinámica.', 'Symbolically representing an object role within a dynamic appeals to you.'],
    ['La representación simbólica de un papel de objeto destaca entre tus afinidades, sin definir tu valor personal.', 'Symbolic representations of an object role stand out among your affinities, without defining your personal worth.'],
  ],
  consumption: [
    ['Las temáticas relacionadas con la ingestión parecen atraerte poco.', 'Themes involving ingestion seem to hold little appeal for you.'],
    ['Algunas temáticas relacionadas con la ingestión despiertan tu curiosidad.', 'Some themes involving ingestion spark your curiosity.'],
    ['Tus respuestas muestran afinidad por temáticas relacionadas con la ingestión.', 'Your answers show affinity for themes involving ingestion.'],
    ['La ingestión destaca entre las temáticas que despiertan tu interés.', 'Ingestion stands out among the themes that spark your interest.'],
  ],
  food: [
    ['La presencia de alimentos parece añadir poco atractivo para ti.', 'The presence of food seems to add little appeal for you.'],
    ['Incorporar alimentos puede despertar cierto interés en ti.', 'Including food can spark some interest for you.'],
    ['Te atrae el componente que aportan los alimentos a una experiencia.', 'You are drawn to the element food brings to an experience.'],
    ['La presencia de alimentos destaca como un elemento atractivo entre tus preferencias.', 'The presence of food stands out as an appealing element among your preferences.'],
  ],
  'bodily-fluids': [
    ['Las temáticas relacionadas con fluidos corporales parecen atraerte poco.', 'Themes involving bodily fluids seem to hold little appeal for you.'],
    ['Algunas temáticas vinculadas a fluidos corporales despiertan tu curiosidad.', 'Some themes involving bodily fluids spark your curiosity.'],
    ['Tus respuestas muestran afinidad por temáticas relacionadas con fluidos corporales.', 'Your answers show affinity for themes involving bodily fluids.'],
    ['Los fluidos corporales destacan entre los elementos temáticos que despiertan tu interés.', 'Bodily fluids stand out among the thematic elements that spark your interest.'],
  ],
  'sensory-inversion': [
    ['Los estímulos catalogados como habitualmente aversivos parecen atraerte poco.', 'Stimuli catalogued as conventionally aversive seem to hold little appeal for you.'],
    ['Algunos estímulos poco habituales despiertan tu curiosidad sensorial.', 'Some unusual stimuli spark your sensory curiosity.'],
    ['Encuentras atractivo en ciertos estímulos catalogados como habitualmente aversivos.', 'You find appeal in certain stimuli catalogued as conventionally aversive.'],
    ['Los estímulos catalogados como habitualmente aversivos destacan entre tus intereses sensoriales.', 'Stimuli catalogued as conventionally aversive stand out among your sensory interests.'],
  ],
  vulnerability: [
    ['Los escenarios de vulnerabilidad personal parecen tener poco atractivo para ti.', 'Scenarios involving personal vulnerability seem to hold little appeal for you.'],
    ['Algunas situaciones de vulnerabilidad personal despiertan tu curiosidad.', 'Some situations involving personal vulnerability spark your curiosity.'],
    ['Encuentras atractivo en escenarios que incorporan vulnerabilidad personal.', 'You find appeal in scenarios involving personal vulnerability.'],
    ['La vulnerabilidad personal dentro de una dinámica destaca entre las temáticas que te atraen.', 'Personal vulnerability within a dynamic stands out among the themes that appeal to you.'],
  ],
  'psychological-tension': [
    ['La expectación y el juego mental parecen tener poco peso en tus gustos.', 'Anticipation and psychological play seem to carry little weight among your tastes.'],
    ['La incertidumbre y la expectación pueden añadir intriga a la experiencia.', 'Uncertainty and anticipation can add intrigue to an experience.'],
    ['Te atrae la intriga de la espera, la expectación y el juego mental.', 'You are drawn to the intrigue of waiting, anticipation and psychological play.'],
    ['La expectación y el juego mental tienen un encanto especial para ti; lo que se insinúa también despierta tu interés.', 'Anticipation and psychological play hold a special charm for you; what is hinted at also sparks your interest.'],
  ],
};
