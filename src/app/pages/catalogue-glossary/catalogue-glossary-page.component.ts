import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  FinalCatalogueGlossaryCategory,
  LocalizedFinalCatalogueGlossaryEntry,
  localizedFinalCatalogueGlossary,
} from '../../i18n/glossary/complete-glossary';
import { TranslationService } from '../../i18n/translation.service';
import { findRouteParam } from '../../shared/navigation/route-param';
import { BrandMarkComponent } from '../../shared/ui/brand-mark.component';
import { PointerGlowDirective } from '../../shared/ui/pointer-glow.directive';

function normalizeGlossarySearch(value: string, locale: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLocaleLowerCase(locale);
}

interface GlossaryGroup {
  readonly category: FinalCatalogueGlossaryCategory;
  readonly label: string;
  readonly entries: readonly LocalizedFinalCatalogueGlossaryEntry[];
}

const CATEGORY_ORDER: readonly FinalCatalogueGlossaryCategory[] = [
  'anatomy',
  'consent-communication',
  'appearance',
  'orgasm-control',
  'groups-non-monogamy',
  'visibility-media',
  'power-service',
  'restraint',
  'psychological',
  'sensation',
  'fluids',
  'roleplay-fantasy',
  'places-settings',
  'toys-penetration',
  'edge',
];

const CATEGORY_LABELS: Readonly<Record<FinalCatalogueGlossaryCategory, Readonly<{ es: string; en: string }>>> = {
  anatomy: { es: 'Anatomía', en: 'Anatomy' },
  'consent-communication': { es: 'Consentimiento y comunicación', en: 'Consent & communication' },
  appearance: { es: 'Ropa y apariencia', en: 'Clothing & appearance' },
  'orgasm-control': { es: 'Orgasmo y control', en: 'Orgasm & control' },
  'groups-non-monogamy': { es: 'Grupos y no monogamia consensuada', en: 'Groups & consensual non-monogamy' },
  'visibility-media': { es: 'Visibilidad y contenido', en: 'Visibility & media' },
  'power-service': { es: 'Poder, BDSM y servicio', en: 'Power, BDSM & service' },
  restraint: { es: 'Restricción', en: 'Restraint' },
  psychological: { es: 'Juego psicológico', en: 'Psychological play' },
  sensation: { es: 'Sensaciones', en: 'Sensation' },
  fluids: { es: 'Fluidos y sustancias', en: 'Fluids & substances' },
  'roleplay-fantasy': { es: 'Roleplay y fantasía', en: 'Roleplay & fantasy' },
  'places-settings': { es: 'Lugares y entornos', en: 'Places & settings' },
  'toys-penetration': { es: 'Juguetes y penetración', en: 'Toys & penetration' },
  edge: { es: 'Edge', en: 'Edge' },
};

@Component({
  selector: 'app-catalogue-glossary-page',
  imports: [RouterLink, BrandMarkComponent, PointerGlowDirective],
  template: `
    <main id="glossary-top" class="page glossary-page">
      <nav class="glossary-topbar" [attr.aria-label]="text('Navegación del glosario', 'Glossary navigation')">
        <a class="back-link glossary-profile-link" [routerLink]="['/profiles', profileId]">
          <span aria-hidden="true">←</span>
          <span>{{ text('Perfil', 'Profile') }}</span>
        </a>
      </nav>

      <header class="page-header glossary-header">
        <div>
          <h1><app-brand-mark /><span>{{ text('Glosario', 'Glossary') }}</span></h1>
          <p class="muted lead">
            {{ text(
              'Descubre el significado de los términos del catálogo. Las definiciones orientan, no sustituyen el consentimiento ni la comunicación.',
              'Discover what the catalogue terms mean. Definitions provide context, not a substitute for consent or communication.'
            ) }}
          </p>
        </div>

        <label class="glossary-search">
          <span>{{ text('Buscar término', 'Search terms') }}</span>
          <span class="glossary-search-field">
            <svg class="glossary-search-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m20 20-4.4-4.4M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z" />
            </svg>
            <input
              type="search"
              [placeholder]="text('Nombre, alias o definición…', 'Name, alias or definition…')"
              [value]="query()"
              (input)="setQuery($event)"
            />
            @if (query()) {
              <button
                class="glossary-search-clear"
                type="button"
                [attr.aria-label]="text('Borrar búsqueda', 'Clear search')"
                (click)="clearQuery()"
              >
                <span aria-hidden="true">×</span>
              </button>
            }
          </span>
        </label>
      </header>

      @if (groups().length > 0) {
        <div class="glossary-controls">
          <span>{{ text('Términos', 'Terms') }}: {{ resultCount() }}</span>
          <button type="button" class="glossary-toggle-all" (click)="toggleAll()">{{ allExpanded() ? text('Cerrar todos', 'Collapse all') : text('Abrir todos', 'Expand all') }}</button>
        </div>
        <div class="glossary-groups">
          @for (group of groups(); track group.category) {
            <section class="glossary-group" appPointerGlow [class.is-open]="isExpanded(group.category)" [attr.aria-labelledby]="'glossary-group-' + group.category">
              <h2 class="glossary-group-heading" [id]="'glossary-group-' + group.category">
                <button type="button" class="glossary-group-toggle" [attr.aria-expanded]="isExpanded(group.category)" [attr.aria-controls]="'glossary-entries-' + group.category" (click)="toggleGroup(group.category)">
                  <span>{{ group.label }}</span>
                  <span class="glossary-group-count">{{ group.entries.length }}</span>
                  <svg class="glossary-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </button>
              </h2>
              <div class="glossary-group-content" [id]="'glossary-entries-' + group.category" [attr.inert]="isExpanded(group.category) ? null : ''" [attr.aria-hidden]="!isExpanded(group.category)">
                <div class="glossary-group-inner">
              <dl class="glossary-entry-list">
                @for (entry of group.entries; track entry.id) {
                  <div class="glossary-entry" [id]="'term-' + entry.id">
                    <dt>{{ entry.title }}</dt>
                    <dd>{{ entry.definition }}</dd>
                  </div>
                }
              </dl>
                </div>
              </div>
            </section>
          }
        </div>
      } @else {
        <section class="panel glossary-empty" role="status">
          <h2>{{ text('Sin resultados', 'No results') }}</h2>
          <p class="muted">{{ text('Prueba con otro término o borra la búsqueda.', 'Try another term or clear the search.') }}</p>
        </section>
      }

      <button
        class="glossary-scroll-top"
        type="button"
        [attr.aria-label]="text('Volver arriba', 'Back to top')"
        [title]="text('Volver arriba', 'Back to top')"
        (click)="scrollToTop()"
      >
        <span aria-hidden="true">↑</span>
      </button>
    </main>
  `,
  styleUrl: './catalogue-glossary-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueGlossaryPageComponent {
  readonly i18n = inject(TranslationService);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  readonly profileId = findRouteParam(this.route, 'id') ?? '';
  readonly query = signal('');
  private readonly expanded = signal<ReadonlySet<FinalCatalogueGlossaryCategory>>(new Set());

  readonly groups = computed<readonly GlossaryGroup[]>(() => {
    const locale = this.i18n.locale();
    const normalizedQuery = normalizeGlossarySearch(this.query(), locale);
    const entries = localizedFinalCatalogueGlossary(locale).filter((entry) => {
      if (!normalizedQuery) return true;
      const haystack = normalizeGlossarySearch([entry.title, entry.definition, ...entry.aliases].join(' '), locale);
      return haystack.includes(normalizedQuery);
    });

    return CATEGORY_ORDER.flatMap((category): GlossaryGroup[] => {
      const matching = entries.filter((entry) => entry.category === category);
      if (matching.length === 0) return [];
      return [{
        category,
        label: CATEGORY_LABELS[category][locale],
        entries: matching,
      }];
    });
  });

  readonly resultCount = computed(() => this.groups().reduce((count, group) => count + group.entries.length, 0));
  readonly allExpanded = computed(() => this.groups().length > 0 && this.groups().every(group => this.isExpanded(group.category)));

  isExpanded(category: FinalCatalogueGlossaryCategory): boolean {
    return this.expanded().has(category);
  }

  toggleGroup(category: FinalCatalogueGlossaryCategory): void {
    this.expanded.update(current => {
      const next = new Set(current);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  toggleAll(): void {
    const categories = this.groups().map(group => group.category);
    this.expanded.set(this.allExpanded() ? new Set() : new Set(categories));
  }

  setQuery(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.expanded.set(value.trim() ? new Set(this.groups().map(group => group.category)) : new Set());
  }

  clearQuery(): void {
    this.query.set('');
    this.expanded.set(new Set());
  }

  scrollToTop(): void {
    const window = this.document.defaultView;
    if (!window) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }

  text(es: string, en: string): string {
    return this.i18n.locale() === 'es' ? es : en;
  }
}
