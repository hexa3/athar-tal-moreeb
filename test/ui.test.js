// End-to-end checks of the real page in a simulated browser (jsdom).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

let JSDOM;
try { ({ JSDOM } = require('jsdom')); } catch (e) { /* dev deps not installed */ }
const skip = !JSDOM && 'run npm install to enable UI tests';
const dir = path.join(__dirname, '..', 'app');

function boot(opts = {}) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8') + '</script>');
  const errors = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', url: 'https://example.github.io/athar-tal-moreeb/app/index.html', pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {}; w.confirm = () => true; w.prompt = () => '7'; w.print = () => {};
      if (opts.fetch) w.fetch = opts.fetch;
      w.addEventListener('error', e => errors.push(e.message));
    }
  });
  const w = dom.window;
  // replaceState changes the hash without jsdom's delayed hashchange, so each step renders once
  const go = h => { w.history.replaceState(null, '', h); w.dispatchEvent(new w.HashChangeEvent('hashchange')); };
  const $ = s => w.document.querySelector(s);
  const $$ = s => [...w.document.querySelectorAll(s)];
  const set = (f, n, v) => { const el = f.querySelector(`[name="${n}"]`); if (el.type === 'checkbox') el.checked = v; else el.value = v; };
  // if the app navigated, render the new screen now (a real browser fires hashchange itself)
  const submit = f => {
    const before = w.location.hash;
    f.dispatchEvent(new w.Event('submit', { cancelable: true }));
    if (w.location.hash !== before) go(w.location.hash);
  };
  return { w, go, $, $$, set, submit, errors };
}

test('check in a camp, print a tag with a QR code, return the bags by code', { skip }, () => {
  const { go, $, set, submit, errors } = boot();
  go('#/checkin');
  const f = $('#f');
  set(f, 'name', 'Test camp'); set(f, 'bags', 3); set(f, 'x', 10); set(f, 'y', 20);
  submit(f);
  const code = $('.tag .code').textContent;
  assert.match(code, /^TM-[2-9A-Z]{4}$/);
  assert.ok($('.tagqr svg path'), 'tag has a QR code');
  go('#/return');
  set($('#look'), 'code', code.toLowerCase().replace('-', ' '));
  submit($('#look'));
  submit($('#ret'));
  assert.match($('.toon-note.cheer').textContent, /all bags back. Refund AED/);
  go('#/return'); set($('#look'), 'code', 'TM-ZZZZ'); submit($('#look'));
  assert.match($('.flash').textContent, /not valid/);
  assert.deepStrictEqual(errors, []);
});

test('scanning the tag QR opens that camp on the return screen', { skip }, () => {
  const { go, $, set, submit } = boot();
  go('#/checkin'); set($('#f'), 'name', 'QR camp'); submit($('#f'));
  const code = $('.tag .code').textContent;
  go('#/return/' + code);
  assert.ok($('#ret'), 'return form shown directly');
  assert.match($('#view').textContent, /QR camp/);
});

test('demo: crew queue, survey result, evidence report', { skip }, () => {
  const { go, $, $$, errors } = boot();
  go('#/crew');
  $('#loadDemo').click();
  assert.ok($$('[data-clear]').length > 3, 'priority list has sites');
  $$('[data-clear]')[0].click();
  assert.match($('.flash').textContent, /cleared, 7 items/);
  go('#/survey');
  assert.match($('.headline').textContent, /Pilot zones had \d+% less new litter/);
  assert.match($('#view').textContent, /exact permutation test \(70 arrangements\)/);
  go('#/evidence');
  assert.match($('.note').textContent, /DEMO DATA/);
  assert.match($('.report').textContent, /abandoned sites cleared by crews \(7 items\)/);
  for (const r of ['#/checkin', '#/return', '#/report', '#/data', '#/tests', '#/nope']) go(r);
  assert.deepStrictEqual(errors, []);
});

test('live wind comes from Open-Meteo and moves the drift arrows', { skip }, async () => {
  let asked = '';
  const fetch = url => { asked = url; return Promise.resolve({ ok: true, json: () => Promise.resolve({ current: { wind_speed_10m: 31.4, wind_direction_10m: 312 } }) }); };
  const b = boot({ fetch });
  b.go('#/data'); const s = b.$('#set'); s.querySelector('[name=lat]').value = '23.1'; s.querySelector('[name=lon]').value = '53.8'; b.submit(s);
  b.go('#/crew');
  b.$('#live').click();
  await new Promise(r => setTimeout(r, 20));
  assert.match(asked, /latitude=23\.100&longitude=53\.800/);
  assert.match(b.$('.flash').textContent, /31 km\/h from NW/);
  assert.match(b.$('#wind').textContent, /Live from Open-Meteo/);
});

test('user tests are logged and survive loading demo data', { skip }, () => {
  const { go, $, set, submit } = boot();
  go('#/tests');
  set($('#tf'), 'quote', 'the code is easy to read'); submit($('#tf'));
  go('#/checkin'); $('#loadDemo').click();
  go('#/evidence');
  assert.match($('.report').textContent, /1 logged session\(s\)/);
  assert.match($('.report').textContent, /the code is easy to read/);
});

test('AI assistant fills the sighting form from an Arabic message; a person still presses Send', { skip }, async () => {
  let req;
  const fetch = (url, init) => {
    req = { url, init };
    const answer = { type: 'bags', count: 12, who: 'camel owner', animal: true, note: 'Many bags at the fence west of the car park, camels grazing next to it.', translation: 'I saw lots of bags by the fence west of the parking, the camels are grazing beside them.', missing: 'exact location' };
    return Promise.resolve({ status: 200, json: () => Promise.resolve({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(answer) }] }) });
  };
  const { w, go, $, $$, submit, errors } = boot({ fetch });
  go('#/report');
  assert.match($('#sightAI').textContent, /off on this phone/, 'off until set up');
  assert.ok($('.toon-note .toon'), 'cartoon camel on the page');
  w.localStorage.setItem('ai.v1', JSON.stringify({ key: 'sk-test' }));
  go('#/report');
  $('#sightAI textarea').value = 'شفت أكياس كثيرة عند السياج غرب المواقف والبوش ترعى جنبها';
  $('#sightAI .ai-go').click();
  await new Promise(r => setTimeout(r, 20));
  assert.strictEqual(req.init.headers['x-api-key'], 'sk-test');
  assert.match(JSON.parse(req.init.body).messages[0].content, /أكياس/);
  const f = $('#rep');
  assert.strictEqual(f.querySelector('[name=type]').value, 'bags');
  assert.strictEqual(f.querySelector('[name=count]').value, '12');
  assert.strictEqual(f.querySelector('[name=animal]').checked, true);
  assert.match($('#sightAI .ai-out').textContent, /Still needed: exact location/);
  submit(f);
  assert.match($('.flash').textContent, /Sighting saved/);
  assert.ok($$('td').some(td => /fence west/.test(td.textContent)));
  assert.deepStrictEqual(errors, []);
});

test('crew briefing: AI draft in English and Arabic with share links', { skip }, async () => {
  const fetch = () => Promise.resolve({ status: 200, json: () => Promise.resolve({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ en: '1. TM-AAAA bags out', ar: '١. المخيم' }) }] }) });
  const { w, go, $, errors } = boot({ fetch });
  w.localStorage.setItem('ai.v1', JSON.stringify({ proxy: 'https://proxy.example/ai' }));
  go('#/crew'); $('#loadDemo').click(); go('#/crew');
  $('#brief .ai-go').click();
  await new Promise(r => setTimeout(r, 20));
  assert.match($('#brief .ai-out').textContent, /TM-AAAA/);
  assert.ok($('#brief .ai-out a[href^="https://wa.me/?text="]'));
  assert.deepStrictEqual(errors, []);
});
