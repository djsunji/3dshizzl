// Ablauf: Ausgangslage, Eingaben, die von selbst ablaufen (Skripte), Schritte der Rechnung, Verlauf, Neustart.
// Skript: Punkte [t, x, y, trim, ped] (linear verbunden); loop = nach so vielen Sekunden von vorn, solange niemand selbst steuert.
const SCR = {
  none: { n: 'Hands off', p: [[0, 0, 0]], end: 12, loop: 16 },
  pulse: { n: 'Pull, then let go', p: [[1, 0, 0], [1.5, 0, 0.32], [4, 0, 0.32], [4.4, 0, 0]], end: 5, loop: 14 },
  pull: { n: 'Full back stick', p: [[1, 0, 0], [1.4, 0, 1], [7.5, 0, 1], [8, 0, 0]], end: 9, loop: 14 },
  pullhold: { n: 'Hold full back stick', p: [[1, 0, 0], [1.5, 0, 1], [13, 0, 1], [13.5, 0, 0]], end: 14, loop: 18 },
  push: { n: 'Full forward stick', p: [[1, 0, 0], [1.4, 0, -1], [6.5, 0, -1], [7, 0, 0]], end: 8, loop: 13 },
  pushhold: { n: 'Hold full forward stick', p: [[1, 0, 0], [1.4, 0, -1], [17, 0, -1], [17.5, 0, 0]], end: 18, loop: 26 },
  roll30: { n: 'Roll to 30°, let go', p: [[1, 0, 0], [1.3, 1, 0], [3.1, 1, 0], [3.4, 0, 0]], end: 4, loop: 14 },
  roll: { n: 'Full right stick', p: [[1, 0, 0], [1.4, 1, 0], [8, 1, 0], [8.4, 0, 0]], end: 9, loop: 16 },
  roll3: { n: 'Right stick for 3 seconds', p: [[1, 0, 0], [1.3, 1, 0], [4, 1, 0], [4.3, 0, 0]], end: 5, loop: 14 },
  aft: { n: 'Slowly to full back stick', p: [[1, 0, 0], [6, 0, 1], [16, 0, 1], [16.6, 0, 0]], end: 17, loop: 22 },
  half: { n: 'Pull gently and hold', p: [[1, 0, 0], [2, 0, 0.2], [10, 0, 0.2], [10.5, 0, 0]], end: 11, loop: 15 },
  land0: { n: 'Hands off to touchdown', p: [[0, 0, 0]], end: 30, loop: 34 },
  land: { n: 'Pull gently in the flare', flare: true, p: [[0, 0, 0]], end: 40, loop: 36 },
  trimup: { n: 'Trim wheel nose up', p: [[1, 0, 0, 0], [1.1, 0, 0, 1], [3, 0, 0, 1], [3.1, 0, 0, 0]], end: 12, loop: 20 },
  pedals: { n: 'Right pedal', p: [[1, 0, 0, 0, 0], [1.6, 0, 0, 0, 0.8], [4.5, 0, 0, 0, 0.8], [5, 0, 0, 0, 0]], end: 9, loop: 14 },
  dead: { n: 'Move the stick', p: [[1, 0, 0], [1.4, 0, 1], [3, 0, 1], [3.5, 1, 0], [5, 1, 0], [5.5, 0, 0]], end: 7, loop: 11 },
  abn: { n: 'Recover', p: [[0.8, 0, 0], [1.2, -1, 0], [5.6, -1, 0], [6, 0, 0], [6.5, 0, 0.45], [12, 0, 0.45], [12.5, 0, 0]], end: 13, loop: 20 },
};
function scrAt(sc, t, s) {
  if (sc.flare) { const h = s.ra / FT; return { x: 0, y: s.ground || h > 36 ? 0 : clamp((36 - h) / 18, 0, 1) * (h > 8 ? 0.55 : 0.68), trim: 0, ped: 0 }; }
  const P = sc.p; let a = P[0], b = P[P.length - 1]; if (t <= a[0]) b = a; else if (t >= b[0]) a = b; else for (let i = 1; i < P.length; i++) if (t < P[i][0]) { a = P[i - 1]; b = P[i]; break; }
  const u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0, m = k => lerp(a[k] || 0, b[k] || 0, u); return { x: m(1), y: m(2), trim: m(3), ped: m(4) };
}
// Volles Querruder ohne Bankbegrenzung: loslassen, bevor das Flugzeug auf dem Rücken liegt
let rollOff = false;
function rollCap(o) {
  if (S.script === 'roll' && !rollOff) { const m = (S.mode === 'cmp' ? 106 : 88) * DEG; rollOff = SIMS.some(q => q.L !== 'normal' && Math.abs(q.ph) > m); }
  if (rollOff && o) o.x = 0; return o;
}
let SIMS = [], endMsg = '', endT = 0;
const cur = () => SIMS[0];
function reset() {
  const I = S.ini, mk = law => {
    const s = newPlane({ law, kt: I.kt, vt: I.vt || I.kt, ft: I.runway ? 262 : I.ft, conf: I.conf, gear: I.gear, bank: I.bank, gam: I.runway ? -3 : I.gam, pitch: I.pitch, thr: I.thr, afloor: I.afloor });
    s.elev = I.runway ? 3.82 : 0; s.runway = !!I.runway; s.hist = []; s.dist = 0; s.act = surfOf({}); s.L = lawNow(s); s.ra = s.pos[1] - s.elev; return s;
  };
  if (S.mode === 'cmp') SIMS = CMP_LAWS.map(mk);
  else { SIMS = [mk(I.law)]; applyFails(); }
  S.t = 0; rollOff = false; endMsg = ''; endT = 0; SIMS.forEach(record);
  ST.trim = 0; ST.ped = 0; camReset = true; uiDirty = true; lastPanel = 0;
}
// Ausfälle auf das fliegende Flugzeug übertragen; ohne Ausfall gilt das gewählte Gesetz
function applyFails() {
  const s = cur(), any = Object.keys(S.fails).some(k => S.fails[k]), r = lawOf(S.fails);
  s.act = r.act; if (any) s.law = r.law === 'none' ? 'mech' : r.law; else s.law = S.ini.law; if (!any) { s.abnDone = false; s.abn = false; }
  s.L = lawNow(s); return r;
}
function record(s) { s.hist.push({ t: s.t, n: s.ground ? 1 : s.n, a: s.a / DEG, th: s.th / DEG, ph: s.ph / DEG, kt: s.kt, p: s.pos.slice(), d: s.dist }); if (s.hist.length > 420) s.hist.shift(); }
function play(id, keep) { S.script = id; S.user = false; S.loop = 1; if (!keep) reset(); S.play = true; syncUi(); }
// Jemand greift zum Knüppel: das Skript hört auf, von da an fliegt die Hand
function takeOver() { if (S.script || !S.user) { S.script = null; S.user = true; S.loop = 0; uiDirty = true; if (!S.play) { S.play = true; } syncUi(); } if (endMsg) reset(); }
const HS = 1 / 120; let acc = 0, recT = 0;
function advance(dt) {
  const sc = S.script && SCR[S.script], o = sc && S.t < sc.end ? rollCap(scrAt(sc, S.t, cur())) : null;
  stickStep(dt, sc ? o || { x: 0, y: 0 } : null);
  if (!S.play || endMsg) { if (endMsg && S.play) { endT -= dt; if (endT <= 0) { const id = S.script; reset(); if (id) S.script = id; } } return; }
  const trim = o ? o.trim || 0 : ST.trim, ped = o ? o.ped || 0 : ST.ped; ST.trimNow = trim; ST.pedNow = ped;
  acc += dt * S.slow; const inp = { x: ST.x, y: ST.y, trim };
  while (acc >= HS) {
    acc -= HS; S.t += HS; recT += HS;
    for (const s of SIMS) { s.ped += clamp(ped - s.ped, -2 * HS, 2 * HS); step(s, inp, HS); s.dist += Math.hypot(s.v[0], s.v[2]) * HS; }
    if (recT >= 0.1) { recT = 0; SIMS.forEach(record); }
  }
  if (sc && S.t > sc.loop) { reset(); return; }
  const low = SIMS.find(s => !s.runway && s.pos[1] < 4200 * FT), hi = SIMS.find(s => s.pos[1] > 26000 * FT), miss = SIMS.find(s => s.runway && s.pos[0] > RWX + 2900);
  if (low || hi || miss) { endMsg = low ? 'Too low. The flight starts again' : 'Out of the training area. The flight starts again'; endT = 2.6; uiDirty = true; }
}
