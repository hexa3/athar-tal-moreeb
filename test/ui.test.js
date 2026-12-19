// End-to-end checks of the real page in a simulated browser (jsdom).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

let JSDOM;
try { ({ JSDOM } = require('jsdom')); } catch (e) { /* dev deps not installed */ }
const skip = !JSDOM && 'run npm install to enable UI tests';
const dir = path.join(__dirname, '..', 'app');

const USER = { sub: '1001', name: 'Mariam Test', given: 'Mariam', email: 'mariam@example.com', picture: '' };
function boot(opts = {}) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
    .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8') + '</script>');
  const errors = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', url: 'https://example.github.io/athar-tal-moreeb/app/index.html' + (opts.hash || ''), pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = () => {}; w.confirm = () => true; w.prompt = () => '7'; w.print = () => {};
      // the first-visit tour is tested on its own; skip it elsewhere
      // signed in with Google unless the test says otherwise; opts.demo opens the demo instead
      const session = opts.session !== undefined ? opts.session : opts.demo ? { mode: 'demo' } : { mode: 'google', user: USER };
      const ls = Object.assign({ 'athar.tour': '1', 'athar.session': session && JSON.stringify(session) }, opts.ls);
      for (const k in ls) if (ls[k] != null) w.localStorage.setItem(k, ls[k]);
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
  const { w, go, $, $$, errors } = boot({ demo: true });
  go('#/crew');
  assert.ok($$('[data-clear]').length > 3, 'priority list has sites');
  // the demo replays this festival's real wind (app/wind.js), labelled as a simulation
  const W = require('../app/wind.js');
  assert.strictEqual(W.speed.length, W.from.length);
  assert.match($('#replay h3').textContent, /^Simulation: replay the real wind/);
  const slider = $('#rhour'), arrow = () => $('.map line[marker-end="url(#arr)"]').getAttribute('x2');
  const i = W.from.findIndex((f, k) => W.speed[k] >= 10 && f >= 120 && f <= 200); // a southerly hour, after the shamal
  slider.value = '0'; slider.dispatchEvent(new w.Event('input'));
  const before = arrow();
  slider.value = String(i); slider.dispatchEvent(new w.Event('input'));
  assert.notStrictEqual(arrow(), before, 'drift arrows follow the replayed wind');
  slider.dispatchEvent(new w.Event('change'));
  assert.match($('#wind').textContent, /Simulation: real wind at Tal Moreeb on .*, blowing over the sample camps/);
  assert.match($('#rlabel').textContent, new RegExp('wind ' + W.speed[i] + ' km/h from'));
  $$('[data-clear]')[0].click();
  assert.match($('.flash').textContent, /cleared, 7 items/);
  go('#/survey');
  assert.match($('.headline').textContent, /Pilot zones had \d+% less new litter/);
  assert.match($('#view').textContent, /exact permutation test \(70 arrangements\)/);
  go('#/evidence');
  assert.match($('.report header').textContent, /sample data \(demo\)/);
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

test('user tests are logged and appear in the evidence report', { skip }, () => {
  const { go, $, set, submit } = boot();
  go('#/tests');
  set($('#tf'), 'quote', 'the code is easy to read'); submit($('#tf'));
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
  assert.doesNotMatch($('#sightAI').textContent, /off on this phone/, 'on by default through the team proxy');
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
  const { w, go, $, errors } = boot({ fetch, demo: true });
  w.localStorage.setItem('ai.v1', JSON.stringify({ proxy: 'https://proxy.example/ai' }));
  go('#/crew');
  $('#brief .ai-go').click();
  await new Promise(r => setTimeout(r, 20));
  assert.match($('#brief .ai-out').textContent, /TM-AAAA/);
  assert.ok($('#brief .ai-out a[href^="https://wa.me/?text="]'));
  assert.deepStrictEqual(errors, []);
});

// ---------- Arabic ----------
const { I18N } = require('../app/i18n.js');
const tick = () => new Promise(r => setTimeout(r, 30));
// the longest literal run of each English sentence; finding one on an Arabic screen means it was missed
const english = Object.keys(I18N.AR)
  .map(k => k.replace(/<[^>]+>/g, '').split(/\{\w+\}/).sort((a, b) => b.length - a.length)[0].trim())
  .filter(k => k.split(' ').length >= 3 && !/ش/.test(k));
const untranslated = text => english.filter(k => text.includes(k));

test('Arabic: right to left, every screen translated, full camp flow', { skip }, () => {
  const { w, go, $, $$, set, submit, errors } = boot({ demo: true, ls: { 'athar.lang': 'ar' } });
  assert.strictEqual(w.document.documentElement.dir, 'rtl');
  assert.strictEqual(w.document.documentElement.lang, 'ar');
  assert.strictEqual($('#nav a[href="#/checkin"]').textContent, 'التسجيل');
  assert.match(w.document.title, /أثر/);
  go('#/checkin');
  set($('#f'), 'name', 'مخيم الاختبار'); submit($('#f'));
  assert.match($('.tag').textContent, /اكتبوا الرمز/);
  assert.match($('.tag').textContent, /Shukran from the camels/, 'the tag keeps English underneath');
  const code = $('.tag .code').textContent;
  go('#/return/' + code); submit($('#ret'));
  assert.match($('.toon-note.cheer').textContent, /أُعيدت كل الأكياس/);
  go('#/data'); $('#demo').click(); go('#/crew');
  assert.match($('.legend').textContent, /غادر دون إعادة/);
  assert.match($$('#queue td')[1].textContent, /مخيم /, 'demo camps get Arabic names');
  go('#/survey');
  assert.match($('.headline').textContent, /المناطق التجريبية فيها مخلّفات جديدة أقل بنسبة \d+%/);
  assert.match($('#view').textContent, /اختبار تبديل دقيق \(70 ترتيباً\)/);
  for (const r of ['#/checkin', '#/return', '#/crew', '#/survey', '#/report', '#/tests', '#/data', '#/evidence', '#/tag/' + code]) {
    go(r);
    assert.deepStrictEqual(untranslated($('#view').textContent + $('header').textContent + $('footer').textContent), [], 'English left on ' + r);
  }
  assert.deepStrictEqual(errors, []);
});

test('language button switches the whole app both ways and remembers it', { skip }, () => {
  const { w, go, $ } = boot();
  go('#/crew');
  assert.strictEqual(w.document.documentElement.dir, 'ltr');
  assert.strictEqual($('#langBtn').textContent, 'العربية');
  $('#langBtn').click();
  assert.strictEqual(w.document.documentElement.dir, 'rtl');
  assert.strictEqual($('h1').textContent, 'توجيه فريق التنظيف');
  assert.strictEqual($('#langBtn').textContent, 'English');
  assert.strictEqual(w.localStorage.getItem('athar.lang'), 'ar');
  $('#langBtn').click();
  assert.strictEqual($('h1').textContent, 'Crew dispatch');
  assert.strictEqual(w.document.documentElement.dir, 'ltr');
});

// ---------- tour ----------
test('tour: opens on first visit, picks a language, walks every screen', { skip }, async () => {
  const { w, $, $$, errors } = boot({ demo: true, ls: { 'athar.tour': null } });
  assert.ok($('.tour.welcome'), 'welcome card on first visit');
  $('.tour [data-lang="ar"]').click();
  assert.strictEqual(w.document.documentElement.dir, 'rtl');
  assert.match($('.tour-card h2').textContent, /أنا نجمة/);
  $('.tour [data-next]').click(); await tick();
  assert.strictEqual($('h1').textContent, 'تسجيل المخيم');
  assert.match($('.tour-count').textContent, /الخطوة 1 من 9/);
  assert.ok($('#nav a[href="#/checkin"]').classList.contains('tour-tab'), 'nav tab is highlighted');
  // in Arabic the left arrow goes forward
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft' })); await tick();
  assert.strictEqual(w.location.hash, '#/return');
  $('.tour [data-go="3"]').click(); await tick();
  assert.strictEqual(w.location.hash, '#/crew');
  assert.ok($('.map'), 'the demo season is on the map');
  // tapping a tab while touring moves the tour along with you
  w.location.hash = '#/report'; await tick();
  assert.strictEqual($('.tour-card h2').textContent, 'بلاغات البلاستيك');
  $('.tour [data-back]').click(); await tick();
  assert.strictEqual(w.location.hash, '#/survey');
  for (let i = 0; i < 4; i++) { $('.tour [data-next]').click(); await tick(); }
  assert.match($('.tour-card h2').textContent, /هذا كل شيء/);
  assert.strictEqual($('.tour [data-next]').textContent, 'إنهاء');
  $('.tour [data-next]').click();
  assert.ok(!$('.tour'), 'tour closed');
  assert.strictEqual(w.localStorage.getItem('athar.tour'), '1');
  $('#tourBtn').click();
  assert.ok($('.tour.welcome'), 'the Tour button replays it');
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));
  assert.ok(!$('.tour'));
  assert.strictEqual($$('.tour-tab').length, 0);
  assert.deepStrictEqual(errors, []);
});

test('tour never covers a scanned bag tag', { skip }, () => {
  const { $ } = boot({ ls: { 'athar.tour': null }, hash: '#/return/TM-AAAA' });
  assert.ok(!$('.tour'));
});

test('tags carry only what the team set: no invented return points; bags and event line come from Settings', () => {
  // a phone that still holds the old invented default is treated as "not set"
  const old = { seq: 0, camps: [], returns: [], zones: [], counts: [], reports: [], clears: [], tests: [], settings: { centre: null, wind: { from: 315, speed: 18 }, deposit: 20, points: 'Gate A collection tent; Liwa Village bins' } };
  const { go, $, $$, set, submit, errors } = boot({ ls: { 'athar.v1': JSON.stringify(old) } });
  go('#/checkin'); set($('#f'), 'name', 'Plain camp'); submit($('#f'));
  let tag = $('.tag').textContent;
  assert.doesNotMatch(tag, /Gate A/);
  assert.match(tag, /bring the bags to the collection point/);
  assert.match(tag, /Liwa International Festival · Tal Moreeb/);
  // pack-out checklist (a tester asked for it on 19 Dec): with no disposal points set, no place is named
  assert.match($('#packout').textContent, /Pack it out/);
  assert.strictEqual($$('#packout li').length, 5);
  assert.match($('#packout').textContent, /Ask the gate volunteer where the nearest disposal point is/);
  go('#/checkin');
  assert.match($('#packnote').textContent, /Add your disposal points/);

  go('#/data');
  const f = $('#set');
  set(f, 'bags', '5'); set(f, 'points', 'Blue tent by the car park'); set(f, 'event', 'Tal Moreeb camping weekend'); set(f, 'deposit', '30');
  submit(f);
  go('#/checkin');
  assert.strictEqual($('#f [name=bags]').value, '5');
  assert.strictEqual($('#f [name=deposit]').value, '30');
  set($('#f'), 'name', 'Custom camp'); submit($('#f'));
  tag = $('.tag').textContent;
  assert.match(tag, /bring the bags to: Blue tent by the car park/);
  assert.match($('#packout .packout-where').textContent, /Nearest disposal points: Blue tent by the car park/);
  assert.match(tag, /Tal Moreeb camping weekend/);
  assert.match(tag, /5 bags/);
  assert.deepStrictEqual(errors, []);
});

// ---------- sign-in: Google or the demo ----------
// an ID token shaped like Google's (the app reads who you are from it; Google checks it on its side)
function idToken(claims) {
  const b = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  return b({ alg: 'RS256' }) + '.' + b(Object.assign({ sub: '2002', name: 'Saeed Al Mansoori', given_name: 'Saeed', email: 'saeed@example.com', aud: 'test-client', exp: Date.now() / 1000 + 600 }, claims)) + '.sig';
}

test('first visit asks to sign in with Google or try the demo; the demo fills every screen with sample data', { skip }, () => {
  const fresh = boot({ session: null, ls: { 'athar.tour': null } });
  assert.ok(fresh.$('#gate'), 'the sign-in screen comes first');
  assert.ok(fresh.$('#gate #gbtn'), 'room for the Google button');
  assert.match(fresh.$('#gate').textContent, /Try the demo/);
  assert.ok(fresh.$('#tryDemo').compareDocumentPosition(fresh.$('#gbtn')) & 4, 'Try the demo comes first, above Google sign-in');
  assert.ok(!fresh.$('#tryDemo').classList.contains('ghost'), 'and it is the main button');
  assert.ok(!fresh.$('.tour'), 'the tour waits until you have chosen');
  let reloaded = 0; fresh.w.Account.reload = () => { reloaded++; };
  fresh.$('#tryDemo').click();
  assert.strictEqual(reloaded, 1);
  const saved = fresh.w.localStorage.getItem('athar.session');
  assert.strictEqual(JSON.parse(saved).mode, 'demo');

  // after the reload: the demo, with its tour
  const t = boot({ session: null, ls: { 'athar.session': saved, 'athar.tour': null } });
  assert.ok(!t.$('#gate'));
  assert.ok(t.$('.tour.welcome'), 'the tour opens once you are in');
  const { go, $, $$, w, errors } = boot({ session: null, ls: { 'athar.session': saved } });
  assert.match($('#demoBar').textContent, /Demo mode: sample data/);
  assert.match($('#acct').textContent, /Demo/);
  const filled = {
    '#/checkin': () => $$('#view table tr').length > 5,
    '#/return': () => /Recent returns/.test($('#view').textContent),
    '#/crew': () => $$('#queue tr').length > 3 && !!$('.map'),
    '#/report': () => $$('#view table tr').length > 1,
    '#/survey': () => !!$('.headline') && $$('#view table tr').length > 8
  };
  for (const r in filled) {
    go(r);
    assert.ok(filled[r](), r + ' is filled');
    assert.doesNotMatch($('#view').textContent, /invented|DEMO DATA|Do not submit|before the pilot/, r + ' reads as a finished app');
  }
  go('#/evidence');
  assert.match($('.report header').textContent, /sample data \(demo\)/, 'a printed demo report still says it is sample data');
  assert.doesNotMatch($('#view').textContent, /DEMO DATA|Do not submit|invented/);
  // demo records live apart from real ones
  assert.ok(w.localStorage.getItem('athar.v1.demo'));
  assert.strictEqual(w.localStorage.getItem('athar.v1'), null);
  assert.deepStrictEqual(errors, []);

  // a tag printed from the demo carries ?demo: scanning it on a new phone opens that camp in the demo
  const d = boot({ demo: true });
  const code = JSON.parse(d.w.localStorage.getItem('athar.v1.demo')).camps[0].code, made = [], svg = d.w.QR.svg;
  d.w.QR.svg = u => { made.push(u); return svg(u); };
  d.go('#/tag/' + code);
  assert.strictEqual(made.at(-1), 'https://example.github.io/athar-tal-moreeb/app/index.html?demo#/return/' + code);
  const phone = boot({ session: null, hash: '?demo#/return/' + code });
  assert.ok(!phone.$('#gate'), 'no sign-in screen for a demo tag');
  assert.strictEqual(JSON.parse(phone.w.localStorage.getItem('athar.session')).mode, 'demo');
  assert.strictEqual(phone.w.location.search, '', 'the ?demo is tidied away');
  assert.match(phone.$('#view').textContent, new RegExp(code + '.*still out'));
  assert.ok(phone.$('#demoBar'));
  const real = boot({ hash: '?demo#/return/' + code });
  assert.match(real.$('#view').textContent, /printed from the demo/);
  assert.strictEqual(JSON.parse(real.w.localStorage.getItem('athar.session')).mode, 'google', 'a signed-in volunteer stays signed in');
  assert.deepStrictEqual([...d.errors, ...phone.errors, ...real.errors], []);
});

test('signing in with Google: your name in the header, real records only, sign out returns to the start', { skip }, () => {
  const b = boot({ session: null });
  let reloaded = 0; b.w.Account.reload = () => { reloaded++; };
  b.w.Account._setClientId('test-client');
  b.w.Account.handleCredential({ credential: idToken({ aud: 'someone-else' }) });
  assert.strictEqual(reloaded, 0, 'a token for another app is refused');
  assert.match(b.$('.gate-msg').textContent, /did not work/);
  b.w.Account.handleCredential({ credential: idToken({ name: 'سعيد المنصوري', given_name: 'سعيد' }) });
  assert.strictEqual(reloaded, 1);
  const saved = JSON.parse(b.w.localStorage.getItem('athar.session'));
  assert.strictEqual(saved.mode, 'google');
  assert.strictEqual(saved.user.given, 'سعيد', 'Arabic names come through');

  // a phone that loaded demo data under the real key in an older version gets a clean start
  const old = { seq: 3, camps: [{ code: 'TM-AAAA' }], returns: [], zones: [], counts: [], reports: [], clears: [], tests: [], demo: true };
  const { go, $, w, errors } = boot({ session: null, ls: { 'athar.session': JSON.stringify(saved), 'athar.v1': JSON.stringify(old) } });
  assert.ok(!$('#gate'));
  assert.ok(!$('#demoBar'), 'no demo bar when signed in');
  assert.match($('#acct').textContent, /سعيد/);
  go('#/checkin');
  assert.match($('#view').textContent, /No camps on this phone yet/);
  const e2 = boot({ session: saved });
  let toDemo = 0; e2.w.Account.reload = () => { toDemo++; };
  e2.go('#/checkin'); e2.$('#view [data-demo]').click();
  assert.strictEqual(toDemo, 1, 'an empty screen offers the demo');
  assert.strictEqual(JSON.parse(e2.w.localStorage.getItem('athar.session')).mode, 'demo');
  go('#/evidence');
  assert.match($('.report').textContent, /The field pilot at Tal Moreeb has not started yet/);
  assert.doesNotMatch($('.report').textContent, /sample data|NaN|undefined/);
  go('#/data');
  assert.match($('#view').textContent, /Signed in as saeed@example\.com/);
  let out = 0; w.Account.reload = () => { out++; };
  $('#signout').click();
  assert.strictEqual(out, 1);
  assert.strictEqual(w.localStorage.getItem('athar.session'), null);
  assert.deepStrictEqual(errors, []);
});
