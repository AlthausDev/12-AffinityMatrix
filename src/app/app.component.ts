import { DOCUMENT } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, inject, Injector, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { UiPreferencesService } from './core/state/ui-preferences.service';
import { LanguageSwitcherComponent } from './i18n/components/language-switcher.component';
import { TranslationService } from './i18n/translation.service';
import { activePageMain, focusPageElement, returnLink, routePath } from './shared/navigation/page-focus';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LanguageSwitcherComponent],
  template: `
    <a class="skip-link" href="#main-content" (click)="skipToMain($event)">{{ i18n.t('a11y.skipToMain') }}</a>
    <app-language-switcher [attr.inert]="questionnaireOpen() ? '' : null" />
    <router-outlet />
    <p class="route-announcer" aria-live="polite" aria-atomic="true">{{ routeAnnouncement() }}</p>
  `,
  styles: `
    .skip-link {
      position: fixed;
      z-index: 2000;
      top: 0.55rem;
      left: 0.55rem;
      padding: 0.6rem 0.8rem;
      transform: translateY(calc(-100% - 1rem));
      border: 2px solid var(--focus-ring);
      border-radius: 0.5rem;
      background: var(--surface-elevated);
      color: var(--text-primary);
      font-weight: 750;
      text-decoration: none;
      transition: transform 120ms ease;
    }
    .skip-link:focus { transform: translateY(0); }
    .route-announcer {
      position: fixed;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0 0 0 0);
      clip-path: inset(50%);
      border: 0;
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: reduce) {
      .skip-link { transition: none; }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly i18n = inject(TranslationService);
  readonly routeAnnouncement = signal('');
  readonly questionnaireOpen = signal(false);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private previousUrl: string | null = null;
  private readonly uiPreferences = inject(UiPreferencesService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    this.uiPreferences.initialize();
    this.installMobileScrollRecovery();
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(),
    ).subscribe((event) => this.onNavigation(event.urlAfterRedirects));
  }

  skipToMain(event: Event): void {
    event.preventDefault();
    const main = activePageMain(this.document);
    if (!main) return;

    focusPageElement(main);
    main.scrollIntoView({ block: 'start', behavior: this.reducedMotion() ? 'auto' : 'smooth' });
  }

  private onNavigation(url: string): void {
    const previous = this.previousUrl;
    this.previousUrl = url;
    this.questionnaireOpen.set(routePath(url).split('/').includes('questionnaire'));
    if (previous !== null && routePath(previous) === routePath(url)) return;

    afterNextRender(() => {
      if (this.previousUrl !== url) return;
      const main = activePageMain(this.document);
      const heading = main?.querySelector<HTMLElement>('h1');
      this.routeAnnouncement.set(heading?.textContent?.trim() || this.document.title);

      if (previous !== null && main) {
        const target = returnLink(main, previous, url) ?? heading ?? main;
        focusPageElement(target);
      }
    }, { injector: this.injector });
  }

  private installMobileScrollRecovery(): void {
    const window = this.document.defaultView;
    if (!window?.matchMedia?.('(max-width: 760px)').matches) return;

    const storageKey = `desiresync-scroll:${window.location.pathname}${window.location.search}`;
    const savePosition = (): void => {
      try {
        window.sessionStorage.setItem(storageKey, String(Math.round(window.scrollY)));
      } catch {
        // Storage can be unavailable in hardened/private browser contexts; scrolling still works.
      }
    };

    this.document.addEventListener('visibilitychange', () => {
      if (this.document.visibilityState === 'hidden') savePosition();
    }, { passive: true });
    window.addEventListener('pagehide', savePosition, { passive: true });

    let savedPosition = 0;
    try {
      savedPosition = Number(window.sessionStorage.getItem(storageKey) ?? 0);
    } catch {
      return;
    }
    if (!Number.isFinite(savedPosition) || savedPosition <= 0) return;

    // A discarded Android tab recreates the Angular tree asynchronously. Retry once after the
    // dashboard has had time to recover its real height instead of restoring against a short shell.
    window.setTimeout(() => window.scrollTo({ top: savedPosition, behavior: 'auto' }), 180);
    window.setTimeout(() => window.scrollTo({ top: savedPosition, behavior: 'auto' }), 650);
  }

  private reducedMotion(): boolean {
    return this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }
}
