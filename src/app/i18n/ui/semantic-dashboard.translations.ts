export const ES_SEMANTIC_DASHBOARD_TRANSLATIONS = {
  'dashboard.semantic.title': 'Mapa de tendencias',
  'dashboard.semantic.description': 'Resume tus preferencias a partir de las respuestas guardadas. Los porcentajes expresan afinidad o dirección de una tendencia, no cuánto has completado del cuestionario.',
  'dashboard.semantic.themes': 'Ámbitos de afinidad',
  'dashboard.semantic.inventory': '{dimensions} resúmenes temáticos · modelo de {tags} dimensiones',
  'dashboard.semantic.highlights': 'Dimensiones destacadas',
  'dashboard.semantic.coordinates': 'Tendencias relativas',
  'dashboard.semantic.coordinatesDescription': 'Cada binomio se muestra en un eje horizontal independiente. El marcador compara el peso relativo de ambos lados; acercarse a uno no implica rechazo del otro.',
  'dashboard.semantic.coordinatesCenter': 'Equilibrio',
  'dashboard.semantic.score': 'Afinidad orientativa',
  'dashboard.semantic.evidence.one': '{count} práctica respondida',
  'dashboard.semantic.evidence.other': '{count} prácticas respondidas',
  'dashboard.semantic.empty': 'Responde algunas prácticas para empezar a construir este mapa.',
  'dashboard.semantic.note': 'Cada respuesta aplicable aporta su peso según la práctica, el rol y el contexto. Las respuestas pendientes no se cuentan. Una afinidad baja no implica preferir lo contrario; un límite explícito sigue siendo un límite. Los resultados son orientativos, no diagnósticos.',
} as const;

export type SemanticDashboardTranslationKey = keyof typeof ES_SEMANTIC_DASHBOARD_TRANSLATIONS;

export const EN_SEMANTIC_DASHBOARD_TRANSLATIONS: Readonly<Record<SemanticDashboardTranslationKey, string>> = {
  'dashboard.semantic.title': 'Trend map',
  'dashboard.semantic.description': 'Summarizes preferences from your saved answers. Percentages describe affinity or the direction of a tendency, not questionnaire completion.',
  'dashboard.semantic.themes': 'Affinity areas',
  'dashboard.semantic.inventory': '{dimensions} thematic summaries · {tags}-dimension model',
  'dashboard.semantic.highlights': 'Highlighted dimensions',
  'dashboard.semantic.coordinates': 'Relative tendencies',
  'dashboard.semantic.coordinatesDescription': 'Each pair is shown on its own horizontal axis. The marker compares the relative weight of both sides; being closer to one does not imply rejection of the other.',
  'dashboard.semantic.coordinatesCenter': 'Balance',
  'dashboard.semantic.score': 'Orientative affinity',
  'dashboard.semantic.evidence.one': '{count} answered practice',
  'dashboard.semantic.evidence.other': '{count} answered practices',
  'dashboard.semantic.empty': 'Answer a few practices to start building this map.',
  'dashboard.semantic.note': 'Each applicable answer contributes according to its practice, role and context. Unanswered questions are excluded. Low affinity does not imply the opposite preference; an explicit boundary remains a boundary. Results are descriptive, not diagnoses.',
};
