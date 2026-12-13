import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';

type Copy = readonly [es: string, en: string];
type Dimension = DimensionResult['dimension'];

/** Individual readings for signed dimensions; negative and positive are directions, not rejection. */
export const DIRECTION_TONE: Readonly<Partial<Record<Dimension, readonly [Copy, Copy]>>> = {
  "control": [
    ["Te atrae ceder control cuando otra persona asume una autoridad que ambos habéis acordado.","You enjoy yielding control when someone else takes on authority you have both agreed to."],
    ["Te atrae ejercer control y dar rumbo a una dinámica en la que esa autoridad ha sido acordada.","You enjoy exercising control and guiding a dynamic in which that authority has been agreed."],
  ],
  "initiative": [
    ["Te gusta descubrir qué sucede cuando otra persona da el primer paso.","You enjoy discovering what happens when someone else makes the first move."],
    ["Te gusta ser quien da el primer paso y pone en marcha lo que está por venir.","You enjoy being the one who makes the first move and sets things in motion."],
  ],
  "service": [
    ["Te atrae recibir la atención y los pequeños gestos de dedicación que otra persona elige ofrecerte.","You enjoy receiving the attention and small acts of dedication someone chooses to offer you."],
    ["Te gusta el significado de prestar servicio, de cuidar los detalles y dedicar atención a otra persona.","You enjoy the meaning of offering service, attending to details and devoting attention to another person."],
  ],
  "valuation": [
    ["Te interesan los contrastes de la degradación simbólica en ciertas escenas imaginadas o acordadas.","You are interested in the contrasts of symbolic degradation in certain imagined or agreed scenes."],
    ["Te atrae el encanto de la admiración, de esos gestos y palabras que expresan aprecio.","You enjoy the charm of admiration, the gestures and words that express appreciation."],
  ],
  "exposure": [
    ["Encuentras atractivo en contemplar una escena consentida desde la perspectiva de quien observa.","You find appeal in contemplating a consensual scene from the observer’s perspective."],
    ["Te gusta el atractivo de ser quien recibe las miradas, dentro de una escena consentida.","You enjoy the appeal of being the one who receives attention within a consensual scene."],
  ],
  "familiarity": [
    ["Lo desconocido tiene su encanto; te atrae la posibilidad de compartir momentos con personas nuevas.","The unknown has its charm; you enjoy the possibility of sharing moments with unfamiliar people."],
    ["Hay un encanto particular en la familiaridad de una persona conocida.","There is a particular charm in the familiarity of someone you know."],
  ],
  "exclusivity": [
    ["Te atraen las posibilidades que deja abiertas una relación con apertura acordada.","You enjoy the possibilities left open by a relationship with agreed openness."],
    ["Te gusta el significado de compartir determinadas experiencias dentro de un vínculo exclusivo acordado.","You enjoy the meaning of sharing certain experiences within an agreed exclusive bond."],
  ],
  "pace": [
    ["Sin prisas… Te gusta saborear el momento y dejar que se desarrolle poco a poco.","Without haste… You enjoy savouring the moment and letting it unfold gradually."],
    ["Te gusta el pulso de un ritmo vivo, que avance sin detenerse demasiado.","You enjoy the pulse of a lively pace that moves forward without lingering too long."],
  ],
  "structure": [
    ["Te gusta dejar sitio a lo inesperado, que el momento encuentre su rumbo sobre la marcha.","You enjoy leaving room for the unexpected and letting the moment find its own direction."],
    ["Hay un encanto especial en anticipar el momento. Te gusta prepararlo y cuidar esos pequeños detalles.","There is a special charm in anticipating a moment. You enjoy preparing it and attending to the little details."],
  ],
  "purpose": [
    ["El recorrido tiene su propio encanto; te gusta disfrutar del proceso más allá de cómo termine.","The journey has its own charm; you enjoy the process beyond its outcome."],
    ["Te atrae que el clímax dé rumbo a la experiencia y ocupe un lugar destacado en ella.","You enjoy climax giving direction to an experience and playing a prominent part in it."],
  ],
  "expressivity": [
    ["Te gusta la sutileza de lo que se siente sin necesidad de expresarlo abiertamente.","You enjoy the subtlety of what is felt without needing to express it openly."],
    ["Te gusta que lo que sientes encuentre su expresión, sin tener que guardártelo todo.","You enjoy letting what you feel find expression, without keeping everything to yourself."],
  ],
};

/** Individually authored very-low, low and moderate readings for each signed pole. */
type SubtleReadings = readonly [veryLow: Copy, low: Copy, moderate: Copy];
export const SUBTLE_DIRECTION_TONE: Readonly<Partial<Record<Dimension, readonly [negative: SubtleReadings, positive: SubtleReadings]>>> = {
  "control": [
    [
      ["Las dos opciones están muy próximas, con una leve preferencia por ceder el control.","Both options are very close, with a faint preference for yielding control."],
      ["Dejar el control en otras manos parece atraerte un poco más.","Letting someone else take control seems slightly more appealing."],
      ["Dentro de una dinámica acordada, encuentras más atractivo en ceder el control.","Within an agreed dynamic, you find more appeal in yielding control."],
    ],
    [
      ["Apenas hay diferencia, aunque ejercer el control tiene una pequeña ventaja.","There is barely any difference, although exercising control has a slight edge."],
      ["Parece gustarte algo más llevar las riendas de una dinámica acordada.","You seem slightly more drawn to guiding an agreed dynamic."],
      ["Te inclinas por asumir la autoridad cuando ese papel forma parte de lo acordado.","You lean towards taking authority when that role is part of the agreement."],
    ],
  ],
  "initiative": [
    [
      ["La diferencia es mínima, aunque te inclinas un poco por dejar que otra persona dé el primer paso.","The difference is tiny, though you lean slightly towards letting someone else make the first move."],
      ["Dejar que otra persona tome la iniciativa tiene un pequeño atractivo adicional para ti.","Letting someone else take the initiative holds a little extra appeal for you."],
      ["Parece gustarte más descubrir cómo empieza el momento cuando otra persona toma la iniciativa.","You seem to prefer discovering how a moment begins when someone else takes the initiative."],
    ],
    [
      ["Dar el primer paso tiene una ligera ventaja, aunque la diferencia es pequeña.","Making the first move has a slight edge, though the difference is small."],
      ["Tomar la iniciativa parece gustarte un poco más que seguirla.","Taking the initiative seems slightly more appealing than following someone else's lead."],
      ["Te atrae más ser quien abre el camino y pone las cosas en marcha.","You are more drawn to being the one who gets things started."],
    ],
  ],
  "service": [
    [
      ["Recibir atención y ofrecerla quedan muy cerca, con una mínima preferencia por recibirla.","Receiving and offering attention are very close, with a faint preference for receiving it."],
      ["Recibir un gesto de dedicación parece tener un poco más de atractivo para ti.","Receiving a gesture of dedication seems to hold a little more appeal for you."],
      ["Te inclinas más por recibir el servicio y la dedicación que otra persona decide ofrecerte.","You lean towards receiving the service and dedication someone chooses to offer you."],
    ],
    [
      ["Hay muy poca diferencia entre ambos papeles, aunque prestar servicio tiene una leve ventaja.","There is very little difference between the two roles, though offering service has a slight edge."],
      ["Dedicar atención a otra persona mediante el servicio parece atraerte algo más.","Devoting attention to another person through service seems slightly more appealing."],
      ["Encuentras más encanto en prestar servicio y cuidar los detalles para otra persona.","You find more charm in offering service and attending to details for another person."],
    ],
  ],
  "valuation": [
    [
      ["La degradación simbólica tiene una ventaja mínima frente a la admiración.","Symbolic degradation has a tiny edge over admiration."],
      ["En la ficción o en dinámicas acordadas, la degradación simbólica parece interesarte un poco más.","In fiction or agreed dynamics, symbolic degradation seems to interest you a little more."],
      ["Entre ambas expresiones de valoración, te inclinas por la degradación simbólica.","Of the two forms of valuation, you lean towards symbolic degradation."],
    ],
    [
      ["La admiración tiene una pequeña ventaja, aunque ambas direcciones están muy próximas.","Admiration has a small edge, although both directions are very close."],
      ["Las palabras y gestos de admiración parecen tener algo más de atractivo para ti.","Words and gestures of admiration seem to hold a little more appeal for you."],
      ["Encuentras más encanto en las expresiones de admiración y reconocimiento.","You find more charm in expressions of admiration and appreciation."],
    ],
  ],
  "exposure": [
    [
      ["Observar parece atraerte un poquito más que ser observado, aunque apenas hay diferencia.","Watching seems a tiny bit more appealing than being watched, though there is barely any difference."],
      ["Dentro de una escena consentida, parece gustarte algo más observar que recibir las miradas.","Within a consensual scene, watching seems slightly more appealing than receiving attention."],
      ["Entre observar y ser observado, encuentras más atractivo en contemplar una escena consentida.","Between watching and being watched, you find more appeal in observing a consensual scene."],
    ],
    [
      ["Ser observado tiene una pequeña ventaja, pero ambos papeles están muy cerca.","Being watched has a small edge, but the two roles are very close."],
      ["Recibir las miradas en una escena consentida parece atraerte un poco más.","Receiving attention within a consensual scene seems a little more appealing."],
      ["Parece gustarte más ocupar el lugar de quien recibe las miradas en una escena consentida.","You seem to prefer being the focus of attention in a consensual scene."],
    ],
  ],
  "familiarity": [
    [
      ["Las personas nuevas tienen una pequeña ventaja en tus gustos, aunque la diferencia es mínima.","Unfamiliar people have a small edge in your tastes, though the difference is tiny."],
      ["La novedad de compartir un momento con alguien desconocido parece atraerte un poco más.","The novelty of sharing a moment with someone unfamiliar seems slightly more appealing."],
      ["Te inclinas por descubrir el encanto de compartir experiencias con personas nuevas.","You lean towards discovering the appeal of sharing experiences with unfamiliar people."],
    ],
    [
      ["Compartir el momento con alguien que ya conoces parece gustarte un poquito más.","Sharing a moment with someone you already know seems to appeal a tiny bit more."],
      ["La familiaridad de una persona conocida parece tener un pequeño atractivo adicional.","The familiarity of someone you know seems to hold a little extra appeal."],
      ["Encuentras más atractivo en compartir experiencias con alguien que ya conoces.","You find more appeal in sharing experiences with someone you already know."],
    ],
  ],
  "exclusivity": [
    [
      ["La apertura tiene una ventaja mínima frente a la exclusividad.","Openness has a tiny edge over exclusivity."],
      ["La idea de una relación con cierta apertura acordada parece atraerte algo más.","The idea of a relationship with agreed openness seems a little more appealing."],
      ["Te inclinas por las posibilidades que ofrece una relación con apertura acordada.","You lean towards the possibilities offered by a relationship with agreed openness."],
    ],
    [
      ["La exclusividad tiene una ligera ventaja, aunque no hay una diferencia marcada.","Exclusivity has a slight edge, though the difference is not pronounced."],
      ["Reservar determinadas experiencias para un vínculo exclusivo parece gustarte un poco más.","Reserving certain experiences for an exclusive bond seems slightly more appealing."],
      ["Te atrae más compartir esas experiencias dentro de un vínculo exclusivo acordado.","You are more drawn to sharing those experiences within an agreed exclusive bond."],
    ],
  ],
  "pace": [
    [
      ["Los ritmos están muy igualados, aunque parece gustarte un poquito más ir sin prisas.","Both paces are very close, though taking your time seems a tiny bit more appealing."],
      ["Un ritmo pausado tiene algo más de encanto para ti.","A slower pace holds a little more charm for you."],
      ["Parece que disfrutas más cuando el momento se desarrolla sin prisas.","You seem to prefer when a moment unfolds without haste."],
    ],
    [
      ["Un ritmo más vivo tiene una mínima ventaja en tus gustos.","A livelier pace has a tiny edge in your tastes."],
      ["Parece gustarte un poco más que el momento avance con un ritmo ágil.","You seem slightly more drawn to a moment that moves at a brisk pace."],
      ["Te inclinas por un ritmo vivo, que deje avanzar la experiencia sin demorarse demasiado.","You lean towards a lively pace that keeps the experience moving without lingering too long."],
    ],
  ],
  "structure": [
    [
      ["Improvisar tiene un pequeño atractivo adicional, aunque ambos estilos están muy cerca.","Improvising holds a little extra appeal, though both styles are very close."],
      ["Dejar que surja lo inesperado parece gustarte un poco más que planificarlo.","Leaving room for the unexpected seems slightly more appealing than planning ahead."],
      ["Encuentras más encanto en la espontaneidad y en descubrir qué sucede sobre la marcha.","You find more charm in spontaneity and discovering what unfolds."],
    ],
    [
      ["Preparar las cosas tiene una leve ventaja, aunque la diferencia es mínima.","Preparing ahead has a slight edge, though the difference is tiny."],
      ["Anticipar algunos detalles parece gustarte un poco más que improvisar.","Anticipating a few details seems slightly more appealing than improvising."],
      ["Te atrae más preparar el momento y darle forma de antemano.","You are more drawn to preparing the moment and shaping it beforehand."],
    ],
  ],
  "purpose": [
    [
      ["Parece gustarte un poquito más disfrutar del momento por sí mismo, aunque la diferencia es pequeña.","Enjoying the moment for its own sake seems a tiny bit more appealing, though the difference is small."],
      ["El recorrido parece tener algo más de encanto para ti que centrarse en el desenlace.","The journey seems to hold a little more charm for you than focusing on the outcome."],
      ["Te inclinas por disfrutar de la experiencia en sí misma, más allá de cómo termine.","You lean towards enjoying the experience itself, beyond how it ends."],
    ],
    [
      ["Centrarse en el clímax tiene una pequeña ventaja, aunque ambos enfoques están muy cerca.","Focusing on climax has a small edge, though both approaches are very close."],
      ["La idea de orientar el momento hacia el clímax parece atraerte algo más.","Giving the moment a direction towards climax seems slightly more appealing."],
      ["Te inclinas por experiencias en las que el clímax tenga un lugar destacado.","You lean towards experiences in which climax has a prominent place."],
    ],
  ],
  "expressivity": [
    [
      ["Contener lo que se expresa tiene una ventaja mínima frente a mostrarlo abiertamente.","Restrained expression has a tiny edge over expressing things openly."],
      ["La sutileza de no mostrarlo todo parece gustarte un poco más.","The subtlety of not showing everything seems slightly more appealing."],
      ["Te atrae más la expresión contenida, donde no todo lo que se siente necesita hacerse visible.","You are more drawn to restrained expression, where not everything felt needs to become visible."],
    ],
    [
      ["Expresar lo que se siente tiene una ligera ventaja, aunque apenas hay diferencia.","Expressing what is felt has a slight edge, though there is barely any difference."],
      ["Mostrar abiertamente lo que sientes parece gustarte algo más.","Expressing what you feel openly seems a little more appealing."],
      ["Te inclinas por dejar que las emociones y sensaciones encuentren una expresión abierta.","You lean towards letting emotions and sensations find open expression."],
    ],
  ],
};
