/** Bilingual editorial variants. Selection is stable for the same key, independent of
 * sort/filter order and language. This is presentation only, never a scoring input. */
export type EditorialCopy = readonly [es:string,en:string];
export function chooseReading(pool: readonly [EditorialCopy,...EditorialCopy[]], key:string):EditorialCopy {
  let hash=0;
  for (const char of key) hash=(Math.imul(hash,31)+char.charCodeAt(0))>>>0;
  return pool[hash % pool.length]!;
}

export const MIXED_READINGS = [
  ['Hay gustos que se encuentran y otros que prefieren ir por libre. Las coincidencias concretas tienen mucho más que contar que una media.', 'Some tastes meet while others prefer their own company. Specific matches have much more to say than an average.'],
  ['Una pequeña colección de puntos en común y otros tantos matices. No hace falta que os guste exactamente lo mismo para entenderos.', 'A little collection of common ground and just as many nuances. You need not like exactly the same things to understand each other.'],
  ['Aquí la química tiene sus propias particularidades. Quedaos con lo que os atrae a ambos y dejad el resto tranquilo.', 'The chemistry here has its own quirks. Keep what appeals to you both and leave the rest be.'],
  ['No todos los detalles tienen el mismo encanto para los dos. Mirad qué gustos se encuentran de verdad, sin intentar encajar los demás.', 'Not every detail holds the same charm for both of you. Look at which tastes truly meet, without trying to fit the rest together.'],
  ['Vuestras respuestas se cruzan en algunos puntos, no en todos. Esa es una buena razón para descubrir los detalles, no para pasar por alto las diferencias.', 'Your answers cross at some points, not all. That is a good reason to discover the details, not to overlook differences.'],
  ['Un poquito de sintonía, un poquito de contraste. Lo interesante está en saber distinguirlos.', 'A little harmony, a little contrast. The interesting part is knowing which is which.'],
] as const satisfies readonly [EditorialCopy,...EditorialCopy[]];

export const DISTANT_READINGS = [
  ['Esta puerta puede quedarse cerrada. Tenéis otras por las que caminar juntos, sin tener que convencer a nadie.', 'This door can stay closed. There are others you can walk through together, without persuading anyone.'],
  ['No parece vuestro territorio favorito en común. Reservad la atención para los gustos que sí se encuentran.', 'This does not seem to be your favorite territory in common. Save your attention for tastes that do meet.'],
  ['Hay cosas que sencillamente no compartís. No les debéis una segunda oportunidad.', 'There are things you simply do not share. You do not owe them a second chance.'],
  ['Esta vez vuestros gustos toman caminos distintos. Está bien dejarlos ahí.', 'This time your tastes take different paths. It is fine to leave them there.'],
  ['No todo rincón del mapa necesita una visita. Las preferencias de cada persona merecen su espacio.', 'Not every corner of the map needs a visit. Each person’s preferences deserve their own space.'],
  ['No hay mucha sintonía en esta zona. Mejor mirar hacia las coincidencias que sí os representan.', 'There is not much alignment here. Better to look at the matches that really represent you.'],
] as const satisfies readonly [EditorialCopy,...EditorialCopy[]];

export const MUTUAL_CURIOSITY = [
  ['Dos curiosidades, un pequeño secreto por descubrir. ¿Qué os llama la atención de esta idea?', 'Two curious minds, one little secret to discover. What catches your attention about this idea?'],
  ['Vaya, parece que esta pregunta os hizo pensar a los dos. ¿Coincidiréis también en el motivo?', 'Well, it seems this question made you both think. Will you agree on the reason too?'],
  ['Una de esas coincidencias que despiertan una sonrisa de sorpresa. ¿Qué parte del tema os intriga?', 'One of those matches that sparks a surprised smile. Which part of the topic intrigues you?'],
  ['Hay una pregunta pendiente entre vosotros. Quizá la respuesta más interesante sea la del otro.', 'There is a question left between you. Perhaps the most interesting answer is the other person’s.'],
  ['Parece que vuestra curiosidad se ha encontrado aquí. Puede ser divertido descubrir qué imaginaba cada uno al responder.', 'It seems your curiosity met here. It may be fun to discover what each of you had in mind when answering.'],
  ['Dos miradas curiosas hacia el mismo tema. ¿Qué tiene de especial para cada uno?', 'Two curious glances toward the same topic. What makes it special for each of you?'],
] as const satisfies readonly [EditorialCopy,...EditorialCopy[]];

export const ONE_CURIOSITY = [
  ['Una curiosidad encuentra aquí un interés compatible. ¿Qué significa esta idea para cada uno?', 'One person’s curiosity meets a compatible interest here. What does the idea mean to each of you?'],
  ['No partís exactamente del mismo punto, pero hay algo interesante que contaros. Escuchad qué llama la atención a cada persona.', 'You are not starting from quite the same point, but there is something interesting to share. Hear what catches each person’s attention.'],
  ['Una pregunta por un lado y un gusto que encaja por el otro. La conversación puede aclarar qué os une aquí.', 'A question on one side and a compatible taste on the other. A conversation may clarify what brings you together here.'],
  ['Hay una curiosidad en este rincón del mapa. La otra respuesta le da un contexto interesante, sin convertirla en un plan.', 'There is curiosity in this corner of the map. The other answer gives it interesting context, without turning it into a plan.'],
] as const satisfies readonly [EditorialCopy,...EditorialCopy[]];

export const OVERVIEW_READINGS = {
  high: [
    ['Vaya, tenéis bastante en común. Hay gustos que se cruzan, detalles que os hacen sonreír y una complicidad que merece conocerse mejor.', 'Well, you have quite a bit in common. Your tastes meet, little details make you smile, and your connection is worth getting to know better.'],
    ['Vuestras respuestas se entienden en muchos rincones. Lo más interesante quizá no sea la cifra, sino descubrir qué pequeñas coincidencias os dibujan la misma sonrisa.', 'Your answers understand each other in many corners. The most interesting thing may not be the number, but discovering which little matches bring the same smile to your faces.'],
    ['Aquí hay sintonía para rato. Entre lo que ya conocéis y lo que aún os intriga, vuestro mapa tiene unos cuantos secretos interesantes.', 'There is plenty of alignment here. Between what you already know and what still intrigues you, your map holds a few interesting secrets.'],
  ],
  mixed: [
    ['Vuestros gustos se encuentran en algunos rincones y toman caminos distintos en otros. Lo interesante es descubrir dónde aparece esa sonrisa cómplice.', 'Your tastes meet in some corners and take different paths in others. The interesting part is discovering where that knowing smile appears.'],
    ['No sois un espejo, y vuestro mapa lo deja claro. Hay coincidencias que merecen atención y diferencias que no necesitan resolverse.', 'You are not mirror images, and your map makes that clear. Some matches deserve attention, and some differences need no resolution.'],
    ['Aquí hay una mezcla curiosa de sintonía y contraste. Las coincidencias concretas os cuentan una historia mucho más interesante que intentar estar de acuerdo en todo.', 'There is a curious blend of harmony and contrast here. Specific matches tell a more interesting story than trying to agree on everything.'],
  ],
  low: [
    ['Vuestros gustos no siempre se encuentran. Las pocas coincidencias que sí aparecen merecen su espacio, igual que los gustos que preferís no compartir.', 'Your tastes do not always meet. The matches that do appear deserve their space, just as the tastes you prefer not to share do.'],
    ['Este mapa muestra bastantes diferencias. No hace falta convertirlas en retos; fijaos en lo que realmente tenéis en común.', 'This map shows quite a few differences. No need to turn them into challenges; look at what you truly have in common.'],
    ['Parece que seguís ritmos distintos en bastantes temas. Eso no es un juicio sobre vosotros: las respuestas solo hablan de los gustos que habéis comparado.', 'You seem to follow different rhythms in many areas. That is not a judgment of either of you: these answers only describe the tastes you compared.'],
  ],
} as const satisfies Record<'high'|'mixed'|'low',readonly [EditorialCopy,...EditorialCopy[]]>;
