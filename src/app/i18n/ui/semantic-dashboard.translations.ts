export const ES_SEMANTIC_DASHBOARD_TRANSLATIONS = {
  'dashboard.semantic.title': 'Mapa de tendencias',
  'dashboard.semantic.description': 'Descubre tus principales afinidades y tendencias.',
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
  'dashboard.semantic.note': 'Los resultados son orientativos.',
} as const;

export type SemanticDashboardTranslationKey = keyof typeof ES_SEMANTIC_DASHBOARD_TRANSLATIONS;

export const EN_SEMANTIC_DASHBOARD_TRANSLATIONS: Readonly<Record<SemanticDashboardTranslationKey, string>> = {
  'dashboard.semantic.title': 'Trend map',
  'dashboard.semantic.description': 'Explore your main affinities and tendencies.',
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
  'dashboard.semantic.note': 'Results are descriptive.',
};
