/* Athar app: hash-routed single page, data in localStorage, works offline. */
(function () {
  'use strict';
  var C = window.AtharCore;
  var KEY = 'athar.v1';
  var view = document.getElementById('view');
  var flashMsg = null, cheer = null;

  // ---------- storage ----------
  function blank() {
    return {
      seq: 0, camps: [], returns: [], zones: [], counts: [], reports: [], clears: [], tests: [],
      settings: { centre: null, wind: { from: 315, speed: 18 }, deposit: 20, points: 'Gate A collection tent; Liwa Village bins' },
      demo: false
    };
  }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.camps) return Object.assign(blank(), d); } catch (e) {}
    return blank();
  }
  var db = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  // ---------- helpers ----------
  function e(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function now() { return Date.now(); }
  function fmtTime(t) {
    if (!t) return '—';
    var d = new Date(t);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' ' +
      d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  function ago(t) {
    var h = (now() - t) / C.HOUR;
    if (h < 0) return 'in ' + Math.round(-h) + ' h';
    return h < 1 ? Math.round(h * 60) + ' min ago' : Math.round(h) + ' h ago';
  }
  function pill(st) { return '<span class="pill s-' + st + '">' + st + '</span>'; }
  function num(v, d) { return isFinite(v) ? Number(v).toFixed(d == null ? 1 : d) : '—'; }
  var COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  function compassName(deg) { return COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8]; }
  function compassOptions(sel) {
    var near = Math.round(sel / 45) % 8, out = '';
    var names = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west (shamal)' };
    COMPASS.forEach(function (k, i) { out += '<option value="' + (i * 45) + '"' + (i === near && sel % 45 === 0 ? ' selected' : '') + '>' + names[k] + '</option>'; });
    if (sel % 45 !== 0) out += '<option value="' + sel + '" selected>' + sel + '° (' + compassName(sel) + ')</option>';
    return out;
  }
  function form(el) {
    var o = {};
    new FormData(el).forEach(function (v, k) { o[k] = v; });
    return o;
  }
  function flash(msg, bad) { flashMsg = { msg: msg, bad: bad }; }
  function flashHTML() {
    if (!flashMsg) return '';
    var h = '<div class="flash' + (flashMsg.bad ? ' err' : '') + '">' + e(flashMsg.msg) + '</div>';
    flashMsg = null;
    return h;
  }
  function campByCode(code) { return db.camps.find(function (c) { return c.code === code; }); }
  function demoBanner() {
    return db.demo ? '<div class="note noprint" style="margin-bottom:12px"><b>Demo data.</b> These camps and counts are invented to show how the tool works. Clear them in Data before the pilot.</div>' : '';
  }
  // ---------- cartoons and the AI assistant ----------
  var TOON = window.Toons;
  function toonNote(svg, html, cls) { return '<div class="toon-note ' + (cls || '') + '">' + svg + '<div class="bubble">' + html + '</div></div>'; }
  function aiSettings() { return window.AI.getSettings(localStorage); }
  function assistHTML(id, title, hint, opts) {
    opts = opts || {};
    var on = window.AI.ready(aiSettings());
    return '<div class="assist card noprint" id="' + id + '"><div class="assist-head">' + TOON.camel({ head: true }) +
      '<div><b>' + title + '</b><span class="muted small">' + hint + '</span></div><span class="ai-badge">AI</span></div>' +
      (on ? (opts.placeholder ? '<textarea rows="3" dir="auto" placeholder="' + e(opts.placeholder) + '"></textarea>' : '') +
        '<div class="row"><button type="button" class="ai-go">' + opts.button + '</button><span class="ai-status muted small" role="status"></span></div>'
        : '<p class="muted small" style="margin:0">The AI assistant is off on this phone. <a href="#/data">Turn it on in Data</a>. Everything else works without it.</p>') +
      '<div class="ai-out"></div></div>';
  }
  // run(text) returns a promise of { data } or { error }; show(data, out) renders the result
  function bindAssist(id, run, show) {
    var box = document.getElementById(id);
    if (!box) return;
    var go = box.querySelector('.ai-go'), st = box.querySelector('.ai-status'), out = box.querySelector('.ai-out'), ta = box.querySelector('textarea');
    if (!go) return;
    go.onclick = function () {
      var text = ta ? ta.value.trim() : '';
      if (ta && !text) { st.textContent = 'Type or paste the message first.'; return; }
      go.disabled = true; box.classList.add('busy'); st.innerHTML = 'Reading<span class="dots"><i>.</i><i>.</i><i>.</i></span>'; out.innerHTML = '';
      run(text).then(function (r) {
        go.disabled = false; box.classList.remove('busy');
        if (r.error) { st.textContent = ''; out.innerHTML = '<div class="flash err">' + e(r.error) + '</div>'; return; }
        st.textContent = 'Done. Please check it before you use it.';
        show(r.data, out);
      });
    };
  }
  function shareButtons(text) {
    return '<div class="row"><a class="btn small" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text) + '">Share on WhatsApp</a>' +
      '<button type="button" class="small ghost" data-copy="' + e(text) + '">Copy</button></div>';
  }
  function bindCopy(root) {
    root.querySelectorAll('[data-copy]').forEach(function (b) {
      b.onclick = function () {
        var t = b.getAttribute('data-copy');
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select and copy the text'; });
      };
    });
  }

  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
    a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // GPS fix -> local metres. The first fix becomes the map centre if none is set.
  function locate(cb) {
    if (!navigator.geolocation) return cb(null, 'This device has no GPS access.');
    navigator.geolocation.getCurrentPosition(function (p) {
      var lat = p.coords.latitude, lon = p.coords.longitude;
      if (!db.settings.centre) { db.settings.centre = { lat: lat, lon: lon }; save(); }
      var loc = C.toLocal(lat, lon, db.settings.centre);
      cb({ lat: lat, lon: lon, x: loc.x, y: loc.y, acc: Math.round(p.coords.accuracy) });
    }, function (err) { cb(null, err.message); }, { enableHighAccuracy: true, timeout: 15000 });
  }
  function bindGps(root) {
    var b = root.querySelector('[data-gps]');
    if (!b) return;
    b.onclick = function () {
      b.textContent = 'Locating…';
      locate(function (pos, err) {
        if (!pos) { b.textContent = 'GPS failed: ' + err; return; }
        root.querySelector('[name=x]').value = pos.x;
        root.querySelector('[name=y]').value = pos.y;
        root.querySelector('[name=lat]').value = pos.lat.toFixed(6);
        root.querySelector('[name=lon]').value = pos.lon.toFixed(6);
        b.textContent = 'Located (±' + pos.acc + ' m)';
      });
    };
  }
  var locFields =
    '<div class="row"><button type="button" class="ghost" data-gps>Use my GPS</button>' +
    '<span class="muted">or enter metres east / north of festival centre</span></div>' +
    '<div class="grid" style="margin-top:8px">' +
    '<label>East (m)<input name="x" type="number" step="1"></label>' +
    '<label>North (m)<input name="y" type="number" step="1"></label>' +
    '<input type="hidden" name="lat"><input type="hidden" name="lon"></div>';

  // ---------- views ----------
  var routes = {};

  routes.checkin = function () {
    var zones = db.zones.map(function (z) { return '<option>' + e(z.id) + '</option>'; }).join('');
    var tomorrow = new Date(now() + 24 * C.HOUR); tomorrow.setMinutes(0, 0, 0);
    var local = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    var recent = db.camps.slice(-8).reverse().map(function (c) {
      return '<tr><td><a href="#/tag/' + e(c.code) + '">' + e(c.code) + '</a></td><td>' + e(c.name) + '</td><td>' +
        pill(C.campStatus(c, now())) + '</td><td class="num">' + c.bagsIssued + '</td><td>' + fmtTime(c.checkedInAt) + '</td></tr>';
    }).join('');
    return demoBanner() + emptyNote() + flashHTML() +
      '<h1>Camp check-in</h1>' +
      '<p class="muted">For the volunteer at the camping gate or walking the camp rows. Each camp gets a code, numbered bags and a tag. The code links the camp to whatever it leaves behind.</p>' +
      '<form class="card" id="f">' +
      '<div class="grid">' +
      '<label>Camp or family name<input name="name" required placeholder="e.g. Al Mansoori family"></label>' +
      '<label>Mobile for reminder (optional)<input name="phone" type="tel" placeholder="05x xxx xxxx"></label>' +
      '<label>Survey zone<select name="zone"><option value="">none / outside zones</option>' + zones + '</select></label>' +
      '<label>Tents<input name="tents" type="number" min="1" value="1"></label>' +
      '<label>People<input name="people" type="number" min="1" value="6"></label>' +
      '<label>Expected departure<input name="dep" type="datetime-local" value="' + local + '"></label>' +
      '<label>Bags issued<input name="bags" type="number" min="1" value="3" required></label>' +
      '<label>Deposit taken (AED)<input name="deposit" type="number" min="0" value="' + e(db.settings.deposit) + '"></label>' +
      '</div>' +
      '<label><input type="checkbox" name="grazing"> Camp is next to camel grazing or a herd route</label>' +
      locFields +
      '<div class="row" style="margin-top:12px"><button>Register camp and print tag</button></div>' +
      '</form>' +
      (recent ? '<h2>Latest camps</h2><div class="card"><table><tr><th>Code</th><th>Camp</th><th>Status</th><th class="num">Bags</th><th>Checked in</th></tr>' + recent + '</table></div>' : '');
  };
  routes.checkin.bind = function () {
    var f = document.getElementById('f');
    bindGps(f);
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(f);
      var code;
      do { code = C.campCode(db.seq++); } while (campByCode(code));
      db.camps.push({
        code: code, name: o.name.trim(), phone: o.phone.trim(), zone: o.zone,
        tents: +o.tents || 1, people: +o.people || 0,
        expectedDeparture: o.dep ? new Date(o.dep).getTime() : null,
        bagsIssued: +o.bags || 1, bagsReturned: 0, kgReturned: 0, deposit: +o.deposit || 0,
        nearGrazing: !!o.grazing,
        x: o.x === '' ? null : +o.x, y: o.y === '' ? null : +o.y,
        lat: o.lat ? +o.lat : null, lon: o.lon ? +o.lon : null,
        checkedInAt: now()
      });
      save();
      location.hash = '#/tag/' + code;
    };
  };

  routes.tag = function (code) {
    var c = campByCode(code);
    if (!c) return '<p>No camp with code ' + e(code) + '.</p>';
    return '<div class="row noprint" style="margin-bottom:12px"><button onclick="print()">Print tag</button>' +
      '<a class="btn ghost" href="#/checkin">Next camp</a></div>' +
      '<div class="tag">' +
      '<div class="muted">Liwa International Festival · Tal Moreeb</div>' +
      '<div class="ar" lang="ar" dir="rtl">رمز المخيم</div>' +
      '<div class="code">' + e(c.code) + '</div>' +
      '<div class="tagqr">' + window.QR.svg(location.href.split('#')[0] + '#/return/' + c.code) + '</div>' +
      '<div class="small">Collection point volunteers scan this to log your bags · <span lang="ar">يمسحه المتطوع عند تسليم الأكياس</span></div>' +
      '<div><b>' + e(c.name) + '</b> · ' + c.bagsIssued + ' bags</div>' +
      '<p class="ar" lang="ar" dir="rtl">عند المغادرة، أعيدوا الأكياس إلى نقطة الجمع واستردوا التأمين. حافظوا على الصحراء وعلى الإبل.</p>' +
      '<ol><li>Write <b>' + e(c.code) + '</b> on every bag (marker provided).</li>' +
      '<li>Tie bags shut and keep them weighted in camp. Wind empties open bags.</li>' +
      '<li>When you leave, bring the bags to: ' + e(db.settings.points) + '.</li>' +
      '<li>Show this code. Get your AED ' + e(c.deposit) + ' back and a festival raffle ticket.</li></ol>' +
      '<div class="tag-toon">' + TOON.camel({ prop: 'heart' }) + '<span>Shukran from the camels of Tal Moreeb!<br><span lang="ar">شكراً من إبل تل مرعب</span></span></div>' +
      '<p class="muted" style="font-size:12px">Plastic kills camels: about 1 in 100 camel deaths in the UAE (Eriksen, Wernery et al., J. Arid Environments, 2021). Bags left here reach a stomach, not a bin.</p>' +
      '</div>';
  };

  routes['return'] = function (code) {
    var c = code && campByCode(code);
    var log = db.returns.slice(-10).reverse().map(function (r) {
      return '<tr><td>' + e(r.code) + '</td><td class="num">' + r.bags + '</td><td class="num">' + num(r.kg) + '</td><td>' + fmtTime(r.at) + '</td></tr>';
    }).join('');
    var body;
    if (!c) {
      body = '<form class="card" id="look"><label>Camp code on the bag or tag<input name="code" class="big" autocomplete="off" placeholder="TM-XXXX" autofocus></label>' +
        '<button>Find camp</button></form>';
    } else {
      var st = C.campStatus(c, now());
      var out = Math.max(0, c.bagsIssued - c.bagsReturned);
      body = '<div class="card"><div class="row"><span class="big">' + e(c.code) + '</span>' + pill(st) + '</div>' +
        '<p><b>' + e(c.name) + '</b> · issued ' + c.bagsIssued + ' · returned ' + c.bagsReturned + ' · <b>' + out + ' still out</b></p>' +
        '<form id="ret"><div class="grid">' +
        '<label>Bags handed in now<input name="bags" type="number" min="0" value="' + out + '"></label>' +
        '<label>Weight (kg, optional)<input name="kg" type="number" min="0" step="0.1"></label>' +
        '<label>Extra loose items handed in<input name="extra" type="number" min="0" value="0"></label>' +
        '</div><label><input type="checkbox" name="leaving" checked> Camp is leaving now</label>' +
        '<div class="row"><button>Record return</button><a class="btn ghost" href="#/return">Cancel</a></div></form></div>';
    }
    var party = '';
    if (cheer && flashMsg) { party = toonNote(TOON.camel({ prop: 'heart' }), '<b>' + e(flashMsg.msg) + '</b> The camels say shukran!', 'cheer'); flashMsg = null; }
    cheer = null;
    return demoBanner() + party + flashHTML() + '<h1>Bag return</h1>' +
      '<p class="muted">At the collection point. Typing mistakes are caught: every code carries a check symbol.</p>' + body +
      (log ? '<h2>Recent returns</h2><div class="card"><table><tr><th>Camp</th><th class="num">Bags</th><th class="num">kg</th><th>Time</th></tr>' + log + '</table></div>' : '');
  };
  routes['return'].bind = function (code) {
    var look = document.getElementById('look');
    if (look) look.onsubmit = function (ev) {
      ev.preventDefault();
      var parsed = C.parseCode(form(look).code);
      if (!parsed) { flash('That code is not valid. Check the four symbols after TM-.', true); return render(); }
      if (!campByCode(parsed)) { flash(parsed + ' is valid but not registered on this device. Import the latest data or register it.', true); return render(); }
      location.hash = '#/return/' + parsed;
    };
    var ret = document.getElementById('ret');
    if (ret) ret.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(ret), c = campByCode(code), t = now();
      var bags = +o.bags || 0, kg = +o.kg || 0;
      c.bagsReturned += bags; c.kgReturned += kg;
      if (o.leaving && !c.departedAt) c.departedAt = t;
      db.returns.push({ code: c.code, bags: bags, kg: kg, extra: +o.extra || 0, at: t });
      save();
      var st = C.campStatus(c, t);
      if (st === 'returned') cheer = c.code;
      flash(st === 'returned'
        ? c.code + ': all bags back. Refund AED ' + c.deposit + ' and give a raffle ticket.'
        : c.code + ': ' + (c.bagsIssued - c.bagsReturned) + ' bag(s) still out. Crew will be alerted when the camp leaves.');
      location.hash = '#/return';
    };
  };

  // ---------- map ----------
  var COLORS = { active: '#6aa7cf', returned: '#64b088', partial: '#eeb04b', missing: '#e46f5c', cleared: '#a89e95' };
  function mapSVG(opts) {
    opts = opts || {};
    var wind = db.settings.wind, t = now();
    var pts = [];
    db.camps.forEach(function (c) { if (c.x != null) pts.push([c.x, c.y]); });
    db.zones.forEach(function (z) { pts.push([z.x - z.side / 2, z.y - z.side / 2], [z.x + z.side / 2, z.y + z.side / 2]); });
    db.reports.forEach(function (r) { if (r.x != null) pts.push([r.x, r.y]); });
    db.camps.forEach(function (c) {
      var st = C.campStatus(c, t);
      if (c.x == null || (st !== 'missing' && st !== 'partial') || !wind.speed) return;
      var d = C.driftOffset(wind, Math.max(1, (t - (c.departedAt || c.expectedDeparture || t)) / C.HOUR));
      pts.push([c.x + d.dx, c.y + d.dy]);
    });
    if (!pts.length) return '<div class="card muted">Nothing to map yet. Camps, zones and sightings with a location appear here.</div>';
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    var pad = 250;
    minX -= pad; maxX += pad; minY -= pad; maxY += pad;
    var span = Math.max(maxX - minX, maxY - minY, 1000);
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    minX = cx - span / 2; minY = cy - span / 2;
    var W = 800, s = W / span;
    function X(x) { return ((x - minX) * s).toFixed(1); }
    function Y(y) { return (W - (y - minY) * s).toFixed(1); }
    var g = [];
    var step = span > 4000 ? 1000 : span > 2000 ? 500 : 250;
    for (var gx = Math.ceil(minX / step) * step; gx < minX + span; gx += step) g.push('<line x1="' + X(gx) + '" y1="0" x2="' + X(gx) + '" y2="' + W + '" stroke="#ecd0a6" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round"/>');
    for (var gy = Math.ceil(minY / step) * step; gy < minY + span; gy += step) g.push('<line x1="0" y1="' + Y(gy) + '" x2="' + W + '" y2="' + Y(gy) + '" stroke="#ecd0a6" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round"/>');
    db.zones.forEach(function (z) {
      var col = z.arm === 'pilot' ? '#4f9a76' : '#8a7768';
      var half = Math.max(z.side / 2 * s, 11); // at least 22 px so small zones stay visible
      g.push('<rect x="' + (+X(z.x) - half).toFixed(1) + '" y="' + (+Y(z.y) - half).toFixed(1) + '" width="' + (half * 2).toFixed(1) + '" height="' + (half * 2).toFixed(1) +
        '" rx="6" fill="' + (z.arm === 'pilot' ? '#c6e8d3' : '#fffdf9') + '" fill-opacity=".9" stroke="' + col + '" stroke-dasharray="' + (z.arm === 'pilot' ? '0' : '5 4') + '" stroke-width="2.5"><title>' + e(z.id + ' (' + z.arm + ' zone)') + '</title></rect>');
      g.push('<text x="' + X(z.x) + '" y="' + (+Y(z.y) + half + 16).toFixed(1) + '" text-anchor="middle" font-size="12" fill="' + col + '">' + e(z.id) + '</text>');
    });
    // problem camps carry their priority number, matching the list below the map
    var rank = {}, pins = [];
    db.camps.map(function (c) { return { c: c, r: C.riskScore(c, t, wind) }; })
      .filter(function (q) { return q.r > 0; }).sort(function (a, b) { return b.r - a.r; })
      .forEach(function (q, i) { rank[q.c.code] = i + 1; });
    db.camps.forEach(function (c) {
      if (c.x == null) return;
      var st = C.campStatus(c, t);
      if ((st === 'missing' || st === 'partial') && wind.speed) {
        var left = c.departedAt || c.expectedDeparture || t;
        var d = C.driftOffset(wind, Math.max(1, (t - left) / C.HOUR));
        g.push('<line x1="' + X(c.x) + '" y1="' + Y(c.y) + '" x2="' + X(c.x + d.dx) + '" y2="' + Y(c.y + d.dy) +
          '" stroke="#e46f5c" stroke-width="2.5" stroke-dasharray="5 5" stroke-linecap="round" marker-end="url(#arr)"/>');
      }
      var title = '<title>' + e(c.code + ' ' + c.name + ' (' + st + ')') + '</title>';
      if (rank[c.code]) {
        pins.push('<g class="pin"><circle cx="' + X(c.x) + '" cy="' + Y(c.y) + '" r="13" fill="' + COLORS[st] + '" stroke="#fff" stroke-width="3">' + title + '</circle>' +
          '<text class="rank" x="' + X(c.x) + '" y="' + (+Y(c.y) + 5) + '" text-anchor="middle" font-size="14" fill="#fff">' + rank[c.code] + '</text></g>');
      } else {
        g.push('<circle cx="' + X(c.x) + '" cy="' + Y(c.y) + '" r="6" fill="' + COLORS[st] + '" stroke="#fff" stroke-width="2.5">' + title + '</circle>');
      }
    });
    db.reports.forEach(function (r) {
      if (r.x == null) return;
      var px = +X(r.x), py = +Y(r.y);
      g.push('<path d="M' + px + ' ' + (py - 8) + ' L' + (px + 7) + ' ' + (py + 5) + ' L' + (px - 7) + ' ' + (py + 5) + 'Z" fill="#a796d8" stroke="#fff" stroke-width="2" stroke-linejoin="round"><title>' +
        e('Sighting: ' + r.count + ' ' + r.type + (r.animal ? ' (animal contact)' : '')) + '</title></path>');
    });
    g.push.apply(g, pins);
    // wind arrow and scale
    var to = ((wind.from + 180) % 360) * Math.PI / 180;
    var ax = 60, ay = 60, len = 34;
    g.push('<circle cx="' + ax + '" cy="' + ay + '" r="46" fill="#fffdf9"/><circle cx="' + ax + '" cy="' + ay + '" r="46" fill="none" stroke="#cfe7f1" stroke-width="5"/>');
    g.push('<line x1="' + (ax - Math.sin(to) * len / 2) + '" y1="' + (ay + Math.cos(to) * len / 2) + '" x2="' + (ax + Math.sin(to) * len / 2) + '" y2="' + (ay - Math.cos(to) * len / 2) +
      '" stroke="#5b9cc4" stroke-width="5" stroke-linecap="round" marker-end="url(#warr)"/>');
    g.push('<text x="' + ax + '" y="' + (ay + 38) + '" font-size="11" text-anchor="middle">wind ' + wind.speed + ' km/h</text>');
    g.push('<text x="' + (W - 20) + '" y="24" font-size="16" font-weight="700" text-anchor="middle">N ↑</text>');
    var bar = step * s;
    g.push('<line x1="20" y1="' + (W - 20) + '" x2="' + (20 + bar) + '" y2="' + (W - 20) + '" stroke="#3a2e2a" stroke-width="4" stroke-linecap="round"/>');
    g.push('<text x="20" y="' + (W - 28) + '" font-size="12">' + step + ' m</text>');
    return '<svg class="map" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="Map of camps and survey zones">' +
      '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e46f5c"/></marker>' +
      '<marker id="warr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5b9cc4"/></marker></defs>' +
      g.join('') + '</svg>' +
      '<div class="legend">' + Object.keys(COLORS).map(function (k) { return '<span><i style="background:' + COLORS[k] + '"></i>' + k + '</span>'; }).join('') +
      '<span><i style="background:#a796d8;border-radius:2px"></i>sighting</span><span>dashed red = likely drift of lost plastic</span></div>';
  }

  routes.crew = function () {
    var t = now(), wind = db.settings.wind;
    var s = C.schemeStats(db.camps, t);
    var queue = db.camps.map(function (c) { return { c: c, risk: C.riskScore(c, t, wind) }; })
      .filter(function (q) { return q.risk > 0; })
      .sort(function (a, b) { return b.risk - a.risk; });
    var rows = queue.map(function (q, i) {
      var c = q.c, left = c.departedAt || c.expectedDeparture;
      var d = C.driftOffset(wind, Math.max(1, (t - left) / C.HOUR));
      var dist = Math.round(Math.hypot(d.dx, d.dy));
      return '<tr><td class="num">' + (i + 1) + '</td><td><b>' + e(c.code) + '</b><br><span class="muted">' + e(c.name) + '</span></td><td>' + pill(C.campStatus(c, t)) +
        (c.nearGrazing ? '<br><span class="muted">near grazing</span>' : '') + '</td><td class="num">' + (c.bagsIssued - c.bagsReturned) + '</td><td>' + ago(left) +
        '</td><td>' + (c.x != null ? c.x + ' E, ' + c.y + ' N<br><span class="muted">search ' + dist + ' m downwind</span>' : '<span class="muted">no location</span>') +
        '</td><td class="num"><b>' + q.risk + '</b></td><td><button class="small" data-clear="' + e(c.code) + '">Cleared</button></td></tr>';
    }).join('');
    return demoBanner() + emptyNote() + flashHTML() + '<h1>Crew dispatch</h1>' +
      '<p class="muted">Camps that left without returning their bags, ranked by bags still out, hours since departure, wind and nearness to camels. Go to the top of the list first, before wind spreads it.</p>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + s.camps + '</b><span>camps registered</span></div>' +
      '<div class="stat"><b>' + Math.round(s.returnRate * 100) + '%</b><span>bags returned (' + s.bagsReturned + '/' + s.bagsIssued + ')</span></div>' +
      '<div class="stat"><b>' + num(s.kgReturned, 0) + ' kg</b><span>waste back for disposal</span></div>' +
      '<div class="stat"><b>' + queue.length + '</b><span>sites to check</span></div></div>' +
      '<form class="card row" id="wind"><label style="flex:1">Wind from<select name="from">' + compassOptions(wind.from) + '</select></label>' +
      '<label style="flex:1">Wind speed (km/h)<input name="speed" type="number" min="0" value="' + wind.speed + '"></label><button>Update wind</button>' +
      '<button type="button" class="ghost" id="live">Get live wind</button>' +
      (wind.source ? '<span class="muted small" style="flex-basis:100%">' + e(wind.source) + '</span>' : '') + '</form>' +
      mapSVG() +
      '<h2>Priority list</h2><div class="card">' + (rows ? '<table><tr><th class="num">#</th><th>Camp</th><th>Status</th><th class="num">Bags out</th><th>Left</th><th>Where</th><th class="num">Risk</th><th></th></tr>' + rows + '</table>'
        : toonNote(TOON.camel({ prop: 'heart' }), 'No camp has left bags unaccounted for. The dunes are clean!')) + '</div>' +
      (rows ? assistHTML('brief', 'Crew briefing', 'Najma turns the top of this list into a short WhatsApp message for the crew, in English and Arabic.', { button: 'Write the briefing' }) : '');
  };
  function crewFacts() {
    var t = now(), wind = db.settings.wind;
    var top = db.camps.map(function (c) { return { c: c, risk: C.riskScore(c, t, wind) }; })
      .filter(function (q) { return q.risk > 0; }).sort(function (a, b) { return b.risk - a.risk; }).slice(0, 8);
    return {
      wind: { from: compassName(wind.from), speed_kmh: wind.speed },
      stops: top.map(function (q, i) {
        var c = q.c, left = c.departedAt || c.expectedDeparture;
        var d = C.driftOffset(wind, Math.max(1, (t - left) / C.HOUR));
        return {
          rank: i + 1, camp: c.code, name: c.name, status: C.campStatus(c, t), bags_out: c.bagsIssued - c.bagsReturned,
          hours_since_left: Math.round((t - left) / C.HOUR), near_camel_grazing: !!c.nearGrazing,
          location: c.x != null ? c.x + ' m east, ' + c.y + ' m north of festival centre' : 'unknown',
          search_downwind: c.x != null ? Math.round(Math.hypot(d.dx, d.dy)) + ' m to the ' + compassName(Math.atan2(d.dx, d.dy) * 180 / Math.PI + 360) : ''
        };
      }),
      sightings_last_24h: db.reports.filter(function (r) { return t - r.at < 24 * C.HOUR; }).map(function (r) {
        return { what: r.type, count: r.count, animals_present: r.animal, where: r.x != null ? r.x + ' m east, ' + r.y + ' m north' : '', note: r.note };
      })
    };
  }
  var BRIEF_SYSTEM = 'You write dispatch messages for a volunteer clean-up crew at Tal Moreeb during Liwa International Festival (UAE). ' +
    'Plastic left by campers blows into the desert and is eaten by grazing camels. You get the priority list as JSON. ' +
    'Write a WhatsApp message for the crew: a one-line opener with the wind, then the stops as a numbered list in exactly the given order ' +
    '(never reorder or add stops), each with camp code, bags out, where to search downwind, and a few words on why it matters (camels nearby, long time out). ' +
    'Mention sightings with animals present at the end. Under 130 words, plain text, no markdown headings, at most two emoji. ' +
    'Give the same message in English (en) and in clear, friendly Arabic suitable for the UAE (ar). Keep camp codes, numbers and directions exactly as given.';
  var BRIEF_SCHEMA = { type: 'object', properties: { en: { type: 'string' }, ar: { type: 'string' } }, required: ['en', 'ar'], additionalProperties: false };
  routes.crew.bind = function () {
    var w = document.getElementById('wind');
    w.onsubmit = function (ev) { ev.preventDefault(); var o = form(w); db.settings.wind = { from: (+o.from || 0) % 360, speed: +o.speed || 0, source: 'Entered by hand ' + fmtTime(now()) }; save(); render(); };
    document.getElementById('live').onclick = function () {
      var b = this; b.textContent = 'Fetching…';
      function fetchAt(lat, lon) {
        // Open-Meteo: free weather API, no key. Only the coordinates are sent.
        fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) + '&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh')
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function (j) {
            db.settings.wind = { from: Math.round(j.current.wind_direction_10m) % 360, speed: Math.round(j.current.wind_speed_10m), source: 'Live from Open-Meteo, ' + fmtTime(now()) };
            save(); flash('Wind updated: ' + db.settings.wind.speed + ' km/h from ' + compassName(db.settings.wind.from) + '.'); render();
          })
          .catch(function (err) { flash('Could not get live wind (' + err.message + '). Enter it by hand.', true); render(); });
      }
      var c = db.settings.centre;
      if (c) return fetchAt(c.lat, c.lon);
      locate(function (pos, err) { if (!pos) { flash('Need a location for live wind: ' + err, true); return render(); } fetchAt(pos.lat, pos.lon); });
    };
    bindAssist('brief', function () {
      return window.AI.ask({ system: BRIEF_SYSTEM, schema: BRIEF_SCHEMA, user: JSON.stringify(crewFacts()) }, aiSettings());
    }, function (d, out) {
      out.innerHTML = '<div class="grid2"><div><h3>English</h3><pre class="msg" dir="auto">' + e(d.en) + '</pre>' + shareButtons(d.en) + '</div>' +
        '<div><h3 lang="ar">بالعربية</h3><pre class="msg" dir="rtl" lang="ar">' + e(d.ar) + '</pre>' + shareButtons(d.ar) + '</div></div>';
      bindCopy(out);
    });
    view.querySelectorAll('[data-clear]').forEach(function (b) {
      b.onclick = function () {
        var c = campByCode(b.getAttribute('data-clear'));
        var items = prompt('Items picked up at and downwind of ' + c.code + '?', '0');
        if (items === null) return;
        c.clearedAt = now();
        db.clears.push({ code: c.code, items: +items || 0, at: c.clearedAt });
        save(); flash(c.code + ' marked cleared, ' + (+items || 0) + ' items collected.'); render();
      };
    });
  };

  // ---------- survey ----------
  routes.survey = function () {
    var a = C.analyse(db.zones, db.counts);
    var zoneOpts = db.zones.map(function (z) { return '<option>' + e(z.id) + '</option>'; }).join('');
    var zrows = a.rows.map(function (r) {
      var z = db.zones.find(function (q) { return q.id === r.id; });
      var n = db.counts.filter(function (c) { return c.zoneId === r.id; }).length;
      return '<tr><td><b>' + e(r.id) + '</b></td><td><span class="pill a-' + r.arm + '">' + r.arm + '</span></td><td class="num">' + z.side + '×' + z.side + ' m</td><td class="num">' + n +
        '</td><td class="num">' + num(r.baseline) + '</td><td class="num">' + num(r.after) + '</td><td class="num">' + (isFinite(r.pct) ? num(r.pct, 0) + '%' : '—') + '</td></tr>';
    }).join('');
    var verdict = verdictHTML(a);
    var log = db.counts.slice(-8).reverse().map(function (c) {
      return '<tr><td>' + e(c.zoneId) + '</td><td>' + e(c.phase) + '</td><td>' + e(c.date) + '</td><td class="num">' + C.countTotal(c) + '</td><td>' + e(c.by || '') + '</td></tr>';
    }).join('');
    return demoBanner() + emptyNote() + flashHTML() + '<h1>Litter survey</h1>' +
      '<p class="muted">Fixed 50 × 50 m zones near camping areas. <b>Baseline</b>: count and clear everything already there before launch. <b>After</b>: count and clear the new litter left after each busy weekend. Pilot zones get Athar bags and tags; control zones get nothing extra. Method: docs/pilot-protocol.md.</p>' +
      '<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Result</h2><a class="btn" href="#/evidence">Evidence report for judges →</a></div>' + verdict + '</div>' +
      '<div class="card"><table><tr><th>Zone</th><th>Arm</th><th class="num">Size</th><th class="num">Counts</th><th class="num">Baseline /1000m²</th><th class="num">After /1000m²</th><th class="num">Change</th></tr>' +
      (zrows || '<tr><td colspan="7" class="muted">No zones yet.</td></tr>') + '</table></div>' +
      '<h2>Record a count</h2><form class="card" id="cnt"><div class="grid">' +
      '<label>Zone<select name="zoneId" required>' + zoneOpts + '</select></label>' +
      '<label>Phase<select name="phase"><option value="baseline">baseline: count and clear before launch</option><option value="after">after: new litter since last clearing</option></select></label>' +
      '<label>Date<input name="date" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label>' +
      '<label>Counter initials<input name="by" maxlength="4"></label>' +
      C.CATEGORIES.map(function (k) { return '<label>' + ({ bags: 'Plastic bags', bottles: 'Bottles', rope: 'Rope / twine', food: 'Food packaging', other: 'Other plastic' })[k] + '<input name="' + k + '" type="number" min="0" value="0"></label>'; }).join('') +
      '</div><button>Save count</button></form>' +
      (log ? '<div class="card"><table><tr><th>Zone</th><th>Phase</th><th>Date</th><th class="num">Items</th><th>By</th></tr>' + log + '</table></div>' : '') +
      '<h2>Add a zone</h2><form class="card" id="zone"><div class="grid">' +
      '<label>Zone ID<input name="id" required placeholder="P1, C1…"></label>' +
      '<label>Arm<select name="arm"><option value="pilot">pilot</option><option value="control">control</option></select></label>' +
      '<label>Side length (m)<input name="side" type="number" min="10" value="50"></label>' +
      '</div>' + locFields + '<button style="margin-top:10px">Add zone</button></form>';
  };
  function pctTxt(x) { return isFinite(x) ? Math.round(x * 100) + '%' : '—'; }
  function verdictHTML(a) {
    if (!isFinite(a.afterDiff)) return '<span class="muted">Needs at least one pilot and one control zone with an "after" count.</span>';
    var sig = a.p <= 0.05 ? 'This is unlikely to be chance.' : a.p <= 0.1 ? 'Suggestive, but more zones or weekends would make it firmer.' : 'Not yet distinguishable from chance: more zones or weekends needed.';
    return '<p class="headline">Pilot zones had <b>' + pctTxt(a.reduction) + ' less</b> new litter than control zones.</p>' +
      '<p><b>' + num(a.pilotAfter) + '</b> items per 1,000 m² left in pilot zones vs <b>' + num(a.controlAfter) + '</b> in control zones (' + a.nPilot + ' v ' + a.nControl + ' zones). ' +
      'One-sided p = <b>' + num(a.p, 3) + '</b> by ' + e(a.method) + '; the smallest p this many zones can give is ' + num(a.minP, 3) + '. ' + sig + '</p>' +
      (isFinite(a.pilotBaseline) && isFinite(a.controlBaseline) ? '<p class="muted">Balance check: before launch, pilot zones held ' + num(a.pilotBaseline) + ' and control zones ' + num(a.controlBaseline) + ' items per 1,000 m².' +
        (isFinite(a.did) ? ' Measured against each zone\'s own baseline (difference-in-differences): ' + num(a.did, 1) + ' items per 1,000 m², p = ' + num(a.pDid, 3) + '.' : '') + '</p>' : '') +
      barChart(a);
  }
  function barChart(a) {
    var rows = a.rows.filter(function (r) { return isFinite(r.after); })
      .sort(function (x, y) { return x.arm === y.arm ? (x.id < y.id ? -1 : 1) : (x.arm === 'pilot' ? -1 : 1); });
    var max = 1;
    rows.forEach(function (r) { max = Math.max(max, isFinite(r.baseline) ? r.baseline : 0, r.after); });
    var bw = 24, gap = 18, H = 160, W = rows.length * (bw * 2 + gap) + 40;
    var g = rows.map(function (r, i) {
      var x = 30 + i * (bw * 2 + gap), hb = isFinite(r.baseline) ? r.baseline / max * H : 0, ha = r.after / max * H;
      var col = r.arm === 'pilot' ? '#64b088' : '#a89e95';
      return '<rect x="' + x + '" y="' + (H - hb + 10) + '" width="' + bw + '" height="' + hb + '" fill="' + col + '" opacity=".3"><title>' + e(r.id) + ' baseline ' + num(r.baseline) + '</title></rect>' +
        '<rect x="' + (x + bw) + '" y="' + (H - ha + 10) + '" width="' + bw + '" height="' + ha + '" fill="' + col + '"><title>' + e(r.id) + ' after ' + num(r.after) + '</title></rect>' +
        '<text x="' + (x + bw) + '" y="' + (H + 26) + '" font-size="12" text-anchor="middle">' + e(r.id) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + Math.max(W, 200) + ' ' + (H + 34) + '" style="width:100%;max-width:' + Math.max(W, 200) * 1.4 + 'px">' +
      '<line x1="24" y1="' + (H + 10) + '" x2="' + W + '" y2="' + (H + 10) + '" stroke="#3a2e2a" stroke-width="2"/>' + g + '</svg>' +
      '<div class="legend"><span>light bar = baseline (before launch), solid = new litter after weekends</span><span><i style="background:#64b088"></i>pilot</span><span><i style="background:#a89e95"></i>control</span><span>items per 1,000 m²</span></div>';
  }
  routes.survey.bind = function () {
    var cnt = document.getElementById('cnt'), zone = document.getElementById('zone');
    bindGps(zone);
    cnt.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(cnt);
      if (!o.zoneId) { flash('Add a zone first.', true); return render(); }
      var rec = { zoneId: o.zoneId, phase: o.phase, date: o.date, by: o.by, at: now() };
      C.CATEGORIES.forEach(function (k) { rec[k] = +o[k] || 0; });
      db.counts.push(rec); save();
      flash('Saved: ' + C.countTotal(rec) + ' items in ' + o.zoneId + ' (' + o.phase + ').'); render();
    };
    zone.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(zone);
      var id = o.id.trim().toUpperCase();
      if (db.zones.some(function (z) { return z.id === id; })) { flash('Zone ' + id + ' already exists.', true); return render(); }
      var side = +o.side || 50;
      db.zones.push({ id: id, arm: o.arm, side: side, area: side * side, x: +o.x || 0, y: +o.y || 0, lat: o.lat ? +o.lat : null, lon: o.lon ? +o.lon : null });
      save(); flash('Zone ' + id + ' added.'); render();
    };
  };

  // ---------- sightings ----------
  routes.report = function () {
    var list = db.reports.slice().reverse().map(function (r) {
      return '<tr><td>' + fmtTime(r.at) + '</td><td>' + e(r.type) + '</td><td class="num">' + r.count + '</td><td>' + (r.animal ? '<b>yes</b>' : '') + '</td><td>' + e(r.who) +
        '</td><td>' + (r.x != null ? r.x + ' E, ' + r.y + ' N' : '') + '</td><td>' + e(r.note) + '</td></tr>';
    }).join('');
    return demoBanner() + flashHTML() + '<h1>Plastic sightings</h1>' +
      toonNote(TOON.camel({ mood: 'worried', prop: 'bag' }), '<b>Seen plastic out in the dunes?</b> Tell the crew where. Camel owners, rangers and visitors all welcome. Sightings appear on the crew map.') +
      assistHTML('sightAI', 'Say it in your own words', 'Arabic or English, typed or pasted from WhatsApp. Najma fills in the form below; you check it and press Send.',
        { button: 'Fill the form for me', placeholder: 'e.g. شفت أكياس كثيرة عند السياج غرب المواقف والبوش ترعى جنبها' }) +
      '<form class="card" id="rep"><input type="hidden" name="raw"><div class="grid">' +
      '<label>What<select name="type"><option>bags</option><option>bottles</option><option>rope</option><option>food packaging</option><option>mixed</option></select></label>' +
      '<label>Roughly how many<input name="count" type="number" min="1" value="1"></label>' +
      '<label>Reported by<select name="who"><option>camel owner</option><option>ranger</option><option>volunteer</option><option>visitor</option></select></label>' +
      '</div><label><input type="checkbox" name="animal"> Camels or other animals were at or eating it</label>' +
      '<label>Note<input name="note" placeholder="e.g. caught on fence west of the car park"></label>' + locFields +
      '<button style="margin-top:10px">Send sighting</button></form>' +
      (list ? '<div class="card"><table><tr><th>When</th><th>What</th><th class="num">#</th><th>Animal</th><th>By</th><th>Where</th><th>Note</th></tr>' + list + '</table></div>' : '');
  };
  var SIGHT_SYSTEM = 'You read plastic sighting reports from the desert around Tal Moreeb, Liwa, in the UAE. They come from camel owners, rangers, ' +
    'volunteers and visitors, in Arabic (often Gulf dialect), English or a mix, sometimes pasted from WhatsApp. Fill the sighting form. ' +
    'type: the main kind of plastic, or "mixed" if several kinds. count: best estimate of how many items (1 if unclear). ' +
    'who: the reporter\'s role only if the text says or clearly implies it, else "not stated". ' +
    'animal: true only if camels or other animals are at, next to or eating the plastic. ' +
    'note: one short English sentence for the crew: where it is (landmarks, directions, distances, place names transliterated) and anything else useful. ' +
    'translation: an English translation of the whole message if it is not in English, else an empty string. ' +
    'missing: what the crew would still need to know to find it (for example "exact location"), or an empty string. Never invent details.';
  var SIGHT_SCHEMA = {
    type: 'object', additionalProperties: false, required: ['type', 'count', 'who', 'animal', 'note', 'translation', 'missing'],
    properties: {
      type: { type: 'string', enum: ['bags', 'bottles', 'rope', 'food packaging', 'mixed'] },
      count: { type: 'integer' },
      who: { type: 'string', enum: ['camel owner', 'ranger', 'volunteer', 'visitor', 'not stated'] },
      animal: { type: 'boolean' }, note: { type: 'string' }, translation: { type: 'string' }, missing: { type: 'string' }
    }
  };
  routes.report.bind = function () {
    var f = document.getElementById('rep');
    bindGps(f);
    bindAssist('sightAI', function (text) {
      f.querySelector('[name=raw]').value = text;
      return window.AI.ask({ system: SIGHT_SYSTEM, schema: SIGHT_SCHEMA, user: text }, aiSettings());
    }, function (d, out) {
      f.querySelector('[name=type]').value = d.type;
      f.querySelector('[name=count]').value = Math.max(1, d.count | 0);
      if (d.who !== 'not stated') f.querySelector('[name=who]').value = d.who;
      f.querySelector('[name=animal]').checked = !!d.animal;
      f.querySelector('[name=note]').value = d.note;
      f.classList.add('filled');
      out.innerHTML = (d.translation ? '<p class="small"><b>In English:</b> ' + e(d.translation) + '</p>' : '') +
        (d.missing ? '<div class="note slim">Still needed: ' + e(d.missing) + '. Ask the reporter, or add a GPS point below.</div>' : '');
    });
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(f);
      db.reports.push({ type: o.type, count: +o.count || 1, who: o.who, animal: !!o.animal, note: o.note, raw: o.raw || undefined, x: o.x === '' ? null : +o.x, y: o.y === '' ? null : +o.y, lat: o.lat ? +o.lat : null, lon: o.lon ? +o.lon : null, at: now() });
      save(); flash('Sighting saved. Thank you.'); render();
    };
  };

  // ---------- user tests (Milestone 3: tested with real people) ----------
  routes.tests = function () {
    var rows = db.tests.slice().reverse().map(function (t, i) {
      return '<tr><td>' + fmtTime(t.at) + '</td><td>' + e(t.role) + '</td><td>' + e(t.task) + '</td><td><span class="pill ' + (t.result === 'completed' ? 's-returned' : t.result === 'with help' ? 's-partial' : 's-missing') + '">' + e(t.result) + '</span></td>' +
        '<td class="num">' + (t.seconds ? t.seconds + ' s' : '') + '</td><td>' + e(t.quote) + '</td><td>' + e(t.change) + '</td><td><button class="small ghost" data-del="' + (db.tests.length - 1 - i) + '">×</button></td></tr>';
    }).join('');
    return flashHTML() + '<h1>User tests</h1>' +
      '<p class="muted">Log every session where a real person uses Athar: a camping family at check-in or return, a gate or collection volunteer, a clean-up crew member, a camel owner. Record the task, whether they managed, what they said and what you changed. This log goes into the evidence report. Only log real sessions.</p>' +
      '<form class="card" id="tf"><div class="grid">' +
      '<label>Who (no names needed)<select name="role"><option>camping family</option><option>gate / collection volunteer</option><option>clean-up crew</option><option>camel owner</option><option>festival staff</option><option>other</option></select></label>' +
      '<label>Task given<select name="task"><option>register a camp and print the tag</option><option>return bags with the code</option><option>find the next site on the crew map</option><option>report a plastic sighting</option><option>record a litter count</option><option>read the camp tag and explain it back</option><option>other</option></select></label>' +
      '<label>Result<select name="result"><option>completed</option><option>with help</option><option>gave up</option></select></label>' +
      '<label>Time taken (seconds)<input name="seconds" type="number" min="0"></label></div>' +
      '<label>What they said (their words)<input name="quote"></label>' +
      '<label>What we changed because of it<input name="change"></label><button>Add test session</button></form>' +
      '<div class="card" style="overflow-x:auto">' + (rows ? '<table><tr><th>When</th><th>Who</th><th>Task</th><th>Result</th><th class="num">Time</th><th>They said</th><th>We changed</th><th></th></tr>' + rows + '</table>' : '<span class="muted">No sessions logged yet. Milestone 3 needs at least 2 real people.</span>') + '</div>';
  };
  routes.tests.bind = function () {
    var f = document.getElementById('tf');
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(f);
      db.tests.push({ at: now(), role: o.role, task: o.task, result: o.result, seconds: +o.seconds || 0, quote: o.quote.trim(), change: o.change.trim() });
      save(); flash('Test session logged (' + db.tests.length + ' so far).'); render();
    };
    view.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { if (confirm('Remove this session?')) { db.tests.splice(+b.getAttribute('data-del'), 1); save(); render(); } };
    });
  };

  // ---------- evidence report: one printable page for the judges ----------
  routes.evidence = function () {
    var t = now(), a = C.analyse(db.zones, db.counts), s = C.schemeStats(db.camps, t);
    var items = db.clears.reduce(function (n, c) { return n + c.items; }, 0);
    var animal = db.reports.filter(function (r) { return r.animal; }).length;
    var hrs = db.clears.map(function (c) { var camp = campByCode(c.code); var left = camp && (camp.departedAt || camp.expectedDeparture); return left ? (c.at - left) / C.HOUR : NaN; }).filter(isFinite).sort(function (x, y) { return x - y; });
    var medH = hrs.length ? hrs[Math.floor(hrs.length / 2)] : NaN;
    var zrows = a.rows.map(function (r) {
      return '<tr><td>' + e(r.id) + '</td><td>' + r.arm + '</td><td class="num">' + num(r.baseline) + '</td><td class="num">' + num(r.after) + '</td></tr>';
    }).join('');
    var trows = db.tests.map(function (x) { return '<tr><td>' + fmtTime(x.at) + '</td><td>' + e(x.role) + '</td><td>' + e(x.task) + '</td><td>' + e(x.result) + '</td><td>' + e(x.quote) + '</td><td>' + e(x.change) + '</td></tr>'; }).join('');
    var done = db.tests.filter(function (x) { return x.result === 'completed'; }).length;
    return '<div class="noprint row" style="margin-bottom:12px"><button onclick="print()">Print / save as PDF</button><a class="btn ghost" href="#/survey">Back</a></div>' +
      (db.demo ? '<div class="note" style="margin-bottom:12px">DEMO DATA. Every number below is invented. Do not submit this report.</div>' : '') +
      '<article class="report">' +
      '<header><div class="ar" lang="ar">أثر</div><h1>Athar: evidence report</h1><p>Tatweer Hackathon · Track 1: Environment · generated ' + fmtTime(t) + '</p></header>' +
      '<h2>What we protect, and what threatens it</h2><p>The desert around Tal Moreeb and the camels and wildlife that graze it. The threat is plastic (bags, bottles, rope, food packaging) left at campsites during Liwa International Festival, carried by wind and eaten by camels. Plastic causes about 1% of camel deaths in the UAE, with masses of up to 64 kg found in camel stomachs (Eriksen, Wernery et al., <i>Journal of Arid Environments</i>, 2021).</p>' +
      '<h2>What we built</h2><p>Every camp is registered at check-in, gets numbered bags and a tag with a camp code, and pays a refundable deposit. Returning the bags is logged against the code. Camps that leave without returning bags go to a crew map ranked by risk, with the likely wind drift, so crews reach the plastic before it spreads. Camel owners and rangers report sightings on the same map. Works offline.</p>' +
      '<h2>Evidence that it reduces the harm</h2>' + verdictHTML(a) +
      '<table><tr><th>Zone</th><th>Arm</th><th class="num">Baseline /1000 m²</th><th class="num">New litter after /1000 m²</th></tr>' + (zrows || '<tr><td colspan="4">No zones yet.</td></tr>') + '</table>' +
      '<h2>The scheme in numbers</h2><div class="stats">' +
      '<div class="stat"><b>' + s.camps + '</b><span>camps registered</span></div>' +
      '<div class="stat"><b>' + Math.round(s.returnRate * 100) + '%</b><span>bags returned (' + s.bagsReturned + ' of ' + s.bagsIssued + ')</span></div>' +
      '<div class="stat"><b>' + num(s.kgReturned, 0) + ' kg</b><span>waste returned for proper disposal</span></div>' +
      '<div class="stat"><b>' + db.clears.length + '</b><span>abandoned sites cleared by crews (' + items + ' items)</span></div>' +
      '<div class="stat"><b>' + (isFinite(medH) ? num(medH, 0) + ' h' : '—') + '</b><span>median time from camp leaving to crew clearing</span></div>' +
      '<div class="stat"><b>' + db.reports.length + '</b><span>sightings reported (' + animal + ' with animals present)</span></div></div>' +
      '<h2>Tested with real people</h2><p>' + db.tests.length + ' logged session(s), ' + done + ' completed without help.</p>' +
      '<table><tr><th>When</th><th>Who</th><th>Task</th><th>Result</th><th>They said</th><th>We changed</th></tr>' + (trows || '<tr><td colspan="6">No sessions logged yet.</td></tr>') + '</table>' +
      '<h2>How we measured</h2><ul>' +
      '<li><b>Zones:</b> fixed 50 × 50 m squares next to camping areas, at least 300 m apart, paired by camp density and split into pilot and control by coin toss.</li>' +
      '<li><b>Counts:</b> walk the zone in 5 m lanes, count every plastic item bigger than a bottle cap, then remove it all. Baseline before launch; after each busy weekend.</li>' +
      '<li><b>Result:</b> new litter per 1,000 m², pilot vs control, with a one-sided permutation test over every way of choosing the pilot zones. Balance check and difference-in-differences shown alongside.</li>' +
      '<li><b>Raw data:</b> CSV exports of camps, returns and every count, plus dated photos of each zone.</li></ul>' +
      '</article>';
  };

  function emptyNote() {
    if (db.camps.length || db.counts.length) return '';
    return toonNote(TOON.camel({ prop: 'heart' }), '<b>Marhaba! I am Najma.</b> No data on this phone yet. <b>Reviewing the project?</b> <a href="#" id="loadDemo">Load demo data</a> to see camps, the crew map and the survey result (invented data, labelled as demo).', 'noprint');
  }

  // ---------- data ----------
  routes.data = function () {
    var c = db.settings.centre;
    return flashHTML() + '<h1>Data</h1>' +
      '<div class="card"><h2 style="margin-top:0">Export</h2><p class="muted">Each phone keeps its own records. At the end of every shift, export and merge into the shared sheet (or import here on the coordinator laptop).</p>' +
      '<div class="row"><button data-x="json">Full backup (JSON)</button><button class="ghost" data-x="camps">Camps CSV</button><button class="ghost" data-x="counts">Survey counts CSV</button><button class="ghost" data-x="returns">Returns CSV</button></div></div>' +
      '<div class="card"><h2 style="margin-top:0">Import / merge</h2><p class="muted">Merges another device\'s backup. Records already here are kept; new ones are added.</p><input type="file" id="imp" accept="application/json"></div>' +
      '<form class="card" id="set"><h2 style="margin-top:0">Settings</h2><div class="grid">' +
      '<label>Festival centre latitude<input name="lat" value="' + (c ? c.lat : '') + '" placeholder="set from first GPS fix"></label>' +
      '<label>Festival centre longitude<input name="lon" value="' + (c ? c.lon : '') + '"></label>' +
      '<label>Deposit (AED)<input name="deposit" type="number" value="' + e(db.settings.deposit) + '"></label>' +
      '</div><label>Return points (shown on tags)<input name="points" value="' + e(db.settings.points) + '"></label><button>Save settings</button></form>' +
      aiSettingsHTML() +
      '<div class="card"><h2 style="margin-top:0">Demo and reset</h2><div class="row"><button class="ghost" id="demo">Load demo data</button><button class="danger" id="wipe">Delete all data on this device</button></div></div>';
  };
  function aiSettingsHTML() {
    var a = aiSettings();
    return '<form class="card" id="aiset"><div class="assist-head">' + TOON.camel({ head: true }) + '<div><h2 style="margin:0">AI assistant</h2>' +
      '<span class="muted small">Najma reads free-text sightings (Arabic or English) and writes crew briefings. A person checks every answer before it is saved or sent. Uses Claude by Anthropic. Needs internet; the rest of Athar does not.</span></div></div>' +
      '<div class="grid" style="grid-template-columns:1fr"><label>Anthropic API key<input name="key" type="password" autocomplete="off" placeholder="sk-ant-…" value="' + e(a.key) + '"></label>' +
      '<label>or team proxy URL<input name="proxy" type="url" placeholder="https://athar-ai.example.workers.dev" value="' + e(a.proxy) + '"></label></div>' +
      '<p class="muted small">The key stays on this phone and is sent only to api.anthropic.com. On shared or public devices use the team proxy instead (see proxy/README.md).</p>' +
      '<div class="row"><button>Save</button><button type="button" class="ghost" id="aitest">Test the connection</button><span class="muted small" id="aimsg" role="status"></span></div></form>';
  }
  function bindAiSettings() {
    var f = document.getElementById('aiset');
    f.onsubmit = function (ev) { ev.preventDefault(); window.AI.setSettings(localStorage, form(f)); flash(window.AI.ready(aiSettings()) ? 'AI assistant is on for this phone.' : 'AI assistant is off.'); render(); };
    document.getElementById('aitest').onclick = function () {
      var m = document.getElementById('aimsg'), o = form(f);
      m.textContent = 'Testing…';
      window.AI.ask({ system: 'Answer with ok set to true.', user: 'Connection test.', schema: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'], additionalProperties: false } }, { key: o.key.trim(), proxy: o.proxy.trim() })
        .then(function (r) { m.textContent = r.error ? r.error : 'Connected. Press Save to keep it.'; });
    };
  }
  function mergeById(target, incoming, keyFn) {
    var seen = new Set(target.map(keyFn));
    (incoming || []).forEach(function (r) { if (!seen.has(keyFn(r))) { target.push(r); seen.add(keyFn(r)); } });
  }
  routes.data.bind = function () {
    bindAiSettings();
    view.querySelectorAll('[data-x]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-x'), stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
        if (k === 'json') return download('athar-' + stamp + '.json', JSON.stringify(db, null, 1), 'application/json');
        if (k === 'camps') return download('athar-camps-' + stamp + '.csv', C.toCSV(db.camps.map(function (c) {
          return Object.assign({}, c, { status: C.campStatus(c, now()), checkedIn: new Date(c.checkedInAt).toISOString(), departed: c.departedAt ? new Date(c.departedAt).toISOString() : '' });
        }), ['code', 'name', 'zone', 'tents', 'people', 'bagsIssued', 'bagsReturned', 'kgReturned', 'deposit', 'nearGrazing', 'x', 'y', 'lat', 'lon', 'checkedIn', 'departed', 'status']), 'text/csv');
        if (k === 'counts') return download('athar-counts-' + stamp + '.csv', C.toCSV(db.counts.map(function (c) {
          var z = db.zones.find(function (q) { return q.id === c.zoneId; }) || {};
          return Object.assign({ arm: z.arm, area: z.area, total: C.countTotal(c) }, c);
        }), ['zoneId', 'arm', 'area', 'phase', 'date', 'by'].concat(C.CATEGORIES, ['total'])), 'text/csv');
        if (k === 'returns') return download('athar-returns-' + stamp + '.csv', C.toCSV(db.returns.map(function (r) {
          return Object.assign({}, r, { time: new Date(r.at).toISOString() });
        }), ['code', 'bags', 'kg', 'extra', 'time']), 'text/csv');
      };
    });
    document.getElementById('imp').onchange = function (ev) {
      var file = ev.target.files[0]; if (!file) return;
      file.text().then(function (txt) {
        var d = JSON.parse(txt);
        mergeById(db.camps, d.camps, function (c) { return c.code; });
        // a camp's return totals may be newer on the other device: keep the larger
        (d.camps || []).forEach(function (c) {
          var mine = campByCode(c.code);
          if (c.bagsReturned > mine.bagsReturned) { mine.bagsReturned = c.bagsReturned; mine.kgReturned = c.kgReturned; }
          mine.departedAt = mine.departedAt || c.departedAt; mine.clearedAt = mine.clearedAt || c.clearedAt;
        });
        mergeById(db.returns, d.returns, function (r) { return r.code + r.at; });
        mergeById(db.zones, d.zones, function (z) { return z.id; });
        mergeById(db.counts, d.counts, function (c) { return c.zoneId + c.at; });
        mergeById(db.reports, d.reports, function (r) { return String(r.at) + r.type; });
        mergeById(db.clears, d.clears, function (r) { return r.code + r.at; });
        mergeById(db.tests, d.tests, function (r) { return String(r.at) + r.task; });
        db.seq = Math.max(db.seq, d.seq || 0);
        save(); flash('Merged ' + file.name + '.'); render();
      }).catch(function (err) { flash('Could not read that file: ' + err.message, true); render(); });
    };
    var set = document.getElementById('set');
    set.onsubmit = function (ev) {
      ev.preventDefault();
      var o = form(set);
      db.settings.centre = o.lat && o.lon ? { lat: +o.lat, lon: +o.lon } : db.settings.centre;
      db.settings.deposit = +o.deposit || 0; db.settings.points = o.points;
      save(); flash('Settings saved.'); render();
    };
    document.getElementById('demo').onclick = function () {
      if (db.camps.length && !confirm('Replace the data on this device with demo data?')) return;
      var keep = db.tests; db = demoData(); db.tests = keep; save(); flash('Demo data loaded.'); location.hash = '#/crew';
    };
    document.getElementById('wipe').onclick = function () {
      if (!confirm('Delete every camp, count and sighting on this device? Export first if you need them.')) return;
      db = blank(); save(); flash('All data deleted.'); render();
    };
  };

  // Invented data for demos only. Pilot zones get less new litter than control zones.
  function demoData() {
    var d = blank(); d.demo = true;
    var t = now(), r = 7;
    function rand() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    var zones = [['P1', 'pilot', -600, 400], ['P2', 'pilot', -200, 700], ['P3', 'pilot', 300, 500], ['P4', 'pilot', 700, 200],
      ['C1', 'control', -700, -500], ['C2', 'control', -100, -700], ['C3', 'control', 500, -400], ['C4', 'control', 900, -100]];
    zones.forEach(function (z) { d.zones.push({ id: z[0], arm: z[1], side: 50, area: 2500, x: z[2], y: z[3] }); });
    // baseline on 11 Dec: litter already there before launch, counted and cleared.
    // after on 14 Dec (first weekend) and 17 Dec (midweek): new litter since the last clearing.
    var split = [0.4, 0.25, 0.1, 0.2, 0.05];
    d.zones.forEach(function (z) {
      var base = 25 + Math.round(rand() * 20);
      var c = { zoneId: z.id, phase: 'baseline', date: '2026-12-11', by: 'DM', at: Date.UTC(2026, 11, 11, 4) };
      C.CATEGORIES.forEach(function (cat, i) { c[cat] = Math.round(base * 1.6 * split[i] * (0.85 + rand() * 0.3)); });
      d.counts.push(c);
      [['2026-12-14', 14], ['2026-12-17', 17]].forEach(function (day) {
        var f = (z.arm === 'pilot' ? 0.3 + rand() * 0.2 : 0.85 + rand() * 0.3) * (day[1] === 14 ? 0.8 : 0.45);
        var a = { zoneId: z.id, phase: 'after', date: day[0], by: 'DM', at: Date.UTC(2026, 11, day[1], 4) };
        C.CATEGORIES.forEach(function (cat, i) { a[cat] = Math.round(base * split[i] * f * (0.85 + rand() * 0.3)); });
        d.counts.push(a);
      });
    });
    var names = ['Al Mansoori', 'Al Mazrouei', 'Al Hameli', 'Al Falahi', 'Al Qubaisi', 'Al Romaithi', 'Al Suwaidi', 'Al Neyadi', 'Al Dhaheri', 'Al Ketbi', 'Bin Hamoodah', 'Al Marar'];
    d.zones.filter(function (z) { return z.arm === 'pilot'; }).forEach(function (z) {
      for (var i = 0; i < 9; i++) {
        var issued = 2 + Math.floor(rand() * 3), roll = rand();
        var ci = t - (40 + rand() * 60) * C.HOUR;
        var camp = {
          code: C.campCode(d.seq++), name: names[Math.floor(rand() * names.length)] + ' camp', phone: '', zone: z.id,
          tents: 1 + Math.floor(rand() * 3), people: 4 + Math.floor(rand() * 10), bagsIssued: issued, bagsReturned: 0, kgReturned: 0,
          deposit: 20, nearGrazing: rand() < 0.25,
          x: Math.round(z.x + (rand() - 0.5) * 260), y: Math.round(z.y + (rand() - 0.5) * 260), lat: null, lon: null,
          checkedInAt: ci, expectedDeparture: ci + (24 + rand() * 48) * C.HOUR
        };
        if (roll < 0.55) { camp.departedAt = t - rand() * 30 * C.HOUR; camp.bagsReturned = issued; camp.kgReturned = +(issued * (1.2 + rand())).toFixed(1); }
        else if (roll < 0.68) { camp.departedAt = t - rand() * 12 * C.HOUR; camp.bagsReturned = 1; camp.kgReturned = 1.4; }
        else if (roll < 0.8) { camp.departedAt = t - (2 + rand() * 14) * C.HOUR; }
        else { camp.expectedDeparture = t + (6 + rand() * 40) * C.HOUR; }
        if (camp.bagsReturned) d.returns.push({ code: camp.code, bags: camp.bagsReturned, kg: camp.kgReturned, extra: 0, at: camp.departedAt });
        d.camps.push(camp);
      }
    });
    d.reports.push({ type: 'bags', count: 6, who: 'camel owner', animal: true, note: 'herd grazing next to it', x: 900, y: -300, at: t - 5 * C.HOUR });
    d.reports.push({ type: 'rope', count: 2, who: 'ranger', animal: false, note: 'tangled in a ghaf shrub', x: 200, y: -200, at: t - 20 * C.HOUR });
    return d;
  }

  // ---------- router ----------
  function render() {
    var parts = (location.hash.replace(/^#\/?/, '') || 'checkin').split('/');
    var name = parts[0], arg = decodeURIComponent(parts[1] || '');
    var r = routes[name] || routes.checkin;
    view.innerHTML = r(arg);
    if (r.bind) r.bind(arg);
    var ld = document.getElementById('loadDemo');
    if (ld) ld.onclick = function (ev) { ev.preventDefault(); var keep = db.tests; db = demoData(); db.tests = keep; save(); render(); };
    document.querySelectorAll('#nav a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#/' + (name === 'tag' ? 'checkin' : name === 'evidence' ? 'survey' : name));
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  function net() { document.getElementById('net').textContent = navigator.onLine ? '' : '· Offline now: keep working, nothing is lost.'; }
  window.addEventListener('online', net); window.addEventListener('offline', net);
  net();
  render();
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js');
})();
