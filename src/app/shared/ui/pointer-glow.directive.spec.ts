import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PointerGlowDirective } from './pointer-glow.directive';

@Component({
  imports: [PointerGlowDirective],
  template: '<article appPointerGlow></article>',
})
class GlowHostComponent {}

describe('PointerGlowDirective', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function createHost() {
    vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
      matches: query === '(hover: hover) and (pointer: fine)',
    })));
    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 17));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    await TestBed.configureTestingModule({ imports: [GlowHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(GlowHostComponent);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('article') as HTMLElement;
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      left: 100, top: 50, width: 200, height: 100, right: 300, bottom: 150, x: 100, y: 50,
      toJSON: () => ({}),
    });
    const dispatch = (type: string, x: number, y: number) =>
      card.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y }));
    return { card, dispatch };
  }

  it('fades at the last painted location and keeps its color on exit', async () => {
    const { card, dispatch } = await createHost();
    dispatch('pointerenter', 295, 90);
    expect(card.hasAttribute('data-pointer-glow-active')).toBe(true);
    expect(card.style.getPropertyValue('--pointer-x')).toBe('195px');
    expect(card.style.getPropertyValue('--pointer-y')).toBe('40px');
    const before = card.style.cssText;
    dispatch('pointerleave', 301, 90);
    expect(card.hasAttribute('data-pointer-glow-active')).toBe(false);
    expect(card.style.cssText).toBe(before);
  });

  it('cancels a queued frame on exit and re-enters at the new pointer position', async () => {
    const { card, dispatch } = await createHost();
    dispatch('pointerenter', 290, 90);
    dispatch('pointermove', 299, 95);
    const before = card.style.cssText;
    dispatch('pointerleave', 301, 95);
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(17);
    expect(card.style.cssText).toBe(before);
    dispatch('pointerenter', 104, 120);
    expect(card.hasAttribute('data-pointer-glow-active')).toBe(true);
    expect(card.style.getPropertyValue('--pointer-x')).toBe('4px');
    expect(card.style.getPropertyValue('--pointer-y')).toBe('70px');
    dispatch('pointercancel', 104, 120);
    expect(card.hasAttribute('data-pointer-glow-active')).toBe(false);
    expect(card.style.getPropertyValue('--pointer-x')).toBe('4px');
  });
});
