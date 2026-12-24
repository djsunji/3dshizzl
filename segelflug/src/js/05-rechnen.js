// Rechenkern: Gleitpolare der ASK 21, Fahrt für den flachsten Weg und für die schnellste Reise (MacCready), Kreisen im Aufwind,
// Flüge als Zeitreihe über dem echten Jura (Rennen, Delfinflug, Endanflug, eigene Hand), Übungsfragen.
// Ohne Browser prüfbar: node segelflug/src/pruefen.js
// Intern SI (m/s, m, kg); Lage in km: x nach Osten, z nach Süden, Ursprung LV95 2 529 000 / 1 179 500. Aufwind und Gegenwind positiv.
const G0 = 9.80665, KT = 0.514444, FT = 0.3048, FPM = FT / 60, NM = 1852, _D = Math.PI / 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v));
const w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);                         // km

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).JURA;
const _bin = b => typeof atob === 'function' ? atob(b) : Buffer.from(b, 'base64').toString('latin1');
function unpack(o) {                                   // Meter → km
  const s = _bin(o.b), n = o.n, H = new Float32Array(n * n), I = new Int32Array(n * n); let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = i && j ? I[j * n + i - 1] + I[(j - 1) * n + i] - I[(j - 1) * n + i - 1] : i ? I[j * n + i - 1] : j ? I[(j - 1) * n + i] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[j * n + i] = p + d;
  }
  for (let i = 0; i < n * n; i++) H[i] = I[i] / 1000;
  return { H, n, x0: o.x0, z0: o.z0, d: o.d };
}
const bil = (R, x, z) => { const u = _cl((x - R.x0) / R.d, 0, R.n - 1.001), v = _cl((z - R.z0) / R.d, 0, R.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R.n + i; return (R.H[k] * (1 - a) + R.H[k + 1] * a) * (1 - b) + (R.H[k + R.n] * (1 - a) + R.H[k + R.n + 1] * a) * b; };
const HI = unpack(GEO.in), HO = unpack(GEO.out), LAKE = 0.4292;                  // Neuenburgersee 429 m
(function rand() {                                      // Rand innen = aussen, See eben
  for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const c = j * HI.n + i, x = HI.x0 + i * HI.d, z = HI.z0 + j * HI.d; if (HI.H[c] < 0.4312 && x > 8 && z < 0) HI.H[c] = LAKE; const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e < 14) HI.H[c] += (bil(HO, x, z) - HI.H[c]) * (1 - e / 14); }
})();
const hAt = (x, z) => Math.abs(x) < 24 && Math.abs(z) < 24 ? bil(HI, x, z) : bil(HO, x, z), gM = (x, z) => hAt(x, z) * 1000;

/* ---------- Gleitpolare der ASK 21: beste Gleitzahl 34 bei 90 km/h, einsitzig (470 kg); zwei Terme, induziert und schädlich ---------- */
const M1 = 470, M2 = 600, LD = 34, V1 = 25, VS1 = 35 * KT, VNE = 280 / 3.6, VRA = 200 / 3.6;      // VRA: Grenze in böiger Luft
const vBest = m => V1 * Math.sqrt((m || M1) / M1), vMin = m => vBest(m) / Math.pow(3, 0.25), vStall = (m, n) => VS1 * Math.sqrt((m || M1) / M1 * (n || 1));
const sinkOf = (v, m, n) => { const vb = vBest(m), r = v / vb; n = n || 1; return 0.5 * vb / LD * (r * r * r + n * n / r); };      // m/s, positiv nach unten
const dSink = (v, m) => { const vb = vBest(m), r = v / vb; return 0.5 / LD * (3 * r * r - 1 / (r * r)); };
// Fahrt mit dem flachsten Weg vom Punkt (Gegenwind hw, Steigen c) aus: Tangente an die Polare. air = Luftbewegung im Gleitflug, nach oben positiv
function speedTo(c, air, hw, m) {
  const g = v => (v - hw) * dSink(v, m) - sinkOf(v, m) - (c - air); let a = Math.max(vMin(m), hw + 0.5), b = VRA; if (g(a) >= 0) return a; if (g(b) <= 0) return b;
  for (let i = 0; i < 50; i++) { const q = (a + b) / 2; if (g(q) > 0) b = q; else a = q; } return (a + b) / 2;
}
const glideRatio = (v, air, hw, m) => { const s = sinkOf(v, m) - (air || 0); return s <= 0.001 ? Infinity : (v - (hw || 0)) / s; };     // über Grund
const avgSpeed = (v, c, air, m) => { const s = sinkOf(v, m) - (air || 0); return s <= 0 ? v : v * c / (c + s); };                        // Reise mit Kreisen

/* ---------- Aufwind: Kern W0, Radius Rt, aussen sinkt die Luft (Lehrwerte) ---------- */
const liftAt = (r, W0, Rt) => r < Rt ? W0 * (1 - (r / Rt) ** 2) : -0.22 * W0 * sstep(Rt, Rt * 1.35, r) * (1 - sstep(Rt * 1.5, Rt * 2.6, r));
function circle(bank, W0, Rt, m) { const n = 1 / Math.cos(bank * _D), v = Math.max(vMin(m), vStall(m) * 1.08) * Math.sqrt(n), R = v * v / (G0 * Math.tan(bank * _D)), s = sinkOf(v, m, n), w = liftAt(R, W0, Rt); return { v, R, n, sink: s, lift: w, net: w - s, T: 2 * Math.PI * R / v }; }
const bestBank = (W0, Rt, m) => { let b = 20, g = -9; for (let q = 15; q <= 65; q++) { const c = circle(q, W0, Rt, m).net; if (c > g) { g = c; b = q; } } return b; };

/* ---------- Strecke: echte Gipfel im Jura; im Lehrmodell steht über jedem ein Aufwind ---------- */
const BASE = 2500, SAFE = 304.8;                         // Wolkenbasis m ü. M., Reserve über dem Ziel (1,000 ft)
const PTS = [
  { n: 'Soliat', x: 19.08 - 2.5, z: -17.9 - 0.5 }, { n: 'Ridge', x: 0, z: 0 }, { n: 'Chasseron', x: 2.31, z: -9.88 }, { n: 'Suchet', x: -3.33, z: -1.11 }, { n: 'Dent de Vaulion', x: -12.28, z: 8.39 }, { n: 'Montricher', x: -8.54, z: 19.1 },
];
(function gipfel() {                                    // auf den höchsten Punkt in der Nähe schieben, Zwischenpunkt auf halbem Weg
  PTS[1].x = (PTS[0].x + PTS[2].x) / 2; PTS[1].z = (PTS[0].z + PTS[2].z) / 2;
  PTS.forEach((p, i) => { if (i === PTS.length - 1) { p.h = gM(p.x, p.z); return; } const r = i === 1 ? 1.2 : 0.7; let bx = p.x, bz = p.z, b = 0; for (let a = -r; a <= r; a += 0.05) for (let c = -r; c <= r; c += 0.05) { const h = gM(p.x + a, p.z + c); if (h > b) { b = h; bx = p.x + a; bz = p.z + c; } } p.x = bx; p.z = bz; p.h = b; });
})();
const HOME = PTS[PTS.length - 1], legLen = i => dist(PTS[i], PTS[i + 1]) * 1000;

/* ---------- Flug als Zeitreihe. o: { mode, m, mc | v, climb: [je Punkt], air(s), dolphin, hw, from, h0 } ---------- */
const DT = 1, BK = 40;
const newRec = () => ({ t: [], x: [], z: [], h: [], hdg: [], bank: [], v: [], vs: [], air: [], ph: [], s: [], res: null });
const push = (R, q) => { for (const k of ['t', 'x', 'z', 'h', 'hdg', 'bank', 'v', 'vs', 'air', 'ph', 's']) R[k].push(q[k]); };
const trkTo = (a, b) => w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / _D);
// Ein Schritt: c = { v: Sollfahrt, bank }, air: Luft (m/s, auf positiv), wind { s, from }. Fahrt gegen Höhe: Energie bleibt erhalten
function step(q, c, air, m, dt, wind) {
  q.bank += _cl(c.bank - q.bank, -14 * dt, 14 * dt); const n = 1 / Math.cos(q.bank * _D), dv = _cl(c.v - q.v, -1.3 * dt, 1.3 * dt), v0 = q.v; q.v += dv;
  const s = sinkOf(q.v, m, n), dh = (air - s) * dt - (q.v * q.v - v0 * v0) / (2 * G0); q.vs = dh / dt; q.h += dh; q.air = air; q.net = air - s;
  q.hdg = w360(q.hdg + G0 * Math.tan(q.bank * _D) / q.v / _D * dt); const wx = wind ? -Math.sin(wind.from * _D) * wind.s : 0, wz = wind ? Math.cos(wind.from * _D) * wind.s : 0;
  q.x += (Math.sin(q.hdg * _D) * q.v + wx) * dt / 1000; q.z += (-Math.cos(q.hdg * _D) * q.v + wz) * dt / 1000; q.t += dt; q.s += q.v * dt;
}
const steer = (q, to, wind) => { let tr = trkTo(q, to); if (wind && wind.s) { const x = Math.asin(_cl(wind.s * Math.sin((wind.from - tr) * _D) / q.v, -0.9, 0.9)) / _D; tr += x; } return _cl(w180(tr - q.hdg) * 2.2, -38, 38); };
// Vario mit MacCready-Ring: beim Sinken y(v) der Nadel ist v die richtige Fahrt (Tangente: Luft = mc − (v·s′ − s))
const ringAt = (v, mc, m) => mc - v * dSink(v, m);
// Nötige Höhe ab Punkt i für den Endanflug nach Montricher, unterwegs mit 150 m Luft über den Gipfeln
function needHome(i, v, air, m) { const g = glideRatio(v, air, 0, m); let d = 0, need = 0; for (let k = i; k < PTS.length - 1; k++) { d += legLen(k); need = Math.max(need, k < PTS.length - 2 ? PTS[k + 1].h + 150 + d / g : HOME.h + SAFE + d / g); } return need; }
// Rennen: gleiten, kreisen bis zur Basis, weiter; der letzte Aufwind nur so hoch wie nötig
function flyRace(o) {
  const R = newRec(), m = o.m || M1, C = o.climb, air = o.air || 0, vg = i => o.v || speedTo(o.mc === undefined ? C[Math.min(i, C.length - 1)] : o.mc, air, 0, m), a = PTS[0], q = { t: 0, x: a.x, z: a.z, h: BASE, hdg: trkTo(a, PTS[1]), bank: 0, v: vg(1), vs: 0, air: 0, net: 0, s: 0, ph: 'glide' };
  let i = 1, circ = false; R.climbT = 0; R.low = 1e9; R.kn = []; push(R, q);
  while (q.t < 9000) {
    const P = PTS[i];
    if (circ) {
      const v = circle(BK, 3, 180, m).v, top = Math.min(BASE, Math.max(needHome(i, vg(i), air, m), q.hc)), done = q.h >= top; if (done && Math.abs(w180(trkTo(q, PTS[i + 1]) - q.hdg)) < 28) { circ = false; q.ph = 'glide'; R.kn.push(q.t); i++; continue; }
      // Steigen: die Vorgabe ist das Steigen des Flugzeugs, die Luft steigt entsprechend mehr
      step(q, { v, bank: BK }, done ? sinkOf(q.v, m, 1 / Math.cos(q.bank * _D)) : C[i] + sinkOf(q.v, m, 1 / Math.cos(q.bank * _D)), m, DT); R.climbT += DT;
    } else {
      step(q, { v: vg(i), bank: steer(q, P) }, air, m, DT); R.low = Math.min(R.low, q.h - gM(q.x, q.z)); const d = dist(q, P) * 1000;
      if (i === PTS.length - 1 ? d < 120 : d < Math.max(60, q.v * 0.8)) { if (i === PTS.length - 1) { push(R, q); R.res = { k: 'home', t: q.t, h: q.h - HOME.h }; break; } if (q.h >= needHome(i, vg(i + 1), air, m)) i++; else { circ = true; q.ph = 'climb'; q.hc = q.h; } }
      if (q.h < gM(q.x, q.z) + 60) { push(R, q); R.res = { k: 'out', t: q.t, h: 0, i }; break; }
    }
    push(R, q);
  }
  R.D = R.s.length && PTS.slice(1).reduce((s, p, k) => s + legLen(k), 0); R.avg = R.res && R.res.k === 'home' ? R.D / R.res.t : 0; R.vg = vg(1); return R;
}
// Delfinflug: gerade Strecke Soliat–Suchet durch Aufwind- und Abwindfelder (Sinus, im Mittel null)
const DOL = { L: 3400, A: 1.6, D: 24000 }, dolAir = s => DOL.A * Math.sin(2 * Math.PI * (s - 400) / DOL.L);
function flyDolphin(o) {
  const R = newRec(), m = o.m || M1, a = PTS[0], b = PTS[2], tr = trkTo(a, b), v0 = speedTo(o.mc, 0, 0, m), q = { t: 0, x: a.x, z: a.z, h: 2350, hdg: tr, bank: 0, v: v0, vs: 0, air: 0, s: 0, ph: 'glide' }; push(R, q);
  while (q.s < DOL.D) { const w = dolAir(q.s), want = o.dolphin ? speedTo(o.mc, dolAir(q.s + q.v * 1.5), 0, m) : v0; step(q, { v: want, bank: 0 }, w, m, DT); push(R, q); }
  R.res = { k: 'end', t: q.t, h: q.h }; R.loss = 2350 - (q.h + (q.v * q.v - v0 * v0) / 2 / G0); R.eq = DOL.D / (q.t + R.loss / Math.max(0.3, o.mc)); return R;      // eq: Reise, wenn der Höhenverlust mit mc zurückgeholt wird
}
// Endanflug aus Nordosten über das Mittelland nach Montricher; hw = Gegenwind aus Südwest
const HTRK = 225;
const homeStart = km => ({ x: HOME.x - Math.sin(HTRK * _D) * km, z: HOME.z + Math.cos(HTRK * _D) * km });
const needGlide = (km, v, hw, m, air) => HOME.h + SAFE + km * 1000 / glideRatio(v, air || 0, hw, m);
function flyHome(o) {
  const R = newRec(), m = o.m || M1, hw = o.hw || 0, v = o.v || speedTo(o.mc || 0, 0, hw, m), a = homeStart(o.km), q = { t: 0, x: a.x, z: a.z, h: o.h0, hdg: HTRK, bank: 0, v, vs: 0, air: 0, s: 0, ph: 'glide' }, wind = { s: hw, from: HTRK }; push(R, q); R.v0 = v;
  while (q.t < 6000) { step(q, { v, bank: steer(q, HOME, wind) }, o.air || 0, m, DT, wind); push(R, q); if (dist(q, HOME) < 0.09) { R.res = { k: q.h - HOME.h >= SAFE - 5 ? 'home' : 'low', t: q.t, h: q.h - HOME.h }; break; } if (q.h < gM(q.x, q.z) + 5) { R.res = { k: 'out', t: q.t, h: 0, d: dist(q, HOME) }; break; } }
  return R;
}
// Kreisen: Mitte des Kreises off Meter neben dem Kern, wandert mit dem Ziel to; endet an der Basis
function thermalStep(q, o, dt) {
  const c = circle(o.bank, o.W0, o.Rt, o.m || M1); q.off += _cl(o.off - q.off, -9 * dt, 9 * dt); q.bank += _cl(o.bank - q.bank, -12 * dt, 12 * dt); q.v += _cl(c.v - q.v, -1.5 * dt, 1.5 * dt); q.R += _cl(c.R - q.R, -22 * dt, 22 * dt);
  q.a += q.v / q.R * dt; q.px = q.off + Math.cos(q.a) * q.R; q.pz = Math.sin(q.a) * q.R; q.air = liftAt(Math.hypot(q.px, q.pz), o.W0, o.Rt); q.vs = q.air - sinkOf(q.v, o.m || M1, 1 / Math.cos(q.bank * _D)); q.h += q.vs * dt; q.t += dt;
}
const newTh = (o, h) => { const c = circle(o.bank, o.W0, o.Rt, o.m || M1); return { t: 0, a: 0, off: o.off, bank: o.bank, v: c.v, R: c.R, px: o.off + c.R, pz: 0, h, vs: 0, air: 0 }; };
// Mittleres Steigen über einen Kreis mit Versatz
const meanClimb = o => { const c = circle(o.bank, o.W0, o.Rt, o.m || M1); let s = 0; for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * Math.PI; s += liftAt(Math.hypot(o.off + Math.cos(a) * c.R, Math.sin(a) * c.R), o.W0, o.Rt); } return s / 72 - c.sink; };

/* ---------- Aufgabe zum Selberfliegen: Soliat – Montricher, die Aufwinde sind verschieden stark, dazwischen steigt und sinkt die Luft ---------- */
function makeTask(seed) { const r = rng((seed * 48271 + 12345) % 2147483646 + 1); for (let i = 0; i < 9; i++) r(); const climb = PTS.map((p, i) => i && i < PTS.length - 1 ? Math.round((1.2 + 2.2 * r()) * 5) / 5 : 0), pha = PTS.map(() => r()), amp = PTS.map(() => 0.5 + 0.7 * r()); return { climb, air: (i, u) => u < 0.04 || u > 0.96 ? 0 : -0.25 + amp[i] * Math.sin(2 * Math.PI * (u * 2.5 + pha[i])) }; }
function manNew() { const a = PTS[0]; return { t: 0, x: a.x, z: a.z, h: BASE, hdg: trkTo(a, PTS[1]), bank: 0, v: vBest(M1), vs: 0, air: 0, net: 0, s: 0, ph: 'glide', i: 1, circ: false, end: '' }; }
const autoTop = (i, task) => i === PTS.length - 2 ? needHome(i, speedTo(task.climb[i], 0, 0, M1), -0.6, M1) + 40 : BASE - 60;
// c: { v, circ (will kreisen), auto: MacCready-Pilot }
function manStep(q, c, task, dt) {
  if (q.end) return; const P = PTS[q.i], i = q.i, last = i === PTS.length - 1;
  if (q.circ) { const s = sinkOf(q.v, M1, 1 / Math.cos(q.bank * _D)); step(q, { v: circle(BK, 3, 180, M1).v, bank: BK }, q.h >= BASE ? s : task.climb[i] + s, M1, dt); q.ph = 'climb'; const go = c.auto ? q.h >= autoTop(i, task) : !c.circ; if (go && Math.abs(w180(trkTo(q, PTS[i + 1]) - q.hdg)) < 28) { q.circ = false; c.circ = false; q.i++; q.ph = 'glide'; } }
  else {
    const L = legLen(i - 1), u = _cl(1 - dist(q, P) * 1000 / L, 0, 1), air = task.air(i - 1, u), mc = last ? 0.5 : task.climb[i]; q.ph = 'glide';
    step(q, { v: c.auto ? speedTo(mc, air, 0, M1) : c.v, bank: steer(q, P) }, air, M1, dt); const d = dist(q, P) * 1000;
    if (last ? d < 140 : d < Math.max(70, q.v * 0.8 * dt)) { if (last) q.end = q.h - HOME.h >= 150 ? 'home' : 'low'; else if (c.auto ? q.h < autoTop(i, task) : c.circ) q.circ = true; else q.i++; }
    if (q.h < gM(q.x, q.z) + 60 && !q.end) q.end = 'out';
  }
}

/* ---------- Übungsfragen: erste Antwort richtig, vor dem Zeigen gemischt ---------- */
const QBANK = [
  ['polar', 'What does a glide polar show?', ['Sink rate against airspeed', 'Lift against drag', 'Height against time', 'Thrust against airspeed'], 'Every airspeed has its own sink rate in still air.'],
  ['polar', 'You want to stay in the air as long as possible. Which speed do you fly?', ['Minimum sink speed', 'Best glide speed', 'Maximum speed', 'Just below the stall speed'], 'The lowest sink rate gives the longest time in the air. It is the speed for minimum power, below best glide speed.'],
  ['polar', 'You want to glide as far as possible in still air. Which speed?', ['The speed for the best lift/drag ratio', 'Minimum sink speed', 'Manoeuvring speed', 'The stall speed'], 'Best lift/drag ratio means minimum drag and the flattest path.'],
  ['polar', 'How do you find best glide speed on the polar in still air?', ['Tangent from the origin to the curve', 'The highest point of the curve', 'Where the curve crosses the speed axis', 'The lowest speed on the curve'], 'The tangent from the origin is the flattest line that still touches the curve. The highest point is minimum sink.'],
  ['polar', 'Glide ratio 34, height 3,000 ft, still air. How far, about?', ['17 NM', '9 NM', '34 NM', '5 NM'], '3,000 ft × 34 = 102,000 ft. One NM is 6,076 ft, so 16.8 NM.'],
  ['polar', 'A glider flies 60 kt and sinks 200 ft/min in still air. What is the glide ratio, about?', ['30', '12', '60', '20'], '60 kt is 6,076 ft/min. 6,076 ÷ 200 = 30. Short cut: 200 ft/min is about 2 kt, and 60 ÷ 2 = 30.'],
  ['polar', 'Order these speeds from low to high.', ['Stall, minimum sink, best glide', 'Minimum sink, stall, best glide', 'Stall, best glide, minimum sink', 'Best glide, minimum sink, stall'], 'Minimum sink speed (minimum power) is about 0.76 of best glide speed (minimum drag).'],
  ['polar', 'What happens to the angle of attack for best glide when the mass increases?', ['It stays the same', 'It increases', 'It decreases', 'It becomes negative'], 'The best lift/drag ratio belongs to one angle of attack. Only the speed changes.'],
  ['air', 'You glide into a headwind. Which speed gives the longest distance over the ground?', ['Faster than best glide speed', 'Best glide speed', 'Minimum sink speed', 'Slower than minimum sink speed'], 'On the polar the origin moves right by the headwind. The tangent then touches at a higher speed.'],
  ['air', 'With a tailwind the speed for the longest distance is …', ['between minimum sink and best glide speed', 'above best glide speed', 'below minimum sink speed', 'exactly the stall speed'], 'The longer you stay up, the longer the wind carries you. But never slower than minimum sink.'],
  ['air', 'You fly through sinking air. What do you do?', ['Speed up', 'Slow down to minimum sink', 'Turn in it', 'Extend the airbrakes'], 'You leave the sinking air sooner. That saves more height than the extra drag costs.'],
  ['air', 'You fly straight through rising air and do not want to circle. What do you do?', ['Slow down', 'Speed up', 'Keep best glide speed exactly', 'Lower the nose'], 'More time in rising air means more height.'],
  ['air', 'The same glider with a higher mass, flown at the best speed for that mass, in still air. What is true?', ['Same distance, less time', 'Shorter distance, less time', 'Longer distance, same time', 'Same distance, more time'], 'The lift/drag ratio is the same, so the distance is too. The speed is higher, so it arrives earlier.'],
  ['air', 'Mass 470 kg: best glide 49 kt. Mass 600 kg: best glide, about?', ['55 kt', '49 kt', '62 kt', '43 kt'], 'Speed grows with the square root of the mass: 49 × √(600 ÷ 470) = 55 kt.'],
  ['air', 'Why do competition gliders carry water ballast?', ['It moves the best glide to a higher speed', 'It improves the best glide ratio', 'It lowers the stall speed', 'It lowers the minimum sink rate'], 'The ratio stays the same, but the glider reaches it at a higher speed. In weak thermals the ballast is a handicap.'],
  ['therm', 'Why does the sink rate of a glider increase in a turn?', ['More lift is needed, so induced drag grows', 'The wing area gets smaller', 'The air density falls', 'The mass increases'], 'At 45° of bank the load factor is 1.41. Induced drag grows with its square.'],
  ['therm', 'What is the advantage of a steeper bank in a thermal?', ['A smaller circle, nearer to the strong core', 'A lower stall speed', 'Less induced drag', 'A lower load factor'], 'The price is a higher sink rate. In most thermals 35° to 45° is a good compromise.'],
  ['therm', 'The climb is strong on one side of the circle and weak on the other. What do you do?', ['Move the circle towards the strong side', 'Move the circle towards the weak side', 'Fly faster in the same circle', 'Leave the thermal at once'], 'The strong side is nearer to the core.'],
  ['therm', 'Load factor in a level 60° turn?', ['2.0', '1.41', '1.15', '3.0'], 'n = 1 ÷ cos 60° = 2. The stall speed is 41 % higher.'],
  ['stf', 'What do you set on the MacCready ring?', ['The climb you expect in the next thermal', 'The headwind', 'The height above ground', 'The mass of the glider'], 'The ring then shows the speed to fly for any movement of the air.'],
  ['stf', 'Strong thermals are ahead. How do you glide to the next one?', ['Faster than best glide speed', 'At best glide speed', 'At minimum sink speed', 'Slower than in weak weather'], 'Lost height is quickly regained in a strong thermal, so time matters more.'],
  ['stf', 'Where does the MacCready tangent start on the polar?', ['On the vertical axis, above zero by the expected climb', 'At the origin', 'On the horizontal axis, right of zero', 'At the stall speed'], 'The tangent touches at the speed to fly, and crosses the zero line at the average speed.'],
  ['stf', 'A glider climbs 400 ft/min and sinks 200 ft/min at 60 kt between thermals. Average speed, no wind?', ['40 kt', '60 kt', '30 kt', '20 kt'], 'For each minute of climb it glides two minutes. 60 × 2 ÷ 3 = 40 kt.'],
  ['stf', 'What does a MacCready setting of zero mean?', ['Longest distance, no time goal', 'Highest average speed', 'No sink', 'Landing straight away'], 'Zero gives the flattest path through the air: best glide, faster in sink.'],
  ['stf', 'The next thermal is uncertain and you are low. How do you set the ring?', ['Lower, to fly slower and further', 'Higher, to get there sooner', 'To the highest climb of the day', 'It does not matter'], 'A lower setting loses only a little average speed, but it reaches more thermals.'],
  ['stf', 'What is dolphin flight?', ['Slow in lift, fast in sink, without circling', 'Circling close to the ground', 'Flying along a coast', 'Alternating left and right turns'], 'Along a cloud street a glider can cover long distances this way.'],
  ['home', 'Final glide: 10 NM to go, glide ratio over the ground 30, reserve 1,000 ft. Height needed above the field?', ['About 3,000 ft', 'About 2,000 ft', 'About 1,300 ft', 'About 5,000 ft'], '60,760 ft ÷ 30 = 2,025 ft, plus the reserve of 1,000 ft.'],
  ['home', 'TAS 60 kt, headwind 20 kt, sink rate 200 ft/min. Glide ratio over the ground, about?', ['20', '30', '40', '12'], 'Ground speed 40 kt = 4,051 ft/min. ÷ 200 = 20.'],
  ['home', 'Which way does the area you can reach shift in wind?', ['Downwind', 'Upwind', 'It stays the same', 'Towards higher ground'], 'The air carries the glider with it during the whole descent.'],
  ['home', 'On final glide you run into unexpected sink. What is the safest plan?', ['Keep a height reserve and a field in reach', 'Fly at minimum sink speed all the way', 'Hold the nose up', 'Ignore it, the average is zero'], 'The calculation holds only for the air you expected. The reserve covers the rest.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(q => (!type || q[0] === type) && q[1] !== last), q = pool[Math.floor(R() * pool.length)], a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { ringAt, KT, FT, FPM, NM, hAt, gM, HI, HO, M1, M2, LD, vBest, vMin, vStall, sinkOf, dSink, speedTo, glideRatio, avgSpeed, liftAt, circle, bestBank, BASE, SAFE, PTS, HOME, legLen, DT, flyRace, flyDolphin, flyHome, needHome, needGlide, homeStart, thermalStep, newTh, meanClimb, makeTask, manNew, manStep, QBANK, makeQuestion, rng, w180, w360, dist, trkTo, DOL, dolAir, VRA, VNE };
