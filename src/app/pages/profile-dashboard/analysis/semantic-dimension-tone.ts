import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';

type Dimension = DimensionResult['dimension'];
type Copy = readonly [es: string, en: string];
/** Four individually authored readings: low, moderate, high, very high.
 * Zero and very-low readings remain explicit and dimension-specific.
 * These texts interpret affinity, never consent, experience or necessity. */
type Readings = readonly [Copy, Copy, Copy, Copy];

export const DIMENSION_TONE: Readonly<Partial<Record<Dimension, Readings>>> = {
  "hierarchy": [
    ["Que exista una jerarquía parece importarte poco.","A defined hierarchy seems to matter little to you."],
    ["Hay algo interesante en una dinámica donde cada persona conoce su papel.","There is something appealing about a dynamic in which each person knows their role."],
    ["Te gusta que la autoridad tenga su lugar y dé carácter al encuentro.","You like authority having its place and giving an encounter its character."],
    ["Una jerarquía acordada parece tener un atractivo muy especial para ti, sea cual sea el papel que ocupes.","An agreed hierarchy seems particularly appealing to you, whichever role you take."],
  ],
  "reciprocity": [
    ["El hecho de corresponder parece añadir poco a tu disfrute.","Reciprocating seems to add little to your enjoyment."],
    ["Compartir y corresponder tiene su gracia, aunque no siempre sea lo que más te atrae.","Sharing and reciprocating have their appeal, though they are not always the main draw."],
    ["Te gusta el intercambio mutuo: que lo que aporta cada persona encuentre una respuesta en la otra.","You enjoy mutual exchange: what each person brings finds a response in the other."],
    ["Dar, recibir, corresponder… El placer compartido parece tener una magia especial para ti.","Giving, receiving, reciprocating… Shared pleasure seems to hold a special magic for you."],
  ],
  "belonging": [
    ["Los símbolos de pertenencia parecen dejarte bastante indiferente.","Symbols of belonging seem to hold little appeal for you."],
    ["Un pequeño símbolo puede hacer que un vínculo se sienta un poco más especial.","A small symbol can make a bond feel a little more special."],
    ["Te gustan los gestos y símbolos que dicen, sin palabras, que existe un vínculo de pertenencia.","You like gestures and symbols that express a bond of belonging without words."],
    ["Hay mucho que decir con un simple símbolo; expresar la pertenencia parece tener un significado especialmente atractivo para ti.","A simple symbol can say so much; expressing belonging seems particularly appealing to you."],
  ],
  "compersion": [
    ["La idea de disfrutar de la felicidad de tu pareja con otras personas parece atraerte poco.","Taking joy in your partner’s happiness with others seems to hold little appeal for you."],
    ["Saber que tu pareja disfruta con otras personas puede despertar en ti cierto interés.","Knowing that your partner enjoys experiences with others can hold some appeal for you."],
    ["Encuentras algo bonito en alegrarte del disfrute de tu pareja con otras personas.","You find something lovely in taking joy in your partner’s enjoyment with others."],
    ["La posibilidad de compartir esa alegría, incluso cuando tu pareja disfruta con alguien más, parece atraerte especialmente.","Sharing that joy, even when your partner enjoys an experience with someone else, seems particularly appealing to you."],
  ],
  "affectivity": [
    ["Las muestras de cariño no parecen ser un gran aliciente para ti.","Expressions of affection do not seem to be a major draw for you."],
    ["Una palabra amable o una caricia tierna pueden dar un toque especial al momento.","A kind word or a tender touch can give a moment something special."],
    ["Te gustan los pequeños gestos de cariño, esos que llenan de calidez lo que compartes.","You enjoy little expressions of affection, the ones that bring warmth to what you share."],
    ["La ternura tiene un lugar privilegiado entre tus gustos. Una caricia o un gesto de cariño pueden tener todo un mundo de significado.","Tenderness holds a special place among your tastes. A touch or affectionate gesture can carry a world of meaning."],
  ],
  "intimacy": [
    ["La cercanía emocional parece tener un papel secundario en tus gustos.","Emotional closeness seems to play a secondary role in your tastes."],
    ["A veces, sentir que hay algo más que la propia experiencia puede resultar atractivo.","Sometimes feeling that there is more to an encounter can be appealing."],
    ["Te atraen esos instantes de cercanía en los que compartir algo adquiere un significado más personal.","You enjoy moments of closeness when sharing something takes on a more personal meaning."],
    ["La intimidad tiene un encanto muy especial para ti: compartir un instante de auténtica cercanía parece darle otra dimensión a la experiencia.","Intimacy holds a special appeal for you: sharing a moment of genuine closeness seems to give an experience another dimension."],
  ],
  "sensuality": [
    ["Las sutilezas del contacto parecen atraerte más bien poco.","The subtleties of contact seem to hold limited appeal for you."],
    ["Una textura, una temperatura, una sensación inesperada… Los pequeños matices pueden captar tu atención.","A texture, a temperature, an unexpected sensation… Little nuances can catch your attention."],
    ["Te gusta saborear las sensaciones, descubrir el encanto de una textura o el matiz de un contacto.","You like savouring sensations, discovering the appeal of a texture or the nuance of contact."],
    ["Los sentidos tienen un encanto extraordinario para ti. Desde el detalle más delicado hasta la sensación más envolvente, ahí parece haber mucho por disfrutar.","The senses hold remarkable appeal for you. From the most delicate detail to the most absorbing sensation, there seems to be much to enjoy."],
  ],
  "seduction": [
    ["El juego de la seducción parece tener un papel más bien discreto en tus gustos.","The art of seduction seems to play a modest role in your tastes."],
    ["Una mirada sugerente, un poco de coquetería… A veces, eso basta para despertar tu curiosidad.","A suggestive glance, a little flirtation… Sometimes that is enough to catch your interest."],
    ["Te gusta el arte de insinuar, de despertar el deseo poco a poco y dejar que la expectación haga su parte.","You enjoy the art of suggestion, letting desire build gradually and anticipation play its part."],
    ["Qué encanto tiene lo que aún no se revela. El juego de las miradas, las insinuaciones y la seducción misma destacan entre tus gustos.","There is such charm in what has yet to be revealed. Glances, hints and the art of seduction itself stand out among your tastes."],
  ],
  "play": [
    ["La faceta más juguetona parece atraerte solo en pequeñas dosis.","The more playful side seems to appeal to you only in small doses."],
    ["Un poco de humor, una sonrisa cómplice o una pequeña sorpresa pueden animar el momento.","A little humour, a knowing smile or a small surprise can brighten the moment."],
    ["Te gusta que haya espacio para la picardía, las risas y esas pequeñas ocurrencias que rompen la solemnidad.","You enjoy making room for playfulness, laughter and those little surprises that break the solemnity."],
    ["La picardía tiene un encanto indudable entre tus gustos. Jugar, sonreír y compartir esa chispa de complicidad parecen formar parte de lo que más disfrutas.","Playfulness holds undeniable appeal among your tastes. Playing, smiling and sharing that spark of complicity seem to be things you particularly enjoy."],
  ],
  "exploration": [
    ["Descubrir algo nuevo no parece ser uno de tus grandes alicientes.","Discovering something new does not seem to be a major draw for you."],
    ["De vez en cuando, una posibilidad desconocida puede despertar tu curiosidad.","Now and then, an unfamiliar possibility can catch your interest."],
    ["Te gusta descubrir qué hay detrás de una puerta que todavía no has abierto.","You enjoy discovering what lies behind a door you have yet to open."],
    ["Lo nuevo tiene un magnetismo especial para ti; descubrir posibilidades parece ser un placer por derecho propio.","Novelty has a special appeal for you; discovering possibilities seems to be a pleasure in its own right."],
  ],
  "self-exploration": [
    ["Explorar tus propias sensaciones parece atraerte más bien poco.","Exploring your own sensations seems to hold limited appeal for you."],
    ["Hay cierta curiosidad por descubrir un poco más de lo que te gusta.","There is some curiosity about discovering a little more of what you enjoy."],
    ["Te gusta descubrir tus propios matices, reconocer lo que te agrada y sorprenderte con alguna faceta nueva.","You enjoy discovering your own nuances, recognising what appeals to you and finding a new side to yourself."],
    ["Conocerte mejor tiene un encanto propio. Descubrir tus gustos y sensaciones parece ocupar un lugar muy especial entre tus intereses.","Knowing yourself better has its own charm. Discovering your tastes and sensations seems to hold a special place among your interests."],
  ],
  "transgression": [
    ["Las ideas que desafían convenciones parecen atraerte poco.","Ideas that challenge convention seem to hold little appeal for you."],
    ["Alguna idea poco convencional puede despertar tu curiosidad en la imaginación.","An unconventional idea may catch your imagination."],
    ["Encuentras interés en el contraste entre lo convencional y aquello que lo cuestiona, dentro de la fantasía o el simbolismo.","You find interest in the contrast between convention and what challenges it, within fantasy or symbolism."],
    ["Lo transgresor destaca en tus intereses imaginados o simbólicos. La fantasía puede cuestionar convenciones sin dictar lo que haces en realidad.","Transgressive themes stand out in your imagined or symbolic interests. Fantasy can challenge convention without dictating what you do in real life."],
  ],
  "singularity": [
    ["Lo poco habitual del catálogo parece llamar poco tu atención.","The less usual parts of the catalogue seem to draw little of your attention."],
    ["Algún detalle fuera de lo habitual puede despertar tu curiosidad.","An unusual detail may catch your interest."],
    ["Te llama la atención lo singular, aquello que tiene un carácter distinto y se sale de lo habitual.","You notice the distinctive things, those with a character of their own that depart from the familiar."],
    ["Lo insólito tiene un encanto particular entre tus gustos. Las propuestas menos habituales del catálogo llaman especialmente tu atención.","The unusual holds a particular appeal among your tastes. Less common catalogue themes especially catch your attention."],
  ],
  "privacy": [
    ["Que el entorno sea reservado parece añadir poco a tu disfrute.","A private setting seems to add little to your enjoyment."],
    ["Un rincón discreto puede dar al momento un encanto diferente.","A discreet corner can lend a moment a different charm."],
    ["Te gusta la tranquilidad de un espacio reservado, donde no hay miradas ajenas.","You enjoy the tranquillity of a private space, away from other people’s gaze."],
    ["Los entornos reservados tienen una magia particular para ti: la discreción parece formar parte importante de lo que te atrae.","Private settings hold a particular magic for you: discretion seems to be an important part of their appeal."],
  ],
  "plurality": [
    ["La idea de compartir una experiencia entre varias personas parece atraerte poco.","Sharing an experience among several people seems to hold little appeal for you."],
    ["La presencia de otras personas puede despertar cierta curiosidad en algunas ocasiones.","The presence of other participants can spark some curiosity on occasion."],
    ["Te atraen las posibilidades y los matices que nacen cuando varias personas comparten una experiencia.","You enjoy the possibilities and nuances that arise when several people share an experience."],
    ["Las experiencias con varias personas tienen un atractivo muy marcado para ti, sin que eso defina por sí solo tu forma de relacionarte.","Experiences with multiple participants hold strong appeal for you, without defining your relationship model on their own."],
  ],
  "publicity": [
    ["La presencia de espectadores voluntarios parece aportarte poco.","Having a willing audience seems to add little appeal for you."],
    ["Contar con un público que consiente puede añadir cierto interés al momento.","Having a consenting audience can lend a moment some appeal."],
    ["La presencia de espectadores que participan voluntariamente puede dar a una escena un atractivo especial para ti.","The presence of a willing audience can give a scene a special appeal for you."],
    ["Las escenas con espectadores que consienten destacan entre tus gustos; compartir el momento ante una audiencia parece tener su propio atractivo.","Scenes with a consenting audience stand out among your tastes; sharing a moment before an audience seems to hold its own appeal."],
  ],
  "audiovisual": [
    ["Las imágenes y grabaciones parecen tener un papel secundario en tus gustos.","Images and recordings seem to play a secondary role in your tastes."],
    ["Una imagen o una conversación a través de una pantalla pueden añadir algo interesante.","An image or a conversation through a screen can add something interesting."],
    ["Te atraen las posibilidades de una imagen, una grabación o una conversación audiovisual.","You enjoy the possibilities of an image, a recording or audiovisual conversation."],
    ["El lenguaje de las imágenes tiene un atractivo especial para ti; las grabaciones y la comunicación audiovisual destacan entre tus intereses.","The language of images holds a special appeal for you; recordings and audiovisual communication stand out among your interests."],
  ],
  "setting": [
    ["El escenario parece tener un papel secundario en lo que disfrutas.","The setting seems to play a secondary role in what you enjoy."],
    ["El lugar adecuado o una ocasión distinta pueden dar un toque especial al momento.","The right place or a different occasion can lend a moment something special."],
    ["Te gusta cómo un lugar, una ocasión o unas circunstancias concretas pueden cambiar por completo el encanto de una experiencia.","You enjoy how a particular place, occasion or set of circumstances can transform the appeal of an experience."],
    ["El dónde, el cuándo y las circunstancias tienen su propia magia para ti. El escenario parece ser parte importante de lo que te atrae.","Where, when and under what circumstances have their own magic for you. The setting seems to be an important part of the appeal."],
  ],
  "intensity": [
    ["Las experiencias más intensas parecen atraerte poco.","More intense experiences seem to hold little appeal for you."],
    ["Un poco más de intensidad puede dar un carácter distinto al momento.","A little more intensity can give a moment a different character."],
    ["Te atrae la fuerza que puede adquirir una experiencia, independientemente de su ritmo.","You enjoy the force an experience can take on, regardless of its pace."],
    ["La intensidad tiene un lugar destacado entre tus gustos; las experiencias de carácter más intenso parecen llamar especialmente tu atención.","Intensity holds a prominent place among your tastes; more intense experiences seem especially appealing."],
  ],
  "pain": [
    ["Las prácticas asociadas al dolor parecen despertar poco interés en ti.","Practices associated with pain seem to hold little interest for you."],
    ["Algunas experiencias que incluyen sensaciones dolorosas despiertan cierta curiosidad.","Some experiences involving painful sensations spark a degree of curiosity."],
    ["Encuentras interés en determinadas experiencias asociadas al dolor, sin que eso indique cuánto tolerarías.","You find interest in certain experiences involving pain, without this indicating how much you would tolerate."],
    ["Las sensaciones dolorosas tienen un peso destacado entre tus intereses. Tus límites y tu tolerancia son cuestiones distintas.","Pain sensations stand out among your interests. Your boundaries and tolerance are separate matters."],
  ],
  "restriction": [
    ["Las restricciones de movimiento o de los sentidos parecen atraerte poco.","Restrictions on movement or the senses seem to hold little appeal for you."],
    ["Algunas escenas con restricciones pueden despertar cierta curiosidad.","Some scenarios involving restrictions can spark a degree of curiosity."],
    ["Te interesa cómo las restricciones pueden cambiar una dinámica imaginada o acordada.","You are interested in how restrictions can change an imagined or agreed dynamic."],
    ["Las dinámicas que incorporan restricciones destacan entre tus gustos, sin que eso determine tus límites ni la forma de llevarlas a cabo.","Dynamics involving restrictions stand out among your tastes, without determining your boundaries or how they might be enacted."],
  ],
  "focus": [
    ["Los detalles físicos y los objetos concretos parecen llamar poco tu atención.","Specific physical details and objects seem to draw little of your attention."],
    ["Hay rasgos, prendas o pequeños detalles que pueden detener tu mirada.","Certain features, garments or little details can catch your eye."],
    ["Te gusta lo concreto: un rasgo, una prenda, un objeto… A veces un pequeño detalle cambia el atractivo de todo lo demás.","You enjoy particular details: a feature, a garment, an object… Sometimes a little detail changes the appeal of everything else."],
    ["Ciertos detalles tienen un magnetismo muy especial para ti. Los rasgos, las prendas o los objetos concretos destacan entre lo que te atrae.","Certain details hold a special magnetism for you. Particular features, garments or objects stand out among your interests."],
  ],
  "physicality": [
    ["La participación corporal marcada parece tener poco atractivo para ti.","Pronounced physical involvement seems to hold little appeal for you."],
    ["El movimiento y la implicación del cuerpo pueden dar cierto interés al momento.","Movement and bodily involvement can lend a moment some appeal."],
    ["Te gusta que el cuerpo participe activamente y dé su propio carácter a la experiencia.","You enjoy the body taking an active part and lending an experience its own character."],
    ["El movimiento y la participación corporal tienen un atractivo especialmente marcado entre tus gustos.","Movement and physical involvement hold particularly strong appeal among your tastes."],
  ],
  "instrumentality": [
    ["Los instrumentos y accesorios parecen aportarte poco.","Equipment and accessories seem to add little appeal for you."],
    ["Un accesorio bien elegido puede añadir algo distinto al momento.","A well-chosen accessory can add something different to a moment."],
    ["Te gustan las posibilidades que abren los accesorios e instrumentos; cada uno puede aportar algo diferente.","You enjoy the possibilities opened by equipment and accessories; each can bring something different."],
    ["Los instrumentos y accesorios tienen un atractivo especial entre tus gustos, por todo lo que permiten explorar o incorporar a una experiencia.","Equipment and accessories hold a special appeal among your tastes, for all they can allow you to explore or bring to an experience."],
  ],
  "fantasy": [
    ["Imaginar otras escenas parece atraerte más bien poco.","Imagining other scenes seems to hold limited appeal for you."],
    ["Alguna escena imaginada puede despertar tu curiosidad, aunque se quede en eso.","An imagined scene can spark your curiosity, even if it stays that way."],
    ["Te gusta dejar espacio a la imaginación, donde las escenas pueden tomar formas que no existen en lo cotidiano.","You enjoy making room for imagination, where scenes can take forms that everyday life does not offer."],
    ["Tu imaginación parece guardar un mundo especialmente atractivo, sin que eso implique querer hacerlo realidad.","Your imagination seems to hold a particularly appealing world, without implying a wish to make it real."],
  ],
  "aesthetics": [
    ["El cuidado de la apariencia parece tener poco peso entre tus gustos.","Careful visual presentation seems to carry little weight among your tastes."],
    ["Un detalle bonito o una presentación cuidada pueden captar tu atención.","A beautiful detail or thoughtful presentation can catch your attention."],
    ["Te gusta el arte de cuidar la apariencia: la armonía, los detalles y el carácter de lo que ves.","You enjoy the art of presentation: harmony, details and the character of what you see."],
    ["La belleza y la estética tienen un encanto muy especial para ti. El cuidado de la presentación parece formar parte importante de lo que te atrae.","Beauty and aesthetics hold a special charm for you. Thoughtful presentation seems to be an important part of the appeal."],
  ],
  "symbolism": [
    ["Los significados simbólicos parecen añadir poco a tu disfrute.","Symbolic meanings seem to add little to your enjoyment."],
    ["Un gesto o un objeto pueden adquirir cierto encanto cuando significan algo más.","A gesture or object can acquire some charm when it means something more."],
    ["Te gusta descubrir lo que se esconde detrás de un símbolo, aquello que un gesto puede expresar sin palabras.","You enjoy discovering what lies behind a symbol, what a gesture can express without words."],
    ["Un símbolo puede decir mucho sin pronunciar una palabra. El significado que guardan los gestos y los objetos parece atraerte especialmente.","A symbol can say so much without a word. The meaning carried by gestures and objects seems especially appealing to you."],
  ],
  "immersion": [
    ["Sumergirte en un papel o una escena parece aportarte poco.","Immersing yourself in a role or scene seems to add little appeal for you."],
    ["Algunas escenas pueden despertar curiosidad por descubrirlas desde dentro.","Some scenes can spark curiosity about experiencing them from within."],
    ["Te gusta dejar que una escena cobre vida, entrar en su atmósfera y darle profundidad a tu papel.","You enjoy letting a scene come to life, entering its atmosphere and giving your role depth."],
    ["La inmersión tiene un encanto muy especial para ti; adentrarte en una escena o un papel parece ser parte esencial de su atractivo.","Immersion holds a special appeal for you; entering fully into a scene or role seems to be a major part of its charm."],
  ],
  "transformation": [
    ["Imaginar otras apariencias o identidades parece atraerte poco.","Imagining other appearances or identities seems to hold little appeal for you."],
    ["Una apariencia distinta o un cambio imaginado pueden despertar tu curiosidad.","A different appearance or imagined change can spark your curiosity."],
    ["Te gusta imaginar cómo una forma, una apariencia o una identidad distinta pueden cambiar toda una escena.","You enjoy imagining how a different form, appearance or identity can transform a whole scene."],
    ["La posibilidad de imaginar otras formas e identidades tiene un magnetismo especial entre tus gustos.","The possibility of imagining other forms and identities holds a special appeal among your tastes."],
  ],
  "rituality": [
    ["Los gestos ceremoniales parecen añadir poco a lo que disfrutas.","Ceremonial gestures seem to add little to what you enjoy."],
    ["Un gesto hecho con intención puede adquirir cierto encanto ceremonial.","A gesture made with intention can acquire a certain ceremonial charm."],
    ["Te gusta que un gesto se convierta en una pequeña ceremonia, que deje de ser cotidiano y adquiera significado.","You enjoy a gesture becoming a little ceremony, taking on meaning beyond the everyday."],
    ["Los rituales parecen tener una magia propia para ti: esos gestos ceremoniales cuyo significado va mucho más allá de lo que se ve.","Rituals seem to hold a magic of their own for you: ceremonial gestures whose meaning goes far beyond what is visible."],
  ],
  "unreality": [
    ["Los escenarios imposibles parecen llamar poco tu atención.","Impossible scenarios seem to draw little of your attention."],
    ["Alguna idea que escapa a las reglas de lo real puede despertar tu curiosidad.","An idea that escapes the rules of reality can spark your curiosity."],
    ["Te gusta imaginar mundos donde las reglas de la realidad cotidiana no tienen la última palabra.","You enjoy imagining worlds where the rules of everyday reality do not have the final word."],
    ["Lo imposible tiene un encanto extraordinario entre tus intereses imaginativos; la fantasía no parece necesitar los límites de lo real.","The impossible holds remarkable appeal among your imaginative interests; fantasy need not be bound by reality."],
  ],
  "objectification": [
    ["La cosificación simbólica parece despertar poco interés en ti.","Symbolic objectification seems to hold little interest for you."],
    ["Algunos escenarios ficticios que incluyen un papel de objeto despiertan cierta curiosidad.","Some fictional scenarios involving an object role spark some curiosity."],
    ["Te interesan ciertas dinámicas imaginadas o acordadas en las que se representa simbólicamente un papel de objeto.","You are interested in certain imagined or agreed dynamics involving the symbolic representation of an object role."],
    ["La cosificación simbólica destaca entre las temáticas que te interesan; no define el valor real de ninguna persona.","Symbolic objectification stands out among the themes that interest you; it does not define anyone’s real worth."],
  ],
  "consumption": [
    ["La ingestión como parte de una experiencia parece atraerte poco.","Ingestion as part of an experience seems to hold little appeal for you."],
    ["Algunas experiencias que incluyen la ingestión pueden despertar tu curiosidad.","Some experiences involving ingestion can spark your curiosity."],
    ["La idea de la ingestión parece añadir atractivo a algunas de las experiencias que has valorado.","The idea of ingestion seems to add appeal to some of the experiences you have rated."],
    ["La ingestión ocupa un lugar destacado entre tus intereses, aunque eso no identifica ninguna sustancia concreta.","Ingestion holds a prominent place among your interests, though that does not identify any particular substance."],
  ],
  "food": [
    ["La presencia de alimentos parece añadir poco a tu disfrute.","The presence of food seems to add little to your enjoyment."],
    ["Un sabor, un aroma o un alimento pueden dar un toque distinto al momento.","A flavour, scent or food can give a moment a different quality."],
    ["Te atrae el juego de matices que los alimentos pueden añadir a una experiencia, desde su aroma hasta su presencia.","You enjoy the nuances food can bring to an experience, from its aroma to its presence."],
    ["Los alimentos tienen un encanto particular entre tus gustos; su presencia parece enriquecer especialmente las experiencias que valoras.","Food holds a particular appeal among your tastes; its presence seems to enrich the experiences you value."],
  ],
  "bodily-fluids": [
    ["La presencia de fluidos corporales parece atraerte poco.","The presence of bodily fluids seems to hold little appeal for you."],
    ["Algunas experiencias en las que intervienen fluidos corporales despiertan cierta curiosidad.","Some experiences involving bodily fluids spark a degree of curiosity."],
    ["Encuentras interés en determinadas experiencias donde los fluidos corporales tienen un papel destacado.","You find interest in certain experiences where bodily fluids play a prominent role."],
    ["Los fluidos corporales destacan entre tus intereses, aunque cada sustancia y forma de contacto puede despertar gustos distintos.","Bodily fluids stand out among your interests, although each substance and type of contact may hold different appeal."],
  ],
  "sensory-inversion": [
    ["Las sensaciones habitualmente consideradas aversivas parecen atraerte poco.","Sensations usually regarded as aversive seem to hold little appeal for you."],
    ["Algunas sensaciones que se apartan de lo agradable despiertan cierta curiosidad.","Some sensations outside what is considered pleasant spark a degree of curiosity."],
    ["Encuentras interés en determinados estímulos que suelen considerarse desagradables.","You find interest in certain stimuli that are usually considered unpleasant."],
    ["Las sensaciones habitualmente consideradas aversivas destacan entre tus intereses, aunque su atractivo puede tener motivos muy distintos.","Sensations commonly regarded as aversive stand out among your interests, though their appeal may have very different reasons."],
  ],
  "vulnerability": [
    ["La vulnerabilidad personal parece añadir poco a lo que te atrae.","Personal vulnerability seems to add little to what appeals to you."],
    ["La vulnerabilidad dentro de algunas escenas puede despertar cierta curiosidad.","Vulnerability within some scenes can spark a degree of curiosity."],
    ["Te interesa el significado que puede adquirir la vulnerabilidad en una dinámica imaginada o acordada.","You are interested in the meaning vulnerability can take on in an imagined or agreed dynamic."],
    ["La vulnerabilidad personal destaca entre las dinámicas que te interesan, sin que eso implique querer quedar desprotegido.","Personal vulnerability stands out among the dynamics that interest you, without implying a desire to be unsafe."],
  ],
  "psychological-tension": [
    ["La expectación y el juego mental parecen atraerte solo en pequeñas dosis.","Anticipation and psychological play seem to appeal to you only in small doses."],
    ["Una insinuación o un pequeño misterio pueden añadir algo de intriga al momento.","A hint or a little mystery can lend a moment some intrigue."],
    ["Te gusta esa intriga de lo que todavía no se revela, el juego de la espera y todo lo que deja a la imaginación.","You enjoy the intrigue of what has yet to be revealed, the interplay of anticipation and what it leaves to the imagination."],
    ["Lo que queda por descubrir tiene un magnetismo especial para ti. La expectación, el misterio y el juego mental destacan entre tus gustos.","What remains undiscovered holds a special appeal for you. Anticipation, mystery and psychological play stand out among your tastes."],
  ],
};
