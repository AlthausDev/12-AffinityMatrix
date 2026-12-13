import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';

const root = process.cwd();
const config = JSON.parse(await readFile(resolve(root, 'angular.json'), 'utf8'));
const styles = config.projects['affinity-matrix'].architect.build.options.styles;

async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const result = await Promise.all(entries.map(entry => entry.isDirectory()
    ? files(resolve(dir, entry.name)) : [resolve(dir, entry.name)]));
  return result.flat();
}

test('global CSS has explicit ownership and is loaded exactly once', async () => {
  assert.equal(new Set(styles).size, styles.length);
  const actual = (await files(resolve(root, 'src/styles'))).filter(path => path.endsWith('.css'))
    .map(path => relative(root, path).split(sep).join('/')).sort();
  assert.deepEqual([...styles].sort(), actual);
  assert.equal(styles[0], 'src/styles/base/design-tokens.css');
  assert.equal(styles[1], 'src/styles/base/foundation.css');
  for (const path of styles) assert.ok((await readFile(resolve(root, path), 'utf8')).trim().length > 0, path);
});

test('dashboard base rules precede feature and accessibility overrides', () => {
  const before = (a, b) => assert.ok(styles.indexOf(a) >= 0 && styles.indexOf(a) < styles.indexOf(b), a + ' must precede ' + b);
  before('src/styles/features/dashboard/category-progress-base.css', 'src/styles/features/dashboard/category-details.css');
  before('src/styles/features/dashboard/semantic-map.css', 'src/styles/features/dashboard/semantic-dimension-cards.css');
  before('src/styles/features/dashboard/semantic-dimension-cards.css', 'src/styles/features/dashboard/desktop-layout.css');
  before('src/styles/features/dashboard/desktop-layout.css', 'src/styles/accessibility/profile-readability.css');
  before('src/styles/features/profiles/hub-cards.css', 'src/styles/features/profiles/hub-reordering.css');
  before('src/styles/features/questionnaire/questionnaire.css', 'src/styles/accessibility/content-readability.css');
});

test('accent card defaults and pointer effects have shared owners', async () => {
  const dashboard = await readFile(resolve(root, 'src/styles/features/dashboard/dashboard.css'), 'utf8');
  const cards = await Promise.all(['category-details.css', 'semantic-dimension-cards.css'].map(name =>
    readFile(resolve(root, 'src/styles/features/dashboard', name), 'utf8')));
  for (const token of ['radius', 'border-strength', 'surface-strength', 'surface-start', 'surface-end']) {
    assert.match(dashboard, new RegExp('--dashboard-accent-card-' + token + ':'));
    for (const css of cards) assert.ok(css.includes('var(--dashboard-accent-card-' + token + ')'));
  }
  const effectsPath = 'src/styles/features/dashboard/card-interactions.css';
  const effects = await readFile(resolve(root, effectsPath), 'utf8');
  assert.match(effects, /data-pointer-glow-active/);
  assert.match(effects, /prefers-reduced-motion/);
  assert.match(effects, /forced-colors/);
  assert.ok(styles.indexOf(effectsPath) > styles.indexOf('src/styles/features/dashboard/semantic-dimension-cards.css'));
  assert.ok(styles.indexOf(effectsPath) < styles.indexOf('src/styles/accessibility/visual-preferences.css'));
});

test('dashboard feature styles keep their contiguous cascade order', () => {
  const groups = [
  [
    "src/styles/features/dashboard/completion-caption.css",
    "src/styles/features/dashboard/role-reading.css",
    "src/styles/features/dashboard/role-profile.css",
    "src/styles/features/dashboard/role-spectra.css",
    "src/styles/features/dashboard/role-responsive.css"
  ],
  [
    "src/styles/features/dashboard/category-details.css",
    "src/styles/features/dashboard/subcategory-menu.css",
    "src/styles/features/dashboard/category-responsive.css"
  ]
];
  for (const group of groups) {
    const start = styles.indexOf(group[0]);
    assert.ok(start >= 0);
    assert.deepEqual(styles.slice(start, start + group.length), group);
  }
});

test('questionnaire shell styles are explicitly owned and ordered', async () => {
  const dir = resolve(root, 'src/app/features/questionnaire');
  const source = await readFile(resolve(dir, 'questionnaire-shell.component.ts'), 'utf8');
  const declaration = source.match(/styleUrls:\s*\[([^\]]+)\]/);
  assert.ok(declaration);
  const names = [...declaration[1].matchAll(/'\.\/([^']+\.css)'/g)].map(match => match[1]);
  assert.deepEqual(names, ["questionnaire-shell.css","questionnaire-docks.css","questionnaire-exit-dialog.css","questionnaire-shell-responsive.css","questionnaire-dialog-accessibility.css","questionnaire-progress.css"]);
  const actual = (await readdir(dir)).filter(name => name.endsWith('.css')).sort();
  assert.deepEqual([...names].sort(), actual);
});

test('catalogue cards reuse dashboard gradient and completion palette', async () => {
  const tokens = await readFile(resolve(root, 'src/styles/base/design-tokens.css'), 'utf8');
  const actions = await readFile(resolve(root, 'src/styles/features/dashboard/dashboard-actions.css'), 'utf8');
  const dir = resolve(root, 'src/app/pages/questionnaire-categories');
  const css = await readFile(resolve(dir, 'questionnaire-categories-page.css'), 'utf8');
  const component = await readFile(resolve(dir, 'questionnaire-categories-page.component.ts'), 'utf8');
  assert.match(tokens, /--primary-action-border-gradient:\s*linear-gradient\(135deg,/);
  for (const style of [actions, css]) assert.ok(style.includes('var(--primary-action-border-gradient) border-box'));
  assert.ok(component.includes('[style.color]="completionColor(summary.completionPercentage)"'));
  assert.ok(component.includes('[style.color]="completionColor(totalCompletionPercentage())"'));
  assert.match(component, /import \{ CompletionProgressComponent, completionColor \}/);
  assert.match(css, /data-pointer-glow-active/);
  assert.match(css, /forced-colors: active/);
});
