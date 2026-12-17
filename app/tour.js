/* First-visit tour: Najma walks you through every screen.
   Each step opens the real screen and puts a spotlight on the part that matters.
   Move with Next / Back, the dots, the arrow keys or a swipe; tapping a tab in the nav
   jumps the tour to that screen. It never starts on a deep link (a scanned bag QR). */
(function () {
  'use strict';
  var I = window.I18N, T = I.t;
  var DONE = 'athar.tour';

  var STEPS = [
    { welcome: true },
    { route: 'checkin', target: '#f', title: 'Camp check-in',
      body: 'At the camping gate. Register a camp in about 30 seconds: it gets a code like TM-L2DB, numbered bags and a printable tag with a QR code.' },
    { route: 'return', target: '#look, #ret', title: 'Bag return',
      body: 'At the collection point, scan the tag or type the code from a bag. A mistyped code is always caught. All bags back means the deposit comes back, plus a raffle ticket.' },
    { route: 'crew', target: '.map, #nomap', title: 'Crew map',
      body: 'Camps that left without returning their bags. Red dashed arrows show where the wind has likely carried the plastic. Press Get live wind for the real wind at Tal Moreeb.' },
    { route: 'crew', target: '#queue', title: 'Priority list',
      body: 'The crew goes to the top first. Press Cleared when a site is done. With the AI on, Najma turns this list into a WhatsApp message for the crew.' },
    { route: 'survey', target: '#result', title: 'Litter survey',
      body: 'The proof that it works: new litter in pilot zones vs control zones, with an honest statistical test. The evidence report is the one page we submit.' },
    { route: 'report', target: '#rep', title: 'Plastic sightings',
      body: 'Camel owners and rangers report plastic out in the open desert. Najma can fill this form from an Arabic WhatsApp message.' },
    { route: 'tests', target: '#tf', title: 'User tests',
      body: 'Every session with a real person goes here: who, which task, did it work, what they said and what we changed.' },
    { route: 'data', target: '#export', title: 'Data',
      body: 'No accounts. Each phone keeps its own records: export at the end of a shift and merge them here. Settings, the AI assistant and demo data live here too.' },
    { target: '#tools', title: 'That is everything!', top: true,
      body: 'Switch between English and Arabic here any time. Press Tour to see this again. Yalla, let\'s keep the dunes clean.' }
  ];
  var LAST = STEPS.length - 1;
  var box = null, spot = null, card = null, at = 0, waiting = null, raf = 0;

  function routeName() {
    var n = (location.hash.replace(/^#\/?/, '') || 'checkin').split('/')[0];
    return n === 'tag' ? 'checkin' : n === 'evidence' ? 'survey' : n;
  }
  function rtl() { return I.lang === 'ar'; }
  function el(tag, cls, html) { var x = document.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; }

  function start(i) {
    if (!box) build();
    go(i || 0);
  }
  function build() {
    box = el('div', 'tour');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'false'); box.setAttribute('aria-labelledby', 'tourTitle');
    spot = el('div', 'tour-spot');
    card = el('div', 'tour-card');
    box.appendChild(spot); box.appendChild(card);
    document.body.appendChild(box);
    document.addEventListener('keydown', onKey);
    document.addEventListener('athar:render', onRender);
    window.addEventListener('resize', track); window.addEventListener('scroll', track, { passive: true });
    var x0 = null, y0 = null;
    card.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; }, { passive: true });
    card.addEventListener('touchend', function (ev) {
      if (x0 == null) return;
      var dx = ev.changedTouches[0].clientX - x0, dy = ev.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      // swipe like turning a page: towards the start of the line goes forward
      var forward = rtl() ? dx > 0 : dx < 0;
      go(at + (forward ? 1 : -1));
    });
  }
  function close() {
    if (!box) return;
    try { localStorage.setItem(DONE, '1'); } catch (e) {}
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('athar:render', onRender);
    window.removeEventListener('resize', track); window.removeEventListener('scroll', track);
    cancelAnimationFrame(raf);
    box.remove(); box = null;
    mark(null);
    var b = document.getElementById('tourBtn'); if (b) b.focus();
  }
  function go(i) {
    if (i < 0 || i > LAST) return;
    at = i;
    var s = STEPS[i];
    if (s.route && routeName() !== s.route) {
      waiting = s.route;
      location.hash = '#/' + s.route; // the app renders, then onRender shows the step
      return;
    }
    show();
  }
  // a render from the app: a step's screen arrived, the language changed, or the user tapped a tab
  function onRender() {
    if (!box) return;
    if (waiting) { if (routeName() === waiting) { waiting = null; show(); } return; }
    var s = STEPS[at];
    if (s.route && s.route !== routeName()) {
      for (var j = 1; j < LAST; j++) if (STEPS[j].route === routeName()) { at = j; break; }
    }
    show();
  }
  function onKey(ev) {
    if (!box) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }
    var tag = (ev.target && ev.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    ev.preventDefault();
    var forward = (ev.key === 'ArrowRight') !== rtl();
    go(at + (forward ? 1 : -1));
  }
  function mark(route) {
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('tour-tab', !!route && a.getAttribute('href') === '#/' + route); });
    var tab = route && document.querySelector('#nav a[href="#/' + route + '"]');
    if (tab) { var nav = tab.parentNode; nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2; }
  }
  function target() {
    var s = STEPS[at];
    return s.target ? document.querySelector(s.target) : null;
  }

  function dots() {
    var h = '<div class="tour-dots" role="group">';
    for (var i = 1; i <= LAST; i++) {
      h += '<button type="button" data-go="' + i + '" class="' + (i === at ? 'on' : i < at ? 'seen' : '') + '" aria-label="' + T('Go to step {n}', { n: i }) + ': ' + T(STEPS[i].title) + '"' +
        ' title="' + T(STEPS[i].title) + '"' + (i === at ? ' aria-current="step"' : '') + '></button>';
    }
    return h + '</div>';
  }
  function show() {
    var s = STEPS[at];
    box.classList.toggle('welcome', !!s.welcome);
    mark(s.route || null);
    var camel = window.Toons ? window.Toons.camel(s.welcome ? { prop: 'heart' } : { head: true }) : '';
    var x = '<button type="button" class="tour-x" data-close aria-label="' + T('Close the tour') + '">×</button>';
    if (s.welcome) {
      var empty = !(window.Athar && window.Athar.hasData());
      card.innerHTML = x + '<div class="tour-hero">' + camel + '</div>' +
        '<h2 id="tourTitle">' + T('Marhaba! I am Najma.') + '</h2>' +
        '<p>' + T('Athar links every camp at Tal Moreeb to the plastic it leaves, so it reaches a bin and not a camel. Let me show you where everything is. It takes about a minute.') + '</p>' +
        '<div class="tour-lang" role="group" aria-label="' + T('Language') + '">' +
        '<button type="button" data-lang="en" lang="en" aria-pressed="' + !rtl() + '">English</button>' +
        '<button type="button" data-lang="ar" lang="ar" aria-pressed="' + rtl() + '">العربية</button></div>' +
        (empty ? '<label class="tour-demo"><input type="checkbox" id="tourDemo" checked> ' + T('Fill the screens with demo data (invented, labelled as demo)') + '</label>' : '') +
        '<div class="row tour-nav"><button type="button" data-next>' + T('Start the tour') + '</button><button type="button" class="ghost" data-close>' + T('Skip') + '</button></div>';
    } else {
      card.innerHTML = x + '<div class="tour-head">' + camel + '<div><span class="tour-count">' + T('Step {n} of {m}', { n: at, m: LAST }) + '</span>' +
        '<h2 id="tourTitle">' + T(s.title) + '</h2></div></div>' +
        '<p>' + T(s.body) + '</p>' + dots() +
        '<div class="row tour-nav"><button type="button" class="ghost" data-back>' + T('Back') + '</button>' +
        '<button type="button" data-next>' + T(at === LAST ? 'Finish' : 'Next') + '</button></div>' +
        '<p class="tour-tip">' + T('Use the arrow keys or swipe to move between screens.') + '</p>';
    }
    card.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
    card.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-go')); }; });
    card.querySelectorAll('[data-lang]').forEach(function (b) {
      b.onclick = function () { I.set(b.getAttribute('data-lang')); if (window.Athar) window.Athar.render(); else show(); };
    });
    var back = card.querySelector('[data-back]'); if (back) back.onclick = function () { go(at - 1); };
    var next = card.querySelector('[data-next]');
    next.onclick = function () {
      var d = document.getElementById('tourDemo');
      if (d && d.checked && window.Athar) window.Athar.loadDemo();
      if (at === LAST) close(); else go(at + 1);
    };
    // bring the spotlit part into view, below the header when the screen allows
    var t = target();
    if (s.top || !t) window.scrollTo(0, 0);
    else {
      var y = t.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo(0, Math.max(0, y - 96));
    }
    track();
    next.focus({ preventScroll: true });
  }
  function track() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () {
      if (!box) return;
      var t = !STEPS[at].welcome && target();
      if (!t) { spot.style.display = 'none'; return; }
      var r = t.getBoundingClientRect(), pad = 8;
      spot.style.display = 'block';
      spot.style.top = (r.top - pad) + 'px'; spot.style.left = (r.left - pad) + 'px';
      spot.style.width = (r.width + pad * 2) + 'px'; spot.style.height = (r.height + pad * 2) + 'px';
    });
  }

  window.Tour = { start: start, close: close, steps: STEPS, get step() { return at; }, get open() { return !!box; } };

  var tb = document.getElementById('tourBtn');
  if (tb) tb.onclick = function () { start(0); };
  // first visit only, and never on a deep link like a scanned bag tag
  var seen = false;
  try { seen = !!localStorage.getItem(DONE); } catch (e) {}
  var deep = /^#\/?[^/]+\/./.test(location.hash) || /^#\/?evidence/.test(location.hash);
  if (!seen && !deep) start(0);
})();
