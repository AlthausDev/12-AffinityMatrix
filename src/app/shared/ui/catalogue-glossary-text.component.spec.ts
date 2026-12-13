import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { CatalogueGlossaryTextComponent } from './catalogue-glossary-text.component';
import { UiPreferencesService } from '../../core/state/ui-preferences.service';
import { TranslationService } from '../../i18n/translation.service';

describe('CatalogueGlossaryTextComponent', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  async function setup() {
    const hints = signal(true);
    await TestBed.configureTestingModule({
      imports: [CatalogueGlossaryTextComponent],
      providers: [
        { provide: UiPreferencesService, useValue: { showGlossaryHints: hints } },
        { provide: TranslationService, useValue: { locale: signal('es') } },
      ],
    }).compileComponents();
    const create = (text = 'Roleplay y consentimiento', title = '') => {
      const fixture = TestBed.createComponent(CatalogueGlossaryTextComponent);
      fixture.componentRef.setInput('text', text);
      fixture.componentRef.setInput('questionTitle', title);
      fixture.detectChanges();
      return fixture;
    };
    return { create, hints };
  }

  function pointer(element: HTMLElement, type: string, pointerType = 'mouse') {
    const event = new MouseEvent(type, { bubbles: false });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    element.dispatchEvent(event);
  }

  it('keeps dotted terms mounted and dismisses a hover on leaving', async () => {
    const { create } = await setup();
    const fixture = create();
    const term = fixture.nativeElement.querySelector('.glossary-term') as HTMLElement;
    vi.useFakeTimers();
    pointer(term, 'pointerenter');
    fixture.detectChanges();
    expect(term.getAttribute('aria-expanded')).toBe('true');
    pointer(term, 'pointerleave');
    vi.advanceTimersByTime(150);
    fixture.detectChanges();
    expect(term.getAttribute('aria-expanded')).toBe('false');
    expect(fixture.nativeElement.querySelector('.glossary-term')).toBe(term);
    expect(fixture.componentInstance.activeDefinition()).toBe('');
  });

  it('allows crossing to the tooltip and closes after leaving both', async () => {
    const { create } = await setup();
    const fixture = create();
    const term = fixture.nativeElement.querySelector('.glossary-term') as HTMLElement;
    const popup = fixture.nativeElement.querySelector('.glossary-popup') as HTMLElement;
    vi.useFakeTimers();
    pointer(term, 'pointerenter');
    pointer(term, 'pointerleave');
    pointer(popup, 'pointerenter');
    vi.advanceTimersByTime(150);
    expect(fixture.componentInstance.activeIndex()).not.toBeNull();
    pointer(popup, 'pointerleave');
    vi.advanceTimersByTime(150);
    expect(fixture.componentInstance.activeIndex()).toBeNull();
  });

  it('resets the previous owner, closes on nested scroll and clears pinned state outside', async () => {
    const { create } = await setup();
    const first = create();
    const second = create('Consentimiento');
    const term = first.nativeElement.querySelector('.glossary-term') as HTMLElement;
    const other = second.nativeElement.querySelector('.glossary-term') as HTMLElement;
    pointer(term, 'pointerenter');
    pointer(other, 'pointerenter');
    expect(first.componentInstance.activeIndex()).toBeNull();
    expect(second.componentInstance.activeIndex()).not.toBeNull();
    other.dispatchEvent(new Event('scroll'));
    expect(second.componentInstance.activeIndex()).toBeNull();
    other.click();
    expect(second.componentInstance.activeIndex()).not.toBeNull();
    pointer(document.body, 'pointerdown');
    expect(second.componentInstance.activeIndex()).toBeNull();
  });

  it('deduplicates only raw title terms and resets when the text changes', async () => {
    const { create } = await setup();
    const fixture = create('Roleplay y consentimiento', 'Roleplay de desconocidos');
    const terms = fixture.nativeElement.querySelectorAll('.glossary-term');
    expect(terms.length).toBe(1);
    expect(terms[0].textContent).toBe('consentimiento');
    pointer(terms[0], 'pointerenter');
    expect(fixture.componentInstance.activeIndex()).not.toBeNull();
    fixture.componentRef.setInput('text', 'Límites');
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBeNull();
  });

  it('deduplicates glossary concepts rather than arbitrary substrings', async () => {
    const { create } = await setup();
    const fixture = create('Roleplay, clítoris y protocolo', 'Juego de rol y estimulación clitoriana protocolaria');
    const terms = [...fixture.nativeElement.querySelectorAll('.glossary-term')] as HTMLElement[];
    expect(terms.map(term => term.textContent)).toEqual(['protocolo']);
  });
});
