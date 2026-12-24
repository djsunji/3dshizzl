// Rechnungen für Intersection Take-off (032), ohne Bild: im Browser und mit node (pruefen.js) nutzbar. Der Startrechner RT kommt aus
// startschub/ (siehe ../start.js). Neu hier: Aufrollen auf die Piste mit gelenktem Bugrad (L und N wie in der Airbus-Tabelle),
// Startdaten für jede Einmündung, der Start mit Zahlen für den falschen Ort, Wirbel eines schweren Flugzeugs und die Angebote des Turms.
// Startdaten und Massen sind Lehrwerte, die Aufrollmasse stimmen mit Airbus X3232RP1300843 Issue 2.0 überein.
if (typeof module !== 'undefined' && typeof RT === 'undefined') { const m = { exports: {} }; new Function('module', require('../start.js')(require('path').join(__dirname, '..', '..', '..')))(m); global.RT = m.exports; }
const IS = (() => {
  const { KT, FT, RWY } = RT, DEG = Math.PI / 180, clamp = RT.clamp, lerp = (a, b, u) => a + (b - a) * u;
  const POS = ['A', 'B', 'C'], TW = 23, cx = p => (RWY[p] || 0) + TW / 2;     // Rollweg 23 m breit; die Strecken beginnen an seiner hinteren Kante

  /* ---------- Aufrollen ---------- */
  // WB: Radstand, ht: halbe Spur bis zur Aussenkante, X: Abstand der äusseren Räder zur Kante, st: grösster Einschlag in der Kurve, nt: halbe Bugradbreite
  const AC = { a321: { n: 'A321neo', WB: 16.9, ht: 4.5, X: 3, st: 73.1, nt: 0.3, nc: 3 }, a350: { n: 'A350-900', WB: 28.66, ht: 6.4, X: 4, st: 64.2, nt: 0.5, nc: 3.95 } };
  const RL = 40;                                                               // Radius der gelben Linie auf die Piste
  // Airbus-Tabelle: Korrektur für TODA/TORA und für ASDA in m, 90° Einrollen und 180° auf dem Wendeplatz (45 m breite Piste)
  const TABLE = [['A320', 11.6, 24.3, 16.7, 29.3], ['A321', 12.6, 29.5, 21.0, 37.9], ['A330-900', 20.7, 46.0, null, null], ['A350-900', 24.3, 52.9, 36.4, 65.0], ['A350-1000', 30.6, 63.1, null, null], ['A380', 27.2, 57.0, 38.5, 68.4]];
  // o: { ac, man: 'tight' | 'line' | 'back', st: Einschlag, X: Abstand }. x zählt ab der hinteren Kante des Rollwegs. a: Kurs (0 = Startrichtung, 90 = quer auf die Piste)
  function lineup(o) {
    const A = AC[o.ac || 'a321'], WB = A.WB, st = o.st || A.st, X = o.X === undefined ? A.X : o.X, R = WB / Math.tan(st * DEG), Rn = WB / Math.sin(st * DEG), man = o.man || 'tight', tr = [], dt = 0.05; let t = 0;
    const P = (x, z, a, d, v) => tr.push({ t, x, z, a, d, v, nx: x + WB * Math.cos(a * DEG), nz: z + WB * Math.sin(a * DEG) });
    let x, z, a, clear;
    if (man === 'line') {                                                      // das Bugrad folgt der gelben Linie, das Hauptfahrwerk schneidet die Kurve
      const c0 = TW / 2, lead = 45; let s = -lead; x = c0; a = 90; z = -RL - lead - WB; const L1 = RL * Math.PI / 2;
      const at = q => q < 0 ? [c0, -RL + q, 90] : q < L1 ? [c0 + RL * (1 - Math.cos(q / RL)), -RL + RL * Math.sin(q / RL), 90 - q / RL / DEG] : [c0 + RL + q - L1, 0, 0];
      let v = 4.5; for (let i = 0; i < 4000; i++) { const [nx, nz, dir] = at(s), d = clamp(a - dir, -80, 80); P(x, z, a, d, v); if (s > L1 && a < 1.5) break; s += v * dt; const [mx, mz] = at(s); a = Math.atan2(mz - z, mx - x) / DEG; x = mx - WB * Math.cos(a * DEG); z = mz - WB * Math.sin(a * DEG); t += dt; }
      clear = RWY.w / 2 - A.nt;
    } else {
      const back = man === 'back', sweep = back ? 180 : 90, v0 = 5, vn = 3.2, lead = back ? 70 : 60, dg = back ? -1 : 1;   // back: Rechtskurve von 180° über 270° nach 360°
      const xs = back ? X + A.nt + Rn : X + A.ht, zs = back ? 2 * R : -R, w = vn / Rn / DEG; a = back ? 180 : 90;
      for (let s = lead; s > 0;) { const v = Math.min(v0, Math.sqrt(vn * vn * 0.1 + 2 * 0.5 * s) + 0.6), d = st * clamp(1 - s / 6, 0, 1); P(back ? xs + s : xs, back ? zs : zs - s, a, d * dg, v); s -= v * dt; t += dt; }
      for (let q = 0; q < sweep; q += w * dt) { a = back ? 180 + q : 90 - q; const f = clamp((sweep - q) / 8, 0, 1); if (back) P(xs + R * Math.sin(q * DEG) * -1, R + R * Math.cos(q * DEG), a, -st * f, vn); else P(xs + R * (1 - Math.cos(q * DEG)), -R + R * Math.sin(q * DEG), a, st * f, vn); t += dt; }
      x = back ? xs : xs + R; z = 0; a = back ? 360 : 0; clear = RWY.w / 2 - (Rn - R) - A.nt;
    }
    P(x, z, man === 'line' ? a : back0(man), 0, 0); for (let i = 0; i < 60; i++) { t += dt; P(x, z, man === 'line' ? a * (1 - i / 60) : back0(man), 0, 0); }
    return { o, A, tr, T: t, L: x, N: x + WB, R, Rn, clear, tight: clear < A.nc };
  }
  const back0 = m => m === 'back' ? 360 : 0;
  const STD = { lt: 12.6, la: 29.5 };                                          // gerechneter Abzug für das 90°-Einrollen der A321neo
  const memo = {}, luOf = (ac, man, st, X) => { const k = [ac, man, st, X].join(); return memo[k] || (memo[k] = lineup({ ac, man, st, X })); };

  /* ---------- Startdaten ---------- */
  // Der Tag: q.pos ist der Ort, an dem das Flugzeug wirklich steht; q.man, wie es aufgerollt ist
  const DAY = () => ({ m: 78000, oat: 15, qnh: 1013, wind: 0, sfc: 'dry', flap: 1, pos: 'B', man: 'tight' });
  const cond = (q, lt, la) => Object.assign(RT.defaults(), { m: q.m, oat: q.oat, qnh: q.qnh, wind: q.wind, sfc: q.sfc, flap: q.flap, pos: q.pos, ob: 0, lt, la });
  const real = q => { const u = luOf('a321', q.man || 'tight'); return cond(q, u.L, u.N); };
  // Gerechnet wird mit dem Abzug aus der Tabelle (al true) oder ohne
  const book = (q, al) => al === false ? cond(q, 0, 0) : cond(q, STD.lt, STD.la);
  const ck = {}, KEY = ['m', 'oat', 'qnh', 'wind', 'sfc', 'flap', 'pos'];
  function calc(q, al) {
    const k = KEY.map(z => q[z]).join('/') + (al === false ? 'n' : ''); if (ck[k]) return ck[k];
    const c = book(q, al), f = RT.flex(c), d = RT.decl(c), base = RWY.len - RT.baseX(c), o = { ok: f.ok, q: Object.assign({}, q), decl: { tora: base, asda: base, toda: base + RWY.clear }, corr: d };
    if (!f.ok) o.why = f.bad[0]; { const p = RT.plan(c); Object.assign(o, { v1: p.v1, vr: p.vr, v2: p.v2, sp: p.sp, T: p.T, flex: f.use ? f.T : null, red: p.f.use ? p.f.red : 0, need: p.need, lo: p.V.lo, hi: p.V.hi, by: f.by }); }
    return ck[k] = o;
  }
  const rt = {}; function rtom(q, al) { const k = KEY.slice(1).map(z => q[z]).join('/') + (al === false ? 'n' : ''); if (rt[k]) return rt[k]; const l = RT.limits(book(q, al)); return rt[k] = { m: l.rtom, by: l.first }; }

  /* ---------- Der Start ---------- */
  // q: Wirklichkeit, f: Zahlen im FMS (aus calc), o: { ev: 'none' | 'go' | 'stop', toga: null | 'late' }
  const OVER = 330;
  function sim(q, f, o) {
    o = Object.assign({ ev: 'none', toga: null }, o || {}); const c = real(q);
    const F = RT.flight(c, { Tt: f.T, fail: o.ev, v1: f.v1, sp: f.sp, togaV: o.toga === 'late' ? f.vr - 22 : 0, tEnd: 110, xEnd: 6200 }), tr = F.tr, g = k => F.ev.find(e => e.k === k) || null;
    let i = tr.findIndex(p => p.x >= RWY.len), end = i < 0 ? null : tr[i]; const lof = g('lof'), R = { q, f, o, c, tr, ev: F.ev.filter(e => e.k !== 'mast'), base: RT.baseX(c), x0: RT.startX(c), sp: f.sp, v1: f.v1 };
    if (end) R.ev.push({ k: 'end', t: end.t, x: end.x, h: end.h, v: end.v });
    if (end && end.h <= 0) { const j = tr.findIndex(p => p.x > RWY.len + OVER && p.h <= 0); if (j > 0) { tr.length = j; R.ev = R.ev.filter(e => e.t <= tr[j - 1].t); R.ev.push(Object.assign({ k: 'out' }, tr[j - 1])); } }
    R.ev.sort((a, b) => a.t - b.t); tr.forEach((p, n) => { const a = tr[Math.max(0, n - 1)], b = tr[Math.min(tr.length - 1, n + 1)]; p.a = b.t > a.t ? (b.v - a.v) / (b.t - a.t) : 0; p.sp = p.brk; }); R.T = tr[tr.length - 1].t; R.get = k => R.ev.find(e => e.k === k) || null;
    const L = R.get('lof'), S = R.get('stopped'), Z = R.get('end'), s = R.get('scr'); R.lofLeft = L ? RWY.len - L.x : null; R.endFt = Z && Z.h > 0 ? Z.h / FT : null; R.stopLeft = S ? RWY.len - S.x : null; R.vEnd = Z && Z.h <= 0 ? Z.v : null; R.scr = s ? s.x : null; R.off = o.ev === 'stop' ? !S || S.x > RWY.len : !L || L.x > RWY.len;
    // Reserve bis zum Ende der Strecke, die gilt: beim Abbruch die Piste, sonst 35 ft bis zum Ende der Freifläche
    R.margin = o.ev === 'stop' ? (S ? RWY.len - S.x : null) : s ? RWY.len + RWY.clear - s.x : null; return R;
  }

  /* ---------- Wirbel des schweren Flugzeugs ---------- */
  // Die A350-900 startet am Anfang der Piste und hebt bei HV.x ab. Ihre Wirbel sinken mit rund 1,8 m/s und bleiben über dem Boden liegen.
  const HV = { x: 2050, gr: 0.105, vs: 1.8, floor: 24, b: 50 };
  const hvPath = x => x <= HV.x ? 0 : HV.gr * Math.max(0, x - HV.x - 60 * (1 - Math.exp(-(x - HV.x) / 60)));
  const wakeH = (x, age) => { const h = hvPath(x); return h <= 0 ? null : Math.max(Math.min(h, HV.floor), h - Math.min(260, HV.vs * age)); };
  const wakeK = age => clamp(Math.exp(-age / 95), 0, 1);                       // Stärke gegenüber frisch (Lehrwert, ruhige Luft)
  // Kleinster Abstand der A321neo zu den Wirbeln, sep: Wartezeit in s
  function wake(pos, sep) {
    const q = Object.assign(DAY(), { pos }), F = sim(q, calc(q)); let best = null;
    for (const p of F.tr) { if (p.h < 3 || p.x > 5200) continue; const age = sep + p.t - 40, w = wakeH(p.x, age); if (w === null) continue; const d = Math.abs(p.h - w); if (!best || d < best.d) best = { d, x: p.x, h: p.h, w, k: wakeK(age), age, above: p.h - w }; }
    const at = F.tr.find(p => p.x >= HV.x + 60); return { F, best, sep, over: at ? at.h : 0, hit: !!best && best.d < 12 };
  }

  /* ---------- Angebote des Turms ---------- */
  // have: Orte, für die Zahlen da sind; for0: Bedingungen der Rechnung; now: was sich geändert hat; off: angebotener Ort; best: beste Antwort
  const BASE = () => Object.assign(DAY(), { pos: 'A' });
  const OFFER = [
    { id: 'ready', off: 'B', have: ['A', 'B'], best: 'yes', t: 'Numbers ready', w: 'You calculated B at the gate and nothing has changed. Load the B numbers, cross-check them and go.' },
    { id: 'light', off: 'C', d: { m: 70000 }, have: ['A', 'B', 'C'], best: 'yes', t: 'Light aircraft', w: 'At 70 t even C is long enough, and its numbers are ready.' },
    { id: 'none', off: 'B', have: ['A'], best: 'wait', t: 'No numbers for B', w: 'B may well be long enough, but nobody has calculated it. Calculate first, then answer.' },
    { id: 'other', off: 'C', d: { m: 72000 }, have: ['A', 'B'], best: 'wait', t: 'Numbers for B, offer for C', w: 'C is 450 m shorter than B. The B numbers do not cover it.' },
    { id: 'rain', off: 'B', d: { m: 80000 }, now: { sfc: 'wet' }, have: ['A', 'B'], best: 'wait', t: 'The rain came later', w: 'The B numbers were made for a dry runway. On the wet one V1, thrust and perhaps the mass change.' },
    { id: 'wind', off: 'B', d: { m: 80000, wind: 5 }, now: { wind: -5 }, have: ['A', 'B'], best: 'wait', t: 'The wind has turned', w: 'Calculated with 5 kt headwind, now there are 5 kt tailwind. The numbers for B are out of date.' },
    { id: 'heavy', off: 'C', have: ['A', 'B', 'C'], best: 'no', t: 'Too heavy for C', w: 'The highest mass from C is below your 78 t. No calculation can change that: unable.' },
    { id: 'wetc', off: 'C', d: { m: 74000, sfc: 'wet' }, have: ['A', 'B', 'C'], best: 'no', t: 'Wet runway at C', w: 'On the wet runway C allows less than your 74 t. Decline and use a longer distance.' },
    { id: 'long', off: 'B', d: { m: 84000, sfc: 'wet' }, have: ['A', 'B'], best: 'no', t: 'Heavy and wet', w: 'With 84 t on a wet runway B is too short. Only the full length works.' }];
  // Lage eines Angebots: Zahlen je Ort, Zahlen im FMS (für die ganze Länge) und was beim Annehmen geschähe
  function offer(id) {
    const e = OFFER.find(z => z.id === id), q0 = Object.assign(BASE(), e.d), q = Object.assign({}, q0, e.now, { pos: e.off }), num = {}; for (const p of POS) num[p] = calc(Object.assign({}, q0, { pos: p }));
    // Ohne passende Zahlen angenommen: es gelten die des nächstlängeren Orts, für den es welche gibt
    const own = e.have.includes(e.off) && num[e.off].ok, use = own ? num[e.off] : num[e.have.filter(p => p < e.off && num[p].ok).pop() || 'A'], right = calc(q);
    return { e, q0, q, num, use, own, right, run: ev => sim(q, use, { ev }) };
  }
  const judge = (e, a) => a === e.best ? 'ok' : a === 'no' ? 'safe' : a === 'wait' && e.best === 'no' ? 'safe' : a === 'wait' ? 'safe' : 'bad';
  function pick(R, last) { let e; do { e = OFFER[Math.floor(R() * OFFER.length)]; } while (e.id === last); return e.id; }
  /* ---------- Lohnt es sich? ---------- */
  // Rollen: rund 20 kt auf dem Parallelrollweg, 12 kg Treibstoff in der Minute (Lehrwert)
  const taxi = m => { const t = m / (20 * KT); return { s: t, kg: 12 * t / 60 }; };
  return { POS, TW, cx, AC, RL, TABLE, STD, lineup, luOf, DAY, cond, real, book, calc, rtom, sim, HV, hvPath, wakeH, wakeK, wake, OFFER, offer, judge, pick, taxi, OVER, clamp, lerp };
})();
if (typeof module !== 'undefined') module.exports = IS;
