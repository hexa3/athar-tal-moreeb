/* Athar core logic: pure functions, no DOM. Used by the app and by the tests. */
(function (root) {
  'use strict';

  // 32 symbols, no 0/O/1/I so codes survive being read aloud or written on a bag.
  var ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  var PREFIX = 'TM';

  function checkChar(body) {
    var sum = 0;
    for (var i = 0; i < body.length; i++) {
      var v = ALPHABET.indexOf(body[i]);
      if (v < 0) return null;
      sum += v * (2 * i + 1); // odd weights are invertible mod 32, so any single typo changes the sum
    }
    return ALPHABET[sum % 32];
  }

  /** Camp code from a sequence number: TM-XXXC, three base-32 digits plus a check symbol. */
  function campCode(seq) {
    if (seq < 0 || seq >= 32 * 32 * 32) throw new Error('sequence out of range');
    // Spread consecutive numbers so neighbouring camps do not get near-identical codes.
    var n = (seq * 12345 + 7) % 32768;
    var body = ALPHABET[(n >> 10) & 31] + ALPHABET[(n >> 5) & 31] + ALPHABET[n & 31];
    return PREFIX + '-' + body + checkChar(body);
  }

  /** Normalise user input (lower case, spaces, O for 0...) and check it. Returns the code or null. */
  function parseCode(input) {
    if (!input) return null;
    var s = String(input).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (s.indexOf(PREFIX) === 0) s = s.slice(2);
    // O, 0, I and 1 are not in the alphabet, so a code containing them fails the check below.
    if (s.length !== 4) return null;
    var body = s.slice(0, 3);
    if (checkChar(body) !== s[3]) return null;
    return PREFIX + '-' + s;
  }

  var HOUR = 3600 * 1000;

  /**
   * Status of a camp at time `now`.
   * active   - checked in, still camping
   * returned - every bag issued came back
   * partial  - left, some bags back
   * missing  - left (or past expected departure) and no bag came back
   * cleared  - a crew has cleared the site
   */
  function campStatus(camp, now) {
    if (camp.clearedAt) return 'cleared';
    var returned = camp.bagsReturned || 0;
    if (returned >= camp.bagsIssued && camp.bagsIssued > 0) return 'returned';
    var gone = camp.departedAt || (camp.expectedDeparture && now > camp.expectedDeparture + 6 * HOUR);
    if (!gone) return 'active';
    return returned > 0 ? 'partial' : 'missing';
  }

  /** Wind multiplier: loose plastic starts moving fast above ~15 km/h. */
  function windFactor(kmh) {
    return 1 + Math.max(0, (kmh || 0) - 15) / 10;
  }

  /**
   * Crew priority for a camp that left plastic unaccounted for. Higher = go first.
   * Grows with bags still out, hours since departure (plastic spreads), and wind.
   */
  function riskScore(camp, now, wind) {
    var st = campStatus(camp, now);
    if (st !== 'missing' && st !== 'partial') return 0;
    var out = Math.max(0, camp.bagsIssued - (camp.bagsReturned || 0));
    var left = camp.departedAt || camp.expectedDeparture || now;
    var hours = Math.max(0, (now - left) / HOUR);
    var s = out * (1 + hours / 6) * windFactor(wind && wind.speed);
    if (camp.nearGrazing) s *= 1.5;
    return Math.round(s * 10) / 10;
  }

  /**
   * Where wind-blown litter from a camp is likely to be after `hours`.
   * wind.from is the meteorological direction the wind blows FROM, in degrees.
   * Returns an offset in metres {dx (east), dy (north)}. Light plastic moves at
   * a small fraction of wind speed and snags on vegetation, so this is capped.
   */
  function driftOffset(wind, hours) {
    if (!wind || !wind.speed) return { dx: 0, dy: 0 };
    var to = ((wind.from + 180) % 360) * Math.PI / 180;
    var metres = Math.min(1500, wind.speed * 1000 * 0.01 * hours); // 1% of wind run, max 1.5 km
    return { dx: Math.round(Math.sin(to) * metres), dy: Math.round(Math.cos(to) * metres) };
  }

  /** Lat/lon to local metres east/north of a centre point (equirectangular, fine for a few km). */
  function toLocal(lat, lon, centre) {
    var R = 6371000;
    var dy = (lat - centre.lat) * Math.PI / 180 * R;
    var dx = (lon - centre.lon) * Math.PI / 180 * R * Math.cos(centre.lat * Math.PI / 180);
    return { x: Math.round(dx), y: Math.round(dy) };
  }

  var CATEGORIES = ['bags', 'bottles', 'rope', 'food', 'other'];

  function countTotal(c) {
    var t = 0;
    for (var i = 0; i < CATEGORIES.length; i++) t += Number(c[CATEGORIES[i]] || 0);
    return t;
  }

  function mean(a) {
    if (!a.length) return NaN;
    var s = 0; for (var i = 0; i < a.length; i++) s += a[i];
    return s / a.length;
  }

  /**
   * Per-zone litter density (items per 1,000 m²) for baseline and follow-up phases.
   * zones:  [{id, arm: 'pilot'|'control', area}]
   * counts: [{zoneId, phase: 'baseline'|'after', bags, bottles, ...}]
   */
  function zoneChanges(zones, counts) {
    return zones.map(function (z) {
      var b = [], a = [];
      counts.forEach(function (c) {
        if (c.zoneId !== z.id) return;
        var d = countTotal(c) / (z.area || 2500) * 1000;
        (c.phase === 'baseline' ? b : a).push(d);
      });
      var base = mean(b), after = mean(a);
      return {
        id: z.id, arm: z.arm, baseline: base, after: after,
        change: after - base,
        pct: base > 0 ? (after - base) / base * 100 : NaN,
        complete: b.length > 0 && a.length > 0
      };
    });
  }

  // Small seeded RNG so permutation results are reproducible.
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  function armDiff(values, labels) {
    var p = [], c = [];
    for (var i = 0; i < values.length; i++) (labels[i] === 'pilot' ? p : c).push(values[i]);
    return mean(p) - mean(c);
  }

  function combinations(n, k) {
    var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r);
  }

  /**
   * One-sided permutation test: how often does a random choice of which zones are "pilot"
   * give a pilot-minus-control difference at least as low as the real one?
   * Exact when the number of arrangements is small, otherwise 10,000 seeded shuffles.
   * With few zones this is honest where a t-test is not.
   */
  function permutationP(values, labels, opts) {
    opts = opts || {};
    var obs = armDiff(values, labels), n = values.length, k = 0, extreme = 0, total = 0;
    labels.forEach(function (l) { if (l === 'pilot') k++; });
    if (combinations(n, k) <= 20000) {
      var idx = []; for (var i = 0; i < k; i++) idx.push(i);
      while (true) {
        var l = []; for (var j = 0; j < n; j++) l.push('control');
        idx.forEach(function (q) { l[q] = 'pilot'; });
        if (armDiff(values, l) <= obs + 1e-12) extreme++;
        total++;
        var t = k - 1;
        while (t >= 0 && idx[t] === n - k + t) t--;
        if (t < 0) break;
        idx[t]++;
        for (var u = t + 1; u < k; u++) idx[u] = idx[u - 1] + 1;
      }
      return { diff: obs, p: extreme / total, method: 'exact permutation test (' + total + ' arrangements)', minP: 1 / total };
    }
    var r = rng(opts.seed || 42), iters = opts.iterations || 10000;
    for (var it = 0; it < iters; it++) {
      var sh = labels.slice();
      for (var m = sh.length - 1; m > 0; m--) { var q = Math.floor(r() * (m + 1)); var tmp = sh[m]; sh[m] = sh[q]; sh[q] = tmp; }
      if (armDiff(values, sh) <= obs + 1e-12) extreme++;
      total++;
    }
    return { diff: obs, p: extreme / total, method: 'permutation test (' + iters + ' shuffles)', minP: 1 / iters };
  }

  /**
   * Compare pilot and control zones.
   *
   * Field design: every zone is counted and fully cleared before launch ("baseline": the litter
   * already there), then counted and cleared again after each busy weekend ("after": new litter
   * left behind since the last clearing).
   *
   * Primary result: new litter left per 1,000 m2, pilot vs control (lower is better).
   * Balance check: baseline litter, to show the two groups of zones started out alike.
   * Robustness: difference-in-differences, each zone measured against its own baseline.
   */
  function analyse(zones, counts, opts) {
    opts = opts || {};
    var rows = zoneChanges(zones, counts);
    var withAfter = rows.filter(function (r) { return isFinite(r.after); });
    var complete = rows.filter(function (r) { return r.complete; });
    function arm(list, a) { return list.filter(function (r) { return r.arm === a; }); }
    function avg(list, key) { return mean(list.map(function (r) { return r[key]; }).filter(isFinite)); }
    var out = {
      rows: rows,
      nPilot: arm(withAfter, 'pilot').length, nControl: arm(withAfter, 'control').length,
      pilotAfter: avg(arm(withAfter, 'pilot'), 'after'), controlAfter: avg(arm(withAfter, 'control'), 'after'),
      pilotBaseline: avg(arm(rows, 'pilot'), 'baseline'), controlBaseline: avg(arm(rows, 'control'), 'baseline'),
      pilotChange: avg(arm(complete, 'pilot'), 'change'), controlChange: avg(arm(complete, 'control'), 'change'),
      pilotPct: avg(arm(complete, 'pilot'), 'pct'), controlPct: avg(arm(complete, 'control'), 'pct'),
      reduction: NaN, afterDiff: NaN, p: NaN, method: null, minP: NaN,
      did: NaN, pDid: NaN, didMethod: null
    };
    if (out.nPilot && out.nControl) {
      var t = permutationP(withAfter.map(function (r) { return r.after; }), withAfter.map(function (r) { return r.arm; }), opts);
      out.afterDiff = t.diff; out.p = t.p; out.method = t.method; out.minP = t.minP;
      out.reduction = out.controlAfter > 0 ? 1 - out.pilotAfter / out.controlAfter : NaN;
    }
    if (arm(complete, 'pilot').length && arm(complete, 'control').length) {
      var d = permutationP(complete.map(function (r) { return r.change; }), complete.map(function (r) { return r.arm; }), opts);
      out.did = d.diff; out.pDid = d.p; out.didMethod = d.method;
    }
    return out;
  }

  /** Headline numbers for the scheme itself. */
  function schemeStats(camps, now) {
    var s = { camps: camps.length, bagsIssued: 0, bagsReturned: 0, kgReturned: 0, byStatus: {} };
    camps.forEach(function (c) {
      s.bagsIssued += c.bagsIssued || 0;
      s.bagsReturned += Math.min(c.bagsReturned || 0, c.bagsIssued || 0);
      s.kgReturned += c.kgReturned || 0;
      var st = campStatus(c, now);
      s.byStatus[st] = (s.byStatus[st] || 0) + 1;
    });
    s.returnRate = s.bagsIssued ? s.bagsReturned / s.bagsIssued : 0;
    return s;
  }

  function toCSV(rows, cols) {
    function q(v) {
      if (v === undefined || v === null) return '';
      v = String(v);
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }
    return [cols.join(',')].concat(rows.map(function (r) {
      return cols.map(function (c) { return q(r[c]); }).join(',');
    })).join('\n');
  }

  var api = {
    ALPHABET: ALPHABET, CATEGORIES: CATEGORIES, HOUR: HOUR,
    campCode: campCode, parseCode: parseCode, campStatus: campStatus,
    windFactor: windFactor, riskScore: riskScore, driftOffset: driftOffset, toLocal: toLocal,
    countTotal: countTotal, zoneChanges: zoneChanges, analyse: analyse,
    schemeStats: schemeStats, toCSV: toCSV
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.AtharCore = api;
})(this);
