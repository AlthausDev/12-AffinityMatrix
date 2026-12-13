import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';

type Rgb = readonly [number, number, number];

@Directive({
  selector: '[appPointerGlow]',
})
export class PointerGlowDirective {
  private static readonly NEON_CYAN: Rgb = [54, 186, 255];
  private static readonly NEON_VIOLET: Rgb = [140, 92, 255];
  private static readonly NEON_MAGENTA: Rgb = [230, 80, 197];

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  private animationFrameId: number | null = null;
  private pointerX = 0;
  private pointerY = 0;

  constructor() {
    const window = this.document.defaultView;
    if (!window) return;

    this.zone.runOutsideAngular(() => {
      const hoverPointer = typeof window.matchMedia === 'function'
        ? window.matchMedia('(hover: hover) and (pointer: fine)')
        : null;

      const reducedMotion = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

      const canTrack = (event: PointerEvent): boolean =>
        !!hoverPointer?.matches && !reducedMotion?.matches && event.pointerType !== 'touch'
        && this.document.documentElement.dataset['visualEffects'] !== 'reduced';

      const cancelPendingFrame = (): void => {
        if (this.animationFrameId === null) return;
        window.cancelAnimationFrame(this.animationFrameId);
        this.animationFrameId = null;
      };

      const handlePointerLeave = (): void => {
        cancelPendingFrame();
        // Keep the last painted coordinates and color throughout the opacity fade.
        // Resetting the variables here would jump the halo back to its default position.
        this.element.removeAttribute('data-pointer-glow-active');
      };

      const handlePointerEnter = (event: PointerEvent): void => {
        if (!canTrack(event)) return;
        cancelPendingFrame();
        this.pointerX = event.clientX;
        this.pointerY = event.clientY;
        // Re-entry starts at the new pointer position, not at the previous exit.
        this.applyLighting();
        this.element.setAttribute('data-pointer-glow-active', '');
      };

      const handlePointerMove = (event: PointerEvent): void => {
        if (!canTrack(event)) {
          handlePointerLeave();
          return;
        }
        if (!this.element.hasAttribute('data-pointer-glow-active')) {
          handlePointerEnter(event);
          return;
        }
        this.pointerX = event.clientX;
        this.pointerY = event.clientY;
        if (this.animationFrameId !== null) return;

        this.animationFrameId = window.requestAnimationFrame(() => {
          this.animationFrameId = null;
          this.applyLighting();
        });
      };

      this.element.addEventListener('pointerenter', handlePointerEnter, { passive: true });
      this.element.addEventListener('pointermove', handlePointerMove, { passive: true });
      this.element.addEventListener('pointerleave', handlePointerLeave, { passive: true });
      this.element.addEventListener('pointercancel', handlePointerLeave, { passive: true });

      this.destroyRef.onDestroy(() => {
        cancelPendingFrame();
        this.element.removeEventListener('pointerenter', handlePointerEnter);
        this.element.removeEventListener('pointermove', handlePointerMove);
        this.element.removeEventListener('pointerleave', handlePointerLeave);
        this.element.removeEventListener('pointercancel', handlePointerLeave);
      });
    });
  }

  private applyLighting(): void {
    const rect = this.element.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = Math.min(rect.width, Math.max(0, this.pointerX - rect.left));
    const y = Math.min(rect.height, Math.max(0, this.pointerY - rect.top));
    const color = this.neonColorAt(x / rect.width);

    this.element.style.setProperty('--pointer-x', `${x}px`);
    this.element.style.setProperty('--pointer-y', `${y}px`);
    this.element.style.setProperty('--pointer-r', `${color[0]}`);
    this.element.style.setProperty('--pointer-g', `${color[1]}`);
    this.element.style.setProperty('--pointer-b', `${color[2]}`);
  }

  private neonColorAt(position: number): Rgb {
    const normalized = Math.min(1, Math.max(0, position));
    if (normalized <= 0.5) {
      return this.mixColor(PointerGlowDirective.NEON_CYAN, PointerGlowDirective.NEON_VIOLET, normalized * 2);
    }
    return this.mixColor(PointerGlowDirective.NEON_VIOLET, PointerGlowDirective.NEON_MAGENTA, (normalized - 0.5) * 2);
  }

  private mixColor(from: Rgb, to: Rgb, amount: number): Rgb {
    return [
      Math.round(from[0] + (to[0] - from[0]) * amount),
      Math.round(from[1] + (to[1] - from[1]) * amount),
      Math.round(from[2] + (to[2] - from[2]) * amount),
    ];
  }
}
