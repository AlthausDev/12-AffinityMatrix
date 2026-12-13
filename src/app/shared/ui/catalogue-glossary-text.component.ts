import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  input,
  signal,
  computed,
  ViewChild,
  effect,
  untracked,
} from '@angular/core';
import { UiPreferencesService } from '../../core/state/ui-preferences.service';
import { splitFinalCatalogueGlossaryText } from '../../i18n/glossary/complete-glossary';
import { TranslationService } from '../../i18n/translation.service';

interface GlossaryPopupPlacement {
  readonly left: number;
  readonly top: number;
  readonly above: boolean;
  readonly maxHeight: number;
}

let glossaryPopupSequence = 0;
let activeGlossary: CatalogueGlossaryTextComponent | undefined;

@Component({
  selector: 'app-catalogue-glossary-text',
  template: `
    @if (!preferences.showGlossaryHints()) {
      {{ text() }}
    } @else {
      @for (segment of segments(); track $index) {
        @if (segment.termId && shouldLinkTerm(segment.termId)) {
          <button
            type="button"
            class="glossary-term"
            [attr.aria-expanded]="isVisible($index)"
            [attr.aria-describedby]="isVisible($index) ? popupId : null"
            (pointerenter)="showHover($index, segment.definition ?? '', $event)"
            (pointerleave)="clearHover($index)"
            (focus)="showFocus($index, segment.definition ?? '', $event)"
            (blur)="clearFocus($index)"
            (click)="togglePinned($index, segment.definition ?? '', $event)"
            (keydown.escape)="closeOnEscape($event)"
            (pointerdown)="startLongPress($index, segment.definition ?? '', $event)"
            (pointerup)="cancelLongPress()"
            (pointercancel)="cancelLongPress()"
            (pointerleave)="cancelLongPress()"
          >{{ segment.text }}</button>
        } @else {
          {{ segment.text }}
        }
      }

      <span
        #popup
        [id]="popupId"
        class="glossary-popup"
        popover="manual"
        role="tooltip"
        [class.is-above]="placement().above"
        [class.fallback-open]="fallbackOpen()"
        (pointerenter)="enterPopup($event)"
        (pointerleave)="leavePopup()"
        [style.max-height.px]="placement().maxHeight"
        [style.left.px]="placement().left"
        [style.top.px]="placement().top"
      >{{ activeDefinition() }}</span>
    }
  `,
  styles: `
    :host { display: contents; }
    .glossary-term {
      display: inline;
      margin: 0;
      padding: 0;
      border: 0;
      min-block-size: 0;
      min-inline-size: 0;
      background: transparent;
      color: inherit;
      cursor: help;
      font: inherit;
      font-weight: inherit;
      line-height: inherit;
      text-align: inherit;
      text-decoration-line: underline;
      text-decoration-style: dotted;
      text-decoration-color: color-mix(in srgb, var(--neon-cyan) 58%, currentColor);
      text-decoration-thickness: 1px;
      text-underline-offset: 0.16em;
    }
    .glossary-term:hover,
    .glossary-term:focus-visible,
    .glossary-term[aria-expanded='true'] {
      color: color-mix(in srgb, currentColor 78%, var(--neon-cyan));
      text-decoration-color: color-mix(in srgb, var(--neon-cyan) 82%, white);
    }
    .glossary-popup {
      position: fixed;
      inset: auto;
      z-index: 1000;
      display: none;
      width: max-content;
      max-width: min(21rem, calc(100vw - 1rem));
      max-height: min(15rem, calc(100vh - 1rem));
      margin: 0;
      padding: 0.64rem 0.74rem;
      transform: translateX(-50%);
      overflow: auto;
      border: 1px solid color-mix(in srgb, var(--border-strong) 58%, var(--neon-cyan));
      border-radius: 0.58rem;
      background: linear-gradient(var(--surface-elevated), var(--surface-elevated)), #16233d;
      box-shadow: 0 0.7rem 1.8rem rgba(0, 0, 0, 0.42);
      color: var(--text-primary);
      font-size: 0.82rem;
      font-weight: 500;
      line-height: 1.45;
      text-align: left;
      white-space: normal;
    }
    .glossary-popup:popover-open,
    .glossary-popup.fallback-open { display: block; }
    .glossary-popup.is-above { transform: translate(-50%, -100%); }
    @media (max-width: 720px) {
      .glossary-term { cursor: pointer; }
      .glossary-popup {
        max-width: min(19rem, calc(100vw - 0.75rem));
        max-height: min(13rem, calc(100vh - 0.75rem));
        font-size: 0.82rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogueGlossaryTextComponent {
  readonly preferences = inject(UiPreferencesService);
  private readonly i18n = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);
  private longPressTimer: ReturnType<typeof setTimeout> | undefined;
  private leaveTimer: ReturnType<typeof setTimeout> | undefined;
  private longPressTriggered = false;
  private anchor: HTMLElement | null = null;
  private pointerOnTerm = false;
  private pointerOnPopup = false;
  private keyboardFocus = false;
  private pinned = false;
  private readonly closeFromScroll = () => this.close();
  private readonly closeFromOutside = (event: PointerEvent) => {
    const target = event.target;
    if (target instanceof Node && !this.anchor?.contains(target) && !this.popup?.nativeElement.contains(target)) {
      this.close();
    }
  };
  private readonly escapeFromDocument = (event: KeyboardEvent) => {
    if (event.key === 'Escape') this.closeOnEscape(event);
  };

  @ViewChild('popup', { static: false }) private popup?: ElementRef<HTMLElement>;

  readonly popupId = `catalogue-glossary-popup-${++glossaryPopupSequence}`;
  readonly text = input.required<string>();
  /** Raw question title, never DOM text containing a transient definition. */
  readonly questionTitle = input('');
  readonly activeIndex = signal<number | null>(null);
  readonly activeDefinition = signal('');
  readonly fallbackOpen = signal(false);
  readonly placement = signal<GlossaryPopupPlacement>({ left: 0, top: 0, above: true, maxHeight: 240 });
  readonly segments = computed(() => splitFinalCatalogueGlossaryText(this.text(), this.i18n.locale()));

  constructor() {
    effect(() => {
      this.text();
      this.questionTitle();
      this.i18n.locale();
      this.preferences.showGlossaryHints();
      untracked(() => this.close());
    });
    this.destroyRef.onDestroy(() => this.close());
  }

  private readonly titleTermIds = computed(() => new Set(
    splitFinalCatalogueGlossaryText(this.questionTitle(), this.i18n.locale())
      .flatMap(segment => segment.termId ? [segment.termId] : []),
  ));

  shouldLinkTerm(termId: string): boolean {
    return !this.titleTermIds().has(termId);
  }

  isVisible(index: number): boolean {
    return this.activeIndex() === index;
  }

  showHover(index: number, definition: string, event: PointerEvent): void {
    if (event.pointerType === 'touch' || (this.pinned && !this.isVisible(index))) return;
    if (!this.activate(index, definition, event.currentTarget)) return;
    this.pointerOnTerm = true;
    this.cancelLeave();
  }

  clearHover(index: number): void {
    if (!this.isVisible(index)) return;
    this.pointerOnTerm = false;
    this.scheduleLeave();
  }

  showFocus(index: number, definition: string, event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) return;
    if (!this.activate(index, definition, target)) return;
    this.keyboardFocus = true;
    this.cancelLeave();
  }

  clearFocus(index: number): void {
    if (!this.isVisible(index)) return;
    this.keyboardFocus = false;
    this.scheduleLeave();
  }

  enterPopup(event: PointerEvent): void {
    if (event.pointerType === 'touch' || this.activeIndex() === null) return;
    this.pointerOnPopup = true;
    this.cancelLeave();
  }

  leavePopup(): void {
    this.pointerOnPopup = false;
    this.scheduleLeave();
  }

  togglePinned(index: number, definition: string, event: Event): void {
    this.cancelLongPress();
    if (this.longPressTriggered) {
      this.longPressTriggered = false;
      return;
    }
    if (this.isVisible(index) && this.pinned) {
      this.close();
      return;
    }
    if (this.activate(index, definition, event.currentTarget)) this.pinned = true;
  }

  closeOnEscape(event: Event): void {
    if (this.activeIndex() === null) return;
    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  startLongPress(index: number, definition: string, event: PointerEvent): void {
    this.longPressTriggered = false;
    if (event.pointerType !== 'touch') return;
    this.cancelLongPress();
    const target = event.currentTarget;
    this.longPressTimer = setTimeout(() => {
      this.longPressTimer = undefined;
      if (this.activate(index, definition, target)) {
        this.longPressTriggered = true;
        this.pinned = true;
      }
    }, 450);
  }

  cancelLongPress(): void {
    if (this.longPressTimer === undefined) return;
    clearTimeout(this.longPressTimer);
    this.longPressTimer = undefined;
  }

  @HostListener('window:resize')
  @HostListener('window:blur')
  closeOnViewportChange(): void {
    this.close();
  }

  private cancelLeave(): void {
    if (this.leaveTimer === undefined) return;
    clearTimeout(this.leaveTimer);
    this.leaveTimer = undefined;
  }

  private scheduleLeave(): void {
    this.cancelLeave();
    if (this.pinned || this.keyboardFocus || this.pointerOnTerm || this.pointerOnPopup) return;
    // Brief grace period lets the pointer cross the gap to the tooltip for accessibility.
    this.leaveTimer = setTimeout(() => {
      this.leaveTimer = undefined;
      if (!this.pinned && !this.keyboardFocus && !this.pointerOnTerm && !this.pointerOnPopup) this.close();
    }, 120);
  }

  private activate(index: number, definition: string, target: EventTarget | null): boolean {
    const anchor = target instanceof HTMLElement ? target : null;
    const popup = this.popup?.nativeElement;
    if (!anchor || !popup || !definition || !anchor.isConnected) return false;
    if (this.isVisible(index) && this.anchor === anchor) return true;
    this.close();
    activeGlossary?.close();
    activeGlossary = this;
    this.anchor = anchor;
    this.activeIndex.set(index);
    this.activeDefinition.set(definition);
    this.placement.set(positionPopup(anchor));
    const doc = this.host.nativeElement.ownerDocument;
    doc.addEventListener('scroll', this.closeFromScroll, true);
    doc.addEventListener('pointerdown', this.closeFromOutside, true);
    doc.addEventListener('keydown', this.escapeFromDocument);

    const popover = popup as HTMLElement & { showPopover?: () => void };
    if (popover.showPopover) {
      try {
        if (!popup.matches(':popover-open')) popover.showPopover();
        this.fallbackOpen.set(false);
        return true;
      } catch {
        // The fallback works in browsers without a functioning Popover API.
      }
    }
    this.fallbackOpen.set(true);
    return true;
  }

  private close(): void {
    this.cancelLongPress();
    this.cancelLeave();
    this.pointerOnTerm = this.pointerOnPopup = this.keyboardFocus = this.pinned = false;
    this.anchor = null;
    if (activeGlossary === this) activeGlossary = undefined;
    const doc = this.host.nativeElement.ownerDocument;
    doc.removeEventListener('scroll', this.closeFromScroll, true);
    doc.removeEventListener('pointerdown', this.closeFromOutside, true);
    doc.removeEventListener('keydown', this.escapeFromDocument);
    const popup = this.popup?.nativeElement;
    if (popup) {
      const popover = popup as HTMLElement & { hidePopover?: () => void };
      try {
        if (popover.hidePopover && popup.matches(':popover-open')) popover.hidePopover();
      } catch {
        // The fallback class is cleared regardless of native popover support.
      }
    }
    this.activeIndex.set(null);
    this.activeDefinition.set('');
    this.fallbackOpen.set(false);
  }
}

function positionPopup(anchor: HTMLElement): GlossaryPopupPlacement {
  const rect = anchor.getBoundingClientRect();
  const viewportWidth = typeof window === 'undefined' ? 1024 : window.innerWidth;
  const viewportHeight = typeof window === 'undefined' ? 768 : window.innerHeight;
  const popupWidth = Math.min(336, Math.max(160, viewportWidth - 16));
  const half = popupWidth / 2;
  const margin = 8;
  const center = rect.left + rect.width / 2;
  const left = Math.min(viewportWidth - half - margin, Math.max(half + margin, center));
  const spaceAbove = rect.top - 2 * margin;
  const spaceBelow = viewportHeight - rect.bottom - 2 * margin;
  const above = spaceAbove >= 240 || spaceAbove > spaceBelow;
  const top = above ? Math.max(margin, rect.top - margin) : Math.min(viewportHeight - margin, rect.bottom + margin);
  const maxHeight = Math.max(32, Math.min(240, above ? spaceAbove : spaceBelow));
  return { left, top, above, maxHeight };
}
