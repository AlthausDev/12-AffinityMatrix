import { DOCUMENT } from '@angular/common';
import { AfterViewInit, Directive, ElementRef, HostListener, OnDestroy, inject } from '@angular/core';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

@Directive({
  selector: '[appModalFocusTrap]',
  standalone: true,
})
export class ModalFocusTrapDirective implements AfterViewInit, OnDestroy {
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly previouslyFocused = this.document.activeElement instanceof HTMLElement
    ? this.document.activeElement
    : null;

  ngAfterViewInit(): void {
    queueMicrotask(() => {
      if (this.host.nativeElement.isConnected) this.focusInitialElement();
    });
  }

  ngOnDestroy(): void {
    const target = this.previouslyFocused;
    if (target?.isConnected) queueMicrotask(() => {
      if (target.isConnected && !target.closest('[inert], [hidden], [aria-hidden="true"]')) {
        target.focus({ preventScroll: true });
      }
    });
  }

  @HostListener('keydown', ['$event'])
  trapTab(event: KeyboardEvent): void {
    if (event.key !== 'Tab' || this.host.nativeElement.hasAttribute('inert')) return;
    const focusable = this.focusableElements();
    if (focusable.length === 0) {
      event.preventDefault();
      this.host.nativeElement.focus({ preventScroll: true });
      return;
    }

    const active = this.document.activeElement;
    const first = focusable[0];
    const last = focusable.at(-1)!;

    if (event.shiftKey && (active === first || !this.host.nativeElement.contains(active))) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && (active === last || !this.host.nativeElement.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  private focusInitialElement(): void {
    const host = this.host.nativeElement;
    const focusable = this.focusableElements();
    const autofocus = focusable.find((element) => element.hasAttribute('autofocus'));
    if (!autofocus && host.contains(this.document.activeElement)) return;
    const target = autofocus ?? focusable[0] ?? host;
    if (target === host && !host.hasAttribute('tabindex')) host.tabIndex = -1;
    target.focus({ preventScroll: true });
  }

  private focusableElements(): HTMLElement[] {
    return [...this.host.nativeElement.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)]
      .filter((element) => element.tabIndex >= 0
        && !element.matches(':disabled')
        && !element.closest('[inert], [hidden], [aria-hidden="true"]')
        && !element.closest('details:not([open]) :not(summary)')
        && element.getClientRects().length > 0
        && this.document.defaultView?.getComputedStyle(element).visibility !== 'hidden');
  }
}
