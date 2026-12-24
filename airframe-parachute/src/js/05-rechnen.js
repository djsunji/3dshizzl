// Rechenkern: Cirrus SR22 G5 vor und nach dem Zug am Fallschirmgriff. Vor dem Zug fliegt ein Punktmassen-Modell mit einem Drehbuch
// oder der Hand des Benutzers. Danach sind Flugzeug und Schirm zwei Massen an einem Seil: Schirmwiderstand, Pendeln, Nase hoch, Nase tief,
// Sinken und Drift ergeben sich aus der Rechnung.   Ohne Browser prüfbar: node airframe-parachute/src/pruefen.js
// Welt in Metern: x nach Osten, y nach oben, z nach Süden. Flugzeug: f nach vorn, u nach oben, r = f × u nach rechts.
const FTM = 0.3048, FTK = 0.0003048, KTM = 0.514444, G0 = 9.80665, _D = Math.PI / 180, RHO0 = 1.225, FPM = 0.00508;
const _cl = (v, a, b) => Math.max(a, Math.min(b, v)), w180 = a => ((a + 180) % 360 + 360) % 360 - 180, w360 = a => (a % 360 + 360) % 360;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, _mix = (a, b, u) => a + (b - a) * u;
const sigma = ft => Math.pow(Math.max(0.3, 1 - 6.8756e-6 * ft), 4.2559);
const add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len3 = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const rotv = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), d = dot(k, v) * (1 - c), x = cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };

/* ---------- Flugzeug und Schirm ---------- */
// Aus Handbuch und CAPS Guide: Masse 3,600 lb, VPD 140 KIAS, Gleiten 92 KIAS, Höhenverlust G5 561 ft im Geradeausflug und 1,081 ft aus
// dem Trudeln, Sinken unter 1,700 ft/min, Schnitt der Fangleine hinten nach 10 s. Lehrwerte: Öffnungsverlauf, Pendeln, Trudelwerte.
const AC = { m: 1633, mLb: 3600, S: 13.46, vpd: 140, vg: 92, gr: 8.8, vs: 73, cut: 10, sink: 1700, L: 21.5, conf: 3.7, D: 19.8, gear: 1.15 };
const SCH = { CdS: 358, a0: 0.034, tOut: 1.9, k: 0.54, b: 0.02, q0: 2500, tear: 7.5 }, GND = { ft: 1440, at: null };   // Boden: im Browser das echte Gelände
const gndY = (x, z) => GND.at ? GND.at(x, z) : GND.ft * FTM;
const DT = 0.005, OUT = 0.05;

/* ---------- Anfang ---------- */
// kind: level | glide | climb (Motor fällt aus) | spin | spiral | turnback; agl ft, ias kt, pull s nach dem Ereignis (99: nie), wind kt aus wdir, da: zusätzliche Dichtehöhe ft
const PLAN0 = { kind: 'level', agl: 1500, ias: 100, pull: 2, wind: 0, wdir: 270, da: 0, m: 3600, hdg: 0, x: 0, z: 0, max: 70, after: 7 };
const EVT = { level: 0, glide: 0, climb: 2, spin: 2.5, spiral: 0, turnback: 2 };
function start(P) {
  const y = gndY(P.x, P.z) + P.agl * FTM, ft = y / FTM, s = { t: 0, x: [P.x, y, P.z], hdg: P.hdg, bank: 0, gam: P.kind === 'climb' || P.kind === 'turnback' ? 6 : P.kind === 'glide' ? -6.5 : 0, al: 4, ias: P.ias, spin: 0, turn: 0, ph: 'fly', w: [0, 0, 0], a: 0, n: 1, T: 0, tp: null, c: null, cv: null, done: 0, P };
  s.rho = () => RHO0 * sigma(s.x[1] / FTM - (GND.ft - 0) * 0 + P.da); s.v = [0, 0, 0]; const W = P.wind * KTM, b = P.wdir * _D; s.W = [-Math.sin(b) * W, 0, Math.cos(b) * W]; attitude(s); void ft; return s;
}
function attitude(s) {                                 // Lage und Geschwindigkeit aus Kurs, Bahnwinkel, Anstellwinkel und Querlage
  const h = s.hdg * _D, g = s.gam * _D, hv = [Math.sin(h), 0, -Math.cos(h)], V = s.ias * KTM / Math.sqrt(s.rho() / RHO0), d = add3([0, Math.sin(g), 0], hv, Math.cos(g)), r = [Math.cos(h), 0, Math.sin(h)];
  const th = g + s.al * _D * Math.cos(s.bank * _D), f = add3([0, Math.sin(th), 0], hv, Math.cos(th)), u0 = cross(r, f); s.f = f; s.u = add3(u0.map(q => q * Math.cos(s.bank * _D)), r, Math.sin(s.bank * _D)); s.v = add3(s.W, d, V); s.V = V;
}
// Gewünschte Werte vor dem Zug; want: Hand des Benutzers { bank, ias }
function before(s, dt, want) {
  const P = s.P, k = P.kind, T = s.t - EVT[k], q = { ias: P.ias, gam: 0, bank: 0 }; let tV = 2.5, tG = 1.2, spin = 0; const agl = s.x[1] - gndY(s.x[0], s.x[2]) - AC.gear;
  if (want) { q.bank = want.bank; q.ias = want.ias; if (want.spin) spin = want.spin; q.gam = want.eng ? 0 : -Math.asin(1 / (AC.gr * (1 - 0.00012 * (s.ias - AC.vg) ** 2 / 1))) / _D * (1 + 0.6 * (1 / Math.cos(s.bank * _D) - 1)) + (s.ias - want.ias) * 0.12; if (want.spiral) { q.gam = -Math.min(32, 6 + s.t * 2.4); q.bank = want.bank; q.ias = 220; tV = 22; } }
  else if (k === 'glide' || k === 'climb' && T > 0) { q.ias = AC.vg; q.gam = -6.5; tG = 0.9; if (k === 'climb' && T < 1.2) { q.gam = 3; tV = 9; } }
  else if (k === 'climb') q.gam = 6;
  else if (k === 'spin') { q.ias = T < 0 ? 62 : 62; tV = 1.6; if (T > 0) spin = -1; }
  else if (k === 'spiral') { q.bank = Math.min(60, s.t * 9); q.gam = -Math.min(34, s.t * 3.2); q.ias = 230; tV = 16; }
  else if (k === 'turnback') { q.gam = T < 0 ? 6 : -7; if (T > 1.5) { q.bank = 48; q.ias = 66; tV = 4; } if (T > 7.2) spin = 1; }
  if (!spin && agl < 14 && q.gam < -2) { q.gam = -0.9; q.bank = 0; q.ias = 70; tG = 0.55; tV = 5; }   // abfangen und aufsetzen
  if (spin) {                                         // Strömungsabriss und Trudeln: rasche Drehung, fast senkrecht nach unten
    s.spinT = (s.spinT || 0) + dt; const e = s.spinT; s.spin += (spin * 190 * sstep(0.2, 1.6, e) - s.spin) * Math.min(1, dt * 3); s.al += (42 * sstep(0, 1.5, e) + 4 - s.al) * Math.min(1, dt * 3); s.gam += (-86 - s.gam) * Math.min(1, dt * 0.7); s.ias += (60 - s.ias) * Math.min(1, dt / 1.5); s.bank += (spin * 30 * sstep(0, 1, e) * (1 - 0.6 * sstep(2, 4, e)) - s.bank) * Math.min(1, dt * 2.5); s.hdg += s.spin * dt; s.turn += Math.abs(s.spin) * dt / 360; s.ph = 'spin'; if (!s.ts) { s.ts = s.t; s.ys = s.x[1]; }
  } else {
    s.ias += (q.ias - s.ias) * Math.min(1, dt / tV); s.gam += (q.gam - s.gam) * Math.min(1, dt / tG); s.bank += _cl(q.bank - s.bank, -25 * dt, 25 * dt); const n = 1 / Math.cos(s.bank * _D), CL = n * P.m * 0.4536 * G0 / (0.5 * RHO0 * (s.ias * KTM) ** 2 * AC.S); s.al += (_cl(CL / 0.088 - 2.4, -2, 17) - s.al) * Math.min(1, dt * 4); s.hdg += G0 * Math.tan(s.bank * _D) / Math.max(20, s.V) / _D * dt; s.n = n;
  }
  attitude(s); for (let i = 0; i < 3; i++) s.x[i] += s.v[i] * dt;
}
/* ---------- nach dem Zug: Rakete, Leinen, Schirm ---------- */
function pullNow(s) { if (s.tp !== null) return; s.tp = s.t; s.yp = s.x[1]; s.iasP = s.ias; s.spP = s.ph === 'spin'; s.w = [0, -s.spin * _D * 1, 0]; s.ph = 'out'; s.rd = nrm(add3(add3([0, 0.34, 0], s.f, -0.62), s.u, 0.62)); s.al0 = s.al; }
const boxAt = s => add3(add3(s.x, s.f, -2.35), s.u, 0.55);
function aero(s, va) {                                 // Auftrieb und Widerstand des Flugzeugs, auch weit über dem Strömungsabriss
  const V = len3(va); if (V < 0.5) return [0, 0, 0]; const r = cross(s.f, s.u), uu = dot(va, s.f), w = -dot(va, s.u), vs = dot(va, r), a = Math.atan2(w, uu) + 2.4 * _D, q = 0.5 * s.rho() * (uu * uu + w * w) * AC.S, st = sstep(14 * _D, 24 * _D, Math.abs(a)), cn = 1.15 * Math.sin(a), cl = _mix(5.0 * a, cn * Math.cos(a), st), cd = _mix(0.03 + 0.06 * (5 * a) ** 2 / 3, 0.04 + Math.abs(cn * Math.sin(a)), st), d = nrm(add3(s.f.map(z => z * uu), s.u, -w)), l = cross(r, d);
  let F = add3(l.map(z => z * q * cl), d, -q * cd); F = add3(F, r, -0.5 * s.rho() * 6 * vs * Math.abs(vs)); return F;
}
function under(s, dt) {
  const P = s.P, m = P.m * 0.4536, u = s.t - s.tp, rho = s.rho(), va = add3(s.v, s.W, -1); s.V = len3(va); s.ias = s.V / KTM * Math.sqrt(rho / RHO0); let F = aero(s, va); F[1] -= m * G0; let T = [0, 0, 0], tn = 0;
  if (s.c === null && u >= 0.12) { s.c = boxAt(s); s.cv = s.v.slice(); }
  if (u < SCH.tOut) {                                  // Rakete zieht den Packsack schräg nach hinten oben, der Fahrtwind drückt ihn nach hinten
    if (s.c) { const k = sstep(0.05, SCH.tOut, u), d = nrm(add3(s.rd, nrm(va), -1.5 * k * Math.min(1, s.V / 45))), b = boxAt(s), L = (AC.L - 0.4) * Math.pow(_cl((u - 0.12) / (SCH.tOut - 0.12), 0, 1), 1.35), c = add3(b, d, L); s.cv = add3(c.map((q, i) => (q - s.c[i]) / dt), [0, 0, 0], 0); s.c = c; s.a = 0; }
  } else {
    if (!s.free) { s.free = 1; { const d = add3(s.c, s.x, -1), l = len3(d); if (l > AC.L) s.c = add3(s.x, d, AC.L / l); } s.cv = add3(s.v, nrm(va), -3); s.a = SCH.a0; s.ph = 'fill'; }
    const q = 0.5 * rho * s.V * s.V; if (!s.torn) s.a = Math.min(1, s.a + dt * SCH.k * s.V / 35 * (s.a + SCH.b) / (1 + Math.pow(q / SCH.q0, 1.3)) * (s.a > 0.985 ? 0.4 : 1)); else s.a = Math.max(0.015, s.a - dt * 0.5);
    const mc = 32 + 780 * Math.pow(s.a, 1.5), ca = add3(s.cv, s.W, -1), cV = len3(ca), kd = 0.5 * rho * SCH.CdS * s.a * cV; let CF = ca.map(z => -z * kd); CF[1] -= 32 * G0;
    const d = add3(s.c, s.x, -1), L = len3(d), e = nrm(d); if (L > AC.L) { const rv = dot(add3(s.cv, s.v, -1), e); tn = Math.max(0, 52000 * (L - AC.L) + 5200 * rv); T = e.map(z => z * tn); CF = add3(CF, T, -1); F = add3(F, T, 1); }
    for (let i = 0; i < 3; i++) { s.cv[i] += CF[i] / mc * dt; s.c[i] += s.cv[i] * dt; } s.dir = e; if (s.n > SCH.tear && !s.torn) { s.torn = s.t; }
    if (s.a > 0.95 && s.ph === 'fill') { s.ph = 'snub'; s.tf = s.t; } if (u >= AC.cut && !s.cut) { s.cut = s.t; } if (s.cut && s.ph === 'snub') s.ph = 'down'; const gy = gndY(s.c[0], s.c[2]) + 0.6; if (s.c[1] < gy) { s.c[1] = gy; s.cv = s.cv.map(z => z * 0.8); }
  }
  s.T = tn; s.n = _mix(s.n, tn / m / G0, Math.min(1, dt * 14)); if (s.rest) return; for (let i = 0; i < 3; i++) { s.v[i] += F[i] / m * dt; s.x[i] += s.v[i] * dt; }
  // Lage: das Flugzeug hängt am Gurtzeug. Hinten kurz gefesselt: Nase tief; nach dem Schnitt fast waagrecht
  let W = [0, 0, 0]; const load = Math.min(2.2, tn / m / G0), off = _mix(27, 5, s.cut ? sstep(0, 1.4, s.t - s.cut) : 0) * _D;
  if (load > 0.02) { const e = s.dir; let r = cross(s.f, s.u); r = nrm(add3(r, e, -dot(r, e))); const ut = rotv(e, r, -off), ax = cross(s.u, ut), si = len3(ax), an = Math.atan2(si, dot(s.u, ut)); W = nrm(ax).map(z => z * 11 * load * Math.min(an, 1.1)); }
  else { const d = nrm(va), ax = cross(s.f, d), an = Math.asin(_cl(len3(ax), 0, 1)); W = nrm(ax).map(z => z * 0.9 * an); }
  const c = 1.5 + 1.4 * load, yw = dot(s.w, s.u); for (let i = 0; i < 3; i++) s.w[i] += (W[i] - c * s.w[i] + (c - 0.55) * yw * s.u[i]) * dt; const wl = len3(s.w); if (wl > 1e-6) { const k = nrm(s.w); s.f = rotv(s.f, k, wl * dt); s.u = rotv(s.u, k, wl * dt); } s.f = nrm(s.f); s.u = nrm(add3(s.u, s.f, -dot(s.u, s.f)));
}
/* ---------- Boden ---------- */
function touch(s) {
  const lo = s.x[1] - gndY(s.x[0], s.x[2]) - AC.gear * Math.max(0.55, s.u[1]) - Math.max(0, -s.f[1]) * 1.4; if (lo > 0 || s.rest || s.td) return;
  const vs = -s.v[1] / FPM, gs = Math.hypot(s.v[0], s.v[2]) / KTM, b = Math.asin(_cl(cross(s.f, s.u)[1], -1, 1)) / _D, pitch = Math.asin(_cl(s.f[1], -1, 1)) / _D; s.td = { t: s.t, vs, gs, pitch, bank: b, a: s.a, chute: s.tp !== null, u: s.tp === null ? 0 : s.t - s.tp, ias: s.ias };
  s.td.k = s.tp === null ? (vs < 700 && Math.abs(b) < 12 ? 'land' : 'crash') : vs < 1950 && s.V < 30 ? 'ok' : vs < 2900 && s.V < 34 ? 'hard' : 'crash';
}
// Nach dem Aufsetzen: Fahrwerk federt ein, Wind zieht den Schirm weiter und schleift das Flugzeug, wenn er stark ist
function rest(s, dt) {
  const k = s.td.k, gy = gndY(s.x[0], s.x[2]), u = s.t - s.td.t; if (!s.rest) { s.rest = 1; s.ph = 'ground'; s.w = [0, 0, 0]; }
  if (k === 'land') { const V = len3(s.v), n = Math.max(0, V - 3.2 * dt); s.v = nrm([s.v[0], 0, s.v[2]]).map(z => z * n); } else { const wd = len3(s.W), pull = k === 'ok' && wd > 7.5 ? 0.32 * (wd - 7.5) / 7.5 * wd * Math.min(1, s.a) : 0, h = [s.v[0], 0, s.v[2]], V = len3(h), n = pull && V < pull + 0.1 ? pull : Math.max(pull, V - 7 * dt); s.v = (V > 0.05 ? nrm(h) : nrm(s.W)).map(z => z * n); s.ias = n / KTM; }
  s.x[0] += s.v[0] * dt; s.x[2] += s.v[2] * dt; const sq = k === 'land' ? 0 : 0.28 * Math.min(1, u * 9), y = gndY(s.x[0], s.x[2]) + AC.gear - sq; s.x[1] += (y - s.x[1]) * Math.min(1, dt * 12); s.v[1] = 0; void gy;
  const f = nrm([s.f[0], 0, s.f[2]]); s.f = nrm(add3(s.f, f, Math.min(1, dt * 7))); s.u = nrm(add3(s.u, [0, 1, 0], Math.min(1, dt * 7))); s.u = nrm(add3(s.u, s.f, -dot(s.u, s.f)));
  if (s.c) { const wd = len3(s.W), tgt = wd > 7.5 ? 0.62 : 0.12; under(s, dt); s.a += (tgt - s.a) * Math.min(1, dt * 0.9); } s.n = 1;
}
function step(s, dt, want) { if (s.td) rest(s, dt); else { if (s.tp === null) before(s, dt, want); else under(s, dt); touch(s); } s.t += dt; }
const snap = s => ({ t: s.t, x: s.x.slice(), v: s.v.slice(), f: s.f.slice(), u: s.u.slice(), w: s.w.slice(), c: s.c && s.c.slice(), a: s.a, n: s.n, ias: s.ias, V: s.V, ph: s.ph, turn: s.turn, tp: s.tp, cut: s.cut || 0, T: s.T, td: s.td || null, torn: s.torn || 0 });
const look = x => { const r = cross(x.f, x.u); return { t: x.t, ft: x.x[1] / FTM, agl: Math.max(0, (x.x[1] - gndY(x.x[0], x.x[2]) - AC.gear) / FTM), vs: x.v[1] / FPM, gs: Math.hypot(x.v[0], x.v[2]) / KTM, ias: x.ias, pitch: Math.asin(_cl(x.f[1], -1, 1)) / _D, bank: Math.atan2(-r[1], x.u[1]) / _D, hdg: w360(Math.atan2(x.f[0], -x.f[2]) / _D), n: x.n, a: x.a }; };

/* ---------- ganzer Ablauf ---------- */
function fly(plan) {
  const P = Object.assign({}, PLAN0, plan), s = start(P), L = [], ev = {}; let i = 0, nmax = 0, pm = -99; const tp = EVT[P.kind] + P.pull, K = Math.round(OUT / DT);
  while (s.t < (P.pull > 90 ? P.max : 200)) {
    if (i++ % K === 0) L.push(snap(s)); if (s.tp === null && P.pull < 90 && s.t >= tp && !s.td) { pullNow(s); ev.pull = s.t; } step(s, DT);
    if (s.tp !== null && !s.td) { nmax = Math.max(nmax, s.n); pm = Math.max(pm, Math.asin(_cl(s.f[1], -1, 1)) / _D); if (!ev.line && s.free) ev.line = s.t; if (!ev.full && s.a > 0.95) ev.full = s.t; if (s.cut && !ev.cut) ev.cut = s.t; }
    if (s.ts && !ev.spin) ev.spin = s.ts; if (s.td && !ev.td) ev.td = s.td.t; if (s.td && s.t > s.td.t + P.after) break; if (P.stop && s.t > P.stop) break;
  }
  L.push(snap(s)); const F = { P, L, ev, dur: (L.length - 1) * OUT, nmax, pmax: pm, td: s.td || null, evT: EVT[P.kind] };
  // Höhenverlust: vom Zug (oder vom Beginn des Trudelns), bis das Sinken beim Endwert liegt und das Flugzeug nach dem Schnitt waagrecht hängt
  if (ev.pull && !s.torn) { const W = L.filter(q => q.t > ev.pull && !q.td); let j = W.length - 1; const lim = sinkOf(P) * 1.18; while (j > 0 && -W[j].v[1] / FPM < lim) j--; if (j < W.length - 4 && W[W.length - 1].a > 0.93) { const js = ev.cut ? W.findIndex(q => q.t >= ev.cut + 2.6) : -1; j = js < 0 ? W.length - 1 : Math.max(j, js); ev.settle = W[j].t; F.loss = (s.yp - W[j].x[1]) / FTM; if (s.ys) F.lossS = (s.ys - W[j].x[1]) / FTM; } }
  return F;
}
// Endsinken aus Masse und Dichte (ft/min)
const sinkOf = P => Math.sqrt(2 * P.m * 0.4536 * G0 / (RHO0 * sigma(GND.ft + (P.da || 0)) * (SCH.CdS + 13))) / FPM;
function at(F, t) { const L = F.L, x = _cl(t / OUT, 0, L.length - 1.0001), i = Math.floor(x), k = x - i, a = L[i], b = L[Math.min(i + 1, L.length - 1)], o = Object.assign({}, a), v = (p, q) => p && q ? [_mix(p[0], q[0], k), _mix(p[1], q[1], k), _mix(p[2], q[2], k)] : q || p; for (const f of ['t', 'a', 'n', 'ias', 'V', 'turn', 'T']) o[f] = _mix(a[f], b[f], k); for (const f of ['x', 'v', 'w']) o[f] = v(a[f], b[f]); o.c = a.c ? v(a.c, b.c) : null; o.f = nrm(v(a.f, b.f)); o.u = nrm(add3(v(a.u, b.u), o.f, -dot(v(a.u, b.u), o.f))); return o; }
const PHN = { fly: ['Before the pull', '#7f93ad'], spin: ['Spin', '#ef4444'], out: ['Rocket and lines', '#f59e0b'], fill: ['Canopy opens', '#d6246e'], snub: ['Open, nose low', '#8b5cf6'], down: ['Level under the canopy', '#16a34a'], ground: ['On the ground', '#0ea5e9'] };
const phaseOf = (F, t) => at(F, t).ph;
/* ---------- Aufstellungen: ein Flugzeug oder ein Vergleich nebeneinander ---------- */
const CO = ['#38a3ff', '#ffb21e', '#3ddc7f', '#ff5a8a'], HOME = { x: -4.55, z: 4.35 }, HX = HOME.x * 1000, HZ = HOME.z * 1000;
const VERGL = {
  loss: [['From level flight', { kind: 'level', agl: 1500, pull: 1.5 }], ['From a spin', { kind: 'spin', agl: 1500, ias: 75, pull: 3.4 }]],
  low: [['Pulled at 1,000 ft', { agl: 1000, pull: 1 }], ['Pulled at 600 ft', { agl: 600, pull: 1 }], ['Pulled at 250 ft', { agl: 250, pull: 1 }]],
  wait: [['Pulls after 3 s', { kind: 'climb', ias: 91, agl: 720, pull: 3 }], ['Tries for 12 s', { kind: 'climb', ias: 91, agl: 720, pull: 12 }], ['Tries for 26 s', { kind: 'climb', ias: 91, agl: 720, pull: 26 }]],
  speed: [['100 kt', { ias: 100, agl: 1200, pull: 1 }], ['140 kt', { ias: 140, agl: 1200, pull: 1 }], ['190 kt', { ias: 190, agl: 1200, pull: 1 }]],
  air: [['Sea level air', { agl: 1000, pull: 1, da: -1440 }], ['Air of 8,000 ft', { agl: 1000, pull: 1, da: 6560 }]],
  mass: [['2,600 lb', { agl: 1000, pull: 1, m: 2600 }], ['3,600 lb', { agl: 1000, pull: 1 }]],
  wind: [['No wind', { agl: 900, pull: 1 }], ['15 kt', { agl: 900, pull: 1, wind: 15 }], ['30 kt', { agl: 900, pull: 1, wind: 30 }]],
  back: [['Pulls after 3 s', { kind: 'climb', ias: 91, agl: 750, pull: 3 }], ['Turns back', { kind: 'turnback', ias: 91, agl: 750, pull: 99 }]],
};
const SEP = { loss: 420, low: 300, wait: 0, speed: 420, air: 380, mass: 380, wind: 330, back: 0 };
// Mit Wind treiben alle nach Osten; sie fliegen nach Osten, die Kamera steht im Süden
function fleet(S) {
  if (S.cmp) { const L = VERGL[S.cmp], n = L.length, d = SEP[S.cmp]; return L.map(([name, p], i) => { const F = fly(Object.assign({ hdg: 90, x: HX - 250 + (i - (n - 1) / 2) * d, z: HZ + (d ? 0 : (i - (n - 1) / 2) * -90) }, p)); F.name = name; F.col = CO[i]; return F; }); }
  const o = { hdg: 90, x: HX - 200, z: HZ }; for (const k of ['kind', 'agl', 'ias', 'pull', 'wind', 'da', 'm', 'stop', 'after']) if (S[k] !== undefined && S[k] !== null) o[k] = S[k]; const F = fly(o); F.name = 'Cirrus SR22'; F.col = '#e0257a'; return [F];
}
/* ---------- Selber entscheiden ---------- */
const TASKS = {
  low: { n: 'After take-off', s: 'Engine stops at 350 ft', agl: 350, ias: 91 }, mid: { n: 'Climb-out', s: 'Engine stops at 1,100 ft', agl: 1100, ias: 91 },
  high: { n: 'In cruise', s: 'Engine stops at 3,200 ft', agl: 3200, ias: 120 }, spin: { n: 'Stall in the turn', s: 'A wing drops at 1,900 ft', agl: 1900, ias: 75 }, spiral: { n: 'Lost in cloud', s: 'Speed rises, 2,600 ft', agl: 2600, ias: 118 },
};
function newMan(task, R) {
  const K = TASKS[task], s = start(Object.assign({}, PLAN0, { kind: 'level', agl: K.agl + 1, ias: K.ias, hdg: 90, x: HX - 200, z: HZ, after: 60 })), side = R && R() < 0.5 ? -1 : 1; if (task === 'low' || task === 'mid') { s.gam = 5; attitude(s); }
  s.want = { bank: 0, ias: AC.vg, eng: false }; if (task === 'spin') { s.want.spinIn = 2.2; s.bank = side * 25; s.want.bank = side * 25; s.want.ias = 66; s.want.side = side; } if (task === 'spiral') { s.want.spiral = 1; s.want.bank = side * 55; } s.J = { task, done: false, ok: false, rows: [], v: 0 }; s.agl = K.agl; return s;
}
const aglOf = s => (s.x[1] - gndY(s.x[0], s.x[2]) - AC.gear) / FTM;
function manStep(s, dt) {
  const J = s.J, w = s.want; if (J.task === 'spin' && s.tp === null && s.t > w.spinIn) w.spin = w.side; if (s.tp === null) J.v = Math.max(J.v, s.ias); step(s, dt, w); if (s.tp !== null && !J.p) J.p = { agl: (s.yp - gndY(s.x[0], s.x[2]) - AC.gear) / FTM, ias: s.iasP, t: s.tp };
  if (s.td && !J.done) { J.done = true; judge(s); }
}
function judge(s) {
  const J = s.J, d = s.td, p = J.p, R = J.rows = [], ft = v => (Math.round(v / 10) * 10).toLocaleString('en-US') + ' ft', soft = d.k === 'ok' || d.k === 'land';
  R.push(['Outcome', { ok: 'down under the canopy', hard: 'hard impact', crash: 'fatal impact', land: 'landed ahead' }[d.k], soft]); R.push(['Sink rate at the ground', (Math.round(d.vs / 10) * 10).toLocaleString('en-US') + ' ft/min', soft]);
  if (p) { R.push(['Pulled at', ft(p.agl) + ', ' + Math.round(p.ias) + ' kt', p.agl >= 600 && p.ias <= AC.vpd + 0.5]); if (J.task === 'spin') R.push(['Reaction to the spin', Math.max(0, p.t - s.want.spinIn).toFixed(1) + ' s', p.t - s.want.spinIn < 4]); if (J.task === 'spiral') R.push(['Speed at the pull', p.ias > AC.vpd ? 'above 140 KIAS' : 'within 140 KIAS', p.ias <= AC.vpd + 0.5]); if (J.task === 'high') R.push(['Decision by 2,000 ft', p.agl > 1900 ? 'yes' : 'too late', p.agl > 1900]); if (J.task === 'low') R.push(['Below 600 ft', 'land ahead, unless nothing else is survivable', d.k === 'ok']); if (J.task === 'mid') R.push(['600 to 2,000 ft', p.t < 8 ? 'pulled without delay' : 'pulled late', p.t < 8]); }
  else { R.push(['Parachute', 'not used', J.task === 'low']); if (J.task === 'low') R.push(['Wings level at touchdown', Math.abs(d.bank) < 12 ? 'yes' : 'no', Math.abs(d.bank) < 12]); else R.push(['Better', J.task === 'spin' || J.task === 'spiral' ? 'pull at once' : 'pull: a free field is luck', false]); }
  J.ok = R.every(r => r[2]);
}
/* ---------- Übungsfragen: [Thema, Frage, Antworten (die erste stimmt), Erklärung] ---------- */
const QBANK = [
  ['sys', 'What pulls the parachute out of a Cirrus SR22?', ['A small solid-fuel rocket', 'A spring', 'Compressed air', 'Only the airflow'], 'The handle fires an igniter, the rocket pulls out the packed canopy and stretches the lines in under 2 seconds.'],
  ['sys', 'Where is the canopy stored in the SR22?', ['Behind the baggage compartment', 'In the nose', 'In the wings', 'Under the rear seat'], 'A cover on top of the fuselage behind the rear window is pushed off by the rocket.'],
  ['sys', 'What is the task of the slider ring?', ['It slows the opening of the canopy at high speed', 'It steers the canopy', 'It releases the canopy after landing', 'It fires the rocket'], 'It holds the skirt together until the air pressure on the canopy pushes it down the lines. That limits the load.'],
  ['sys', 'Why is the rear harness held short at first?', ['To limit how far the nose pitches up', 'To make the aircraft land on its tail', 'To increase the speed', 'To save weight'], 'The canopy pulls backwards at first. The short rear strap keeps the nose from going too far up.'],
  ['sys', 'What happens when the line cutters sever the snub line?', ['The tail drops and the aircraft hangs almost level', 'The canopy is released', 'The rocket fires', 'The nose drops to vertical'], 'In the G5 this happens 10 seconds after the pull, in earlier models after 8 seconds.'],
  ['sys', 'How do you pull the activation handle?', ['With both hands, straight down, until it stops', 'With one finger, sideways', 'Turn it by 90 degrees', 'Push it up'], 'It takes about 45 lb of force. First take off the cover.'],
  ['sys', 'Why do the straps of the front harness not show in normal flight?', ['They lie under the thin outer skin and tear out', 'They are inside the wings', 'They are fitted before each flight', 'There are none'], 'They run from the firewall area up along the fuselage. The pull rips them out of the skin.'],
  ['height', 'What height loss was demonstrated for the SR22 G5 from level flight?', ['561 ft', '100 ft', '1,700 ft', '2,000 ft'], 'Older models: 400 ft. The G5 is heavier and has a larger canopy that takes longer to open.'],
  ['height', 'What height loss was demonstrated for the G5 from a one-turn spin?', ['1,081 ft', '561 ft', '300 ft', '3,600 ft'], 'Older models: 920 ft. It counts from the start of the spin.'],
  ['height', 'Which minimum height does the SR22 handbook set for the use of the parachute?', ['None, it depends on speed, attitude and height', '1,000 ft', '500 ft', '2,000 ft'], 'No minimum altitude has been set. More height always improves the chance.'],
  ['height', 'From which height does the handbook advise to activate at the latest, if you can choose?', ['2,000 ft above ground', '500 ft above ground', '5,000 ft above ground', '1,000 ft above ground'], 'That leaves time for the canopy to open and the swinging to stop.'],
  ['height', 'You spin at 900 ft above ground. What does the handbook say?', ['Activate at once, whatever the height', 'Try the normal recovery first', 'Wait for a full turn', 'Do not use it below 1,000 ft'], 'In a spin immediate activation is mandatory, regardless of altitude.'],
  ['height', 'Under the canopy you sink at 1,700 ft/min. How long from 850 ft above ground to touchdown?', ['30 s', '10 s', '60 s', '120 s'], '850 ÷ 1,700 = half a minute.'],
  ['speed', 'What does VPD stand for?', ['Maximum demonstrated parachute deployment speed', 'Minimum parachute drop speed', 'Best glide speed', 'Never exceed speed'], 'For the SR22 G5 it is 140 KIAS, for older SR22 133 KIAS.'],
  ['speed', 'The ground is close, the speed is 160 KIAS and control is lost. What do you do?', ['Activate anyway', 'Wait until the speed is below 140 KIAS', 'Lower the flaps', 'Never activate above VPD'], 'If time and height are critical, activate regardless of airspeed. Real pulls up to 190 KIAS have worked.'],
  ['speed', 'The deployment speed doubles. How does the air force on the same canopy area change?', ['It is four times as large', 'It is twice as large', 'It stays the same', 'It is halved'], 'Dynamic pressure grows with the square of the speed.'],
  ['speed', 'What is the danger of a pull far above VPD?', ['The load can damage canopy or harness', 'The rocket does not fire', 'The canopy opens too slowly to hurt', 'None'], 'One activation above an estimated 300 kt failed.'],
  ['speed', 'You have time before the pull. What improves the opening?', ['Slowing down', 'Accelerating to VNE', 'Rolling inverted', 'Full power'], 'Make a reasonable effort to reduce the speed, but do not give away height for it.'],
  ['canopy', 'How fast does the SR22 sink under its canopy?', ['A little less than 1,700 ft/min', 'About 300 ft/min', 'About 6,000 ft/min', 'About 700 ft/min'], 'That is about 17 kt or 8.6 m/s.'],
  ['canopy', 'What can the pilot steer under the canopy?', ['Nothing, the aircraft drifts with the wind', 'The direction with the rudder', 'The sink rate with the elevator', 'The drift with the ailerons'], 'It is a round canopy without steering lines.'],
  ['canopy', 'You sink for 60 s in 20 kt of wind. How far do you drift?', ['About 620 m', 'About 100 m', 'About 60 m', 'About 2,000 m'], '20 kt is about 10.3 m/s, times 60 s.'],
  ['canopy', 'Why is the sink rate higher over a high plateau?', ['Thinner air gives less drag at the same speed', 'The gravity is lower', 'The canopy shrinks', 'The rocket is weaker'], 'The true sink rate grows with one over the square root of the density.'],
  ['canopy', 'A heavier aircraft under the same canopy', ['sinks faster', 'sinks more slowly', 'sinks at the same rate', 'glides further'], 'The sink rate grows with the square root of the weight.'],
  ['canopy', 'The touchdown feels like a fall from about', ['13 ft (4 m)', '1 ft', '50 ft', '100 ft'], '8.6 m/s is the speed after a fall from about 3.8 m.'],
  ['canopy', 'What takes up the energy of the touchdown?', ['Landing gear, airframe and seats', 'The engine', 'The propeller', 'The fuel tanks'], 'They bend and crush by design, so the load on the back stays bearable.'],
  ['after', 'Body position before the touchdown under the canopy?', ['Upright against the seat back, hands in the lap', 'Bent forward over the panel', 'Standing', 'Legs on the panel'], 'The load comes from below, so the spine must be straight. One hand holds the other wrist.'],
  ['after', 'Which way do you leave the aircraft after a landing under the canopy?', ['Upwind', 'Downwind', 'Under the canopy', 'It does not matter'], 'The wind can fill the canopy again and drag the aircraft downwind.'],
  ['after', 'Which items follow the pull, if there is time?', ['Mixture, fuel, electrics and ignition off, ELT on, belts tight', 'Flaps up, power on', 'Engine restart', 'Nothing may be touched'], 'This lowers the risk of fire. Make the radio call before you switch off the electrics.'],
  ['after', 'The parachute was not used and the wreck lies in a field. What is the hidden danger for helpers?', ['The rocket is still live and can fire', 'The canopy contains gas', 'The propeller starts', 'None'], 'Stay away from the top of the rear fuselage and do not cut or pull the activation cable.'],
  ['after', 'What marks the exit of the rocket on the outside?', ['A triangular warning label', 'A red light', 'A white stripe', 'Nothing'], 'The Swiss accident board asked for larger and clearer triangles in 2012.'],
  ['dec', 'Engine failure at 1,200 ft after take-off, no runway in reach. What does the CAPS Guide say for the G5?', ['Activate immediately', 'Turn back', 'Try three restarts first', 'Wait until 500 ft'], 'Between 600 ft and 2,000 ft: activate at once.'],
  ['dec', 'Engine failure at 300 ft in a G5. What is the plan?', ['Land straight ahead, parachute only if nothing else is survivable', 'Turn back to the runway', 'Climb to 600 ft', 'Wait for the engine'], 'Below 600 ft (older models 500 ft) there may not be enough height for the canopy.'],
  ['dec', 'Engine failure in cruise at 5,000 ft above ground. What does the guide allow?', ['Troubleshoot first, parachute as required', 'Activate within 3 seconds', 'Never use the parachute', 'Descend to 500 ft first'], 'Above 2,000 ft there is time. Set yourself a height at which you decide.'],
  ['dec', 'Which situation is a case for the parachute?', ['Loss of control', 'A rough magneto during the run-up', 'A missed approach', 'A door light'], 'Others: spin, mid-air collision, structural failure, engine failure over bad ground, incapacitated pilot.'],
  ['dec', 'Why does a briefing before each take-off help?', ['The decision is already made when seconds count', 'It charges the battery', 'It arms the rocket', 'It is only for passengers'], 'Name the heights aloud: below 600 ft ahead, from 600 ft pull, above 2,000 ft think.'],
];
function makeQuestion(R, type, last) {
  const pool = QBANK.filter(x => (!type || x[0] === type) && x[1] !== last), q = pool[Math.floor(R() * pool.length)];
  const a = q[2].slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return { type: q[0], q: q[1], a, c: a.indexOf(q[2][0]), ok: q[2][0], why: q[3] };
}
if (typeof module !== 'undefined' && module.exports) Object.assign(module.exports, { fleet, VERGL, SEP, TASKS, newMan, manStep, aglOf, QBANK, makeQuestion, CO, HX, HZ, fly, at, look, start, step, pullNow, snap, AC, SCH, GND, EVT, PLAN0, PHN, phaseOf, sinkOf, DT, OUT, FTM, KTM, FPM, rng, len3, add3, dot, sigma });
