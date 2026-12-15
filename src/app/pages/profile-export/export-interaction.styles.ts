/** Shared export interaction treatment: keyboard focus, hover, press and real outcomes.
 * No cursor animation or motion when the OS requests reduced motion. */
export const EXPORT_INTERACTION_STYLES=`
.export-interactive{transition:transform .14s ease,box-shadow .2s ease,border-color .2s ease,background .2s ease,filter .2s ease;cursor:pointer}
@media(hover:hover){
  .export-interactive:not(:disabled):hover{transform:translateY(-1px);border-color:#c5a5ff;box-shadow:0 0 0 1px #b69af655,0 0 18px #a785f044;filter:brightness(1.09)}
}
.export-interactive:not(:disabled):active{transform:translateY(1px) scale(.98);box-shadow:inset 0 2px 6px #0005;filter:brightness(.93)}
.export-interactive:focus-visible{outline:2px solid #c5a5ff;outline-offset:3px}
.export-interactive:disabled{cursor:default}
.export-interactive[data-feedback="pending"]{cursor:progress;opacity:.76}
.export-interactive[data-feedback="success"]{background:linear-gradient(135deg,#303653,#46335f);border-color:#c5a5ff;color:#eee5ff;box-shadow:0 0 13px #b69af644}
.export-interactive[data-feedback="error"]{background:#45283b;border-color:#ee9fc4;color:#ffd2e6}
@media(prefers-reduced-motion:reduce){.export-interactive{transition:none}.export-interactive:not(:disabled):hover,.export-interactive:not(:disabled):active{transform:none}}
`;
