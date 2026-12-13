import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';

type Dimension = DimensionResult['dimension'];
type Copy = readonly [es: string, en: string];
/** Four individually authored readings: low, moderate, high, very high.
 * Zero and very-low readings remain explicit and dimension-specific.
 * These texts interpret affinity, never consent, experience or necessity. */
type Readings = readonly [Copy, Copy, Copy, Copy];

export const DIMENSION_TONE: Readonly<Partial<Record<Dimension, Readings>>> = {
  "hierarchy": [
    ["Que exista una autoridad reconocida añade poco atractivo a lo que has valorado.","Recognised authority adds little appeal to what you have rated."],
    ["Una jerarquía clara puede dar un matiz interesante a ciertas dinámicas.","A clear hierarchy can lend an interesting quality to certain dynamics."],
    ["Te atrae el significado que adquiere una dinámica cuando la autoridad tiene un lugar definido.","You are drawn to the meaning a dynamic takes on when authority has a defined place."],
    ["La autoridad y la posición de cada persona dentro de una dinámica tienen un atractivo muy marcado para ti.","Authority and each person’s place within a dynamic hold a particularly strong appeal for you."],
  ],
  "reciprocity": [
    ["Corresponder no parece ser uno de los grandes atractivos de tus respuestas.","Reciprocating does not seem to be a major source of appeal in your answers."],
    ["Hay cierto encanto para ti en el placer de compartir y corresponder.","There is some charm for you in sharing and reciprocating."],
    ["Te atrae el intercambio mutuo, ese diálogo en el que cada persona aporta algo a la experiencia.","Mutual exchange appeals to you: a dialogue in which each person brings something to the experience."],
    ["El placer compartido ocupa un lugar privilegiado entre tus gustos; dar y recibir tienen su propio encanto.","Shared pleasure holds a prominent place among your tastes; giving and receiving each have their own charm."],
  ],
  "belonging": [
    ["Los emblemas de pertenencia parecen añadir poco a las experiencias que valoras.","Emblems of belonging seem to add little to the experiences you value."],
    ["Algunos símbolos de pertenencia pueden dar un significado especial a un vínculo.","Certain symbols of belonging can lend a bond special meaning."],
    ["Te atrae que un vínculo encuentre su expresión en un gesto, un símbolo o una señal reconocible.","You are drawn to a bond finding expression in a recognisable gesture, symbol or sign."],
    ["Los símbolos de pertenencia tienen un atractivo singular para ti; un detalle puede expresar todo un vínculo.","Symbols of belonging hold a distinctive appeal for you; a small detail can express an entire bond."],
  ],
  "compersion": [
    ["El disfrute de tu pareja con otras personas parece tener poco atractivo en tus respuestas.","Your partner’s enjoyment with others seems to hold little appeal in your answers."],
    ["Encuentras cierto encanto en la posibilidad de alegrarte del disfrute de tu pareja con otras personas.","You find some charm in the possibility of sharing in your partner’s happiness with others."],
    ["Te atrae la alegría que puede nacer del bienestar y disfrute de tu pareja con otras personas.","You are drawn to the joy that can arise from your partner’s well-being and enjoyment with others."],
    ["La posibilidad de disfrutar de la felicidad de tu pareja con otras personas destaca entre tus intereses.","The possibility of taking joy in your partner’s happiness with others stands out among your interests."],
  ],
  "affectivity": [
    ["Las muestras de cariño tienen un encanto más bien discreto en lo que has respondido.","Expressions of affection have rather subtle appeal in your answers."],
    ["Una caricia afectuosa o un gesto de ternura pueden dar calidez a la experiencia.","An affectionate touch or tender gesture can bring warmth to an experience."],
    ["Te atrae la ternura de los pequeños gestos, tanto al ofrecer cariño como al recibirlo.","You are drawn to the tenderness of small gestures, whether giving or receiving affection."],
    ["El cariño tiene un lugar muy especial entre tus gustos; la calidez de un gesto puede ser tan importante como la propia experiencia.","Affection holds a special place among your tastes; the warmth of a gesture can be as appealing as the experience itself."],
  ],
  "intimacy": [
    ["La cercanía emocional parece añadir poco atractivo a lo que has valorado.","Emotional closeness seems to add little appeal to what you have rated."],
    ["Compartir un instante de auténtica cercanía puede tener cierto encanto para ti.","Sharing a moment of genuine closeness can hold some charm for you."],
    ["Te atraen esos momentos en los que la cercanía personal da profundidad a lo que compartes.","You are drawn to moments when personal closeness gives depth to what you share."],
    ["La intimidad destaca entre tus gustos; la posibilidad de compartir un momento de profunda cercanía tiene un encanto propio.","Intimacy stands out among your tastes; the prospect of sharing a moment of deep closeness has a charm of its own."],
  ],
  "sensuality": [
    ["Los matices sensoriales parecen ocupar un lugar discreto entre tus gustos.","Sensory nuances seem to occupy a modest place among your tastes."],
    ["Una textura, una temperatura o un matiz del contacto pueden despertar tu curiosidad.","A texture, a temperature or a nuance of contact can spark your curiosity."],
    ["Te atrae saborear los matices de las sensaciones, el encanto que encierran los pequeños detalles del contacto.","You are drawn to savouring the nuances of sensation and the charm hidden in small details of contact."],
    ["El universo de las sensaciones tiene un atractivo muy marcado para ti, desde el detalle más sutil hasta la impresión más envolvente.","The world of sensation holds a strong appeal for you, from the subtlest detail to the most absorbing impression."],
  ],
  "seduction": [
    ["El juego de despertar el deseo parece tener un atractivo discreto para ti.","The art of awakening desire seems to hold modest appeal for you."],
    ["Una insinuación o un gesto de coquetería pueden añadir encanto a la experiencia.","A hint or a flirtatious gesture can lend charm to an experience."],
    ["Te atrae el arte de insinuar, de cultivar la atracción y dejar que la expectación gane terreno.","You are drawn to the art of suggestion, cultivating attraction and letting anticipation build."],
    ["La seducción tiene un encanto especial para ti: lo que se insinúa, lo que se anticipa y el juego de despertar el deseo destacan entre tus gustos.","Seduction holds a special charm for you: suggestion, anticipation and the art of awakening desire stand out among your tastes."],
  ],
  "play": [
    ["El lado juguetón de las experiencias parece atraerte solo en cierta medida.","The playful side of experiences seems to appeal to you only to a limited degree."],
    ["Una chispa de humor o una pequeña travesura pueden añadir cierto encanto.","A spark of humour or a playful surprise can lend some charm."],
    ["Te atrae que la complicidad deje sitio a la picardía, las sonrisas y lo inesperado.","You are drawn to shared playfulness that leaves room for smiles, wit and the unexpected."],
    ["La picardía y el juego destacan entre tus gustos; la diversión tiene un encanto propio cuando se comparte con complicidad.","Playfulness and wit stand out among your tastes; fun has a charm of its own when shared in good company."],
  ],
  "exploration": [
    ["La novedad no parece ser un atractivo importante en lo que has valorado.","Novelty does not seem to be a major source of appeal in what you have rated."],
    ["La posibilidad de descubrir algo distinto puede despertar tu curiosidad.","The possibility of discovering something different can spark your curiosity."],
    ["Te atrae abrir pequeñas puertas a lo desconocido y descubrir nuevas posibilidades.","You are drawn to opening little doors to the unknown and discovering new possibilities."],
    ["El descubrimiento tiene un encanto singular para ti; las posibilidades nuevas destacan con claridad entre tus intereses.","Discovery holds a distinctive charm for you; new possibilities stand out clearly among your interests."],
  ],
  "self-exploration": [
    ["Descubrir nuevas facetas de tus propias sensaciones parece atraerte poco.","Discovering new facets of your own sensations seems to hold little appeal for you."],
    ["Hay cierta curiosidad en tus respuestas por conocer mejor tus propios gustos.","Your answers suggest some curiosity about understanding your own tastes."],
    ["Te atrae descubrir tus propios matices, reconocer lo que te agrada y encontrar nuevas facetas de ti.","You are drawn to discovering your own nuances, recognising what appeals to you and finding new facets of yourself."],
    ["Conocerte a través de tus sensaciones tiene un atractivo especialmente marcado para ti; el descubrimiento personal destaca entre tus intereses.","Knowing yourself through your sensations holds a particularly strong appeal for you; self-discovery stands out among your interests."],
  ],
  "transgression": [
    ["Las temáticas que cuestionan convenciones parecen despertar un interés discreto.","Themes that challenge conventions seem to hold modest appeal."],
    ["Algunas ideas que se apartan de lo convencional pueden despertar tu curiosidad.","Some ideas that depart from convention can spark your curiosity."],
    ["Te atrae explorar, en la imaginación o el simbolismo, el contraste entre lo habitual y lo que desafía las convenciones.","You are drawn to exploring, in imagination or symbolism, the contrast between the familiar and what challenges convention."],
    ["Las temáticas transgresoras tienen un atractivo marcado en tus gustos imaginados o simbólicos, sin que eso determine tus decisiones reales.","Transgressive themes hold strong appeal among your imagined or symbolic interests, without determining your real-life decisions."],
  ],
  "singularity": [
    ["Los elementos menos habituales del catálogo tienen un atractivo discreto en tus respuestas.","Less common catalogue elements hold modest appeal in your answers."],
    ["Ciertos detalles poco comunes pueden llamar tu atención precisamente por ser distintos.","Certain unusual details can catch your attention precisely because they are different."],
    ["Te atrae lo que rompe la monotonía de lo familiar y aporta un matiz singular a la experiencia.","You are drawn to what breaks the monotony of the familiar and lends an experience a distinctive quality."],
    ["Lo singular tiene un encanto muy marcado entre tus gustos; los elementos menos habituales del catálogo despiertan especialmente tu interés.","The unusual holds a marked charm among your tastes; less common catalogue elements particularly catch your interest."],
  ],
  "privacy": [
    ["La reserva del entorno parece añadir poco atractivo a tus respuestas.","The privacy of a setting seems to add little appeal in your answers."],
    ["La discreción de un lugar apartado puede dar cierto encanto a un momento.","The discretion of a private setting can lend a moment some charm."],
    ["Te atrae la tranquilidad de un espacio reservado, lejos de miradas ajenas.","You are drawn to the tranquillity of a private space, away from other people’s gaze."],
    ["Los entornos reservados tienen un encanto especial para ti; la discreción destaca como parte del atractivo de las experiencias que valoras.","Private settings hold a special charm for you; discretion stands out as part of the appeal of the experiences you value."],
  ],
  "plurality": [
    ["La presencia de varias personas parece añadir poco atractivo a lo que has valorado.","Having several participants seems to add little appeal to what you have rated."],
    ["Compartir una experiencia entre varias personas puede despertar cierta curiosidad.","Sharing an experience among several people can spark some curiosity."],
    ["Encuentras atractivo en los matices que surgen cuando varias personas forman parte de una misma experiencia.","You find appeal in the nuances that arise when several people share an experience."],
    ["Las experiencias con varias personas destacan entre tus intereses, sin que eso defina por sí solo el tipo de relación que prefieres.","Experiences with multiple participants stand out among your interests, without defining the relationship model you prefer."],
  ],
  "publicity": [
    ["Contar con espectadores que consienten parece aportar poco atractivo a tus respuestas.","Having a consenting audience seems to add little appeal to your answers."],
    ["La idea de una audiencia voluntaria puede añadir cierto interés a algunas escenas.","The idea of a willing audience can lend some interest to certain scenes."],
    ["Te atrae el matiz que puede aportar la presencia de espectadores que participan de forma consentida.","You are drawn to the quality a consenting audience can bring to a scene."],
    ["La presencia de una audiencia que consiente destaca entre tus gustos; el hecho de compartir una escena con espectadores añade su propio atractivo.","The presence of a consenting audience stands out among your tastes; sharing a scene with spectators holds its own appeal."],
  ],
  "audiovisual": [
    ["Las imágenes y grabaciones tienen un atractivo discreto en lo que has valorado.","Images and recordings hold modest appeal in what you have rated."],
    ["Una imagen o una conversación audiovisual pueden aportar un matiz interesante.","An image or audiovisual conversation can lend an interesting quality."],
    ["Te atrae lo que una imagen, una grabación o la comunicación audiovisual pueden aportar a la experiencia.","You are drawn to what an image, recording or audiovisual communication can bring to an experience."],
    ["El lenguaje de las imágenes y la comunicación audiovisual tiene un encanto muy marcado entre tus preferencias.","The language of images and audiovisual communication holds marked appeal among your preferences."],
  ],
  "setting": [
    ["El lugar y las circunstancias parecen tener poco peso en lo que has valorado.","Place and circumstances seem to carry little weight in what you have rated."],
    ["A veces, un lugar o un momento concreto puede dar a una experiencia un encanto distinto.","Sometimes a particular place or moment can lend an experience a different charm."],
    ["Te atrae cómo el lugar, la ocasión y las circunstancias pueden transformar el carácter de un momento.","You are drawn to how place, occasion and circumstances can transform the character of a moment."],
    ["El dónde, el cuándo y las circunstancias tienen un encanto propio para ti; el escenario destaca entre los elementos que hacen atractiva una experiencia.","Where, when and under what circumstances hold a charm of their own for you; the setting stands out among the elements that lend an experience appeal."],
  ],
  "intensity": [
    ["La intensidad parece tener un atractivo discreto en tus respuestas.","Intensity seems to hold modest appeal in your answers."],
    ["Un cambio de intensidad puede dar cierto relieve a una experiencia.","A shift in intensity can lend an experience some contrast."],
    ["Te atrae el carácter marcado de las experiencias intensas, sin que esto determine su ritmo ni el tipo de sensación.","You are drawn to the pronounced character of intense experiences, without this determining their pace or type of sensation."],
    ["La intensidad tiene un lugar destacado entre tus gustos; lo que imprime fuerza a una experiencia llama especialmente tu atención.","Intensity holds a prominent place among your tastes; what lends an experience force particularly catches your attention."],
  ],
  "pain": [
    ["El dolor, como elemento de las prácticas valoradas, parece despertar poco interés en ti.","Pain, as an element of the practices rated, seems to hold little interest for you."],
    ["Algunas experiencias asociadas al dolor despiertan cierta curiosidad en tus respuestas.","Some experiences associated with pain spark a degree of curiosity in your answers."],
    ["El componente doloroso de ciertas experiencias tiene un atractivo claro en tus respuestas, sin señalar tu tolerancia.","The painful aspect of certain experiences holds clear appeal in your answers, without indicating your tolerance."],
    ["El interés por las sensaciones dolorosas destaca entre las prácticas que has valorado; la intensidad real y los límites siguen siendo otra cuestión.","Interest in painful sensations stands out among the practices you have rated; actual intensity and boundaries remain a separate matter."],
  ],
  "restriction": [
    ["Las limitaciones de movimiento o acceso sensorial tienen un atractivo discreto para ti.","Restrictions on movement or sensory access hold modest appeal for you."],
    ["El contraste que introduce alguna restricción puede despertar cierta curiosidad.","The contrast introduced by some restriction can spark a degree of curiosity."],
    ["Te atraen ciertas dinámicas imaginadas o acordadas en las que las restricciones dan forma a la experiencia.","You are drawn to certain imagined or agreed dynamics in which restrictions shape the experience."],
    ["Las restricciones de movimiento o acceso sensorial tienen un papel destacado entre tus intereses, sin que eso permita deducir tus límites.","Restrictions on movement or sensory access hold a prominent place among your interests, without revealing your boundaries."],
  ],
  "focus": [
    ["Los rasgos, prendas y objetos concretos parecen tener un atractivo discreto en tus respuestas.","Specific features, clothing and objects seem to hold modest appeal in your answers."],
    ["Hay pequeños detalles de la apariencia o de los objetos que pueden captar tu atención.","Small details of appearance or objects can catch your attention."],
    ["Te atrae el encanto de lo concreto: un rasgo, una prenda o un objeto pueden dar carácter a toda una experiencia.","You are drawn to the charm of specific details: a feature, garment or object can give character to an entire experience."],
    ["Determinados detalles tienen un magnetismo especial entre tus gustos; el foco en rasgos, prendas u objetos destaca con claridad.","Certain details hold a special magnetism among your tastes; a focus on features, clothing or objects stands out clearly."],
  ],
  "physicality": [
    ["La implicación corporal marcada parece tener poco atractivo en lo que has valorado.","Pronounced physical involvement seems to hold little appeal in what you have rated."],
    ["El movimiento y la participación corporal pueden añadir cierto interés.","Movement and physical participation can lend some interest."],
    ["Te atrae que el cuerpo tenga un papel definido y que su participación dé carácter a la experiencia.","You are drawn to the body having a defined role and its involvement giving character to an experience."],
    ["La participación corporal ocupa un lugar destacado entre tus gustos; el movimiento y la implicación física tienen un atractivo propio.","Physical involvement holds a prominent place among your tastes; movement and bodily participation have their own appeal."],
  ],
  "instrumentality": [
    ["Los accesorios parecen añadir poco encanto a las experiencias que has valorado.","Accessories seem to add little charm to the experiences you have rated."],
    ["Algún instrumento o accesorio puede dar un matiz distinto a una experiencia.","An instrument or accessory can give an experience a different quality."],
    ["Te atraen las posibilidades que abren los instrumentos y accesorios, y el carácter que pueden aportar a un momento.","You are drawn to the possibilities opened by equipment and accessories, and the character they can lend a moment."],
    ["Los instrumentos y accesorios tienen un atractivo muy marcado entre tus gustos; las posibilidades que ofrecen destacan en tus respuestas.","Equipment and accessories hold strong appeal among your tastes; the possibilities they offer stand out in your answers."],
  ],
  "fantasy": [
    ["La imaginación de otras escenas parece tener un atractivo discreto para ti.","Imagining other scenes seems to hold modest appeal for you."],
    ["Hay ideas y escenas imaginadas que pueden despertar tu curiosidad.","Some imagined ideas and scenes can spark your curiosity."],
    ["Te atrae abrir un espacio a la imaginación, donde una escena puede adquirir matices que no existen en lo cotidiano.","You are drawn to making room for imagination, where a scene can take on qualities absent from everyday life."],
    ["La imaginación abre un territorio especialmente atractivo para ti, sin que eso implique querer hacerlo realidad.","Imagination opens up a particularly appealing territory for you, without implying a wish to make it real."],
  ],
  "aesthetics": [
    ["La presentación visual parece tener un papel discreto en lo que has valorado.","Visual presentation seems to play a modest role in what you have rated."],
    ["Un detalle cuidadosamente elegido puede añadir belleza y encanto a la experiencia.","A thoughtfully chosen detail can lend beauty and charm to an experience."],
    ["Te atrae el cuidado de la apariencia, la armonía visual y el carácter que aporta una presentación bien elegida.","You are drawn to thoughtful appearance, visual harmony and the character of a carefully chosen presentation."],
    ["La estética tiene un encanto propio entre tus gustos; la belleza y el cuidado de la presentación destacan especialmente.","Aesthetics hold a charm of their own among your tastes; beauty and thoughtful presentation particularly stand out."],
  ],
  "symbolism": [
    ["Los significados simbólicos parecen tener poco atractivo en tus respuestas.","Symbolic meanings seem to hold little appeal in your answers."],
    ["Un gesto o un objeto con significado puede añadir un matiz especial.","A meaningful gesture or object can lend a special quality."],
    ["Te atrae descubrir lo que un objeto o un gesto representa más allá de su apariencia.","You are drawn to discovering what an object or gesture represents beyond its appearance."],
    ["El significado oculto tras los gestos y los símbolos tiene un encanto especial para ti; lo que representan destaca tanto como su forma.","The meaning behind gestures and symbols holds a special charm for you; what they represent stands out as much as their form."],
  ],
  "immersion": [
    ["Adentrarte en una escena o un papel parece añadir poco atractivo a tus respuestas.","Entering into a scene or role seems to add little appeal to your answers."],
    ["Algunos papeles y escenas pueden despertar cierta curiosidad por vivirlos desde dentro.","Some roles and scenes can spark curiosity about experiencing them from within."],
    ["Te atrae dar profundidad a una escena, dejar que su atmósfera y su papel adquieran vida propia.","You are drawn to giving a scene depth, letting its atmosphere and role take on a life of their own."],
    ["Sumergirte en el carácter de una escena o un papel tiene un atractivo especialmente marcado entre tus intereses.","Immersing yourself in the character of a scene or role holds a particularly strong appeal among your interests."],
  ],
  "transformation": [
    ["Imaginar otras formas o identidades tiene un atractivo discreto en tus respuestas.","Imagining other forms or identities holds modest appeal in your answers."],
    ["La posibilidad de representar un cambio de apariencia o identidad puede despertar tu curiosidad.","The possibility of representing a change in appearance or identity can spark your curiosity."],
    ["Te atrae imaginar cómo una apariencia, una forma o una identidad distinta puede cambiar el carácter de una escena.","You are drawn to imagining how a different appearance, form or identity can change the character of a scene."],
    ["La transformación tiene un encanto singular para ti; imaginar otras formas, apariencias o identidades destaca entre tus intereses.","Transformation holds a distinctive charm for you; imagining other forms, appearances or identities stands out among your interests."],
  ],
  "rituality": [
    ["Los gestos ceremoniales parecen añadir poco atractivo a las experiencias que valoras.","Ceremonial gestures seem to add little appeal to the experiences you value."],
    ["Un gesto repetido con intención puede adquirir cierto encanto ceremonial.","A gesture repeated with intention can acquire a certain ceremonial charm."],
    ["Te atrae que un gesto deje de ser cotidiano y se convierta en una pequeña ceremonia cargada de significado.","You are drawn to a gesture becoming more than routine, taking on the meaning of a small ceremony."],
    ["Los rituales tienen un encanto especial para ti; los gestos ceremoniales y su significado destacan entre tus preferencias.","Rituals hold a special charm for you; ceremonial gestures and their meaning stand out among your preferences."],
  ],
  "unreality": [
    ["Las escenas imposibles parecen tener un atractivo discreto en tus respuestas.","Impossible scenes seem to hold modest appeal in your answers."],
    ["Alguna idea que escapa a las reglas de lo real puede despertar tu curiosidad.","An idea that escapes the rules of reality can spark your curiosity."],
    ["Te atrae imaginar mundos y situaciones que no necesitan obedecer las reglas de la realidad cotidiana.","You are drawn to imagining worlds and situations that need not obey the rules of everyday reality."],
    ["Lo imposible tiene un encanto singular entre tus intereses imaginativos; los mundos irreales destacan con claridad en tus respuestas.","The impossible holds a distinctive charm among your imaginative interests; unreal worlds stand out clearly in your answers."],
  ],
  "objectification": [
    ["La representación simbólica de un papel de objeto parece despertar poco interés.","Symbolic representations of an object role seem to hold little appeal."],
    ["Algunas escenas ficticias en las que se representa un papel de objeto despiertan cierta curiosidad.","Some fictional scenes representing an object role spark a degree of curiosity."],
    ["Te atraen ciertas representaciones simbólicas de un papel de objeto dentro de una dinámica imaginada o acordada.","You are drawn to certain symbolic representations of an object role within an imagined or agreed dynamic."],
    ["La cosificación simbólica destaca entre las temáticas que has valorado, sin decir nada sobre el valor real de ninguna persona.","Symbolic objectification stands out among the themes you have rated, without saying anything about anyone’s real worth."],
  ],
  "consumption": [
    ["La ingestión como parte de una experiencia parece tener poco atractivo en tus respuestas.","Ingestion as part of an experience seems to hold little appeal in your answers."],
    ["Algunas experiencias que incluyen la ingestión pueden despertar cierta curiosidad.","Some experiences involving ingestion can spark a degree of curiosity."],
    ["La ingestión tiene un atractivo claro dentro de algunas de las experiencias que has valorado.","Ingestion holds clear appeal within some of the experiences you have rated."],
    ["La ingestión ocupa un lugar destacado entre tus intereses, sin identificar por sí sola ninguna sustancia ni circunstancia concreta.","Ingestion holds a prominent place among your interests, without identifying any particular substance or circumstance on its own."],
  ],
  "food": [
    ["La presencia de alimentos parece añadir poco atractivo a lo que has valorado.","The presence of food seems to add little appeal to what you have rated."],
    ["Un sabor, un aroma o la presencia de algún alimento pueden aportar un matiz interesante.","A flavour, scent or the presence of food can lend an interesting quality."],
    ["Te atraen los matices que los alimentos pueden aportar a una experiencia, desde su presencia hasta el juego de los sentidos.","You are drawn to the nuances food can bring to an experience, from its presence to sensory interplay."],
    ["Los alimentos tienen un encanto propio entre las experiencias que has valorado; su presencia destaca con claridad en tus preferencias.","Food holds a charm of its own among the experiences you have rated; its presence stands out clearly in your preferences."],
  ],
  "bodily-fluids": [
    ["La presencia de fluidos corporales parece añadir poco atractivo a tus respuestas.","The presence of bodily fluids seems to add little appeal to your answers."],
    ["Algunas experiencias en las que intervienen fluidos corporales despiertan cierta curiosidad.","Some experiences involving bodily fluids spark a degree of curiosity."],
    ["Encuentras atractivo en algunas experiencias donde los fluidos corporales tienen un papel destacado.","You find appeal in some experiences where bodily fluids play a prominent role."],
    ["Los fluidos corporales destacan entre tus intereses, aunque cada sustancia y forma de contacto puede despertar gustos distintos.","Bodily fluids stand out among your interests, although each substance and type of contact may hold different appeal."],
  ],
  "sensory-inversion": [
    ["Las sensaciones habitualmente consideradas aversivas parecen añadir poco atractivo a tus respuestas.","Sensations usually regarded as aversive seem to add little appeal to your answers."],
    ["Algunas sensaciones alejadas de lo convencionalmente agradable despiertan cierta curiosidad.","Some sensations outside what is conventionally pleasant spark a degree of curiosity."],
    ["Encuentras atractivo en ciertos estímulos que se apartan de lo que suele considerarse agradable.","You find appeal in certain stimuli outside what is usually considered pleasant."],
    ["Las sensaciones habitualmente consideradas aversivas destacan entre tus intereses sensoriales, sin que podamos deducir qué las hace atractivas para ti.","Sensations commonly regarded as aversive stand out among your sensory interests, without revealing what makes them appealing to you."],
  ],
  "vulnerability": [
    ["La vulnerabilidad personal parece aportar poco atractivo a lo que has valorado.","Personal vulnerability seems to add little appeal to what you have rated."],
    ["Algunas escenas que incorporan vulnerabilidad personal pueden despertar tu curiosidad.","Some scenes involving personal vulnerability can spark your curiosity."],
    ["Te atrae el papel que la vulnerabilidad puede desempeñar en ciertas experiencias imaginadas o acordadas.","You are drawn to the role vulnerability can play in certain imagined or agreed experiences."],
    ["La vulnerabilidad personal destaca entre las dinámicas que has valorado, sin implicar deseo de quedar desprotegido.","Personal vulnerability stands out among the dynamics you have rated, without implying a desire to be unsafe."],
  ],
  "psychological-tension": [
    ["La espera y el juego mental parecen tener un atractivo discreto en tus respuestas.","Anticipation and psychological play seem to hold modest appeal in your answers."],
    ["Un instante de incertidumbre o una insinuación pueden añadir intriga a la experiencia.","A moment of uncertainty or a hint can lend intrigue to an experience."],
    ["Te atrae la intriga de lo que aún no se revela, la expectación y el juego de la imaginación.","You are drawn to the intrigue of what has yet to be revealed, anticipation and the play of imagination."],
    ["La expectación tiene un encanto especial para ti; lo que se insinúa, se demora o queda por descubrir destaca entre tus gustos.","Anticipation holds a special charm for you; what is suggested, delayed or yet to be discovered stands out among your tastes."],
  ],
};
