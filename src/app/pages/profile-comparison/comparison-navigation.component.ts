import { DOCUMENT } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, signal } from '@angular/core';
import { TranslationService } from '../../i18n/translation.service';
import { activeComparisonSection } from './comparison-scroll-state';

@Component({
  selector:'app-comparison-navigation',
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    <nav class="section-index" [attr.aria-label]="i18n.t('comparison.nav.title')">
      <strong>{{ i18n.t('comparison.nav.title') }}</strong>
      @for (item of items; track item.id) {
        @if (item.id !== 'comparison-ideas' || hasIdeas()) {
          <button type="button" [class.active]="activeId() === item.id" [attr.aria-current]="activeId() === item.id ? 'location' : null"
            [attr.data-section]="item.id" (click)="go(item.id)"><i aria-hidden="true"></i>{{ i18n.t(item.key) }}</button>
        }
      }
    </nav>
    <nav class="scroll-controls" [attr.aria-label]="i18n.t('questionnaire.scroll.aria')">
      <button type="button" [disabled]="atTop()" [attr.aria-label]="i18n.t('questionnaire.scroll.top')" [attr.title]="i18n.t('questionnaire.scroll.top')" (click)="scrollToEdge(false)">↑</button>
      <button type="button" [disabled]="atBottom()" [attr.aria-label]="i18n.t('questionnaire.scroll.bottom')" [attr.title]="i18n.t('questionnaire.scroll.bottom')" (click)="scrollToEdge(true)">↓</button>
    </nav>
  `,
  styles:`
    :host{display:block;position:sticky;top:.4rem;z-index:15;margin:1rem 0}
    .section-index{display:flex;align-items:center;gap:.35rem;padding:.5rem;border:1px solid #645b85;border-radius:.7rem;background:#1a2338f5;box-shadow:0 .4rem 1rem #0003;overflow-x:auto;scrollbar-width:thin}
    .section-index strong{display:none}
    .section-index button{position:relative;display:flex;align-items:center;gap:.45rem;white-space:nowrap;flex:none;border:1px solid transparent;border-radius:.35rem;background:transparent;color:var(--text-secondary);font:inherit;font-size:.78rem;text-align:left;padding:.45rem .55rem;cursor:pointer;transition:background .18s,color .18s,border-color .18s,box-shadow .18s}
    .section-index button i{width:.36rem;height:.36rem;flex:none;border-radius:50%;background:#8679a7}
    .section-index button:hover,.section-index button:focus-visible{color:var(--text-primary);background:#394366;outline-offset:1px}
    .section-index button.active{color:#e1d4ff;border-color:#9673c7;background:linear-gradient(110deg,#3b3266,#25364d);box-shadow:inset 2px 0 #ba9aff,0 0 .65rem #ba9aff22}
    .section-index button.active i{background:#e2c6ff;box-shadow:0 0 .5rem #ba9aff}
    .scroll-controls{position:fixed;right:clamp(.65rem,1.8vw,2rem);bottom:calc(1.05rem + env(safe-area-inset-bottom,0px));z-index:16;display:grid;gap:.45rem}
    .scroll-controls button{display:grid;width:2.8rem;aspect-ratio:1;place-items:center;border:1px solid color-mix(in srgb,var(--neon-cyan) 24%,var(--border-subtle));border-radius:.6rem;clip-path:polygon(15% 0,85% 0,100% 15%,100% 85%,85% 100%,15% 100%,0 85%,0 15%);background:linear-gradient(145deg,rgba(18,42,81,.94),rgba(48,29,79,.94));color:var(--text-primary);font-size:1.15rem;font-weight:800;cursor:pointer;transition:transform .18s,border-color .18s,background .18s,opacity .18s;backdrop-filter:blur(12px)}
    .scroll-controls button:not(:disabled):hover,.scroll-controls button:focus-visible{border-color:#ba9aff;background:#3a3563;transform:translateY(-1px)}
    .scroll-controls button:focus-visible{outline:2px solid #ba9aff;outline-offset:-4px}
    .scroll-controls button:disabled{opacity:.35;cursor:default}
    @media(min-width:80rem){:host{position:fixed;top:7rem;left:max(1rem,calc(50% - 46.5rem));width:11.5rem;margin:0}.section-index{display:grid;gap:.2rem;max-height:calc(100dvh - 8rem);overflow:auto;padding:.75rem}.section-index strong{display:block;color:#ba9aff;font-size:.85rem;padding:.3rem .5rem}.section-index button{white-space:normal}}
    @media(max-width:899px){:host{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.35rem}.section-index{min-width:0}.scroll-controls{position:static;display:flex;gap:.3rem}.scroll-controls button{width:2.15rem;font-size:1rem}}
    @media(prefers-reduced-motion:reduce){.section-index button,.scroll-controls button{transition:none}.scroll-controls button:not(:disabled):hover{transform:none}}
    @media(forced-colors:active){.section-index button.active{border:2px solid Highlight;color:Highlight}.scroll-controls button{border:1px solid ButtonText;clip-path:none}}
  `,
})
export class ComparisonNavigationComponent {
  readonly hasIdeas = input(false);
  readonly i18n = inject(TranslationService);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  readonly activeId = signal('comparison-profiles');
  readonly atTop = signal(true);
  readonly atBottom = signal(false);
  readonly items = [
    {id:'comparison-profiles',key:'comparison.nav.profiles'},
    {id:'comparison-global',key:'comparison.nav.quick'},
    {id:'comparison-graphs',key:'comparison.nav.graphs'},
    {id:'comparison-affinities',key:'comparison.nav.affinities'},
    {id:'comparison-themes',key:'comparison.nav.themes'},
    {id:'comparison-ideas',key:'comparison.nav.ideas'},
    {id:'comparison-discoveries',key:'comparison.nav.discoveries'},
    {id:'comparison-categories',key:'comparison.nav.categories'},
    {id:'comparison-differences',key:'comparison.nav.differences'},
    {id:'comparison-method',key:'comparison.nav.method'},
  ] as const;

  constructor() {
    afterNextRender(() => this.observe());
  }

  private observe():void {
    const window = this.document.defaultView;
    if (!window) return;
    let frame: number | undefined;
    const schedule = () => {
      if (frame !== undefined) return;
      frame = window.requestAnimationFrame(() => { frame = undefined; this.updatePosition(); });
    };
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule,{passive:true});
    const page = this.host.nativeElement.closest('main');
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule);
    if (page) observer?.observe(page);
    this.document.addEventListener('toggle',schedule,true);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      this.document.removeEventListener('toggle',schedule,true);
      observer?.disconnect();
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    });
    this.updatePosition();
  }

  private readingLine():number {
    const window = this.document.defaultView;
    return window?.matchMedia('(min-width:80rem)').matches ? 96
      : Math.max(96, this.host.nativeElement.getBoundingClientRect().height + 20);
  }

  private updatePosition():void {
    const window = this.document.defaultView;
    const root = this.document.scrollingElement;
    if (!window || !root) return;
    const top = root.scrollTop <= 4;
    const end = root.scrollHeight - root.clientHeight - root.scrollTop <= 4;
    this.atTop.set(top);
    this.atBottom.set(end);
    const sections = this.items.flatMap(item => {
      const element = this.document.getElementById(item.id);
      return element ? [{id:item.id,top:element.getBoundingClientRect().top}] : [];
    });
    const next = activeComparisonSection(sections,this.readingLine()+2,end && !top);
    if (next === this.activeId()) return;
    this.activeId.set(next);
    const index = this.host.nativeElement.querySelector<HTMLElement>('.section-index');
    const button = index?.querySelector<HTMLElement>('[data-section="' + next + '"]');
    if (!index || !button) return;
    const item = button.getBoundingClientRect(), viewport = index.getBoundingClientRect();
    if (index.scrollWidth > index.clientWidth && (item.left < viewport.left || item.right > viewport.right)) {
      index.scrollTo({left:index.scrollLeft + item.left - viewport.left - (viewport.width-item.width)/2,behavior:'auto'});
    }
    if (index.scrollHeight > index.clientHeight && (item.top < viewport.top || item.bottom > viewport.bottom)) {
      index.scrollTo({top:index.scrollTop + item.top - viewport.top - (viewport.height-item.height)/2,behavior:'auto'});
    }
  }

  private behavior():ScrollBehavior {
    return this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  }

  go(id:string):void {
    const target=this.document.getElementById(id);
    if(!target)return;
    target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
    target.style.scrollMarginTop=this.readingLine() + 'px';
    target.scrollIntoView({behavior:this.behavior(),block:'start'});
  }

  scrollToEdge(bottom:boolean):void {
    const root=this.document.scrollingElement;
    if (!root) return;
    this.document.defaultView?.scrollTo({top:bottom ? root.scrollHeight : 0,behavior:this.behavior()});
  }
}
