import { activePageMain, focusPageElement, returnLink, routePath } from './page-focus';

describe('page focus', () => {
  let root: HTMLElement;
  beforeEach(() => {
    root = document.createElement('div');
    document.body.append(root);
  });
  afterEach(() => root.remove());

  it('skips the inert background and selects the foreground page', () => {
    root.innerHTML = '<main inert>Background</main><main id="foreground">Questionnaire</main>';
    expect(activePageMain(document)?.id).toBe('foreground');
    root.querySelector('#foreground')?.setAttribute('inert', '');
    expect(activePageMain(document)).toBeUndefined();
  });

  it('restores a matching parent action on return, ignoring query parameters', () => {
    root.innerHTML = '<main><a href="/profiles/a/questionnaire">Open</a><a href="/profiles/a/edit">Edit</a></main>';
    const main = root.querySelector('main')!;
    expect(returnLink(main, '/profiles/a/questionnaire/category?filtered=1', '/profiles/a')?.textContent).toBe('Open');
    expect(returnLink(main, '/profiles/a/edit', '/profiles/a')?.textContent).toBe('Edit');
    expect(returnLink(main, '/profiles/b/edit', '/profiles/a')).toBeUndefined();
    expect(routePath('/profiles/a?x=1#heading')).toBe('/profiles/a');
  });

  it('focuses a heading without adding it to the tab sequence', () => {
    root.innerHTML = '<h1>Title</h1><button>Next</button>';
    const heading = root.querySelector('h1')!;
    focusPageElement(heading);
    expect(document.activeElement).toBe(heading);
    expect(heading.tabIndex).toBe(-1);
    root.querySelector('button')!.focus();
    expect(heading.hasAttribute('tabindex')).toBe(false);
  });
});
