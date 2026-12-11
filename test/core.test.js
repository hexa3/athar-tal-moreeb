const test = require('node:test');
const assert = require('node:assert');
const C = require('../app/core.js');

const H = C.HOUR;

test('camp codes are unique and pass their own check', () => {
  const seen = new Set();
  for (let i = 0; i < 5000; i++) {
    const code = C.campCode(i);
    assert.match(code, /^TM-[2-9A-Z]{4}$/);
    assert.ok(!seen.has(code), 'duplicate ' + code);
    seen.add(code);
    assert.strictEqual(C.parseCode(code), code);
  }
});

test('parseCode accepts sloppy input and rejects typos', () => {
  const code = C.campCode(17);
  assert.strictEqual(C.parseCode(code.toLowerCase().replace('-', ' ')), code);
  assert.strictEqual(C.parseCode(code.slice(3)), code);
  // change one symbol: the check character must catch every single-symbol error
  const body = code.slice(3);
  for (let pos = 0; pos < 4; pos++) {
    for (const ch of C.ALPHABET) {
      if (ch === body[pos]) continue;
      const bad = body.slice(0, pos) + ch + body.slice(pos + 1);
      assert.strictEqual(C.parseCode(bad), null, 'accepted typo ' + bad);
    }
  }
  assert.strictEqual(C.parseCode(''), null);
  assert.strictEqual(C.parseCode('TM-0000'), null);
});

test('camp status moves through the lifecycle', () => {
  const now = Date.UTC(2026, 11, 20, 12);
  const camp = { bagsIssued: 3, bagsReturned: 0, expectedDeparture: now + 24 * H };
  assert.strictEqual(C.campStatus(camp, now), 'active');
  assert.strictEqual(C.campStatus(camp, now + 31 * H), 'missing');
  assert.strictEqual(C.campStatus({ ...camp, departedAt: now, bagsReturned: 1 }, now), 'partial');
  assert.strictEqual(C.campStatus({ ...camp, bagsReturned: 3 }, now), 'returned');
  assert.strictEqual(C.campStatus({ ...camp, departedAt: now, clearedAt: now }, now), 'cleared');
});

test('risk grows with bags out, time and wind', () => {
  const now = Date.UTC(2026, 11, 20, 12);
  const base = { bagsIssued: 4, bagsReturned: 0, departedAt: now - 6 * H };
  const calm = C.riskScore(base, now, { speed: 5, from: 330 });
  assert.ok(calm > 0);
  assert.ok(C.riskScore(base, now, { speed: 35, from: 330 }) > calm);
  assert.ok(C.riskScore({ ...base, departedAt: now - 24 * H }, now, { speed: 5 }) > calm);
  assert.ok(C.riskScore({ ...base, bagsReturned: 3 }, now, { speed: 5 }) < calm);
  assert.strictEqual(C.riskScore({ ...base, bagsReturned: 4 }, now, { speed: 5 }), 0);
});

test('drift goes downwind', () => {
  // north-westerly shamal (from 315) pushes litter to the south-east
  const d = C.driftOffset({ from: 315, speed: 30 }, 4);
  assert.ok(d.dx > 0 && d.dy < 0);
  const n = C.driftOffset({ from: 180, speed: 20 }, 2);
  assert.ok(n.dy > 0 && Math.abs(n.dx) < 2);
  assert.deepStrictEqual(C.driftOffset({ from: 0, speed: 0 }, 5), { dx: 0, dy: 0 });
});

test('difference-in-differences detects a real drop and not a fake one', () => {
  const zones = [];
  const counts = [];
  for (let i = 0; i < 6; i++) {
    const arm = i < 3 ? 'pilot' : 'control';
    zones.push({ id: 'Z' + i, arm, area: 2500 });
    counts.push({ zoneId: 'Z' + i, phase: 'baseline', bags: 20 + i, bottles: 10 });
    // pilot zones fall to about a third, control zones stay put
    counts.push({ zoneId: 'Z' + i, phase: 'after', bags: arm === 'pilot' ? 6 + i : 21 + i, bottles: arm === 'pilot' ? 3 : 11 });
  }
  const r = C.analyse(zones, counts);
  assert.strictEqual(r.nPilot, 3);
  assert.strictEqual(r.nControl, 3);
  assert.ok(r.did < 0);
  assert.ok(r.pilotPct < -50);
  // the observed labelling is the most extreme of C(6,3)=20, so p = 1/20
  assert.strictEqual(r.p, 0.05);
  assert.strictEqual(r.pDid, 0.05);
  assert.match(r.method, /exact/);
  assert.ok(r.reduction > 0.6, 'pilot zones should have far less new litter');
  // the zones started out alike: baseline gap is small next to the effect
  assert.ok(Math.abs(r.pilotBaseline - r.controlBaseline) < 2);

  // same data with no effect: p should be large
  const flat = counts.map(c => c.phase === 'after' ? { ...c, bags: 20, bottles: 10 } : { ...c, bags: 20, bottles: 10 });
  const r2 = C.analyse(zones, flat);
  assert.strictEqual(r2.did, 0);
  assert.ok(r2.p > 0.5);
});

test('primary comparison works with after counts only, and uses all 70 arrangements for 4 v 4', () => {
  const zones = [], counts = [];
  const after = { P1: 4, P2: 6, P3: 5, P4: 9, C1: 12, C2: 8, C3: 15, C4: 11 };
  for (const id of Object.keys(after)) {
    zones.push({ id, arm: id[0] === 'P' ? 'pilot' : 'control', area: 2500 });
    counts.push({ zoneId: id, phase: 'after', bags: after[id] });
  }
  const r = C.analyse(zones, counts);
  assert.strictEqual(r.nPilot, 4);
  assert.match(r.method, /70 arrangements/);
  assert.ok(Math.abs(r.minP - 1 / 70) < 1e-12);
  // pilot 24 items vs control 46 items over the same area
  assert.ok(Math.abs(r.reduction - (1 - 24 / 46)) < 1e-9);
  // P4 (9) beats C2 (8), so this is not the most extreme arrangement: p is above the minimum
  assert.ok(r.p > 1 / 70 && r.p < 0.05, 'p=' + r.p);
  assert.ok(Number.isNaN(r.did), 'no baseline, no DiD');
});

test('analysis waits for both arms', () => {
  const r = C.analyse([{ id: 'A', arm: 'pilot', area: 2500 }], [{ zoneId: 'A', phase: 'baseline', bags: 3 }]);
  assert.ok(Number.isNaN(r.did));
});

test('scheme stats and CSV', () => {
  const now = Date.now();
  const s = C.schemeStats([
    { bagsIssued: 3, bagsReturned: 3, kgReturned: 4.5 },
    { bagsIssued: 2, bagsReturned: 0, departedAt: now - H }
  ], now);
  assert.strictEqual(s.returnRate, 0.6);
  assert.strictEqual(s.byStatus.returned, 1);
  assert.strictEqual(s.byStatus.missing, 1);
  assert.strictEqual(C.toCSV([{ a: 'x,y', b: 'say "hi"' }], ['a', 'b']), 'a,b\n"x,y","say ""hi"""');
});
