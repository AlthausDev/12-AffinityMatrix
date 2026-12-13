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
