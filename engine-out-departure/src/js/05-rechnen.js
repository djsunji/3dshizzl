// Rechenkern: Gelände um Innsbruck, Start einer A321neo auf Piste 26, Ausfall eines Triebwerks, Abflugweg über den Sattel von Seefeld (SID)
// oder das Inntal hinauf mit Umkehrkurve (Engine-Out-Weg), Netto-Flugweg, Hinderniszone, höchste Startmasse, Selberfliegen, Fragen.
// Ohne Browser prüfbar: node engine-out-departure/src/pruefen.js
// Lage in km: Ursprung Schwelle 26, x nach Osten, z nach Süden. Höhen in ft über Meer, Fahrt als CAS in kt, Kurse rechtweisend.
const NMK = 1.852, FTM = 0.3048, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mixN = (a, b, u) => a + (b - a) * u;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sstep = (a, b, v) => { const u = clampN((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const F0 = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−'), R10 = n => F0(Math.round(n / 10) * 10), R100 = n => F0(Math.round(n / 100) * 100);
const dirT = h => ({ x: Math.sin(h * D2R), z: -Math.cos(h * D2R) }), brg = (a, b) => w360(Math.atan2(b[0] - a[0], -(b[1] - a[1])) / D2R);

/* ---------- Gelände ---------- */
function decodeGrid(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; I[c] = p + d; H[c] = I[c] * o.u; }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d, x1: o.x0 + (n - 1) * o.d, z1: o.z0 + (m - 1) * o.d };
}
const INN = (typeof window !== 'undefined' ? window : globalThis).INNTAL, TER = decodeGrid(INN.near), FAR = decodeGrid(INN.far);
const inG = (g, x, z) => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1;
function gridAt(g, x, z) { const u = clampN((x - g.x0) / g.d, 0, g.nx - 1.001), v = clampN((z - g.z0) / g.d, 0, g.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * g.nx + i, H = g.H; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + g.nx] * (1 - a) + H[k + g.nx + 1] * a) * b; }
const groundM = (x, z) => (inG(TER, x, z) ? gridAt(TER, x, z) : gridAt(FAR, x, z)), groundFt = (x, z) => groundM(x, z) / FTM;

/* ---------- Piste ---------- */
const RWY = { trk: 260.94, km: 1.9994, ft26: 1900, ft08: 1913 }; RWY.d = dirT(RWY.trk);
const ELEV = 1907, along = (x, z) => x * RWY.d.x + z * RWY.d.z, aside = (x, z) => x * -RWY.d.z + z * RWY.d.x;   // rechts positiv
const rwyFt = u => RWY.ft26 + (RWY.ft08 - RWY.ft26) * clampN(u / RWY.km, 0, 1), onRwy = (x, z) => { const u = along(x, z); return u > -0.05 && u < RWY.km + 0.05 && Math.abs(aside(x, z)) < 0.03; };
const floorFt = (x, z) => (onRwy(x, z) ? rwyFt(along(x, z)) : groundFt(x, z));

/* ---------- Atmosphäre: Druck nach ISA, Temperatur nach Regler (°C am Platz) ---------- */
const isaP = ft => 101325 * Math.pow(1 - 2.25577e-5 * ft * FTM, 5.25588), tempK = (ft, oat) => 273.15 + oat - 0.0065 * (ft - ELEV) * FTM, rho = (ft, oat) => isaP(ft) / (287.053 * tempK(ft, oat));
const tasK = (cas, ft, oat) => cas * KT * Math.sqrt(1.225 / rho(ft, oat));      // m/s, bei diesen Fahrten genügt EAS = CAS

/* ---------- A321neo: Fahrten, Widerstand, Schub (Lehrwerte) ---------- */
const WING = 122.4, SPAN = 35.8;
const v2 = w => 152 * Math.sqrt(w / 82), vr = w => v2(w) - 6, v1 = w => v2(w) - 13, vgd = w => 216 * Math.sqrt(w / 82), vs_ = w => 190 * Math.sqrt(w / 82);
// conf: 2 = 1+F, 1 = nur Vorflügel, 0 = sauber
function drag(w, cas, conf, gear, oei, n) {
  const q = 0.5 * 1.225 * (cas * KT) ** 2, cl = n * w * 1000 * G0 / (q * WING), c0 = conf > 1 ? mixN(0.030, 0.044, conf - 1) : mixN(0.0205, 0.030, conf), k = mixN(0.0400, 0.0372, conf / 2);
  return q * WING * (c0 + k * cl * cl + 0.018 * gear + (oei ? 0.0075 : 0));
}
// Schub je Triebwerk (N): TOGA bis ISA+15 flach, darüber weniger; Höhe und Fahrt mindern ihn
const RATE = { toga: 1, mct: 0.93, clb: 0.84 };
function thrust(ft, cas, oat, rate) { const dT = tempK(ft, oat) - (288.15 - 0.0065 * ft * FTM); return 134500 * RATE[rate] * Math.pow(isaP(ft) / 101325, 0.85) * (1 - 0.00095 * cas) * (1 - 0.0075 * Math.max(0, dT - 15)); }
const grad = (w, cas, ft, oat, conf, gear, eng, bank, rate) => { const n = 1 / Math.cos((bank || 0) * D2R); return (eng * thrust(ft, cas, oat, rate || 'toga') - drag(w, cas, conf, gear, eng < 2, n)) / (w * 1000 * G0); };
const turnR = (cas, ft, oat, bank) => tasK(cas, ft, oat) ** 2 / (G0 * Math.tan(bank * D2R)) / 1000;   // km

/* ---------- Wege: Stützpunkte; turn erzwingt die Drehrichtung der Umkehrkurve ---------- */
const PT = (u, v) => [u * RWY.d.x - v * RWY.d.z, u * RWY.d.z + v * RWY.d.x];
const ROUTES = {
  sid: { n: 'SID', p: [PT(0, 0), [-7.0, 1.115], [-10.5, -2.6], [-12.0, -4.8], [-12.35, -8.3], [-10.0, -12.0], [-7.1, -14.1], [-7.0, -20], [-5.8, -29], [-5.0, -40]] },
  eo: { n: 'Engine-out route', p: [PT(0, 0), [-5.6, 0.892], [-9.4, -1.05], [-14.0, -2.55], [-18.5, -4.75], [-21.5, -4.95], [-26.6, -2.75], 'R', [-26.4, -6.35], [-19.6, -5.65], [-14.0, -2.95], [-9.4, -1.0], [-6.2, 0.15], [2.0, -0.4], [7.0, -1.2]] },
};

for (const r of Object.values(ROUTES)) { r.leg = []; r.dp = 0; const q = r.p; for (let i = 0, a = null, trn = 0; i < q.length; i++) { if (typeof q[i] === 'string') { trn = q[i] === 'R' ? 1 : -1; continue; } if (a) { const b = q[i]; r.leg.push({ a, b, c: brg(a, b), L: Math.hypot(b[0] - a[0], b[1] - a[1]), trn }); trn = 0; } a = q[i]; } }
// Abzweigpunkt («deviation point»): bis hierher gehen beide Wege über dieselbe Achse; danach gilt der Engine-Out-Weg nicht mehr
const DEV = { u: 5.0, n: 'Deviation point' }; { const p = PT(DEV.u, 0); DEV.x = p[0]; DEV.z = p[1]; }

/* ---------- Flug: Schritt für Schritt ---------- */
// o: w Masse (t), oat °C, wind kt (+ Gegenwind auf Piste 26, − Rückenwind), fail Bahnstrecke des Ausfalls ab Anfang Piste (km; 0 = bei V1; 99 = nie),
// rt: 'proc' (Verfahren: vor dem Abzweigpunkt Engine-Out-Weg, danach SID), 'sid', 'eo'; bank: Querlage in der Umkehrkurve; acc: Beschleunigungshöhe über Platz (ft, 0 = nach der Umkehrkurve)
const BASE = { w: 78, oat: 25, wind: 0, fail: 0, rt: 'proc', bank: 25, acc: 0 };
const DT = 0.25, ACC_AE = 3000, TOGA_MIN = 600;
const windV = (o, ft) => { const k = o.wind * KT * clampN(0.8 + (ft - ELEV) / 5000, 0.8, 1.6); return { x: -RWY.d.x * k, z: -RWY.d.z * k }; };   // Gegenwind weht der Startrichtung entgegen
function start(o) { return { t: 0, x: RWY.d.x * 0.045, z: RWY.d.z * 0.045, ft: rwyFt(0.045), kt: 0, trk: RWY.trk, bank: 0, vs: 0, conf: 2, gear: 1, pitch: 0, ph: 'roll', eng: 2, n1: 0.9, D: 0.045, leg: 0, rt: 'sid', o, cln: 0, trn: false, tdone: false }; }
const devPast = s => along(s.x, s.z) > DEV.u;
// Führung: Leg verfolgen, Kurve vorher einleiten; Umkehrkurve mit fester Drehrichtung
function nav(s, R, bl) {
  const L = R.leg; let g = L[Math.min(s.leg, L.length - 1)]; const r = Math.max(0.5, turnR(s.kt, s.ft, s.o.oat, bl)), nx = L[s.leg + 1];
  const u = (s.x - g.a[0]) * Math.sin(g.c * D2R) - (s.z - g.a[1]) * Math.cos(g.c * D2R);
  if (nx && !s.force) { const dc = w180(nx.c - g.c), lead = nx.trn ? 0 : r * Math.tan(Math.min(60, Math.abs(dc) / 2) * D2R) + s.kt * KT / 1000 * bl / 9; if (u > g.L - lead) { s.leg++; g = nx; s.force = nx.trn; } }
  const v = (s.x - g.a[0]) * Math.cos(g.c * D2R) + (s.z - g.a[1]) * Math.sin(g.c * D2R), want = g.c - clampN(v / (r * 0.9) * 50, -45, 45); let e = w180(want - s.trk);
  if (s.force) { const left = s.force > 0 ? w360(g.c - s.trk) : w360(s.trk - g.c); if (left > 60 && left < 330) { s.trn = true; return s.force * bl; } s.force = 0; s.tdone = true; s.trn = false; }
  return clampN(e * 1.6, -bl, bl);
}
// Ein Zeitschritt. cmd: { bank, tgt, clean, rate } für das Selberfliegen, sonst nach Verfahren
function step(s, dt, cmd) {
  const o = s.o, agl = s.ft - floorFt(s.x, s.z), aal = s.ft - ELEV, w = o.w; s.t += dt;
  if (s.eng === 2 && (o.fail < 0.05 ? s.kt >= v1(w) : s.D >= o.fail)) { s.eng = 1; s.tf = s.t; s.Df = s.D; s.ftf = s.ft; s.ktf = s.kt; if (!cmd) { const e = o.rt === 'eo' || (o.rt === 'proc' && !devPast(s)); if (e) { s.rt = 'eo'; s.leg = Math.min(s.leg, 0); } } }
  const oei = s.eng < 2, V2 = v2(w), VG = vgd(w); let rate = 'toga', acc = false, tgt;
  if (oei) {
    const Vc = aal < 100 ? V2 : clampN(s.ktf || 0, V2 + 10, Math.max(V2 + 10, s.conf > 0 ? V2 + 25 : VG)); tgt = s.conf <= 0 && s.ktf > VG - 5 ? VG : Vc;
    if (cmd) { acc = cmd.clean && s.kt < VG - 1; if (cmd.clean) tgt = VG; } else { const go = o.acc ? aal >= o.acc : s.rt === 'eo' ? s.tdone && Math.abs(s.bank) < 4 : s.z < -14.3; if ((go || s.accOn) && s.kt < VG - 1) { s.accOn = true; acc = true; } if (s.accOn) tgt = VG; }
    if (s.kt >= VG - 1.5 && s.conf <= 0.01 || s.t > TOGA_MIN) rate = 'mct'; if (s.t > TOGA_MIN && !s.tl) s.tl = s.t;
  } else { tgt = V2 + 15; if (aal > 1500) rate = 'clb'; if (aal > ACC_AE) { tgt = 250; acc = s.kt < 248; } }
  // Klappen nach Fahrt
  const ct = s.kt > vs_(w) ? 0 : s.kt > V2 + 24 && (acc || tgt > V2 + 24) ? 1 : 2; s.conf = ct < s.conf ? Math.max(ct, s.conf - dt / 9) : s.conf; s.gear = s.ph === 'roll' ? 1 : s.tl_ && s.t - s.tl_ > 3 ? Math.max(0, s.gear - dt / 10) : s.gear;
  s.n1 += ((oei ? (rate === 'mct' ? 0.9 : 0.96) : rate === 'clb' ? 0.84 : 0.93) - s.n1) * dt * 0.6; s.rate = rate;
  const T = s.eng * thrust(s.ft, s.kt, o.oat, rate), W = w * 1000 * G0;
  if (s.ph === 'roll') {
    const D = 0.5 * rho(s.ft, o.oat) * (tasK(s.kt, s.ft, o.oat)) ** 2 * WING * 0.07, a = (T * (1 + 0.16 * (1 - s.kt / 175)) - D - 0.018 * Math.max(0, W * (1 - (s.kt / 175) ** 2))) / (w * 1000), k = tasK(1, s.ft, o.oat), V = s.kt * k + a * dt, wv = o.wind * KT * 0.8, g = Math.max(0, V - wv);
    if (!s.w0) { s.w0 = 1; s.kt = Math.max(0, wv / k); }
    s.kt = V / k; const m = g * dt / 1000; s.x += RWY.d.x * m; s.z += RWY.d.z * m; s.D += m; s.ft = floorFt(s.x, s.z); s.gs = g / KT;
    if (s.kt > vr(w)) { s.pitch = Math.min(9, s.pitch + 2.6 * dt); if (!s.tr) s.tr = s.t; if (s.pitch > 7.4 && s.kt > V2 - 4) { s.ph = 'air'; s.tl_ = s.t; s.vs = 0; } } if (s.D > RWY.km + 0.4) s.hit = 'end'; return s;
  }
  if (!s.D35 && agl >= 35) { s.D35 = s.D; }
  // Querlage: bis 50 ft keine Kurve, bis 400 ft höchstens 15°
  const cap = aal < 50 ? 0 : aal < 400 ? 15 : cmd ? 30 : 25, turning = s.rt === 'eo' ? (ROUTES.eo.leg[s.leg + 1] && ROUTES.eo.leg[s.leg + 1].trn) || s.trn ? o.bank : Math.min(25, Math.max(15, o.bank)) : 25;
  const bt = cmd && cmd.bank !== null ? clampN(cmd.bank, -cap, cap) : nav(s, ROUTES[cmd ? cmd.rt : s.rt], Math.min(cap || 1, oei ? turning : 25)) * (aal < 50 ? 0 : 1); s.bank += clampN(bt - s.bank, -5 * dt, 5 * dt);
  const n = 1 / Math.cos(s.bank * D2R), V = tasK(s.kt, s.ft, o.oat), Ps = (T - drag(w, s.kt, s.conf, s.gear, oei, n)) / W * V;   // Steigleistung in m/s
  let ax = clampN((tgt - s.kt) * 0.12, -0.9, oei ? 0.22 : 0.9);                     // kt/s
  if (acc) ax = oei ? clampN(Ps * G0 / V / KT, 0.05, 1.2) : clampN(Ps * 0.45 * G0 / V / KT, 0.1, 1.6); const share = V / G0 * ax * KT; let vs = (Ps - share) / 1.02 / FTM * 60; if (acc && oei) vs = Math.max(vs, 0); 
  s.kt += ax * dt; s.vs += (vs - s.vs) * dt / (s.t - s.tl_ < 6 ? 1.6 : 2.6); s.ft = Math.max(s.ft + s.vs / 60 * dt, s.D < 2.6 ? floorFt(s.x, s.z) : -1e9);
  s.trk = w360(s.trk + G0 * Math.tan(s.bank * D2R) / V / D2R * dt); const wd = windV(o, s.ft), d = dirT(s.trk), al = wd.x * d.x + wd.z * d.z, cr = wd.x * -d.z + wd.z * d.x, g = Math.sqrt(Math.max(1, V * V - (s.bank && Math.abs(s.bank) > 8 ? 0 : cr * cr))) + al, drift = Math.abs(s.bank) > 8 ? cr : 0;
  const mx = (d.x * g - d.z * drift) * dt / 1000, mz = (d.z * g + d.x * drift) * dt / 1000; s.x += mx; s.z += mz; const m = Math.hypot(mx, mz); s.D += m; s.gs = m * 1000 / dt / KT;
  s.pitch += ((s.vs * FTM / 60 / V / D2R) + 3.2 + 8.5 * n * (V2 / s.kt) ** 2 * (0.55 + 0.45 * s.conf / 2) - 2.2 - s.pitch) * dt / 2; s.acc = acc;
  if (s.ft < groundFt(s.x, s.z) + 12 && s.D > 2.6) s.hit = 'terrain'; return s;
}
const row = s => ({ t: s.t, x: s.x, z: s.z, ft: s.ft, kt: s.kt, trk: s.trk, bank: s.bank, vs: s.vs, conf: s.conf, gear: s.gear, pitch: s.pitch, ph: s.ph, eng: s.eng, n1: s.n1, D: s.D, gs: s.gs || 0, rt: s.rt, rate: s.rate, acc: !!s.acc, trn: s.trn, fl: floorFt(s.x, s.z) });
const FC = new Map();
function fly(oo) {
  const o = Object.assign({}, BASE, oo), key = JSON.stringify([o.w, o.oat, o.wind, o.fail, o.rt, o.bank, o.acc]); if (FC.has(key)) return FC.get(key);
  const s = start(o), S = [row(s)], P = { go: 2 }; let T1 = 1500;
  while (s.t < T1 && !s.hit) {
    const e0 = s.eng, c0 = s.conf, tr0 = s.trn, td0 = s.tdone, a0 = s.accOn; step(s, DT); S.push(row(s));
    if (e0 === 2 && s.eng === 1) P.fail = s.t; if (s.tl_ && P.lift === undefined) P.lift = s.t; if (s.D35 && P.h35 === undefined) P.h35 = s.t; if (P.dev === undefined && devPast(s)) P.dev = s.t; if (!tr0 && s.trn) P.turn = s.t; if (!td0 && s.tdone) P.back = s.t; if (!a0 && s.accOn) P.acc = s.t; if (c0 > 0.01 && s.conf <= 0.01) P.clean = s.t; if (P.tl === undefined && s.t > TOGA_MIN) P.tl = s.t;
    if (s.rt === 'eo' && s.tdone && s.x > -0.6) { P.over = s.t; break; } if (s.rt === 'sid' && s.z < -7.7 && P.sad === undefined) P.sad = s.t; if (s.rt === 'sid' && s.z < -28) break;
  }
  P.end = s.t; if (s.hit) P.hit = s.t; const F = { o, S, P, end: s.t, hit: s.hit, rt: s.rt, D35: s.D35, Df: s.Df, key }; F.C = clear(F); FC.set(key, F); if (FC.size > 60) FC.delete(FC.keys().next().value); return F;
}
function at(F, t) { const S = F.S, u = clampN(t / DT, 0, S.length - 1), i = Math.min(S.length - 2, Math.floor(u)), f = u - i, a = S[i], b = S[i + 1], r = Object.assign({}, a); for (const k of ['t', 'x', 'z', 'ft', 'kt', 'bank', 'vs', 'conf', 'gear', 'pitch', 'n1', 'D', 'gs', 'fl']) r[k] = mixN(a[k], b[k], f); r.trk = w360(a.trk + w180(b.trk - a.trk) * f); return r; }

/* ---------- Netto-Flugweg und Hinderniszone nach CAT.POL.A.210 ---------- */
const TODA = 2.0, half = (D, wide) => Math.min(wide ? 0.6 : 0.3, SPAN / 2000 + 0.06 + 0.125 * Math.max(0, D - TODA));   // halbe Breite in km; unter 60 m Spannweite: halbe Spannweite + 60 m + 0.125 D
const NET = 0.008;
// Für jeden Punkt nach dem Ausfall: Netto-Höhe, höchstes Gelände in der Zone, Abstand. 35 ft, in Kurven über 15° Querlage 50 ft
function clear(F) {
  if (F.P.fail === undefined) return { ok: true, L: [], min: 1e9, all: true };
  const L = []; let min = 1e9, at_ = null, wide = false, h0 = Math.max(F.D35 || 0, F.Df); if (!F.D35) return { ok: false, L, min: -999, short: true };
  for (let i = 0; i < F.S.length; i += 4) {
    const r = F.S[i]; if (r.D < h0) continue; if (Math.abs(w180(r.trk - RWY.trk)) > 15) wide = true;
    const b = half(r.D, wide), d = dirT(r.trk), n = Math.max(2, Math.ceil(b / 0.1)); let m = 0, mv = 0; for (let j = -n; j <= n; j++) { const v = b * j / n, h = groundFt(r.x - d.z * v, r.z + d.x * v); if (h > m) { m = h; mv = v; } }
    const net = r.ft - NET * (r.D - h0) * 1000 / FTM, req = Math.abs(r.bank) > 15.5 ? 50 : 35, c = net - m - req; L.push({ t: r.t, x: r.x, z: r.z, D: r.D, b, trk: r.trk, net, gross: r.ft, ob: m, ov: mv, c, req }); if (r.D > 2.6 && c < min) { min = c; at_ = L[L.length - 1]; }
  }
  return { ok: min >= 0 && !F.hit, L, min: min, at: at_ };
}
/* ---------- Höchste Startmasse ---------- */
// Steigvermögen im 2. Segment (2.4 % mit zwei Triebwerken), Piste (Startstrecke mit Ausfall bei V1 und Startabbruch in 2,000 m), Hindernisse je Weg
const seg2 = (w, oat) => grad(w, v2(w), ELEV + 400, oat, 2, 0, 1, 0), LIMC = new Map();
function tod(w, oat, wind) { const s = start(Object.assign({}, BASE, { w, oat, wind })); while (!s.D35 && !s.hit && s.t < 120) step(s, 0.25); return s.D35 || 9; }
function asd(w, oat, wind) { const s = start(Object.assign({}, BASE, { w, oat, wind })); while (s.kt < v1(w) && s.t < 90) step(s, 0.25); const V = Math.max(0, tasK(s.kt, s.ft, oat) - wind * KT * 0.8); return s.D + V * 2 / 1000 + V * V / (2 * 4.5) / 1000; }
function bis(f, a, b) { if (f(b)) return b; if (!f(a)) return a; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return a; }
function limits(o) {
  const k = JSON.stringify([o.oat, o.wind, o.bank, o.acc]); if (LIMC.has(k)) return LIMC.get(k); const wT = o.wind > 0 ? o.wind * 0.5 : o.wind * 1.5, q = Object.assign({}, BASE, { oat: o.oat, wind: wT, bank: o.bank, acc: o.acc, fail: 0 });
  const r = { field: bis(w => tod(w, o.oat, wT) <= TODA && asd(w, o.oat, wT) <= TODA, 50, 97), climb: bis(w => seg2(w, o.oat) >= 0.024, 50, 97), sid: bis(w => fly(Object.assign({}, q, { w, rt: 'sid' })).C.ok, 50, 97), eo: bis(w => fly(Object.assign({}, q, { w, rt: 'eo' })).C.ok, 50, 97) };
  r.viaSid = Math.min(r.field, r.climb, r.sid); r.viaEo = Math.min(r.field, r.climb, r.eo); LIMC.set(k, r); return r;
}
/* ---------- Welcher Weg gilt für welchen Ort des Ausfalls? ---------- */
// Für Ausfälle entlang der SID: geht es mit einem Triebwerk auf der SID weiter, und ist der Engine-Out-Weg noch erreichbar?
const STC = new Map(), FAILS = [0, 2.2, 3, 4, 5.2, 6, 7, 8, 9, 10, 12, 14];
function strip(o) { const k = JSON.stringify([o.w, o.oat, o.wind, o.bank, o.acc]); if (STC.has(k)) return STC.get(k); const L = FAILS.map(D => { const a = fly(Object.assign({}, o, { fail: D, rt: 'sid' })), pre = (a.S[Math.round((a.P.fail || 0) / DT)] || {}).D < DEV.u, b = pre ? fly(Object.assign({}, o, { fail: D, rt: 'eo' })) : null; return { D, sid: a.C.ok, hit: !!a.hit, eo: b ? b.C.ok : null }; }); STC.set(k, L); return L; }

/* ---------- Selber fliegen ---------- */
// Beginn kurz nach dem Abheben, beide Triebwerke laufen, der Computer folgt der SID. Irgendwo fällt ein Triebwerk aus. cmd: rt Weg, bank null = dem Weg folgen, clean Klappen einfahren
function legNear(s, R) { let b = 0, bd = 1e9; R.leg.forEach((g, i) => { const c = Math.sin(g.c * D2R), q = -Math.cos(g.c * D2R), u = (s.x - g.a[0]) * c + (s.z - g.a[1]) * q, v = Math.abs(-(s.x - g.a[0]) * q + (s.z - g.a[1]) * c) + Math.max(0, -u, u - g.L) * 1.5 + Math.abs(w180(g.c - s.trk)) / 45; if (v < bd) { bd = v; b = i; } }); return b; }
function userStart(o, fail) { const s = start(Object.assign({}, BASE, o, { fail })); const c = { rt: 'sid', bank: null, clean: false }; while (s.ph === 'roll' && !s.hit) step(s, DT, c); const U = { s, c, o: s.o, S: [row(s)], min: 1e9, ev: {}, n: 0, over: false }; return U; }
function userRoute(U, k) { U.c.rt = k; U.c.bank = null; U.s.rt = k; U.s.force = 0; if (k !== 'eo') U.s.trn = false; U.s.leg = legNear(U.s, ROUTES[k]); if (U.s.eng < 2 && U.ev.pick === undefined) { U.ev.pick = k; U.ev.pickT = U.s.t; } }
function userStep(U, dt) {
  const s = U.s; if (U.over) return; s.rt = U.c.rt; step(s, dt, U.c); U.S.push(row(s)); if (s.eng < 2 && U.ev.tf === undefined) { U.ev.tf = s.t; U.ev.Df = s.D; U.ev.pre = !devPast(s); U.ev.i = 0; }
  if (Math.round(s.t / DT) % 4 === 0 && s.D > 6) { const d = dirT(s.trk); let m = 0; for (let j = -3; j <= 3; j++) m = Math.max(m, groundFt(s.x - d.z * j * 0.1, s.z + d.x * j * 0.1)); if (s.ft - m < U.min) { U.min = s.ft - m; U.minAt = { x: s.x, z: s.z, t: s.t }; } }
  if (s.hit) U.end = 'hit'; else if (s.tdone && s.x > -2.5 && s.ft > 4500) U.end = 'eo'; else if (s.z < -13.3 && s.x > -9.5 && s.ft > 4200) U.end = 'sid'; else if (s.t > 1100) U.end = 'time'; else if (!inG(TER, s.x, s.z)) U.end = 'away'; if (U.end) U.over = true;
}
function userScore(U) {
  const e = U.ev, L = [], want = e.pre ? 'eo' : 'sid', pick = e.pick || U.c.rt, good = U.end === 'eo' || U.end === 'sid', right = pick === want; if (e.tf !== undefined) { L.push(['Engine failed at', (e.Df / NMK).toFixed(1) + ' NM, ' + (e.pre ? 'before' : 'after') + ' the deviation point']); L.push(['Right route', ROUTES[want].n]); L.push(['You chose', ROUTES[pick].n + (e.pickT ? ' after ' + Math.round(e.pickT - e.tf) + ' s' : '')]); }
  L.push(['Lowest height above obstacles', U.end === 'hit' ? 'none' : U.min > 1e6 ? '–' : R10(U.min) + ' ft']); const k = good && right && U.min > 35 ? 'ok' : 'bad';
  return { k, t: U.end === 'hit' ? 'Terrain. This track is not open on one engine.' : U.end === 'time' ? 'Still low in the valley after 18 minutes.' : U.end === 'away' ? 'Outside the area covered by the procedure.' : !right ? 'Clear, but on a route that nobody has checked for this failure.' : U.min <= 35 ? 'Too close to an obstacle.' : 'Safe. Right route, terrain cleared.', L };
}

/* ---------- Fragen ---------- */
const QTYPES = ['rule', 'route', 'turn', 'climb', 'plan', 'num'];
const QBANK = [
  ['rule', 'By which vertical margin must the net take-off flight path clear every obstacle in straight flight (Class A)?', ['35 ft', '50 ft', '400 ft', '1,000 ft'], 'CAT.POL.A.210: at least 35 ft vertically, or the horizontal distance of the obstacle area.'],
  ['rule', 'The net take-off flight path is flown with 20° of bank. What vertical margin is required in that part?', ['50 ft', '35 ft', '15 ft', '200 ft'], 'Any part of the net path with more than 15° of bank must clear all obstacles by at least 50 ft.'],
  ['rule', 'By how much is the gross climb gradient of a two-engine aircraft reduced to get the net take-off flight path?', ['0.8 %', '1.1 %', '2.4 %', '0.5 %'], 'CS-25.115: 0.8 % for two engines, 0.9 % for three, 1.0 % for four. 1.1 % belongs to the en-route net path.'],
  ['rule', 'What is the earliest point at which a turn may be planned after take-off?', ['Half the wingspan above the runway end, at least 50 ft', '35 ft', '400 ft', 'The end of the flap retraction'], 'No track change before a height of one half of the wingspan and not less than 50 ft above the end of the TORA.'],
  ['rule', 'Up to which height is the planned bank limited to 15° without special approval?', ['400 ft', '1,000 ft', '1,500 ft', '3,000 ft'], 'Up to 400 ft at most 15°. Above 400 ft more than 15° may be planned, but not more than 25°.'],
  ['rule', 'The planned track changes by more than 15°. Navigation is accurate to the required standard. Obstacles further from track than which distance may be ignored?', ['600 m', '300 m', '900 m', '90 m'], 'Track change up to 15°: 300 m, or 600 m with lower accuracy. More than 15°: 600 m, or 900 m with lower accuracy.'],
  ['rule', 'How much headwind may be used for the take-off obstacle calculation?', ['Not more than 50 % of the reported headwind', 'All of it', '150 % of it', 'None at all'], 'Not more than 50 % of the headwind and not less than 150 % of the tailwind.'],
  ['rule', 'Who has to provide a safe route for an engine failure when the SID cannot be flown on one engine?', ['The operator', 'The air traffic controller', 'The state that publishes the SID', 'The aircraft manufacturer'], 'CAT.POL.A.210(c) asks the operator for contingency procedures.'],
  ['route', 'A SID is published with a climb gradient of 8 %. What does this gradient assume?', ['All engines running', 'One engine out', 'The net flight path', 'The maximum take-off mass'], 'Instrument departures are designed for normal operation. An engine failure is covered by the operator.'],
  ['route', 'The engine fails before the deviation point. Which route is flown?', ['The engine-out route', 'The SID, always', 'A visual turn back at once', 'Any heading given by the pilot monitoring'], 'Up to the deviation point both routes are the same, and the engine-out route has been checked from there.'],
  ['route', 'The engine fails after the deviation point, on the SID. Why does the crew not turn back to the engine-out route?', ['Nobody has checked the terrain between the two routes', 'The FMS cannot turn', 'ATC does not allow it', 'The bank would be more than 5°'], 'The operator has to check that the aircraft clears the SID from the deviation point on, because it is already high there.'],
  ['route', 'What must an operator check about the normal departure when the engine-out route differs from it?', ['Obstacle clearance on the SID after a failure beyond the deviation point', 'Only the noise limits', 'Nothing, the SID covers it', 'The fuel for the longer way'], 'EASA guidance: if the routes differ, clearance along the normal route is checked from the deviation point.'],
  ['route', 'When does the crew brief the engine-out route?', ['Before every take-off, together with the SID', 'Only after the failure', 'Only at night', 'Once a year in the simulator'], 'After the failure there is no time to look for it. Track, deviation point, bank and acceleration altitude belong into the briefing.'],
  ['route', 'After an engine failure the crew leaves the cleared SID. What do they tell ATC?', ['MAYDAY, the engine failure and the track they fly', 'Nothing until they are level', 'Only the new squawk', 'A request for permission to turn'], 'The controller does not know the procedure of the operator. Fly first, then tell what you are doing.'],
  ['turn', 'Why does the engine-out route ask for a low speed in the turn through the valley?', ['The turn radius grows with the square of the speed', 'The flaps would break', 'The engine needs less air', 'The rudder works better when slow'], 'R = V² / (g · tan bank). A third more speed needs almost twice the space.'],
  ['turn', 'What does bank do to the climb gradient with one engine out?', ['It gets smaller', 'It gets larger', 'It stays the same', 'It only changes above FL100'], 'The wing has to carry more than the weight, so induced drag grows and less thrust is left for the climb.'],
  ['turn', 'Same speed, bank reduced from 25° to 15°. The turn radius becomes', ['about 1.7 times larger', 'about half', 'the same', 'about 4 times larger'], 'tan 25° / tan 15° = 0.466 / 0.268 = 1.74.'],
  ['turn', 'Why may a turn with 25° of bank ask for more than V2?', ['To keep the stall margin with the higher load factor', 'To cool the engine', 'To shorten the turn', 'To save fuel'], 'The stall speed rises with the load factor. EASA material uses V2 + 10 kt for 25°.'],
  ['turn', 'A turn in a valley is flown with a tailwind instead of calm air. The track over the ground gets', ['wider and closer to the far slope', 'narrower', 'no different', 'shorter in time and space'], 'The wind carries the aircraft along during the whole turn.'],
  ['climb', 'What gross gradient must a twin reach at least in the second segment?', ['2.4 %', '3.3 %', '1.2 %', '0.8 %'], 'CS-25.121(b): 2.4 % for two engines with the gear up at V2.'],
  ['climb', 'A twin loses one of two engines at take-off. Its climb performance falls by', ['much more than half', 'exactly half', 'about a quarter', 'almost nothing'], 'Half the thrust is gone, but the drag stays and even grows. Only the excess thrust climbs. In this model about 19 % become 4.5 %.'],
  ['climb', 'Why is the acceleration altitude in a valley often higher than the standard value?', ['Level acceleration costs distance without height', 'The flaps only move above 3,000 ft', 'Oxygen is needed first', 'The noise limit asks for it'], 'In the acceleration segment the path is almost level. Terrain ahead must be cleared first.'],
  ['climb', 'What limits how long the level acceleration can be postponed?', ['The time limit of take-off thrust', 'The time limit of the APU', 'The cabin pressure', 'The range of the radio'], 'Take-off thrust is limited to 5 minutes, on many types to 10 minutes with an engine out.'],
  ['climb', 'Which change makes the engine-out climb worst?', ['Hotter air and more mass', 'Colder air and less mass', 'More headwind', 'A longer runway'], 'Hot air takes thrust, mass takes gradient.'],
  ['climb', 'The final segment after take-off is flown', ['clean, with maximum continuous thrust', 'with flaps and take-off thrust', 'with the gear down', 'at V2 with idle thrust'], 'After the acceleration the flaps are in, the speed is the clean climb speed and thrust is reduced to MCT.'],
  ['plan', 'The obstacle-limited mass via the SID is 65 t, via the engine-out route 85 t. What does the operator gain?', ['20 t of possible take-off mass', 'A shorter runway', 'A lower V1', 'Less noise'], 'A route with lower obstacles allows a flatter climb, so the aircraft may be heavier. Other limits may then decide.'],
  ['plan', 'Which value counts as the highest allowed take-off mass?', ['The lowest of all limits', 'The highest of all limits', 'The mean of all limits', 'Always the structural limit'], 'Field length, climb, obstacles, brakes, tyres and structure each give a limit. The lowest one counts.'],
  ['plan', 'You cannot land back at the departure airport because of the weather. What do you need before take-off?', ['A take-off alternate', 'A second engine-out route', 'Nothing', 'A lower flap setting'], 'For two engines it must be within one hour at the one-engine-inoperative cruise speed.'],
  ['plan', 'What must follow after the end of the engine-out route?', ['Either the en-route limits are met or a landing is possible', 'A return to the SID in every case', 'A climb to FL350', 'A turn to the destination'], 'CAT.POL.A.210(c): the route must lead to a point where CAT.POL.A.215 is met, or to a landing at the departure or take-off alternate aerodrome.'],
  ['plan', 'The engine-out route relies on visual reference to the ground. What must the operator add?', ['Minimum cloud base and visibility', 'A second radio', 'A higher V2', 'Nothing'], 'The crew must be able to see and identify the reference points, so weather minima are set.'],
];
function shuffleQ(R, type, q, a, why) { const i = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [i[k], i[j]] = [i[j], i[k]]; } return { type, q, a: i.map(k => a[k]), c: i.indexOf(0), why }; }
function numQ(R) {
  const pick = L => L[Math.floor(R() * L.length)], k = Math.floor(R() * 6), uniq = (v, L, f) => { const o = [v]; for (const x of L) { const q = f(x); if (!o.includes(q)) o.push(q); if (o.length === 4) break; } return o; };
  if (k === 0) { const g = pick([2.5, 3.3, 4, 5, 6, 8]), v = Math.round(g * 60.76 / 10) * 10, f = x => F0(x) + ' ft/NM'; return shuffleQ(R, 'num', `A climb gradient of ${g} % is about`, uniq(f(v), [v * 2, v / 2, v * 1.5, v + 210].map(x => Math.round(x / 10) * 10), f), `1 NM is 6,076 ft. ${g} % of it is ${F0(g * 60.76)} ft.`); }
  if (k === 1) { const g = pick([2.4, 3, 4, 6]), v = pick([140, 150, 160, 180]), r = Math.round(g * v * 1.0127 / 10) * 10, f = x => F0(x) + ' ft/min'; return shuffleQ(R, 'num', `Ground speed ${v} kt, gradient ${g} %. Which rate of climb is needed?`, uniq(f(r), [r * 2, Math.round(r / 20) * 10, r + 300, r * 3], f), `Rule: ground speed in kt × gradient in %. ${v} × ${g} = ${F0(v * g)}.`); }
  if (k === 2) { const g = pick([2.6, 3, 3.4, 4]), d = pick([5, 8, 10]), n = g - 0.8, h = Math.round(d * 1000 * n / 100 / FTM / 10) * 10 + 35, f = x => F0(x) + ' ft'; return shuffleQ(R, 'num', `Gross gradient ${g} % on one of two engines. How high is the net path ${d} km after the 35 ft point?`, uniq(f(h), [Math.round(d * 1000 * g / 100 / FTM / 10) * 10 + 35, h * 2 - 35, Math.round(h / 20) * 10, h + 500], f), `Net gradient ${g} − 0.8 = ${n.toFixed(1)} %. Over ${F0(d * 1000)} m that is ${F0(d * 10 * n)} m or ${F0(h - 35)} ft, plus 35 ft.`); }
  if (k === 3) { const D = pick([400, 800, 1200, 1600]), v = 90 + D / 8, f = x => F0(x) + ' m'; return shuffleQ(R, 'num', `How wide is the obstacle area on each side ${F0(D)} m after the end of the TODA (general rule, 90 m at the start)?`, uniq(f(v), [90, D / 8, 300, v + 100, v * 2], f), `90 m + 0.125 × ${F0(D)} m = ${F0(v)} m, up to the limit of 300, 600 or 900 m.`); }
  if (k === 4) { const V = pick([80, 90, 100]), b = pick([15, 25]), r = V * V / (9.81 * Math.tan(b * D2R)) / 1000, f = x => x.toFixed(1) + ' km'; return shuffleQ(R, 'num', `True airspeed ${V} m/s (about ${Math.round(V / KT)} kt), bank ${b}°. What is the turn radius?`, uniq(f(r), [r * 2, r / 2, r * 1.45, r + 2.1], f), `R = V² / (g · tan bank) = ${F0(V * V)} / (9.81 × ${Math.tan(b * D2R).toFixed(3)}) = ${F0(r * 1000)} m.`); }
  const ob = pick([1200, 1600, 2000]), d = pick([12, 16, 20]), g = (ob + 35) * FTM / (d * 1000) * 100, f = x => x.toFixed(1) + ' %'; return shuffleQ(R, 'num', `An obstacle stands ${d} km after the 35 ft point and is ${F0(ob)} ft higher than the runway. Which gross gradient does a twin need?`, uniq(f(ob * FTM / d / 10 + 0.8), [ob * FTM / d / 10, ob * FTM / d / 5, ob * FTM / d / 10 + 2.4, 2.4], f), `Net: ${F0(ob)} ft = ${F0(ob * FTM)} m over ${F0(d * 1000)} m = ${(ob * FTM / d / 10).toFixed(1)} %. The 35 ft at the start cover the 35 ft margin. Gross = net + 0.8 %.`);
}
function makeQuestion(R, type, last) { for (let i = 0; i < 30; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)]; let q; if (ty === 'num') q = numQ(R); else { const L = QBANK.filter(x => x[0] === ty), b = L[Math.floor(R() * L.length)]; q = shuffleQ(R, ty, b[1], b[2], b[3]); } if (q.q !== last || i === 29) return q; } }

if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTM, FTK, KT, TER, FAR, RWY, ELEV, ROUTES, DEV, BASE, DT, TODA, NET, FAILS, groundFt, groundM, floorFt, along, aside, onRwy, v1, v2, vr, vgd, grad, turnR, drag, thrust, fly, at, clear, half, limits, strip, seg2, tod, asd, step, start, userStart, userRoute, userStep, userScore, w180, w360, rng, dirT, brg, QBANK, QTYPES, makeQuestion };
