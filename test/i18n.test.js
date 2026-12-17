// Every word the app shows must have an Arabic translation with the same {placeholders}.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'app');
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const { I18N } = require('../app/i18n.js');
const unq = s => s.replace(/\\'/g, "'");
const lits = src => [...src.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(m => unq(m[1]));

function usedKeys() {
  const app = read('app.js'), tour = read('tour.js'), html = read('index.html'), ai = read('ai.js');
  const keys = new Set();
  for (const src of [app, tour]) for (const m of src.matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g)) keys.add(unq(m[1]));
  for (const m of app.matchAll(/th\(\[([^\]]*)\]\)/g)) lits(m[1]).forEach(k => keys.add(k.replace(/^#/, '')));
  for (const n of ['SIGHT_TYPES', 'REPORTERS', 'ROLES', 'TASKS', 'RESULTS']) lits(app.match(new RegExp('var ' + n + ' = \\[([^\\]]*)\\]'))[1]).forEach(k => keys.add(k));
  for (const n of ['COMPASS_LONG', 'CAT_LABEL', 'COLORS']) {
    const body = app.match(new RegExp('var ' + n + ' = \\{([^}]*)\\}'))[1];
    for (const m of body.matchAll(/(\w+): '([^']*)'/g)) keys.add(n === 'COLORS' ? m[1] : m[2]); // COLORS is keyed by status
  }
  keys.add(app.match(/var DEFAULT_POINTS = '([^']*)'/)[1]);
  // built from a condition or a variable, so the scan above cannot see them
  ['{id} (pilot zone)', '{id} (control zone)', 'Next', 'Finish', 'pilot', 'control', 'baseline', 'after', 'not stated'].forEach(k => keys.add(k));
  for (const m of tour.matchAll(/(?:title|body): '((?:[^'\\]|\\.)*)'/g)) keys.add(unq(m[1]));
  for (const m of html.matchAll(/data-t(?:-title)?="([^"]*)"/g)) keys.add(m[1]);
  for (const m of ai.matchAll(/error: '((?:[^'\\]|\\.)*)' \}/g)) keys.add(unq(m[1]));
  keys.add('The AI request failed ({why}).');
  keys.add('Athar · Tal Moreeb camp plastic tracker');
  return keys;
}
const ph = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
const tags = s => (s.match(/<\/?[a-z]+/g) || []).sort().join();

test('every on-screen text has an Arabic translation', () => {
  const missing = [...usedKeys()].filter(k => !I18N.has(k));
  assert.deepStrictEqual(missing, []);
});

test('translations keep the same placeholders, markup and links', () => {
  for (const [en, ar] of Object.entries(I18N.AR)) {
    assert.strictEqual(ph(ar), ph(en), 'placeholders differ: ' + en);
    assert.strictEqual(tags(ar), tags(en), 'markup differs: ' + en);
    for (const hook of ['id="loadDemo"', 'data-tour', 'href="#/data"']) if (en.includes(hook)) assert.ok(ar.includes(hook), 'link lost: ' + en);
  }
});

test('the dictionary has no unused entries', () => {
  const used = usedKeys();
  const unused = Object.keys(I18N.AR).filter(k => k && k !== '#' && !used.has(k));
  assert.deepStrictEqual(unused, []);
});
