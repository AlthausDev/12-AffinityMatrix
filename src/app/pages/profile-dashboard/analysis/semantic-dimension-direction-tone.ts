import type { DimensionResult } from '../../../../application/profile/analysis/vector-statistics';

type Copy = readonly [es: string, en: string];
type Dimension = DimensionResult['dimension'];

/** Individual readings for signed dimensions; negative and positive are directions, not rejection. */
export const DIRECTION_TONE: Readonly<Partial<Record<Dimension, readonly [Copy, Copy]>>> = {
  "control": [
    ["Te atrae ceder control en las dinámicas donde otra persona asume una autoridad acordada.","You are drawn to yielding control in dynamics where someone else assumes an agreed authority."],
    ["Te atrae ejercer control cuando la autoridad forma parte de una dinámica acordada.","You are drawn to exercising control when authority is part of an agreed dynamic."],
  ],
  "initiative": [
    ["Encuentras encanto en dejar que otra persona marque el primer paso y dé rumbo al momento.","You find charm in letting someone else take the first step and give direction to a moment."],
    ["Te atrae abrir camino, dar el primer paso y marcar el rumbo de la experiencia.","You are drawn to opening the way, taking the first step and giving direction to an experience."],
  ],
  "service": [
    ["Te atrae recibir la atención y dedicación que otra persona decide ofrecerte.","You are drawn to receiving the attention and dedication someone chooses to offer you."],
    ["Encuentras encanto en la dedicación de un gesto de servicio, en prestar atención a lo que otra persona valora.","You find charm in a dedicated act of service, in attending to what another person values."],
  ],
  "valuation": [
    ["Te atrae el contraste de la degradación simbólica en ciertas dinámicas imaginadas o acordadas.","You are drawn to the contrast of symbolic degradation in certain imagined or agreed dynamics."],
    ["Te atrae el encanto de la admiración, de las palabras y los gestos que expresan aprecio.","You are drawn to the charm of admiration, of words and gestures that convey appreciation."],
  ],
  "exposure": [
    ["Encuentras atractivo en contemplar una escena consentida desde la perspectiva de quien observa.","You find appeal in contemplating a consensual scene from the observer’s perspective."],
    ["Te atrae ocupar el centro de las miradas dentro de una escena consentida.","You are drawn to being the focus of attention within a consensual scene."],
  ],
  "familiarity": [
    ["Lo desconocido y el encuentro con personas nuevas tienen un atractivo particular para ti.","The unknown and encounters with unfamiliar people hold a particular appeal for you."],
    ["La familiaridad de una persona conocida tiene un encanto especial entre tus preferencias.","The familiarity of someone you know holds a special charm among your preferences."],
  ],
  "exclusivity": [
    ["Te atrae el horizonte de posibilidades que ofrece una relación con apertura acordada.","You are drawn to the range of possibilities offered by a relationship with agreed openness."],
    ["Te atrae el significado de reservar determinadas experiencias para un vínculo exclusivo acordado.","You are drawn to the meaning of reserving particular experiences for an agreed exclusive bond."],
  ],
  "pace": [
    ["Te atrae saborear el momento sin prisas, dejando que encuentre su propio ritmo pausado.","You are drawn to savouring the moment without haste, letting it find its own slow rhythm."],
    ["Te atrae el pulso de un ritmo ágil, que da continuidad al momento sin demorarse demasiado.","You are drawn to the pulse of a brisk pace that keeps the moment moving without too much delay."],
  ],
  "structure": [
    ["Te atrae el encanto de lo inesperado, dejar espacio a la improvisación y descubrir qué sucede.","You are drawn to the charm of the unexpected, leaving room for improvisation and discovering what unfolds."],
    ["Te atrae el placer de preparar el momento, anticipando los pequeños detalles que le darán forma.","You are drawn to the pleasure of preparing a moment, anticipating the little details that will shape it."],
  ],
  "purpose": [
    ["Encuentras un encanto propio en el recorrido, en disfrutar del proceso más allá de su desenlace.","You find a charm of its own in the journey, enjoying the process beyond its outcome."],
    ["Te atrae que el clímax dé dirección y sentido al desarrollo de la experiencia.","You are drawn to climax giving direction and purpose to the course of an experience."],
  ],
  "expressivity": [
    ["Te atrae la sutileza de la expresión contenida, cuando no todo lo que se siente necesita hacerse visible.","You are drawn to the subtlety of restrained expression, when not everything felt needs to become visible."],
    ["Te atrae dar espacio a una expresión abierta, dejando que lo que se siente encuentre su forma de mostrarse.","You are drawn to making room for open expression, letting what is felt find its way into view."],
  ],
};
