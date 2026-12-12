/** Resolve the currently operable page, including a questionnaire over a dashboard. */
export function activePageMain(document: Document): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>('main')]
    .filter((main) => !main.closest('[inert], [hidden], [aria-hidden="true"]'))
    .at(-1);
}

export function routePath(url: string): string {
  return url.split(/[?#]/u)[0] ?? url;
}

/** Restore the action that opened a subpage when returning to its parent. */
export function returnLink(main: HTMLElement, previous: string, current: string): HTMLAnchorElement | undefined {
  const parent = routePath(current).replace(/\/$/u, '');
  const child = routePath(previous);
  if (!child.startsWith(parent + '/') || child === parent) return undefined;
  const links = [...main.querySelectorAll<HTMLAnchorElement>('a[href]')];
  const exact = links.find((link) => routePath(link.getAttribute('href') ?? '') === child);
  if (exact) return exact;
  const firstChild = child.slice(parent.length + 1).split('/')[0];
  return links.find((link) => routePath(link.getAttribute('href') ?? '') === parent + '/' + firstChild);
}

export function focusPageElement(target: HTMLElement): void {
  if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
    target.tabIndex = -1;
    target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
  }
  target.focus({ preventScroll: true });
}
