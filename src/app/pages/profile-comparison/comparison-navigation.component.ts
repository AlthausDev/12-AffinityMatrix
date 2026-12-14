import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslationService } from '../../i18n/translation.service';

@Component({
  selector:'app-comparison-navigation',
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    <nav [attr.aria-label]="i18n.t('comparison.nav.title')">
      <strong>{{ i18n.t('comparison.nav.title') }}</strong>
      @for (item of items; track item.id) {
        @if (item.id !== 'comparison-ideas' || hasIdeas()) {
          <button type="button" (click)="go(item.id)"><i aria-hidden="true"></i>{{ i18n.t(item.key) }}</button>
        }
      }
    </nav>
  `,
  styles:`
    :host{display:block;position:sticky;top:.4rem;z-index:15;margin:1rem 0}
    nav{display:flex;align-items:center;gap:.35rem;padding:.5rem;border:1px solid #645b85;border-radius:.7rem;background:#1a2338f5;box-shadow:0 .4rem 1rem #0003;overflow-x:auto;scrollbar-width:thin}
    nav strong{display:none}
    button{display:flex;align-items:center;gap:.45rem;white-space:nowrap;flex:none;border:0;border-radius:.35rem;background:transparent;color:var(--text-secondary);font:inherit;font-size:.78rem;text-align:left;padding:.45rem .55rem;cursor:pointer}
    button i{width:.36rem;height:.36rem;flex:none;border-radius:50%;background:#ba9aff;box-shadow:0 0 .35rem #ba9aff}
    button:hover,button:focus-visible{color:var(--text-primary);background:#394366;outline-offset:1px}
    @media(min-width:80rem){:host{position:fixed;top:7rem;left:max(1rem,calc(50% - 46.5rem));width:11.5rem;margin:0}nav{display:grid;gap:.2rem;max-height:calc(100dvh - 8rem);overflow:auto;padding:.75rem}nav strong{display:block;color:#ba9aff;font-size:.85rem;padding:.3rem .5rem}button{white-space:normal}}
  `,
})
export class ComparisonNavigationComponent {
  readonly hasIdeas = input(false);
  readonly i18n = inject(TranslationService);
  private readonly document = inject(DOCUMENT);
  readonly items = [
    {id:'comparison-profiles',key:'comparison.nav.profiles'},
    {id:'comparison-quick',key:'comparison.nav.quick'},
    {id:'comparison-global',key:'comparison.nav.global'},
    {id:'comparison-themes',key:'comparison.nav.themes'},
    {id:'comparison-ideas',key:'comparison.nav.ideas'},
    {id:'comparison-discoveries',key:'comparison.nav.discoveries'},
    {id:'comparison-affinities',key:'comparison.nav.affinities'},
    {id:'comparison-graphs',key:'comparison.nav.graphs'},
    {id:'comparison-categories',key:'comparison.nav.categories'},
    {id:'comparison-differences',key:'comparison.nav.differences'},
  ] as const;
  go(id:string):void {
    const target=this.document.getElementById(id);
    if(!target)return;
    target.setAttribute('tabindex','-1');
    target.focus({preventScroll:true});
    target.style.scrollMarginTop='6rem';
    const reduced=this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
  }
}
