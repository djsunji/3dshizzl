// Rechenkern: Gelände (route-data.js), Strecke Blécherette – Langenthal, Wind und Kurse, 1:60, Flüge als Zeitreihe (Drift und Korrektur,
// Kreisel läuft weg, absichtlich daneben zielen, Ausweichen, Verfranzen), Selberfliegen, Übungsfragen. Prüfen: node sichtnavigation/src/pruefen.js
// Lage in km: x nach Osten, z nach Süden, Ursprung LV95 2 580 000 / 1 190 000. s = Weg entlang der Strecke, q = Abstand nach rechts, beide in NM.
const FTK = 0.0003048, NM = 1.852, _D = Math.PI / 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), E2 = (e, n) => ({ x: e - 2580, z: 1190 - n });

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).ROUTE;
function unpack(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.n, H = new Float32Array(n * n), I = new Int32Array(n * n); let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = i && j ? I[j * n + i - 1] + I[(j - 1) * n + i] - I[(j - 1) * n + i - 1] : i ? I[j * n + i - 1] : j ? I[(j - 1) * n + i] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[j * n + i] = p + d;
  }
  for (let i = 0; i < n * n; i++) H[i] = I[i] * o.u / 1000;
  return { H, n, x0: o.x0, z0: o.z0, d: o.d };
}
const bil = (R, x, z) => { const u = _cl((x - R.x0) / R.d, 0, R.n - 1.001), v = _cl((z - R.z0) / R.d, 0, R.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R.n + i; return (R.H[k] * (1 - a) + R.H[k + 1] * a) * (1 - b) + (R.H[k + R.n] * (1 - a) + R.H[k + R.n + 1] * a) * b; };
const HI = unpack(GEO.in), HO = unpack(GEO.out), RIN = -HI.x0;
for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e > 20) continue; const c = j * HI.n + i; HI.H[c] += (bil(HO, HI.x0 + i * HI.d, HI.z0 + j * HI.d) - HI.H[c]) * (1 - e / 20); }
const hAt = (x, z) => Math.abs(x) < RIN && Math.abs(z) < RIN ? bil(HI, x, z) : bil(HO, x, z), gFt = (x, z) => hAt(x, z) / FTK;

/* ---------- Strecke ---------- */
const DEP = { ...E2(2536.945, 1155.190), n: 'Lausanne-La Blécherette', ft: 2041 }, DST = { ...E2(2622.965, 1225.225), n: 'Langenthal', ft: 1575 };
const LKM = dist(DEP, DST), LEG = LKM / NM, UX = (DST.x - DEP.x) / LKM, UZ = (DST.z - DEP.z) / LKM;
const sq = (x, z) => ({ s: ((x - DEP.x) * UX + (z - DEP.z) * UZ) / NM, q: (-(x - DEP.x) * UZ + (z - DEP.z) * UX) / NM });
const pt = (s, q) => ({ x: DEP.x + (s * UX - q * UZ) * NM, z: DEP.z + (s * UZ + q * UX) * NM });
// Kartennord (LV95) zu wahrem Nord in der Streckenmitte, Missweisung Ende 2026 rund 3° Ost
const CONV = -0.19, VAR = 3, brg = (a, b) => w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / _D + CONV), TT = brg(DEP, DST), mag = t => w360(t - VAR);
const P = (n, e, m, o) => { const p = E2(e, m), r = sq(p.x, p.z); return { n, ...p, ...r, ...o }; };
// Orte mit Lage aus der Landeskarte
const PL = {
  moudon: P('Moudon', 2551.1, 1168.9), romont: P('Romont', 2559.7, 1171.3), belfaux: P('Belfaux', 2574.7, 1185.7), fribourg: P('Fribourg', 2578.6, 1183.4), schiff: P('Lac de Schiffenen', 2579.9, 1190.2), laupen: P('Laupen', 2584.8, 1194.8),
  wohlen: P('Wohlensee', 2592.6, 1202.2), a6: P('A6 motorway', 2602.6, 1209.0), emme: P('A1 and river Emme', 2610.2, 1215.4), burgdorf: P('Burgdorf', 2614.0, 1211.8), langenthal: P('Langenthal town', 2626.6, 1229.1), madiswil: P('Madiswil', 2627.2, 1224.0),
  langenthal2: { n: 'Langenthal aerodrome', ...DST, ...sq(DST.x, DST.z) }, start: { ...DEP, n: 'La Blécherette', s: 0, q: 0 },
  bantiger: P('Bantiger', 2606.43, 1202.98), gibloux: P('Gibloux mast', 2569.55, 1170.45), sottens: P('Sottens mast', 2546.35, 1167.95), ecu: P('Ecuvillens', 2572.2, 1178.35), murten: P('Lac de Morat', 2572.0, 1197.7), gruyere: P('Lac de la Gruyère', 2574.3, 1172.5), bern: P('Bern', 2600.4, 1199.6),
};
// Auffanglinien und kreuzende Linien (E, N in km, aus der Landeskarte abgelesen)
const ln = a => a.map(p => E2(...p));
const LINES = {
  a12: ln([[2573.2, 1174.6], [2572.9, 1177], [2573.6, 1180.8], [2575, 1183.3], [2576.8, 1183.9], [2578, 1186.2], [2579.2, 1188.3], [2581, 1189.4], [2583, 1190.9], [2585.4, 1191.3], [2588, 1192.2], [2588.8, 1192.9], [2591.2, 1193.2], [2592.8, 1193.6], [2593.8, 1196]]),
  a1: ln([[2604.1, 1207], [2606.6, 1209.6], [2608, 1211.4], [2609.8, 1213.7], [2610.45, 1216], [2610.9, 1218.4], [2611.35, 1222.4], [2611.6, 1225], [2612.1, 1228.4], [2612.7, 1230.4], [2615.8, 1232.4]]),
  a6: ln([[2594, 1211.2], [2596.2, 1210.9], [2599.3, 1209.9], [2602.3, 1209.2], [2603.7, 1207.7], [2604.3, 1206.9]]),
  tal: ln([[2631, 1218], [2629.8, 1219.2], [2628.8, 1220.3], [2627, 1221.6], [2626.8, 1222.8], [2627.2, 1224], [2626.9, 1226.6], [2626.3, 1228.4], [2626.2, 1229.4], [2625.6, 1230.6]]),
};
const CPS = ['moudon', 'belfaux', 'schiff', 'laupen', 'a6', 'emme'].map(k => PL[k]);      // Kontrollpunkte auf der Strecke
// TMA Bern 1 (Klasse D, 3,500 ft bis FL100), nach der ICAO-Karte nachgezeichnet
const TMA = { lo: 3500, hi: 10000, p: [[240, 195], [420, 150], [750, 112], [760, 190], [1060, 520], [900, 660], [720, 800], [500, 990], [350, 800], [200, 610], [155, 520], [138, 430], [150, 320], [185, 250]].map(([a, b]) => ({ x: a * 0.025 - 1, z: b * 0.025 - 33 })) };
const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].z > z) !== (p[j].z > z) && x < (p[j].x - p[i].x) * (z - p[i].z) / (p[j].z - p[i].z) + p[i].x) c = !c; return c; };
const tmaS = (() => { let a = 0, b = 0; for (let s = 0; s < LEG; s += 0.05) { const p = pt(s, 0); if (inPoly(TMA.p, p.x, p.z)) { if (!a) a = s; b = s; } } return [a, b]; })();
// höchstes Hindernis im Streifen ±5 NM: Gelände aus dem Höhenraster, dazu die Masten der ICAO-Karte
const HIGH = (() => { let m = { ft: 0 }; for (let s = 0; s <= LEG; s += 0.1) for (let q = -5; q <= 5; q += 0.1) { const p = pt(s, q), h = gFt(p.x, p.z); if (h > m.ft) m = { ft: h, s, q }; } return m; })();
const MAST = { gibloux: 4348, bantiger: 3704, sottens: 2967 };

/* ---------- Wind, Kurse, 1:60 ---------- */
const TAS = 110;
const wind = (wd, ws) => ({ e: -Math.sin(wd * _D) * ws, n: -Math.cos(wd * _D) * ws });            // woher, kt
function solve(tt, tas, wd, ws) { const a = (wd - tt) * _D, wca = Math.asin(_cl(Math.sin(a) * ws / tas, -1, 1)) / _D; return { wca, hdg: w360(tt + wca), gs: tas * Math.cos(wca * _D) - ws * Math.cos(a) }; }
function move(hdg, tas, wd, ws) { const w = wind(wd, ws), e = Math.sin(hdg * _D) * tas + w.e, n = Math.cos(hdg * _D) * tas + w.n; return { e, n, gs: Math.hypot(e, n), trk: w360(Math.atan2(e, n) / _D) }; }
const oneIn60 = (off, along) => off * 60 / along;
const FC = [300, 20];                                                          // Windvorhersage in 5,000 ft
const PLAN = solve(TT, TAS, ...FC);
const legMin = (nm, gs) => nm / gs * 60;
// wahrer Wind so, dass der geplante Kurs nach 20 NM genau um te Grad neben der Linie liegt (te > 0: rechts)
function windFor(te, gs) { const t = (TT + te) * _D, e = Math.sin(t) * gs - Math.sin(PLAN.hdg * _D) * TAS, n = Math.cos(t) * gs - Math.cos(PLAN.hdg * _D) * TAS; return [w360(Math.atan2(-e, -n) / _D), Math.hypot(e, n)]; }
const WREAL = windFor(5.71, 118);                                              // 2 NM rechts nach 20 NM (1:60 sagt 6°)

/* ---------- Fliegen ---------- */
const DT = 2;                                                                  // s
const start = o => ({ x: DEP.x, z: DEP.z, ft: 5500, hdg: PLAN.hdg, t: 0, bank: 0, tas: TAS, gs: PLAN.gs, trk: TT, err: 0, ph: 'leg', ...o });
function step(s, cmd, W, dt) {                                                 // cmd: { hdg wahrer Zielkurs, ft } ; Drehung 3°/s, Querlage 17°
  const d = w180(cmd.hdg - s.hdg), r = _cl(d / 4, -3, 3), b = r / 3 * 17; s.bank += _cl(b - s.bank, -9 * dt, 9 * dt); s.hdg = w360(s.hdg + _cl(r * dt, -Math.abs(d), Math.abs(d)));
  if (cmd.ft) s.ft += _cl(cmd.ft - s.ft, -500 * dt / 60, 450 * dt / 60);
  const m = move(s.hdg, TAS, W[0], W[1]); s.gs = m.gs; s.trk = m.trk; const h = (m.trk - CONV) * _D, v = m.gs * NM / 3600 * dt; s.x += Math.sin(h) * v; s.z -= Math.cos(h) * v; s.t += dt; return s;
}
const COLS = ['x', 'z', 'ft', 'hdg', 'trk', 'bank', 'gs', 't', 'err', 's', 'q'];
const rec = () => { const R = { ph: [], ev: [] }; for (const k of COLS) R[k] = []; return R; };
function push(R, s) { const r = sq(s.x, s.z); s.s = r.s; s.q = r.q; for (const k of COLS) R[k].push(s[k]); R.ph.push(s.ph); }
const hdgTo = (s, p, W) => solve(brg(s, p), TAS, ...W).hdg;                     // Kurs zu einem Punkt mit bekanntem Wind
// Flüge. o: { W: wahrer Wind, ft, fix: 'none'|'direct'|'double'|'half', err: Kreiselfehler }
function fly(mode, o) {
  const under = o.ft < 3500, s = start({ ft: under ? 5500 : o.ft || 5500 }), W = o.W, R = rec(); R.mode = mode; R.W = W; let c = { hdg: PLAN.hdg, ft: s.ft }, st = 0, q0 = 0, far = 1e9, i = 0, prev = 0; const ev = (n, d) => R.ev.push({ n, i: R.x.length, t: s.t, s: s.s, q: s.q, x: s.x, z: s.z, ...d }), turn = d => { c = { ...c, hdg: w360(c.hdg + d) }; };
  push(R, s); const D = o.divert || PL.ecu, need = o.err || 0;
  for (let n = 0; n < 2400; n++) {
    if (under) c.ft = s.s > 27 && s.s < 48 ? o.ft : 5500;                      // unter der TMA Bern durch: erst nach den Hügeln sinken
    if (mode === 'leg') {
      if (o.fix === 'direct' && !st && s.s >= 20) { st = 1; const te = oneIn60(s.q, s.s), ca = oneIn60(s.q, LEG - s.s), d = -Math.round(te + ca); ev('turn', { te, ca, d }); turn(d); s.ph = 'corr'; }
      if (o.fix === 'six' && !st && s.s >= 20) { st = 1; const te = oneIn60(s.q, s.s), d = -Math.round(te); ev('turn', { te, ca: 0, d }); turn(d); s.ph = 'corr'; }          // nur der Kursfehler: parallel
      if (o.fix === 'double' && !st && s.s >= 20) { st = 1; const te = oneIn60(s.q, s.s), d = -2 * Math.round(te); ev('turn', { te, ca: te, d }); turn(d); s.ph = 'corr'; q0 = s.q; R.te = Math.round(te); }
      if (o.fix === 'double' && st === 1 && Math.sign(q0) * s.q <= 0.12) { st = 2; ev('back', { d: R.te }); turn(R.te); s.ph = 'line'; }
      if (o.fix === 'half' && !st && s.s >= LEG / 2) { st = 1; const te = oneIn60(s.q, s.s), d = -2 * Math.round(te); ev('turn', { te, ca: te, d }); turn(d); s.ph = 'corr'; }
    }
    if (mode === 'gyro') {                                                    // der Kreisel läuft weg, der Pilot hält die Anzeige
      const e = _cl((s.t - 60) / 780, 0, 1) * need; if (!st) { s.err = e; c.hdg = w360(PLAN.hdg + e); }
      if (o.check && !st && s.t >= 840) { st = 1; ev('check', { d: s.err }); q0 = s.err; s.err = 0; s.ph = 'corr'; c.hdg = hdgTo(s, DST, W); }
    }
    if (mode === 'aim') {
      if (!st && s.s >= 40) { st = 1; ev('aim', {}); s.ph = 'aim'; } if (st === 1) c.hdg = hdgTo(s, PL.madiswil, W);
      if (st === 1 && dist(s, PL.madiswil) < 0.7) { st = 2; ev('line', {}); s.ph = 'follow'; i = 5; }
      if (st === 2) { const L = LINES.tal, p = L[Math.min(L.length - 1, i + 1)]; c.hdg = hdgTo(s, p, W); if (dist(s, p) < 0.7) { i++; if (i >= 7) { st = 3; ev('town', {}); s.ph = 'home'; } } }
      if (st === 3) c.hdg = hdgTo(s, DST, W);
    }
    if (mode === 'divert') {
      if (!st && s.s >= PL.schiff.s - 0.2) { st = 1; ev('decide', {}); s.ph = 'divert'; } if (st) c.hdg = hdgTo(s, D, W);
    }
    if (mode === 'lost') {
      if (!st) { s.err = _cl((s.t - 40) / 100, 0, 1) * 14; c.hdg = w360(PLAN.hdg + s.err); if (s.t >= 540) { st = 1; ev('unsure', {}); s.ph = 'unsure'; } }
      if (st === 1 && s.t >= 585) { st = 2; ev('line', {}); s.ph = 'tolines'; s.err = 0; c.ft = 6000; }
      if (st === 2) { c.hdg = solve(90, TAS, ...W).hdg; if (s.x >= LINES.a12[0].x - 0.6) { st = 3; i = 2; ev('found', {}); s.ph = 'follow'; } }
      if (st === 3) { const p = LINES.a12[i]; c.hdg = hdgTo(s, p, W); if (dist(s, p) < 0.8) { i++; if (i > 6) { st = 4; ev('resume', {}); s.ph = 'home'; } } }
      if (st === 4) c.hdg = hdgTo(s, DST, W);
    }
    step(s, c, W, DT); push(R, s);
    const T = mode === 'divert' ? D : DST, d = dist(s, T); if (d < far) far = d; if (d < 0.12 || (s.s > LEG && mode !== 'aim') && d > prev || s.s > LEG + 3.5 && mode !== 'aim') break; prev = d;
  }
  R.miss = far / NM; R.end = R.x.length - 1; return R;
}
const evOf = (R, n) => R.ev.find(e => e.n === n);
// Kontrollpunkte mit Flugzeit
function log(o) { const L = []; let p = 0, t = 0; const G = solve(TT, TAS, ...(o || FC)); for (const c of [...CPS, { n: 'Langenthal', s: LEG }]) { const d = c.s - p; t += legMin(d, G.gs); L.push({ n: c.n, d, s: c.s, t }); p = c.s; } return { L, ...G }; }

/* ---------- Übungsfragen ---------- */
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pk = (r, a) => a[Math.floor(r() * a.length)];
function mk(type, r, q, good, bad, why) { const a = [good, ...bad.filter((b, i) => b !== good && bad.indexOf(b) === i).slice(0, 3)]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type, q, a, c: a.indexOf(good), why }; }
const QB = {
  chart: [
    r => { const cm = pk(r, [4, 6, 8, 12, 14]), k = cm * 5; return mk('chart', r, `On a 1:500,000 chart a leg measures ${cm} cm. How long is it, about?`, `${Math.round(k / 1.852)} NM`, [`${k} NM`, `${Math.round(k / 1.852 / 2)} NM`, `${Math.round(k / 1.852 * 1.4)} NM`, `${k * 2} NM`], `1 cm is 5 km. ${cm} cm = ${k} km, divided by 1.852 = ${Math.round(k / 1.852)} NM.`); },
    r => { const t = ri(r, 20, 340), v = ri(r, 2, 6), w = pk(r, [1, -1]), m = w360(t - w * v), f = x => String(Math.round(w360(x)) || 360).padStart(3, '0') + '°'; return mk('chart', r, `True track ${f(t)}, variation ${v}° ${w > 0 ? 'E' : 'W'}. What is the magnetic track?`, f(m), [f(t + w * v), f(t), f(m + 180), f(t - w * v * 2)], `Variation east, magnetic least: ${f(t)} ${w > 0 ? '−' : '+'} ${v} = ${f(m)}.`); },
    r => { const o = pk(r, [2967, 3704, 2480, 3120, 4348]); const a = Math.ceil((o + 1000) / 100) * 100; return mk('chart', r, `The highest obstacle within 5 NM of the track is ${o.toLocaleString('en-US')} ft. You want 1,000 ft of clearance. Lowest altitude?`, `${a.toLocaleString('en-US')} ft`, [`${(a - 500).toLocaleString('en-US')} ft`, `${(a + 1000).toLocaleString('en-US')} ft`, `${(a - 1000).toLocaleString('en-US')} ft`], `${o.toLocaleString('en-US')} + 1,000 ft, rounded up to the next hundred.`); },
    r => mk('chart', r, 'Which of these is the best checkpoint for a VFR leg?', 'A lake with a dam', ['A small village', 'A power line', 'A single farm'], 'Large, easy to see from far away, and with a shape that exists only once.'),
  ],
  time: [
    r => { const g = pk(r, [90, 100, 110, 120]), m = ri(r, 6, 15), d = Math.round(g / 60 * m); return mk('time', r, `Two checkpoints are ${d} NM apart. You need ${m} minutes. Ground speed, about?`, `${Math.round(d / m * 60)} kt`, [`${Math.round(d / m * 60) + 20} kt`, `${Math.round(d / m * 60) - 20} kt`, `${Math.round(d / m * 60) + 40} kt`], `${d} ÷ ${m} × 60 = ${Math.round(d / m * 60)} kt.`); },
    r => { const a = pk(r, [15, 20, 24, 30]), l = pk(r, [2, 3]), t = 10, rem = a * 2, plan = t * 2, real = Math.round((t + l) / t * plan); return mk('time', r, `The first ${a} NM took ${t + l} minutes instead of ${t}. ${rem} NM remain, planned with ${plan} minutes. New time for the rest?`, `${real} min`, [`${plan} min`, `${plan + l} min`, `${real + 6} min`, `${plan - l} min`], `The same factor: ${plan} × ${t + l} ÷ ${t} = ${real} minutes.`); },
    r => { const v = pk(r, [5, 8, 10]), g = 111, m = v / 1.852 / g * 60; return mk('time', r, `Visibility ${v} km, ground speed 110 kt. How long before you pass it can you see a landmark ahead?`, `about ${m < 2 ? m.toFixed(1) : Math.round(m * 2) / 2} min`, [`about ${Math.round(m * 3)} min`, `about ${Math.round(m * 5)} min`, 'about 10 s'], `${v} km = ${(v / 1.852).toFixed(1)} NM. At 110 kt that is ${m.toFixed(1)} minutes.`); },
  ],
  off: [
    r => { const al = pk(r, [20, 30, 15, 40]), te = pk(r, [2, 4, 6, 8]), q = te * al / 60, s = pk(r, ['left', 'right']); return mk('off', r, `After ${al} NM you are ${q % 1 ? q.toFixed(1) : q} NM ${s} of the line. Track error?`, `${te}° ${s}`, [`${te / 2}° ${s}`, `${te * 2}° ${s}`, `${te}° ${s === 'left' ? 'right' : 'left'}`], `1:60: ${q.toFixed(1)} × 60 ÷ ${al} = ${te}°.`); },
    r => { const te = pk(r, [4, 6, 8]), [al, k] = pk(r, [[20, 2], [30, 1], [15, 3]]), re = al * k, q = te * al / 60, ca = te / k, s = pk(r, ['left', 'right']), t = s === 'left' ? 'right' : 'left', n = x => x % 1 ? x.toFixed(1) : String(x); return mk('off', r, `After ${al} NM you are ${n(q)} NM ${s}. ${re} NM remain. Which turn takes you straight to the destination?`, `${n(te + ca)}° ${t}`, [`${n(te)}° ${t}`, `${n(ca)}° ${t}`, `${n(te + ca)}° ${s}`, `${n(te * 2 + ca)}° ${t}`], `Track error ${te}° plus closing angle ${n(ca)}°, towards the line.`); },
    r => { const te = pk(r, [3, 4, 5, 6]), s = pk(r, ['left', 'right']), t = s === 'left' ? 'right' : 'left'; return mk('off', r, `Track error ${te}° ${s} after 10 minutes. You turn ${2 * te}° ${t}. When are you back on the line?`, 'After about 10 more minutes', ['After about 5 more minutes', 'After about 20 more minutes', 'Only at the destination'], 'Double the error, same time. Then take half of the turn out.'); },
  ],
  plan: [
    r => mk('plan', r, 'You are unsure of your position. The chart and the ground do not match. First?', 'Hold a steady heading and note the time', ['Descend to read signs', 'Turn around at once', 'Fly circles until something fits'], 'Keep flying, keep the heading, note the time. Then work out the largest possible error.'),
    r => { const d = pk(r, [20, 30, 40]); return mk('plan', r, `Last certain fix ${d} NM ago. Radius of the circle of uncertainty with the 10 % rule?`, `${d / 10} NM`, [`${d / 5} NM`, `${d / 20} NM`, `${d} NM`], `10 % of the distance flown since the fix: ${d / 10} NM.`); },
    r => { const v = pk(r, ['right', 'left']); return mk('plan', r, `A river runs across the track and through the destination town. You aim off to the ${v}. At the river you turn:`, v === 'right' ? 'left' : 'right', [v, 'back', 'neither, you are there'], `You are certainly on the ${v} of the town, so the town lies on the other side.`); },
    r => mk('plan', r, 'Why does the heading indicator need a check every 10 to 15 minutes?', 'The gyro drifts, the compass does not', ['The variation changes quickly', 'The wind changes the reading', 'It shows true heading only on the ground'], 'Earth rate and friction move the gyro away from magnetic north. Check in level flight without acceleration.'),
    r => mk('plan', r, 'When do you decide to divert?', 'Early, over a known landmark', ['When the fuel light comes on', 'After entering the cloud', 'At the destination'], 'From a known point you have a certain start for the new track, and enough time for the plan.'),
  ],
};
function makeQuestion(r, type, last) { for (let n = 0; ; n++) { const t = type || pk(r, Object.keys(QB)), q = pk(r, QB[t])(r); if (n > 12 || !last || q.q !== last) return q; } }
if (typeof module !== 'undefined') module.exports = { hAt, gFt, sq, pt, brg, solve, move, fly, evOf, log, makeQuestion, rng, w180, w360, PLAN, TT, LEG, WREAL, FC, PL, LINES, CPS, HIGH, tmaS, oneIn60, dist, step, start, DST, DEP, NM, QB, MAST, inPoly, TMA };
