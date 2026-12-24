// Rechenkern: Gelände um El Alto, Luft am Platz, Start, Startabbruch, Ausfall eines Triebwerks und Landung einer A321neo auf 13,325 ft,
// dieselbe Rechnung mit der Luft auf Meereshöhe, Startmassen, Nutzlast, Kabinendruck, Flughäfen im Vergleich, Fragen.
// Ohne Browser prüfbar: node hot-and-high/src/pruefen.js
// Lage in km: Ursprung Schwelle 10 (Westende), x nach Osten, z nach Süden. Höhen in ft über Meer, Fahrt als CAS in kt, Kurse rechtweisend.
const NMK = 1.852, FTM = 0.3048, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mixN = (a, b, u) => a + (b - a) * u;
const w360 = a => (a % 360 + 360) % 360, w180 = a => ((a + 180) % 360 + 360) % 360 - 180;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sstep = (a, b, v) => { const u = clampN((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const F0 = n => (Math.round(n) || 0).toLocaleString('en-US').replace('-', '−'), R10 = n => F0(Math.round(n / 10) * 10), R100 = n => F0(Math.round(n / 100) * 100);
const dirT = h => ({ x: Math.sin(h * D2R), z: -Math.cos(h * D2R) });

/* ---------- Gelände ---------- */
function decodeGrid(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.nx, m = o.nz, I = new Int32Array(n * m), H = new Float32Array(n * m); let k = 0;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const c = j * n + i, p = i && j ? I[c - 1] + I[c - n] - I[c - n - 1] : i ? I[c - 1] : j ? I[c - n] : 0; let d = s.charCodeAt(k++); if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256; I[c] = p + d; H[c] = I[c] * o.u; }
  return { H, nx: n, nz: m, x0: o.x0, z0: o.z0, d: o.d, x1: o.x0 + (n - 1) * o.d, z1: o.z0 + (m - 1) * o.d };
}
const LPZ = (typeof window !== 'undefined' ? window : globalThis).LAPAZ, TER = decodeGrid(LPZ.near), FAR = decodeGrid(LPZ.far);
const inG = (g, x, z) => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1;
function gridAt(g, x, z) { const u = clampN((x - g.x0) / g.d, 0, g.nx - 1.001), v = clampN((z - g.z0) / g.d, 0, g.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * g.nx + i, H = g.H; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + g.nx] * (1 - a) + H[k + g.nx + 1] * a) * b; }
const groundM = (x, z) => (inG(TER, x, z) ? gridAt(TER, x, z) : gridAt(FAR, x, z)), groundFt = (x, z) => groundM(x, z) / FTM;

/* ---------- Piste 10/28: 4,000 m, Westende 13,110 ft, Ostende 13,314 ft ---------- */
const RWY = { trk: 91.9, km: 4, ft10: 13110, ft28: 13314 }; RWY.d = dirT(RWY.trk);
const ELEV = 13325, MIDFT = (RWY.ft10 + RWY.ft28) / 2, SLOPE = (RWY.ft28 - RWY.ft10) * FTM / 4000;
const along = (x, z) => x * RWY.d.x + z * RWY.d.z, aside = (x, z) => x * -RWY.d.z + z * RWY.d.x;   // aside positiv = Süden
const rwyFt = u => RWY.ft10 + (RWY.ft28 - RWY.ft10) * clampN(u / RWY.km, 0, 1), onStrip = (x, z) => { const u = along(x, z); return u > -0.1 && u < RWY.km + 0.1 && Math.abs(aside(x, z)) < 0.09; };
const floorFt = (x, z) => (onStrip(x, z) ? rwyFt(along(x, z)) : groundFt(x, z));

/* ---------- Luft: Druck nach ISA, Temperatur nach Regler (°C am Platz). air 'sea': dieselbe Piste mit der Luft auf Meereshöhe ---------- */
const isaP = ft => 101325 * Math.pow(1 - 2.25577e-5 * ft * FTM, 5.25588), isaT = ft => 15 - 0.0065 * ft * FTM;
const paOf = (o, ft) => (o.air === 'sea' ? ft - MIDFT : ft), tK = (o, ft) => 273.15 + o.oat - 0.0065 * (ft - (o.air === 'sea' ? MIDFT : ELEV)) * FTM;
const rhoAt = (pa, oat) => isaP(pa) / (287.053 * (273.15 + oat)), rho = (o, ft) => isaP(paOf(o, ft)) / (287.053 * tK(o, ft));
const tasOf = (cas, r) => cas * Math.sqrt(1.225 / r);                                     // kt; bei diesen Fahrten genügt EAS = CAS
const densAlt = (pa, oat) => (1 - Math.pow(rhoAt(pa, oat) / 1.225, 1 / 4.25588)) / 2.25577e-5 / FTM;   // ft

/* ---------- A321neo: Fahrten, Widerstand, Schub (Lehrwerte) ---------- */
const WING = 122.4, OEW = 50, MTOM = 97, MLM = 79, SEATS = 200, PAXT = 0.1, TYRE = 195, BRK = 42e6, CDG = 0.075, MU = 0.018;
const v2 = w => 152 * Math.sqrt(w / 82), vr = w => v2(w) - 6, v1 = w => v2(w) - 13, vapp = w => 140 * Math.sqrt(w / 75);
// conf: 2 = 1+F, 1 = nur Vorflügel, 0 = sauber; ldg = Landestellung
function drag(w, cas, conf, gear, oei, n, ldg) { const q = 0.5 * 1.225 * (cas * KT) ** 2, cl = n * w * 1000 * G0 / (q * WING), c0 = ldg ? 0.075 : conf > 1 ? mixN(0.030, 0.044, conf - 1) : mixN(0.0205, 0.030, conf), k = mixN(0.0400, 0.0372, conf / 2); return q * WING * (c0 + k * cl * cl + 0.018 * gear + (oei ? 0.0075 : 0)); }
// Schub je Triebwerk (N): bis ISA+15 flach, darüber 0.75 % weniger je °C; Druck und Fahrt mindern ihn
const thrustAt = (pa, oat, cas) => 146000 * Math.pow(isaP(pa) / 101325, 0.8) * (1 - 0.00095 * cas) * (1 - 0.0075 * Math.max(0, oat - isaT(pa) - 15));
const thrust = (o, ft, cas) => thrustAt(paOf(o, ft), tK(o, ft) - 273.15, cas);
const grad = (o, w, cas, ft, conf, gear, eng) => (eng * thrust(o, ft, cas) - drag(w, cas, conf, gear, eng < 2, 1)) / (w * 1000 * G0);
const turnR = (cas, r, bank) => (tasOf(cas, r) * KT) ** 2 / (G0 * Math.tan(bank * D2R)) / 1000;   // km

/* ---------- Flug: Schritt für Schritt ---------- */
// o: w Masse (t), oat °C, wind kt (+ Gegenwind), rwy '28' | '10' Startrichtung oder Landerichtung, cs Fall: 'go' beide Triebwerke, 'eo' Ausfall bei V1, weiter,
// 'stop' Ausfall bei V1, Abbruch, 'land' Landung; turn 1 = nach dem Start 360° Kreis mit 25°; air 'lpb' | 'sea'
const BASE = { w: 66, oat: 10, wind: 0, rwy: '28', cs: 'go', turn: 0, air: 'lpb' }, DT = 0.25, HK = 0.05;
const row = s => ({ t: s.t, x: s.x, z: s.z, u: s.u, ft: s.ft, fl: floorFt(s.x, s.z), kt: s.kt, tas: s.tas, gs: s.gs, trk: s.trk, bank: s.bank, vs: s.vs, pitch: s.pitch, gear: s.gear, conf: s.conf, eng: s.eng, n1: s.n1, ph: s.ph, br: s.br, rev: s.rev, sp: s.sp, E: s.E, D: s.D, T: s.T, R: s.R });
function base0(o, u, kt) { const h = o.rwy === '28' ? 1 : 0, trk = h ? RWY.trk + 180 : RWY.trk, d = dirT(trk), x = h ? RWY.d.x * RWY.km : 0, z = h ? RWY.d.z * RWY.km : 0; return { t: 0, u, trk, d, x: x + d.x * u, z: z + d.z * u, ft: 0, kt, tas: 0, gs: 0, bank: 0, vs: 0, pitch: 0, gear: 1, conf: 2, eng: 2, n1: 0.9, br: 0, rev: 0, sp: 0, E: 0, D: u, T: 0, R: 0, turned: 0 }; }
function fly(oo) {
  const o = Object.assign({}, BASE, oo), L = [], P = {}, w = o.w, m = w * 1000, sl = o.rwy === '10' ? SLOPE : -SLOPE, V1 = v1(w), VR = vr(w), V2 = v2(w), VA = vapp(w); let s, stop = false, n = 0, nx = 0;
  if (o.cs === 'land') {
    // Anflug: Gleitweg 3° bis zum Aufsetzpunkt 400 m nach der Schwelle, Abfangen, Bremsen
    s = base0(o, -7, VA); s.ph = 'app'; s.gear = 1; s.conf = 2; s.ldg = 1; s.n1 = 0.55; const AIM = 0.4, thr = rwyFt(o.rwy === '10' ? 0 : 4), aimFt = rwyFt(o.rwy === '10' ? AIM : 4 - AIM), tan3 = Math.tan(3 * D2R); s.ft = aimFt + (AIM - s.u) * tan3 / FTK; P.go = 0;
    const put = () => { s.tas = tasOf(s.kt, rho(o, s.ft)); s.gs = Math.max(0, s.tas - o.wind); };
    for (; n < 9000; n++) {
      put(); const g = rwyFt(o.rwy === '10' ? s.u : 4 - s.u), fl = s.u > -0.02 ? g : floorFt(s.x, s.z), v = s.gs * KT;
      if (s.ph === 'app') { s.vs = -v * tan3 / FTM * 60; s.pitch = 3.2; const h = s.ft - g; if (P.k1 === undefined && h < 1000) P.k1 = s.t; if (P.thr === undefined && s.u >= 0) P.thr = s.t; if (s.u > -0.5 && h < Math.max(30, (-s.vs + sl * v * 196.85) / 60 * 3)) { s.ph = 'flare'; P.flare = s.t; s.vs0 = s.vs; } }
      else if (s.ph === 'flare') { const q = clampN((s.t - P.flare) / 5.2, 0, 1); s.vs = mixN(s.vs0, -170 + sl * v * 196.85, Math.min(1, q * 1.35)); s.pitch = mixN(3.2, 5.6, q); s.n1 = mixN(0.55, 0.3, q); s.kt = Math.max(VA - 6, s.kt - 1.1 * HK); if (P.thr === undefined && s.u >= 0) P.thr = s.t; if (s.ft <= g + 0.5) { s.ph = 'roll'; P.td = s.t; s.uTd = s.u; s.vs = 0; s.gsTd = s.gs; } }
      if (s.ph === 'roll') {
        s.ft = g; const td = s.t - P.td; s.pitch = Math.max(0, 5.6 - td * 1.5); s.sp = clampN(td / 0.8, 0, 1); s.rev = td > 2.5 ? (s.kt > 60 ? 1 : Math.max(0, s.rev - HK / 2)) : 0; s.n1 = 0.3 + 0.35 * s.rev; s.br = td > 2.2 ? 1 : 0;
        const q = 0.5 * 1.225 * (s.kt * KT) ** 2, D = q * WING * (CDG + 0.05 * s.sp + 0.03), R = 0.16 * thrust(o, s.ft, s.kt) * 2 * s.rev, tgt = 2.0, B = s.br * clampN(tgt * m - D - R - m * G0 * sl, 0, 0.36 * m * G0), a = -(D + R + B + m * G0 * (MU + sl)) / m; s.E += B * v * HK; const va = v + a * HK; s.R = B; s.T = -R; s.kt = Math.max(0, (Math.max(0, va) / KT + o.wind) / Math.sqrt(1.225 / rho(o, s.ft))); if (va < 0.3) { s.kt = 0; stop = true; }
      } else s.ft += s.vs / 60 * HK;
      s.ft = Math.max(s.ft, fl); s.u += v * HK / 1000; s.D = s.u; s.x += s.d.x * v * HK / 1000; s.z += s.d.z * v * HK / 1000; if (n >= nx || stop) { L.push(row(s)); nx = n + DT / HK; } s.t += HK; if (stop) { P.stop = s.t; s.gs = 0; L[L.length - 1].gs = 0; break; }
    }
    const F = { o, S: L, P, end: s.t, V1, VR, V2, VA, uTd: s.uTd, gsTd: s.gsTd, uStop: s.u, E: s.E, thr }; return F;
  }
  s = base0(o, 0.05, 0); s.ph = 'roll'; s.ft = rwyFt(o.rwy === '10' ? 0.05 : 3.95); s.kt = Math.max(0, o.wind) / Math.sqrt(1.225 / rho(o, s.ft)); P.go = 0; let gam = 0, tgt = V2 + 10, vlo = 0;
  for (; n < 16000; n++) {
    const r = rho(o, s.ft), f = Math.sqrt(1.225 / r); if (s.ph === 'roll' || s.ph === 'stop') { s.gs = Math.max(0, s.kt * f - o.wind); }
    s.tas = s.kt * f; const v = s.gs * KT, eng = s.eng;
    if (s.ph === 'roll' || s.ph === 'stop') {
      const st = s.ph === 'stop', q = 0.5 * 1.225 * (s.kt * KT) ** 2, spool = clampN(0.4 + s.t / 5, 0, 1); s.ft = rwyFt(o.rwy === '10' ? s.u : 4 - s.u);
      if (P.v1 === undefined && s.kt >= V1) { P.v1 = s.t; if (o.cs !== 'go') { s.eng = 1; P.fail = s.t; } if (o.cs === 'stop') { s.ph = 'stop'; } }
      const ts = st ? s.t - P.v1 : 0, idle = st && ts > 1; s.sp = st ? clampN((ts - 1.5) / 0.8, 0, 1) : 0; s.br = st && ts > 1.2 ? 1 : 0; s.rev = st && ts > 3 ? (s.kt > 60 ? 1 : Math.max(0, s.rev - HK / 2)) : 0; s.n1 = idle ? 0.3 + 0.35 * s.rev : 0.95 * spool;
      const T = idle ? -0.16 * thrust(o, s.ft, s.kt) * s.rev : eng * thrust(o, s.ft, s.kt) * spool, D = q * WING * (CDG + 0.08 * s.sp + (eng < 2 ? 0.0075 : 0)), lift = Math.min(0.9 * m * G0, q * WING * 0.45 * (1 - s.sp)), B = s.br * 0.33 * (m * G0 - lift), F_ = T - D - MU * (m * G0 - lift) - B - m * G0 * sl; s.E += B * v * HK; s.T = T; s.R = D + MU * (m * G0 - lift) + B;
      const va = Math.max(0, v + F_ / m * HK); s.kt = (va / KT + o.wind) / f; if (st && va < 0.3) { P.stop = s.t; stop = true; s.gs = 0; }
      if (!st && P.vr === undefined && s.kt >= VR) P.vr = s.t; if (P.vr !== undefined && !st) { s.pitch = Math.min(11.5, (s.t - P.vr) * 3); if (s.pitch >= 9 && s.kt >= V2 - 5) { s.ph = 'air'; P.lift = s.t; gam = sl; s.uLo = s.u; vlo = s.gs; tgt = eng < 2 ? V2 + 1 : V2 + 10; } }
    } else {
      const aal = s.ft - rwyFt(o.rwy === '10' ? s.uLo : 4 - s.uLo), T = eng * thrust(o, s.ft, s.kt), nn = 1 / Math.cos(s.bank * D2R), D = drag(w, s.kt, s.conf, s.gear, eng < 2, nn) * (1 - 0.16 * (1 - sstep(0, 110, aal))), ex = (T - D) / m; s.T = T; s.R = D; s.n1 = 0.95;
      if (o.turn && aal > 1200 && eng > 1) tgt = 210; else if (eng > 1 && aal > 1500) tgt = Math.min(250, tgt + HK * 2); if (P.gear === undefined && s.t > P.lift + 3) P.gear = s.t; if (P.gear !== undefined) s.gear = Math.max(0, 1 - (s.t - P.gear) / 9); if (eng > 1 && aal > 1500 && s.kt > V2 + 25) s.conf = Math.max(o.turn ? 1 : 0, s.conf - HK / 8);
      const need = clampN((tgt - s.kt) * 0.25, -1, 2.5) * KT * f, dv = need > 0 ? Math.min(need, Math.max(0, ex) * 0.4) : need, g = clampN((ex - dv) / G0, -0.02, 0.26); gam += clampN(g - gam, -0.05 * HK * 1.2, 0.05 * HK * 1.2); const vt = s.tas * KT; s.kt += dv / KT / f * HK; s.vs = vt * gam / FTM * 60; s.ft += s.vs / 60 * HK;
      const bt = o.turn && aal > 1700 && s.turned < 360 ? 25 : 0; s.bank += clampN(bt - s.bank, -5 * HK, 5 * HK); if (bt && P.turn === undefined) { P.turn = s.t; s.xt = s.x; s.zt = s.z; } const dh = G0 * Math.tan(s.bank * D2R) / vt / D2R * HK; s.trk = w360(s.trk + dh); s.turned += dh; if (o.turn && s.turned >= 360 - 5 && P.round === undefined) P.round = s.t; s.d = dirT(s.trk);
      if (s.u < RWY.km) s.ft = Math.max(s.ft, rwyFt(o.rwy === '10' ? s.u : 4 - s.u)); s.gs = s.tas * Math.cos(gam) - o.wind * (o.turn ? 0 : 1); s.pitch += clampN(gam / D2R + (eng < 2 ? 8 : s.conf > 1 ? 7 : s.conf > 0.3 ? 5 : 3.5) - s.pitch, -3 * HK, 3 * HK);
      if (P.h35 === undefined && aal >= 35) { P.h35 = s.t; s.u35 = s.u; } if (P.h400 === undefined && aal >= 400) P.h400 = s.t; if (P.h1500 === undefined && aal >= 1500) P.h1500 = s.t;
      const lim = o.turn ? (P.round !== undefined && s.t > P.round + 8) || s.t > 420 : eng < 2 ? aal > 1200 || s.t > P.lift + 170 : aal > 5000 || s.t > P.lift + 150; if (lim) stop = true; if (P.over === undefined && s.u > RWY.km) P.over = s.t;
      if (n % 20 === 0 && s.ft < floorFt(s.x, s.z) - 2 && s.t > P.lift + 1) { P.hit = s.t; stop = true; }
    }
    const vv = s.gs * KT; s.u += vv * HK / 1000 * (o.turn && s.turned > 1 ? 0 : 1); s.D += vv * HK / 1000; s.x += s.d.x * vv * HK / 1000; s.z += s.d.z * vv * HK / 1000; if (s.ph !== 'air' && s.u > RWY.km + 0.15) { P.hit = s.t; stop = true; }
    if (n >= nx || stop) { L.push(row(s)); nx = n + DT / HK; } s.t += HK; if (stop) break;
  }
  return { o, S: L, P, end: s.t, V1, VR, V2, uLo: s.uLo, u35: s.u35, gsLo: vlo, uStop: P.stop === undefined ? undefined : s.u, E: s.E };
}
function at(F, t) { const S = F.S, i = clampN(t / DT, 0, S.length - 1), k = Math.min(S.length - 2, Math.floor(i)), a = S[Math.max(0, k)], b = S[Math.max(0, k) + 1] || a, u = clampN(i - k, 0, 1), r = {}; for (const q in a) r[q] = typeof a[q] === 'number' ? (q === 'trk' ? w360(a.trk + w180(b.trk - a.trk) * u) : mixN(a[q], b[q], u)) : a[q]; r.eng = a.eng; r.t = t; return r; }

/* ---------- Schnelle Strecken für die Grenzen (gleiche Kräfte, nur am Boden) ---------- */
// pa Druckhöhe ft, sl Neigung (+ bergauf), Wind schon mit 50/150 % gerechnet
function groundRun(c, eng2) {   // Strecke bis 35 ft in m; eng2: Ausfall bei V1
  const m = c.w * 1000, f = Math.sqrt(1.225 / rhoAt(c.pa, c.oat)); let v = Math.max(0, 0), x = 0, t = 0, ev = null; const V1 = v1(c.w), VR = vr(c.w), V2 = v2(c.w), h = 0.1; let tr = -1;
  for (let i = 0; i < 4000; i++) { const cas = (v / KT + c.wind) / f, q = 0.5 * 1.225 * (cas * KT) ** 2, e = eng2 && cas >= V1 ? 1 : 2, lift = Math.min(0.9 * m * G0, q * WING * 0.45), F = e * thrustAt(c.pa, c.oat, cas) * clampN(0.4 + t / 5, 0, 1) - q * WING * (CDG + (e < 2 ? 0.0075 : 0)) - MU * (m * G0 - lift) - m * G0 * c.sl; if (cas >= V1 && !ev) ev = { x, v, cas, t }; if (cas >= VR && tr < 0) tr = t; if (tr >= 0 && t - tr > 3.2 && cas > V2 - 5) { const g = Math.max(0.004, (e * thrustAt(c.pa, c.oat, V2) - drag(c.w, V2, 2, 1, e < 2, 1)) / (m * G0)), a = 35 * FTM / g; return { x35: x + Math.sqrt(2 * 35 * FTM * v * v / (G0 * 0.12)) * 0.6 + a * 0.55, xlo: x, vlo: v / KT, ev }; } v += F / m * h; if (v <= 0 && i > 60) return { x35: 1e5, xlo: 1e5, vlo: 0, ev }; v = Math.max(0, v); x += v * h; t += h; }
  return { x35: 1e5, xlo: 1e5, vlo: 0, ev };
}
function stopRun(c, ev) { if (!ev) return { x: 1e5, E: 0 }; const m = c.w * 1000, f = Math.sqrt(1.225 / rhoAt(c.pa, c.oat)); let v = ev.v, x = ev.x + ev.v * 2.0, E = 0; for (let i = 0; i < 3000 && v > 0; i++) { const cas = (v / KT + c.wind) / f, q = 0.5 * 1.225 * (cas * KT) ** 2, B = 0.33 * m * G0, a = -(B + q * WING * 0.155 + m * G0 * (MU + c.sl)) / m; E += B * v * 0.1; v += a * 0.1; x += Math.max(0, v) * 0.1; } return { x, E }; }
const windR = k => (k > 0 ? 0.5 * k : 1.5 * k);
const caseOf = o => ({ w: o.w, oat: o.oat, pa: o.air === 'sea' ? 0 : o.pa === undefined ? ELEV : o.pa, sl: o.sl === undefined ? (o.rwy === '10' ? SLOPE : -SLOPE) : o.sl, wind: windR(o.wind || 0), len: o.len || 4000 });
function strecken(o) { const c = caseOf(o), a = groundRun(c, false), b = groundRun(c, true), s = stopRun(c, a.ev); return { lo: a.xlo, aeo: a.x35 * 1.15, eo: b.x35, stop: s.x, need: Math.max(a.x35 * 1.15, b.x35, s.x), E: s.E, gsLo: a.vlo, seg2: 100 * segment2(o) }; }
const segment2 = o => { const c = caseOf(o), pa = c.pa + 400; return (thrustAt(pa, c.oat - 0.8, v2(c.w)) - drag(c.w, v2(c.w), 2, 0, true, 1)) / (c.w * 1000 * G0); };
const LIMK = {};
function limits(o) {
  const key = [o.oat, o.wind, o.rwy, o.air, o.pa, o.sl, o.len].join(); if (LIMK[key]) return LIMK[key];
  const bs = f => { let a = 45, b = MTOM; if (f(b)) return b; if (!f(a)) return a; for (let i = 0; i < 11; i++) { const m = (a + b) / 2; f(m) ? a = m : b = m; } return a; }, oo = w => Object.assign({}, o, { w }), len = caseOf(o).len;
  const L = { field: bs(w => strecken(oo(w)).need <= len), climb: bs(w => segment2(oo(w)) >= 0.024), tyre: bs(w => strecken(oo(w)).gsLo + 0 <= TYRE), brake: bs(w => strecken(oo(w)).E / 8 <= BRK), struct: MTOM }; L.max = Math.min(L.field, L.climb, L.tyre, L.brake, L.struct); L.by = L.max > MTOM - 0.01 ? 'struct' : ['climb', 'field', 'tyre', 'brake'].find(k => L[k] === L.max); return LIMK[key] = L;
}
// Landestrecke (unfaktorisiert) ab der Schwelle, m
const landRun = o => { const F = fly(Object.assign({}, BASE, o, { cs: 'land' })); return { td: F.uTd * 1000, stop: F.uStop * 1000, gs: F.gsTd, vs: -at(F, 20).vs }; };

/* ---------- Ziele und Nutzlast ---------- */
const DEST = [['VVI', 'Santa Cruz', -17.6448, -63.1354], ['LIM', 'Lima', -12.0219, -77.1143], ['BOG', 'Bogotá', 4.7016, -74.1469], ['GRU', 'São Paulo', -23.4356, -46.4731], ['MIA', 'Miami', 25.7932, -80.2906]];
const gcNM = (a, b, c, d) => { const r = D2R, k = Math.sin(a * r) * Math.sin(c * r) + Math.cos(a * r) * Math.cos(c * r) * Math.cos((d - b) * r); return Math.acos(clampN(k, -1, 1)) / r * 60; };
const LPBP = [-16.5103, -68.1894], VVIP = [-17.6448, -63.1354];
const fuelFor = nm => 0.9 + nm * 0.0058 + 2.6;                                             // t: Start und Steigen, Reise, Reserve
function payload(o, dest, from) { const d = DEST.find(x => x[0] === dest), p = from || LPBP, nm = gcNM(p[0], p[1], d[2], d[3]), fuel = fuelFor(nm), l = limits(o), free = l.max - OEW - fuel, cap = Math.min(SEATS * PAXT, MLM - 2.6 - OEW), pay = clampN(free, 0, cap); return { nm, fuel, tow: OEW + fuel + pay, max: l.max, by: l.by, pay, pax: Math.min(SEATS, Math.floor(pay / PAXT + 1e-6)), full: free >= cap }; }

/* ---------- Flughäfen im Vergleich: Höhe, Pistenlänge (OurAirports), warmer Tag als Lehrwert ---------- */
const PORTS = [['DCY', 'Daocheng', 14472, 4200, 12], ['LPB', 'La Paz', 13325, 4000, 15], ['CUZ', 'Cusco', 10860, 3397, 20], ['BOG', 'Bogotá', 8361, 3800, 20], ['ADD', 'Addis Ababa', 7630, 3800, 25], ['MEX', 'Mexico City', 7316, 3952, 27], ['JNB', 'Johannesburg', 5558, 4418, 28], ['DEN', 'Denver', 5431, 4877, 34], ['MAD', 'Madrid', 1998, 4349, 38], ['PHX', 'Phoenix', 1135, 3502, 46], ['LIM', 'Lima', 113, 3507, 27]].map(p => ({ id: p[0], n: p[1], ft: p[2], len: p[3], warm: p[4], isa: isaT(p[2]) }));
const portOat = (p, d) => (d === 'isa' ? p.isa : d === 'cold' ? p.warm - 15 : p.warm);
const portCase = (p, d, w) => ({ w, oat: portOat(p, d), pa: p.ft, sl: 0, len: p.len, wind: 0 });

/* ---------- Kabine: Flug Santa Cruz → La Paz (in) oder zurück (out). Zeit in Minuten ---------- */
const VVIFT = 1224, CRZ = 31000, CABC = 7000;
const CPROF = { in: { ac: [[0, VVIFT], [3, 5000], [10, 20000], [18, CRZ], [36, CRZ], [47, 20000], [55, 15800], [59, ELEV], [62, ELEV]], cab: [[0, VVIFT], [18, CABC], [36, CABC], [57, ELEV + 100], [59, ELEV], [62, ELEV]] }, out: { ac: [[0, ELEV], [2, ELEV], [6, 18000], [16, CRZ], [36, CRZ], [48, 14000], [57, 3000], [60, VVIFT], [62, VVIFT]], cab: [[0, ELEV], [2, ELEV - 50], [16, CABC], [36, CABC], [59, VVIFT - 50], [60, VVIFT], [62, VVIFT]] } };
const lin = (L, t) => { for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const a = L[i - 1], b = L[i], u = clampN((t - a[0]) / (b[0] - a[0]), 0, 1); return mixN(a[1], b[1], u); } return L[L.length - 1][1]; };
const smo = (L, t) => (lin(L, t - 0.8) + lin(L, t) + lin(L, t + 0.8)) / 3;
const cabAt = (dir, t) => { const P = CPROF[dir], ac = smo(P.ac, t), cab = Math.min(smo(P.cab, t), ac + 60); return { ac, cab, acr: (smo(P.ac, t + 0.5) - smo(P.ac, t - 0.5)), cbr: (smo(P.cab, t + 0.5) - smo(P.cab, t - 0.5)), dp: (isaP(cab) - isaP(ac)) / 6894.76 }; };
/* ---------- Fragen: [Thema, Frage, Antworten (die erste stimmt), Begründung] ---------- */
const QTYPES = ['air', 'run', 'climb', 'load', 'cabin', 'num'];
const QBANK = [
  ['air', 'Pressure altitude stays the same and the air gets warmer. What happens to density altitude?', ['It rises', 'It falls', 'It stays the same', 'It becomes equal to pressure altitude'], 'Warm air is thinner. The aircraft performs as if it stood higher up.'],
  ['air', 'You approach a high airport at the usual indicated airspeed. What is different from sea level?', ['True airspeed and ground speed are higher', 'Indicated airspeed at the stall is higher', 'True airspeed is lower', 'Nothing is different'], 'The wing needs the same indicated airspeed. In thin air that means more true airspeed.'],
  ['air', 'Why does a turbofan give less thrust at a high airport?', ['Less air mass flows through the engine', 'The fuel burns colder', 'The fan turns the wrong way', 'Gravity is stronger'], 'Thrust depends on the mass of air that is accelerated. Thin air has less mass per cubic metre.'],
  ['air', 'Above which temperature does a flat-rated engine lose take-off thrust?', ['Above its flat-rating temperature, often near ISA + 15 °C', 'Above 0 °C in all cases', 'Only above 50 °C', 'Never'], 'Up to that point the thrust stays flat. Above it the turbine temperature sets the limit.'],
  ['air', 'Which combination gives the longest take-off run?', ['High airport, hot day, tailwind, uphill', 'High airport, cold day, headwind, downhill', 'Low airport, hot day, headwind, downhill', 'Low airport, cold day, tailwind, uphill'], 'Thin air, warm air, tailwind and an upward slope all make the run longer.'],
  ['run', 'Which limit has to do with ground speed and not with indicated airspeed?', ['Tyre speed limit', 'V2', 'Flap limit speed', 'Stall speed'], 'Tyres feel the speed over the ground. High airports and tailwind raise it at the same indicated airspeed.'],
  ['run', 'An aircraft rejects at the same V1 at sea level and in La Paz. Where do the brakes get hotter?', ['In La Paz, because the ground speed is higher', 'At sea level, because the air is thicker', 'The same in both places', 'In La Paz, because the aircraft is heavier'], 'Brake energy grows with the square of the ground speed. Thin air also gives less drag.'],
  ['run', 'A runway slopes upward in the take-off direction. What is the effect?', ['Longer run to lift-off', 'Shorter run to lift-off', 'Lower V2', 'Higher tyre speed limit'], 'Part of the thrust has to lift the aircraft uphill.'],
  ['run', 'Tailwind counts with 150 % in take-off calculations. What about headwind?', ['50 %', '100 %', '150 %', '0 %'], 'At most half of the headwind may be used and at least one and a half times the tailwind.'],
  ['run', 'The tyre speed limit decides the take-off mass. What helps, if the performance data allow it?', ['More flap and so a lower lift-off speed', 'A tailwind', 'A higher mass', 'A later rotation'], 'More flap lowers the lift-off speed. The price is a poorer climb gradient.'],
  ['climb', 'Two engines, second segment. Which gross gradient is the minimum on one engine?', ['2.4 %', '1.2 %', '3.3 %', '0.8 %'], 'Twins need 2.4 %, three engines 2.7 %, four engines 3.0 %.'],
  ['climb', 'A long runway does not help any more. Which limit is probably reached at a high airport?', ['Climb limit', 'Crosswind limit', 'Noise limit', 'Minimum fuel'], 'The climb limit does not depend on the runway length. It depends on pressure altitude and temperature, and thin air hits it hard.'],
  ['climb', 'Same indicated airspeed, same bank. How does the turn radius at a high airport compare with sea level?', ['Larger, because true airspeed is higher', 'Smaller, because the air is thin', 'The same', 'Larger, because gravity is weaker'], 'The radius grows with the square of the true airspeed.'],
  ['climb', 'WAT stands for the limit of', ['weight, altitude and temperature', 'wind, altitude and tyres', 'weight, angle and thrust', 'wing area and temperature'], 'The WAT limit makes sure that the climb requirements are met for the pressure altitude and temperature.'],
  ['climb', 'Take-off mass is limited by climb. Which step may raise it?', ['Take off in the cool morning', 'Use a longer runway', 'Wait for more headwind', 'Pump the tyres'], 'Colder air is denser and gives more thrust. Runway length and wind do not change the climb limit.'],
  ['load', 'The allowed take-off mass at a high airport is far below the structural maximum. What gives way first in practice?', ['Payload or fuel', 'The empty mass', 'The reserve fuel', 'The crew'], 'The empty mass is fixed and the reserve is required. Payload or trip length has to shrink.'],
  ['load', 'Why do some airlines fly from a high airport with an intermediate stop at a low airport?', ['They take off light and refuel low', 'The crew needs a rest', 'To fly with less drag', 'To save landing fees'], 'With little fuel the aircraft can carry more passengers out. The long leg starts from the low airport.'],
  ['load', 'Which take-off mass counts when several limits apply?', ['The lowest one', 'The mean of all', 'The structural one', 'The highest one'], 'Field length, climb, tyres, brakes, obstacles and structure each give a mass. The lowest decides.'],
  ['load', 'Departures from hot and high airports are often planned at night or early in the morning. Why?', ['The air is colder and denser', 'The runway is longer', 'The wind is always calm', 'The fuel is lighter'], 'Colder air gives more thrust and lower true airspeed, so more payload can be carried.'],
  ['cabin', 'Aircraft lands at an airport at 13,325 ft. What must the cabin altitude do in the descent?', ['Rise to the airport altitude', 'Stay at 8,000 ft until touchdown', 'Fall to sea level', 'Follow the outside pressure all the time'], 'The cabin must be unpressurised for the doors to open. So the cabin climbs while the aircraft descends.'],
  ['cabin', 'At which cabin altitude does the warning normally sound?', ['About 10,000 ft', 'About 5,000 ft', 'About 25,000 ft', 'About 18,000 ft'], 'Airports above this altitude need a special mode or a modification, so that the warning does not sound on every landing.'],
  ['cabin', 'From which cabin altitude does the flight crew need oxygen all the time?', ['Above 13,000 ft', 'Above 8,000 ft', 'Above 25,000 ft', 'Above 5,000 ft'], 'Above 10,000 ft for more than 30 minutes, above 13,000 ft from the start.'],
  ['cabin', 'What can happen when an engine is started at a very high airport?', ['It turns up slower and may start hotter', 'It starts without fuel', 'It needs no ignition', 'It cannot be cooled any more'], 'The starter gets less air pressure and the core gets less air. Crews watch the exhaust gas temperature closely.'],
  ['cabin', 'An airport lies above the highest take-off altitude in the flight manual. May you operate there?', ['No, the limit in the flight manual binds', 'Yes, with half the payload', 'Yes, in cold weather', 'Yes, with a longer runway'], 'The aircraft needs a certification for that altitude.'],
];
function shuffleQ(R, type, q, a, why) { const i = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [i[k], i[j]] = [i[j], i[k]]; } return { type, q, a: i.map(k => a[k]), c: i.indexOf(0), why }; }
function numQ(R) {
  const pick = L => L[Math.floor(R() * L.length)], k = Math.floor(R() * 5), uniq = (v, L, f) => { const o = [f(v)]; for (const x of [...L, v * 3, v * 4, v * 5]) { const q = f(x); if (!o.includes(q)) o.push(q); if (o.length === 4) break; } return o; };
  if (k === 0) { const pa = pick([5000, 6000, 8000, 10000, 13000]), d = pick([10, 15, 20, 25]), v = pa + 120 * d, i = 15 - 2 * pa / 1000, f = x => F0(x) + ' ft'; return shuffleQ(R, 'num', `Pressure altitude ${F0(pa)} ft, outside temperature ${String(i + d).replace('-', '−')} °C. What is the density altitude, roughly?`, uniq(v, [pa - 120 * d, pa, pa + 60 * d], f), `ISA temperature is ${String(i).replace('-', '−')} °C, so it is ${d} °C warmer. ${F0(pa)} + 120 × ${d} = ${F0(v)} ft.`); }
  if (k === 1) { const h = pick([5000, 8000, 10000, 13000]), v = pick([120, 130, 140, 150]), t = v * (1 + 0.02 * h / 1000), f = x => Math.round(x) + ' kt'; return shuffleQ(R, 'num', `Indicated airspeed ${v} kt at a density altitude of ${F0(h)} ft. Which true airspeed does the 2 % rule give?`, uniq(t, [v, v * (1 - 0.02 * h / 1000), v * (1 + 0.04 * h / 1000)], f), `2 % for every 1,000 ft: ${v} × ${(1 + 0.02 * h / 1000).toFixed(2)} = ${f(t)}.`); }
  if (k === 2) { const a = pick([120, 130, 140]), b = a + pick([20, 25, 30, 35]), e = (b / a) ** 2, f = x => Math.round((x - 1) * 100) + ' %'; return shuffleQ(R, 'num', `Lift-off at ${a} kt ground speed at sea level and at ${b} kt in the mountains, same mass. How much more energy must the brakes absorb from that speed?`, uniq(e, [b / a, 1 + (b / a - 1) * 3.3, 1 + (b / a - 1) / 2], f), `Energy grows with the square of the speed: (${b} ÷ ${a})² = ${e.toFixed(2)}.`); }
  if (k === 3) { const m = pick([64, 66, 68, 70]), e = 50, fu = pick([6, 7, 8, 9]), v = m - e - fu, f = x => x + ' t'; return shuffleQ(R, 'num', `Allowed take-off mass ${m} t, dry operating mass ${e} t, take-off fuel ${fu} t. Which payload is possible?`, uniq(v, [m - e, v + 3, v + fu + 3, v - 1], f), `${m} − ${e} − ${fu} = ${v} t.`); }
  const L = pick([3000, 3500, 4000]), s = pick([1, 1.5, 2]), h = L * s / 100, f = x => F0(x) + ' m'; return shuffleQ(R, 'num', `A runway is ${F0(L)} m long and slopes ${s} %. How much higher is one end?`, uniq(h, [h * 2, h / 2, h * 10], f), `${s} % of ${F0(L)} m is ${F0(h)} m.`);
}
function makeQuestion(R, type, last) { for (let i = 0; i < 30; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)]; let q; if (ty === 'num') q = numQ(R); else { const L = QBANK.filter(x => x[0] === ty), b = L[Math.floor(R() * L.length)]; q = shuffleQ(R, ty, b[1], b[2], b[3]); } if (q.q !== last || i === 29) return q; } }
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTM, FTK, KT, TER, FAR, RWY, ELEV, SLOPE, BASE, DT, OEW, MTOM, TYRE, BRK, SEATS, DEST, PORTS, VVIP, groundFt, groundM, floorFt, along, aside, isaP, isaT, rhoAt, rho, tasOf, densAlt, v1, v2, vr, vapp, thrustAt, grad, turnR, fly, at, strecken, segment2, limits, landRun, payload, portCase, portOat, cabAt, rng, w180, QBANK, QTYPES, makeQuestion };
