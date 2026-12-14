import { COMPARISON_OVERVIEW_POLICY, type ComparisonOverview } from '../../../application/comparison/comparison-overview';
import type { PracticeAffinity } from '../../../application/comparison/comparison-practice-affinities';
import { categoryEditorial } from './comparison-editorial-copy';

type Copy = readonly [es:string,en:string];
type NarrativeResult = Pick<ComparisonOverview,'compatibilityPercentage'|'scoredPracticeCount'|'categoryMap'|'practiceAffinity'|'discovery'|'boundaryCount'>;
type Category = ComparisonOverview['categoryMap'][number];
export interface NarrativeLabels {
  readonly category: (id:string)=>string;
  readonly practice: (id:string)=>string;
}
const isStrong = (row:PracticeAffinity):boolean => row.percentage >= 78 && !row.conditional && !row.exploratory && !row.partial;
const sorted = (rows:readonly PracticeAffinity[]):PracticeAffinity[] =>
  [...rows].sort((a,b)=>b.percentage-a.percentage || a.practiceId.localeCompare(b.practiceId));
const quoted = (name:string,es:boolean):string => es ? '«'+name+'»' : '“'+name+'”';
const list = (items:readonly string[],es:boolean):string =>
  new Intl.ListFormat(es?'es':'en',{style:'long',type:'conjunction'}).format(items);

/** Category-specific contrasts are deliberately different even when scores fall in the same band.
 * They describe the theme, not assumed behavior, attraction, or willingness. */
const CONTRASTS: Readonly<Record<string, {mixed:Copy;distant:Copy}>> = {
  'affection-intimacy': {mixed:['No todos los gestos de cercanía significan lo mismo para los dos.', 'Not every gesture of affection means the same thing to both of you.'],distant:['Vuestras maneras de expresar cercanía difieren en este apartado.', 'Your ways of expressing closeness differ in this area.']},
  'clothing-appearance': {mixed:['Tenéis parte del gusto estético en común, pero no todo el vestuario os llama igual la atención.', 'You share some aesthetic tastes, but not every outfit appeals equally.'],distant:['Vuestros gustos de vestuario siguen estilos bastante distintos.', 'Your wardrobe tastes follow rather different styles.']},
  'sexual-style': {mixed:['El ritmo y el ambiente tienen matices distintos para cada persona.', 'Pace and atmosphere have different nuances for each of you.'],distant:['En cuestiones de ritmo y ambiente, vuestras respuestas se alejan bastante.', 'Your answers on pace and atmosphere diverge considerably.']},
  'places-settings': {mixed:['El escenario ideal no parece ser siempre el mismo para ambos.', 'Your ideal setting does not always seem to be the same.'],distant:['No os llaman la atención los mismos escenarios con la misma frecuencia.', 'The same settings do not catch your attention equally often.']},
  'roleplay': {mixed:['Vuestra imaginación comparte algunos argumentos, pero no todos los personajes tienen el mismo atractivo.', 'Your imaginations share some plots, but not every character has the same appeal.'],distant:['En personajes e historias ficticias, vuestras preferencias siguen caminos distintos.', 'Your preferences for fictional characters and stories follow different paths.']},
  'surrealism': {mixed:['Vuestros mundos imaginarios se cruzan, aunque no siguen exactamente las mismas reglas.', 'Your imaginary worlds overlap, though they do not follow quite the same rules.'],distant:['Vuestras imaginaciones dibujan mundos diferentes en este tema.', 'Your imaginations draw different worlds on this topic.']},
  'taboo-fantasies': {mixed:['Hay diferencias en los temas ficticios que os interesan; ninguna coincidencia implica intención real.', 'Your interests in fictional themes differ; no overlap implies real-world intent.'],distant:['Los temas ficticios que os interesan son distintos. No necesitan trasladarse a la realidad.', 'Your interests in fictional themes differ. They need not be enacted.']},
  'toys': {mixed:['El escaparate os llama la atención de forma desigual; los detalles importan más que la etiqueta.', 'The showcase appeals to you differently; the details matter more than the label.'],distant:['Los intereses relacionados con juguetes muestran bastante distancia entre vuestras respuestas.', 'Your interests in toys show considerable distance between your answers.']},
  'sexual-accessories': {mixed:['No todos los accesorios tienen el mismo atractivo para los dos.', 'Not every accessory holds the same appeal for both of you.'],distant:['El gusto por los accesorios no es uno de vuestros puntos de encuentro más claros.', 'A taste for accessories is not one of your clearest points of connection.']},
  'manual-masturbation': {mixed:['En las preferencias de contacto, el papel de cada persona marca diferencias.', 'In touch-related preferences, each person’s role makes a difference.'],distant:['Las preferencias de contacto muestran diferencias importantes.', 'Touch-related preferences show significant differences.']},
  'oral': {mixed:['Las respuestas varían según la preferencia y la dirección que se compara.', 'The answers vary by preference and direction being compared.'],distant:['En este apartado, las preferencias y los papeles coinciden poco en conjunto.', 'Preferences and roles in this area align little overall.']},
  'penetration': {mixed:['Las preferencias de esta categoría no son uniformes; conviene distinguir los papeles y las zonas comparadas.', 'Preferences in this category are not uniform; the roles and sites compared matter.'],distant:['Las respuestas de esta categoría presentan diferencias que no conviene generalizar a otros gustos.', 'Answers in this category differ in ways that should not be generalized to other tastes.']},
  'sexual-positions': {mixed:['No todas las posturas reciben el mismo interés por ambas partes.', 'Not every position receives the same interest from both people.'],distant:['Las preferencias sobre posturas difieren considerablemente en conjunto.', 'Preferences about positions differ considerably overall.']},
  'orgasm-control': {mixed:['El significado de cada papel importa especialmente en este tema; los acuerdos no se deducen del resultado.', 'What each role means matters especially here; agreements cannot be inferred from the result.'],distant:['Las preferencias sobre control muestran poca sintonía global.', 'Preferences about control show little overall alignment.']},
  'power': {mixed:['La dinámica y el papel que prefiere cada persona no siempre coinciden.', 'The preferred dynamics and roles do not always align.'],distant:['Vuestras preferencias sobre dinámicas de poder se alejan; los límites conservan su propio valor.', 'Your preferences about power dynamics diverge; boundaries retain their own value.']},
  'restraint': {mixed:['En las preferencias sobre restricción hay diferencias; el interés no establece seguridad.', 'Restraint-related preferences differ; interest does not establish safety.'],distant:['Las respuestas sobre restricción muestran poca sintonía. La seguridad y los límites son independientes del resultado.', 'Restraint-related answers show little alignment. Safety and boundaries are independent of the result.']},
  'psychological': {mixed:['Una misma palabra o dinámica puede tener un significado distinto para cada uno.', 'The same word or dynamic can mean different things to each of you.'],distant:['Vuestras preferencias en el plano psicológico difieren notablemente.', 'Your preferences in the psychological area differ noticeably.']},
  'sensation': {mixed:['Vuestros gustos sensoriales tienen sus diferencias; la intensidad cómoda no se deduce de una puntuación.', 'Your sensory tastes have differences; a comfortable intensity cannot be inferred from a score.'],distant:['Vuestros mapas sensoriales se parecen poco en este apartado.', 'Your sensory maps have little in common in this area.']},
  'fluids': {mixed:['Hay contrastes en estas preferencias; la seguridad sigue siendo una cuestión aparte.', 'These preferences show contrasts; safety remains a separate question.'],distant:['En este tema las respuestas muestran una distancia clara.', 'The answers on this topic show a clear distance.']},
  'edge': {mixed:['Hay matices en estas respuestas de mayor riesgo. No constituyen una recomendación.', 'There are nuances in these higher-risk answers. They do not constitute a recommendation.'],distant:['Las respuestas en esta categoría de mayor riesgo muestran poca sintonía y no justifican propuestas.', 'Answers in this higher-risk category show little alignment and do not justify proposals.']},
  'exhibitionism': {mixed:['La mirada y la privacidad no tienen el mismo significado en todas vuestras respuestas.', 'Being seen and privacy do not carry the same meaning in all your answers.'],distant:['Vuestras preferencias sobre exposición y privacidad presentan diferencias claras.', 'Your preferences about exposure and privacy differ clearly.']},
  'groups': {mixed:['Vuestras ideas sobre el contexto de la relación coinciden en parte, no en todos los aspectos.', 'Your ideas about relationship context partly align, but not in every respect.'],distant:['En la composición de las relaciones, vuestras preferencias se encuentran poco.', 'Your preferences about relationship composition have little overlap.']},
  'body-fetishes': {mixed:['Algunos gustos físicos se parecen y otros no; esto no valora el cuerpo de ninguna persona.', 'Some physical tastes are similar and others are not; this does not assess anyone’s body.'],distant:['Vuestros gustos físicos difieren en conjunto, sin que eso permita valorar la atracción entre vosotros.', 'Your physical tastes differ overall, without establishing attraction between you.']},
};

export function categoryNarrative(category:Category, matches:readonly PracticeAffinity[], labels:NarrativeLabels, es:boolean):string {
  const {categoryId:id,band}=category;
  const lang=es?0:1;
  const contrast=Object.hasOwn(CONTRASTS,id)?CONTRASTS[id]:undefined;
  const own=sorted(matches.filter(row=>row.categoryId===id));
  // Physical tastes are counted separately and cannot establish attraction.
  if(id==='body-fetishes') return band==='aligned'?categoryEditorial(id,band,0,es):contrast![band][lang];
  const base=band==='aligned' ? categoryEditorial(id,band,0,es) :
    contrast?.[band][lang] ?? categoryEditorial(id,band,0,es);
  if(!own.length) {
    if(band==='aligned') return es?'La similitud de respuestas en '+labels.category(id)+' no se traduce, por ahora, en intereses positivos compartidos.':
      'Similar answers in '+labels.category(id)+' do not currently translate into positive shared interests.';
    return base;
  }
  if(band==='distant') {
    // No named practice in distant categories. Preserve the existence of partial positive overlap.
    return base+(es?' Aun así, hay coincidencias puntuales.':' There are still individual matches.');
  }
  const example=own.find(isStrong);
  if(!example) return base;
  const name=quoted(labels.practice(example.practiceId),es);
  return band==='mixed' ? base+(es?' Entre los gustos que sí coinciden destaca '+name+'.':' Among the tastes that do align, '+name+' stands out.') :
    es ? name+' figura entre vuestros intereses más intensos en '+labels.category(id)+'. '+base
       : name+' is among your strongest shared interests in '+labels.category(id)+'. '+base;
}

/** Compose a short account of the actual result, keeping positive interest distinct from agreement.
 * No practice from a distant category, fantasy-only or partial match is generalized as a shared favorite. */
export function comparisonNarrative(result:NarrativeResult, labels:NarrativeLabels, es:boolean):readonly string[] {
  const score=result.compatibilityPercentage;
  if(score===null) return [es?'Todavía no hay suficientes respuestas en común para valorar vuestra sintonía.':'There are not yet enough answers in common to assess your alignment.'];
  if(result.scoredPracticeCount<COMPARISON_OVERVIEW_POLICY.categoryPracticeMinimum) return [es?'Esto es apenas un primer vistazo. Con algunas respuestas más podremos contar una historia que os represente mejor.':'This is only a first glimpse. With more answers we can tell a story that represents you better.'];
  const matches=result.practiceAffinity.practices;
  if(!matches.length) return [result.practiceAffinity.physicalInterestCount
    ? es?'Vuestras respuestas revelan algunos gustos físicos en común, aunque todavía no aparecen coincidencias positivas en prácticas. Compartir preferencias estéticas no demuestra atracción entre vosotros.':'Your answers reveal some physical tastes in common, although no positive practice matches appear yet. Shared aesthetic preferences do not establish attraction between you.'
    : es?'Podéis coincidir incluso en aquello que no os interesa. Por ahora no aparecen gustos positivos compartidos que podamos destacar, así que la cifra no debe confundirse con entusiasmo mutuo.':'You can agree even about things neither of you wants. There are no positive shared tastes to highlight for now, so the score should not be mistaken for mutual enthusiasm.'];
  const strong=matches.filter(row=>row.percentage>=78).length;
  const share=strong/matches.length;
  const positive=es
    ? share>=.6?'Una buena parte de vuestras coincidencias tiene bastante intensidad.':share>=.4?'Cerca de la mitad de vuestros intereses compartidos destaca por su intensidad.':share>=.2?'Entre los gustos comunes hay un núcleo de intereses intensos.':'La mayor parte de los intereses compartidos tiene una intensidad moderada o baja.'
    : share>=.6?'A substantial share of your matches has strong intensity.':share>=.4?'Close to half your shared interests stand out for their intensity.':share>=.2?'There is a core of strong interests among your shared tastes.':'Most shared interests are moderate or low in intensity.';
  const intro=score>=COMPARISON_OVERVIEW_POLICY.aligned
    ? es?'Vuestras respuestas se entienden bastante bien, aunque una cifra por sí sola no cuenta lo que os gusta.':'Your answers align quite well, though a number alone cannot tell the story of your tastes.'
    : score<=COMPARISON_OVERVIEW_POLICY.distant
    ? es?'El resultado global muestra diferencias importantes, pero no borra los gustos que sí tenéis en común.':'The overall result shows significant differences, but does not erase the tastes you do share.'
    : es?'No coincidís en todo, y eso se nota en el resultado. Lo interesante es que, al mirar más de cerca, aparecen gustos compartidos que una media no deja ver.':'You do not agree on everything, and the result reflects that. Look more closely, though, and shared tastes emerge that an average cannot show.';
  const paragraphs=[intro+' '+positive];
  const ranked=[...result.categoryMap].filter(row=>row.band!=='distant' && row.sharedPracticeCount>0 && row.categoryId!=='body-fetishes')
    .sort((a,b)=>b.compatibility-a.compatibility || b.sharedPracticeCount-a.sharedPracticeCount || a.categoryId.localeCompare(b.categoryId));
  const picks=ranked.slice(0,3).map(category=>({category,example:sorted(matches.filter(row=>row.categoryId===category.categoryId)).find(isStrong)}));
  if(picks.length) {
    const first=picks[0]!;
    const name=labels.category(first.category.categoryId);
    let story=es?'El hilo más claro de vuestros gustos compartidos pasa por '+name+'.':'The clearest thread among your shared tastes runs through '+name+'.';
    if(first.example) story+=es?' No es una simple semejanza de respuestas: '+quoted(labels.practice(first.example.practiceId),es)+' figura entre los intereses intensos de ambos.':' This is more than just a similarity in answers: '+quoted(labels.practice(first.example.practiceId),es)+' is among your strong shared interests.';
    for(const [index,pick] of picks.slice(1).entries()) {
      const categoryName=labels.category(pick.category.categoryId);
      const example=pick.example?quoted(labels.practice(pick.example.practiceId),es):undefined;
      if(index===0) story+=es
        ? ' Y vuestra complicidad no termina ahí. En '+categoryName+(example?' destaca '+example+'.':' también encontráis gustos en común.')
        : ' And that is not where your shared tastes end. In '+categoryName+(example?', '+example+' stands out.':' you also find some common ground.');
      else story+=es
        ? (example?' A todo ello se suma '+example+', dentro de '+categoryName+'.':' También hay intereses compartidos en '+categoryName+'.')
        : (example?' Adding to that picture is '+example+', in '+categoryName+'.':' There are also shared interests in '+categoryName+'.');
    }
    paragraphs.push(story);
  }
  const distant=result.categoryMap.filter(row=>row.band==='distant').sort((a,b)=>a.compatibility-b.compatibility || a.categoryId.localeCompare(b.categoryId)).slice(0,2);
  const mutual=result.discovery.opportunities.filter(row=>row.bothCurious).length;
  const ending:string[]=[];
  if(distant.length) {
    const names=list(distant.map(row=>labels.category(row.categoryId)),es);
    ending.push(es?'El contraste más visible aparece en '+names+'. No hace falta que esos gustos se parezcan para apreciar los que sí compartís.':'The clearest contrast appears in '+names+'. Those tastes need not align for you to appreciate the ones you share.');
  }
  if(mutual>0) ending.push(es?'Y todavía queda un capítulo por descubrir: entre las curiosidades que habéis señalado, algunas os interesan a los dos. ¿Qué os llamó la atención al responder?':'And there is still a chapter to discover: some of the curiosities you have marked interest you both. What caught your attention when answering?');
  else if(result.discovery.opportunityCount>0) ending.push(es?'También aparecen curiosidades compatibles, aunque no necesariamente os intrigan del mismo modo.':'There are also compatible curiosities, though they do not necessarily intrigue you in the same way.');
  if(result.boundaryCount>0) ending.push(es?'Los límites expresados conservan su lugar, por encima de cualquier porcentaje.':'Expressed boundaries retain their place, above any percentage.');
  if(ending.length) paragraphs.push(ending.join(' '));
  return paragraphs;
}
