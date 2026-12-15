import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type UiIconName='share'|'link'|'copy'|'download'|'document'|'compare'|'shield'|'code'|'folder'|'check'|'printer';

@Component({
  selector:'app-ui-icon',
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      @switch (name()) {
        @case ('share') { <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/> }
        @case ('link') { <path d="M10 13.5a4 4 0 0 0 5.7.3l3.5-3.5a4 4 0 0 0-5.7-5.7l-2 2M14 10.5a4 4 0 0 0-5.7-.3l-3.5 3.5a4 4 0 0 0 5.7 5.7l2-2"/> }
        @case ('copy') { <rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/> }
        @case ('download') { <path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/> }
        @case ('document') { <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8m-8 4h6"/> }
        @case ('compare') { <path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/> }
        @case ('shield') { <path d="M12 22c5-2.5 8-6 8-11V5l-8-3-8 3v6c0 5 3 8.5 8 11Z"/><path d="m9 12 2 2 4-4"/> }
        @case ('code') { <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/> }
        @case ('folder') { <path d="M3 7V5a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M3 10h18"/> }
        @case ('printer') { <path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6zM17 12h1"/> }
        @case ('check') { <path d="m5 12 4 4L19 6"/> }
      }
    </svg>
  `,
  styles:`:host{display:inline-flex;flex:none;align-items:center;justify-content:center;line-height:1;vertical-align:middle}svg{width:1.2em;height:1.2em;display:block}`,
})
export class UiIconComponent {readonly name=input.required<UiIconName>();}
