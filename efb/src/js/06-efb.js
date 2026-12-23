// Rechnungen für das Electronic Flight Bag (070), ohne Bild: im Browser und mit node (pruefen.js) nutzbar.
// Der Startrechner (RT) kommt aus startschub/src/js/05-rechnen.js. Neu hier: Eingaben gegen Wirklichkeit, Übertrag ins FMS, der Start mit
// den falschen Zahlen (Drehen, Heckberührung, Abheben, Steigen), die Fehlerfälle, die Kontrollen und die Übung «Catch it».
// Lehrwerte, keine Herstellerdaten.
if (typeof module !== 'undefined') var RT = require('../../../startschub/src/js/05-rechnen.js');
const EF = (() => {
  const { G, KT, FT, AC, RWY, SFC, FLAP } = RT, DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* ---------- Der Tag: so ist es wirklich (Loadsheet, ATIS, Freigabe) ---------- */
  const TRUE = () => ({ m: 84600, zfm: 68900, oat: 18, qnh: 1013, wind: 5, pos: 'B', sfc: 'dry', flap: 2 });
  const KEYS = ['m', 'oat', 'qnh', 'wind', 'pos', 'sfc', 'flap'];
  // Eingabe (Tablet) oder Wirklichkeit als Bedingungen des Startrechners. Kein Hindernis im Abflug
  const cond = q => Object.assign(RT.defaults(), { m: q.m, oat: q.oat, qnh: q.qnh, wind: q.wind, pos: q.pos, sfc: q.sfc, flap: q.flap, ob: 0 });
  const greenDot = m => 2 * m / 1000 + 85;                                    // Faustformel A320-Familie unter FL 200: 2 × Masse (t) + 85
  const ck = {};                                                              // Ergebnisse merken: die Suche nach Flex kostet Zeit
  function calc(q) {
    const k = KEYS.map(z => q[z]).join('/'); if (ck[k]) return ck[k];
    const c = cond(q), f = RT.flex(c); let o;
    if (!(q.m >= AC.oew && q.m <= AC.mtom)) o = { ok: false, why: q.m > AC.mtom ? 'Above maximum take-off mass' : 'Below empty mass' };
    else if (!f.ok) { const n = { field: 'Runway too short', climb: 'Climb limit', obst: 'Obstacle limit', brake: 'Brake limit', tyre: 'Tyre limit', struct: 'Above maximum take-off mass' }; o = { ok: false, why: n[f.bad[0]] || 'No take-off possible' }; }
    else { const p = RT.plan(c), d = RT.decl(c); o = { ok: true, v1: Math.round(p.v1), vr: Math.round(p.vr), v2: Math.round(p.v2), flex: f.use ? f.T : null, T: p.T, red: p.f.red, gd: Math.round(greenDot(q.m)), tod: Math.max(p.need.tod, 0), asd: p.need.asd, tora: d.tora, margin: Math.min(d.asda - p.need.asd, d.toda - p.need.tod) }; }
    o.q = Object.assign({}, q); return ck[k] = o;
  }
  /* ---------- Der Start mit den Zahlen im FMS ---------- */
  // q: Wirklichkeit; f: { v1, vr, v2, T } im FMS; o: { fail: 'none' | 'go' | 'stop', toga: 'none' | 'rot' | 'end' }
  const CL0 = AC.clG, CLA = 0.142, TAIL = [9.7, 11.2], LOC = RWY.len + 310, CLMAX = 2.42;
  function sim(q, f, o) {
    o = Object.assign({ fail: 'none', toga: 'none' }, o || {}); const c = cond(q), F = FLAP[c.flap], m = c.m, W = m * G, at = RT.atm(c, c.oat), sq = Math.sqrt(at.s), rho = 1.225 * at.s, s = SFC[c.sfc], x0 = RT.startX(c), w = c.wind * KT;
    const full = RT.rated(c, c.oat), set = Math.min(full, RT.rated(c, Math.max(f.T, c.oat))), tr = [], ev = [], dt = 0.05, clm = F.cl * 1.08;
    let t = 0, x = x0, h = 0, v = 0, th = 0, ga = 0, ph = 'roll', tf = null, ts = null, tg = null, lev = set / full, tT = null, gear = 1, tail = 0, n = 0, a = 0, L = 0; const E = (k, z) => { if (!ev.some(e => e.k === k)) ev.push(Object.assign({ k, t, x, h, v, th }, z)); };
    const has = k => ev.some(e => e.k === k), lev0 = lev;
    while (t < 150 && x < 8200) {
      const el = tf === null ? 1 : Math.max(0, 1 - (t - tf)), tas = Math.max(0.1, v * KT / sq), qS = 0.5 * rho * tas * tas * AC.S;
      if (tT !== null) lev = clamp(lev0 + (1 - lev0) * (t - tT) / 3, lev0, 1);
      const spool = clamp((t + 1.2) / 5, 0.25, 1), brk = ts === null ? 0 : clamp((t - ts) / 0.9, 0, 1), eng = ph === 'stop' ? [0.05, 0.05] : [lev * el * spool + 0.05 * (1 - el), lev * spool], Th = ph === 'stop' ? 0 : full * lev * spool * RT_lapse(tas / KT) * (1 + el);
      const al = h > 0 ? th - ga / DEG : th, ext = smooth(L / W, 0.35, 1), lim = lerp(TAIL[0], TAIL[1], ext); let cl = Math.min(clm, CL0 + CLA * al); if (ph === 'stop') cl *= 1 - 0.85 * brk; L = qS * cl;
      const ge = lerp(0.6, 1, smooth(h, 0, 25)), cd = F.cd0 + AC.gear * gear + AC.k * ge * cl * cl + (tf === null ? 0 : AC.oei * (1 - el)) + (ph === 'stop' ? 0.05 * brk : 0), D = qS * cd;
      if (n % 2 === 0) tr.push({ t, x, h, v, th, gam: ga / DEG, gear, brk, eng, lev: ph === 'stop' ? 0 : lev * spool, gs: Math.max(0, tas - w), a: a / KT * sq, lim, tail: tail > t - 0.2 && tail > 0 ? 1 : 0, sp: brk, cl }); n++;
      // Fahrt
      const N = Math.max(0, W * Math.cos(ga) - L), onG = h <= 0; let fr = onG ? (AC.mu + s.roll) * N : 0; if (ph === 'stop') { const mu = s.brk - (c.sfc === 'wet' ? 0.0006 * v : 0); fr += mu * brk * N + (s.rev && v > 60 ? 0.22 * AC.T0 * brk : 0); }
      if (tail > t - 0.1 && tail > 0) fr += 0.03 * W;
      const run = x > RWY.len + 60 && onG ? 0.05 * W : 0;                                    // weicher Boden hinter dem Streifen
      a = (Th - D - fr - run) / m - G * Math.sin(ga); const v0 = v; v = Math.max(0, v + a * dt * sq / KT); const gs = Math.max(0, (v0 + v) / 2 * KT / sq * Math.cos(ga) - w); x += gs * dt;
      // Lage und Höhe
      if (ph === 'roll') {
        if (o.fail !== 'none' && tf === null && v >= f.v1 - 0.6 * a * sq / KT - 0.3) { tf = t; E('fail'); }
        if (v >= 100) E('kt100'); if (v >= f.v1) { E('v1'); if (o.fail === 'stop') { ph = 'stop'; ts = t; } } if (ph === 'roll' && v >= f.vr) { ph = 'rot'; E('vr'); if (o.toga === 'rot') { tT = t + 2.5; } }
      }
      if (o.toga === 'end' && tT === null && ph === 'roll' && RWY.len - x < 600) { tT = t; } if (tT !== null && t >= tT) E('toga');
      if (ph === 'rot') { th += (t - ev.find(e => e.k === 'vr').t < 0.6 ? 1.5 : 3) * dt; if (th >= lim) { th = lim; if (!has('tail')) E('tail', { pitch: lim }); tail = t; } if (L >= W) { ph = 'air'; E('lof'); } }
      if (ph === 'air') {
        const vt = f.v2 + (tf === null ? 10 : 0), base = tf === null ? 15 : 11; let to = clamp(base + (v - vt) * 0.7, 3, 17.5); to = Math.min(to, ga / DEG + 10.8); if (h < 2) to = Math.min(to, Math.max(th, 11)); th += clamp((to - th) * 0.8, -3, 3) * dt; if (h < 0.4 && th > lim) { th = lim; if (!has('tail')) E('tail', { pitch: lim }); tail = t; }
        ga += (L * 1 + Th * Math.sin(al * DEG) - W * Math.cos(ga)) / (m * tas) * dt; if (h <= 0 && ga < 0) ga = 0; h += tas * Math.sin(ga) * dt; if (h < 0) { h = 0; ga = 0; }
        if (h > 12 && tg === null) { tg = t + 0.8; E('gear'); } if (tg !== null) gear = clamp(1 - (t - tg) / 6, 0, 1); if (h >= 35 * FT) E('scr');
      }
      t += dt;
      if (x >= RWY.len) E('end'); if (x >= LOC) { E('loc', { hit: h < 3.6 }); }
      if (ph === 'stop' && v < 0.5) { v = 0; E('stopped'); tr.push(Object.assign({}, tr[tr.length - 1], { t, x, v: 0, gs: 0, a: 0 })); break; }
      if (ph !== 'air' && x > RWY.len + 420) { E('out'); break; }
    }
    const g = k => ev.find(e => e.k === k) || null, R = { q, f, o, c, tr, ev, T: tr[tr.length - 1].t, x0, lev0, set, full, get: g };
    R.lof = g('lof'); R.tail = g('tail'); R.scr = g('scr'); R.end = g('end'); R.left = R.lof ? RWY.len - R.lof.x : null; R.endFt = R.end && R.lof && R.lof.x < RWY.len ? R.end.h / FT : null; R.hit = !!(g('loc') && g('loc').hit); R.stop = g('stopped'); R.off = R.stop ? R.stop.x > RWY.len : !R.lof; return R;
  }
  const RT_lapse = v => 1 - AC.lapse[0] * v + AC.lapse[1] * v * v;
  /* ---------- Fehlerfälle ---------- */
  // e: falsche Eingabe am Tablet, f: falscher Übertrag ins FMS, r: Änderung der Wirklichkeit gegenüber dem Grundfall
  const ERR = {
    none: { n: 'All correct', s: 'both agree' },
    digit: { n: 'One wrong digit', s: '64.6 for 84.6 t', e: { m: 64600 }, k: 'm' },
    zfm: { n: 'Zero fuel mass', s: 'ZFM typed as TOM', e: { m: 68900 }, k: 'm' },
    pos: { n: 'Wrong intersection', s: 'full length, departs from C', r: { pos: 'C', m: 78600, zfm: 62900 }, e: { pos: 'A' }, k: 'pos' },
    wind: { n: 'Wind reversed', s: 'tailwind as headwind', r: { wind: -10, pos: 'C', m: 69600, zfm: 57900 }, e: { wind: 10 }, k: 'wind' },
    wet: { n: 'Dry instead of wet', s: 'the rain came later', r: { sfc: 'wet', pos: 'C', m: 72600, zfm: 59900 }, e: { sfc: 'dry' }, k: 'sfc' },
    oat: { n: 'Wrong temperature', s: '3 °C for 30 °C', r: { oat: 30 }, e: { oat: 3 }, k: 'oat' },
    flap: { n: 'Flaps not as calculated', s: '3 calculated, 1+F set', r: { flap: 1, m: 78600, zfm: 63900 }, e: { flap: 3 }, k: 'flap' },
    fms: { n: 'Old speeds in the FMS', s: 'the tablet is right', f: { m: 64600 }, k: 'fms' },
  };
  // Ein Fall: Wirklichkeit, Eingabe, Rechnung, FMS, Start
  function build(id, o, patch) {
    const E = ERR[id], q = Object.assign(TRUE(), E.r, patch && patch.r), e = Object.assign({}, q, E.e, patch && patch.e), A = calc(e), B = calc(q), O = E.f ? calc(Object.assign({}, e, E.f)) : A;   // E.f: im FMS stehen noch die Speeds einer früheren Rechnung
    const f = A.ok && O.ok ? { v1: O.v1, vr: O.vr, v2: O.v2, T: A.T } : null;
    return { id, q, e, A, B, f, run: f ? sim(q, f, o) : null, ref: B.ok ? sim(q, { v1: B.v1, vr: B.vr, v2: B.v2, T: B.T }, o) : null };
  }
  /* ---------- Welche Eingaben weichen ab ---------- */
  const diff = (a, b) => KEYS.filter(k => a[k] !== b[k]);
  /* ---------- Kontrollen: welche hätte den Fehler gemeldet? ---------- */
  // q: Wirklichkeit, e: Eingabe des Captains, f: Speeds und Flex im FMS, o: { copy: F/O schreibt ab, stale: beide lasen die alte ATIS }
  const TORA = { A: RWY.len, B: RWY.len - RWY.B, C: RWY.len - RWY.C };
  const foEntry = (q, e, o) => (o && o.copy) ? Object.assign({}, e) : Object.assign({}, q, { flap: e.flap }, o && o.stale ? { sfc: e.sfc } : null);
  const t100 = R => { const p = R && R.get('kt100'); return p ? p.t : null; };
  function checks(q, e, f, o, ref, run) {
    const A = calc(e), e2 = foEntry(q, e, o), B = calc(e2), d = diff(e, e2), g1 = Math.round(greenDot(q.m)), g2 = Math.round(greenDot(e.m)), L = [], num = z => z.ok ? `${z.v1} / ${z.vr} / ${z.v2}` : 'no result';
    L.push({ k: 'indep', n: 'Two separate calculations', hit: d.length > 0, t: `Captain ${num(A)}, first officer ${num(B)}` });
    L.push({ k: 'gd', n: 'Green dot: tablet against FMS', hit: Math.abs(g1 - g2) > 3, t: `Tablet ${g2} kt, FMS ${g1} kt` });
    L.push({ k: 'dist', n: 'Runway length against the chart', hit: TORA[q.pos] !== TORA[e.pos], t: `Tablet ${TORA[e.pos].toLocaleString('en-US')} m, chart ${TORA[q.pos].toLocaleString('en-US')} m` });
    L.push({ k: 'fms', n: 'Tablet against FMS, number by number', hit: !!(A.ok && f && (A.v1 !== f.v1 || A.vr !== f.vr || A.v2 !== f.v2 || A.T !== f.T)), t: f ? `Tablet ${num(A)}, FMS ${f.v1} / ${f.vr} / ${f.v2}` : 'FMS empty' });
    L.push({ k: 'lever', n: 'Flap lever against tablet', hit: q.flap !== e.flap, t: `Lever ${FLAP[q.flap].n}, tablet ${FLAP[e.flap].n}` });
    L.push({ k: 'atis', n: 'Read the latest weather again', hit: ['oat', 'qnh', 'wind', 'sfc'].some(k => q[k] !== e[k]), t: 'Wind, temperature, QNH, runway condition' });
    const a = t100(run), b = t100(ref); L.push({ k: 'feel', n: 'Feel it on the runway', hit: false, t: a && b ? `100 kt after ${a.toFixed(1)} s instead of ${b.toFixed(1)} s` : 'No comparison' });
    return L;
  }
  /* ---------- Übung «Catch it» ---------- */
  const swap = s => { const i = [...Array(s.length - 1).keys()].find(j => s[j] !== s[j + 1] && /\d/.test(s[j]) && /\d/.test(s[j + 1])); return i === undefined ? s : s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2); };
  const KINDS = ['none', 'none', 'm', 'zfm', 'm', 'pos', 'pos', 'oat', 'wind', 'sfc', 'qnh', 'flap', 'fv1', 'fvr', 'fv2', 'fT'];
  function randomCase(rnd, last) {
    for (let g = 0; g < 400; g++) {
      const I = (a, b) => a + Math.floor(rnd() * (b - a + 1)), P = L => L[Math.floor(rnd() * L.length)], m = I(620, 880) * 100, q = { m, zfm: m - I(55, 170) * 100, oat: I(-6, 34), qnh: I(988, 1034), wind: P([-5, 0, 5, 8, 10, 12, 15]), pos: P(['A', 'B', 'C']), sfc: P(['dry', 'dry', 'wet']), flap: P([1, 2, 3]) };
      if (q.zfm < 54000 || q.zfm > 75600) continue; const B = calc(q); if (!B.ok || B.margin < 0) continue; const k = P(KINDS); if (k === last && k !== 'none') continue;
      const e = Object.assign({}, q), f0 = z => ({ v1: z.v1, vr: z.vr, v2: z.v2, T: z.T, flex: z.flex }); let bad = k, why = '';
      if (k === 'm') { const s = (m / 1000).toFixed(1), n = rnd() < 0.5 ? +swap(s) * 1000 : m + P([-10000, -20000]); e.m = Math.round(n / 100) * 100; if (e.m === m || e.m < 52000 || e.m > 89000 || Math.abs(e.m - m) < 3000) continue; why = `The loadsheet says ${s} t.`; }
      else if (k === 'zfm') { e.m = q.zfm; bad = 'm'; why = `That is the zero fuel mass. The take-off mass is ${(m / 1000).toFixed(1)} t.`; }
      else if (k === 'pos') { e.pos = P(['A', 'B', 'C'].filter(z => z !== q.pos)); why = `The clearance says ${POSN[q.pos]}.`; }
      else if (k === 'oat') { e.oat = P([-q.oat, q.oat + 10, q.oat - 10]); if (e.oat === q.oat || Math.abs(e.oat) > 45) continue; why = `The ATIS gives ${q.oat} °C.`; }
      else if (k === 'wind') { if (!q.wind) continue; e.wind = -q.wind; if (Math.abs(e.wind) > 10) continue; why = `The ATIS wind is a ${q.wind > 0 ? 'head' : 'tail'}wind.`; }
      else if (k === 'sfc') { if (q.sfc !== 'wet') continue; e.sfc = 'dry'; why = 'The ATIS reports a wet runway.'; }
      else if (k === 'qnh') { e.qnh = q.qnh + P([-10, 10, -20, 20]); if (e.qnh < 980 || e.qnh > 1040) continue; why = `The ATIS gives QNH ${q.qnh}.`; }
      else if (k === 'flap') { e.flap = P([1, 2, 3].filter(z => z !== q.flap)); why = `The flap lever is at ${FLAP[q.flap].n}.`; }
      const A = calc(e); if (!A.ok) continue; const f = f0(A);
      if (k === 'fv1' || k === 'fvr' || k === 'fv2') { const z = k.slice(1), d = P([-10, -20, 10]); f[z] += d; why = `The tablet shows ${A[z]} kt.`; if (z === 'v1' && d > 0 || f[z] < 105) continue; }
      if (k === 'fT') { if (A.flex === null) continue; f.flex = f.T = A.T + P([10, 20]); if (f.T > 74) continue; why = `The tablet shows ${A.flex} °C.`; }
      if (k !== 'none' && !/^f/.test(k) && k !== 'qnh' && k !== 'oat' && diff(q, e).length !== 1) continue;
      return { q, e, f, kind: k, bad: k === 'none' ? null : bad, why: why || 'Every number agrees with its source.' };
    }
    return null;
  }
  const POSN = { A: 'full length', B: 'intersection B', C: 'intersection C' };
  return { TORA, POSN, checks, foEntry, t100, randomCase, TRUE, KEYS, cond, calc, sim, ERR, build, greenDot, diff, TAIL, LOC, RWY, clamp, lerp, smooth };
})();
if (typeof module !== 'undefined') module.exports = EF;
