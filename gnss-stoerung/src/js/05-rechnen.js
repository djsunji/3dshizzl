// Rechnungen (auch mit node prüfbar: node gnss-stoerung/src/pruefen.js): Signalstärke und Reichweite eines Störsenders, Sichtlinie über echtem
// Gelände, und ein Flug, bei dem GPS, IRS, DME und FMS je eine eigene Position haben. Der Autopilot folgt der FMS-Position, nicht der Wirklichkeit.
// x nach Osten, z nach Süden (m) ab 35,2° N 32,6° E. Höhen h in ft, Zeiten in s.
const FT = 0.3048, NM = 1852, KT = 0.514444, RD = Math.PI / 180, G0 = 9.80665, REFF = 6371000 * 4 / 3;
const lim_ = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => ((a % 360) + 360) % 360, dAng = (a, b) => { const d = wrap(b - a); return d > 180 ? d - 360 : d; };
const geo = (lat, lon) => ({ x: (lon - 32.6) * 90964.57, z: (35.2 - lat) * 110950 }), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), brg = (a, b) => wrap(Math.atan2(b.z - a.z, b.x - a.x) / RD + 90);

/* ---------- Gelände ---------- */
function decodeH(q) {
  const s = typeof atob === 'function' ? atob(q.d) : Buffer.from(q.d, 'base64').toString('latin1'), H = new Float32Array(q.nx * q.nz); let v = 0, i = 0, n = 0; const s8 = c => c > 127 ? c - 256 : c;
  while (i < s.length) { const c = s.charCodeAt(i++); if (c === 128) { let w = s.charCodeAt(i) | s.charCodeAt(i + 1) << 8; if (w > 32767) w -= 65536; i += 2; v += w; } else v += s8(c); H[n++] = v > 0 ? v * q.q : v * q.q * 8; }
  return H;
}
// Flughafen Larnaca: Schwelle der Piste 22 und Pistenende (Koordinaten: OurAirports), Fläche eben auf 3 m
const T22 = geo(34.883202, 33.635498), E22 = geo(34.864185, 33.612255), RWYH = brg(T22, E22), RWYL = dist(T22, E22);
const alongRwy = (x, z) => { const a = (RWYH - 90) * RD, dx = x - T22.x, dz = z - T22.z; return { a: dx * Math.cos(a) + dz * Math.sin(a), r: -dx * Math.sin(a) + dz * Math.cos(a) }; };
const HF = {};
for (const k of ['gross', 'nah']) { const q = HOEHEN[k], H = decodeH(q); if (k === 'nah') for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { const p = alongRwy(q.x0 + i * q.st, q.z0 + j * q.st), u = Math.max(-350 - p.a, p.a - RWYL - 350, -330 - p.r, p.r - 780); if (u < 0) H[j * q.nx + i] = 3; else if (u < 600 && H[j * q.nx + i] > 3) H[j * q.nx + i] = 3 + (H[j * q.nx + i] - 3) * u / 600; }
  HF[k] = { q, H, at(x, z) { const u = lim_((x - q.x0) / q.st, 0, q.nx - 1.001), v = lim_((z - q.z0) / q.st, 0, q.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * q.nx + i; return (H[o] * (1 - a) + H[o + 1] * a) * (1 - c) + (H[o + q.nx] * (1 - a) + H[o + q.nx + 1] * a) * c; } }; }
const inNah = (x, z) => { const q = HOEHEN.nah; return x > q.x0 && x < q.x0 + (q.nx - 1) * q.st && z > q.z0 && z < q.z0 + (q.nz - 1) * q.st; };
const hgt = (x, z) => Math.max(0, (inNah(x, z) ? HF.nah : HF.gross).at(x, z));      // m über Meer

/* ---------- Funk: Empfang, Störer, Reichweite ---------- */
// Satellitensignal am Boden −158,5 dBW (GPS SPS PS, L1 C/A). Störer: Freiraumdämpfung bei 1575,42 MHz, 10 dB Abschattung durch den Rumpf (Lehrwert)
const SAT_DBW = -158.5, N0 = -203.98 + 2, FUS = 10, BW = 10 * Math.log10(2.046e6), CN_LOSS = 28, CN_REACQ = 34;
const db = v => 10 * Math.log10(v), un = v => Math.pow(10, v / 10);
const fspl = d => 32.45 + 20 * Math.log10(1575.42) + 20 * Math.log10(Math.max(1, d) / 1000);
const jamAt = (w, d) => db(w) - fspl(d) - FUS;                               // Störleistung am Empfänger (dBW)
const cn0 = (w, d) => SAT_DBW - db(un(N0) + (w > 0 ? un(jamAt(w, d) - BW) : 0));   // Signal zu Rauschen (dB-Hz)
const jamRange = w => { let a = 1, b = 5e6; for (let i = 0; i < 60; i++) { const m = Math.sqrt(a * b); if (cn0(w, m) < CN_LOSS) a = m; else b = m; } return a; };
const horizon = (h1, h2) => Math.sqrt(2 * REFF * Math.max(0, h1)) + Math.sqrt(2 * REFF * Math.max(0, h2));     // m, Höhen in m
// Sichtlinie zwischen zwei Punkten (Höhen in m) über Erdkrümmung und Gelände
function los(a, ha, b, hb) {
  const D = dist(a, b); if (D > horizon(ha, hb)) return false; const n = Math.max(4, Math.ceil(D / 1500));
  for (let i = 1; i < n; i++) { const u = i / n, d = u * D; if (hgt(a.x + (b.x - a.x) * u, a.z + (b.z - a.z) * u) + d * (D - d) / (2 * REFF) > ha + (hb - ha) * u) return false; }
  return true;
}
// Kleinste Höhe (m), aus der man den Sender sieht: Strahlen in alle Richtungen, für den Shader
function reachGrid(tx, n) {
  n = n || 128; const q = HOEHEN.gross, W = (q.nx - 1) * q.st, Hh = (q.nz - 1) * q.st, NA = 540, ST = 2000, NR = 420, R = new Float32Array(NA * NR);
  for (let a = 0; a < NA; a++) { const c = Math.cos(a / NA * 2 * Math.PI), s = Math.sin(a / NA * 2 * Math.PI); let m = -1e9; for (let r = 0; r < NR; r++) { const d = (r + 1) * ST, x = tx.x + c * d, z = tx.z + s * d, g = hgt(x, z), cu = d * d / (2 * REFF); R[a * NR + r] = Math.max(g, tx.h + Math.max(m, -Math.sqrt(2 * tx.h / REFF)) * d + cu); m = Math.max(m, (g - cu - tx.h) / d); } }
  const nz = Math.round(n * Hh / W), out = new Float32Array(n * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < n; i++) { const x = q.x0 + W * (i + 0.5) / n, z = q.z0 + Hh * (j + 0.5) / nz, d = Math.hypot(x - tx.x, z - tx.z), a = ((Math.atan2(z - tx.z, x - tx.x) / 2 / Math.PI + 1) % 1) * NA; const r = lim_(d / ST - 1, 0, NR - 1); const a0 = Math.floor(a) % NA, r0 = Math.floor(r); out[j * n + i] = d < ST ? 0 : R[a0 * NR + r0]; }
  return { n, nz, d: out };
}
const TXS = {
  ship: { n: 'Transmitter on a ship', x: 120000, z: 130000, h: 20, w: 2000 }, near: { n: 'Transmitter on a boat', x: 104000, z: 50000, h: 15, w: 60 },
  van: { n: 'Jammer in a van', x: E22.x + 900, z: E22.z - 1100, h: 5, w: 0.02 },
};
/* ---------- Funkfeuer (OurAirports) und Orte ---------- */
const DMES = [['PHA', 34.7117, 32.5067, 16], ['LCA', 34.8733, 33.6267, 6], ['MUT', 36.8642, 33.2932, 1765], ['AYT', 36.9222, 30.7955, 51], ['KAD', 33.8056, 35.4847, 27], ['RDS', 36.3411, 28.0825, 473]].map(d => Object.assign({ n: d[0], h: d[3] + 10 }, geo(d[1], d[2]))), DME = {}; DMES.forEach(d => { DME[d.n] = d; });
const BEY = Object.assign({ n: 'Beirut airport', h: 87 }, geo(33.8209, 35.4884));
// DME/DME: zwei Stationen in Sicht und unter 160 NM, Schnittwinkel 30° bis 150°
function dmePair(s) { const L = DMES.filter(d => dist(d, s) < 160 * NM && dist(d, s) < horizon(s.h * FT, d.h)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = Math.abs(dAng(brg(s, L[i]), brg(s, L[j]))); if (a > 30 && a < 150) return [L[i], L[j]]; } return null; }

/* ---------- Situationen ---------- */
// sig(C, t): was am Empfänger ankommt, wenn der Sender in Reichweite ist. dir: Flugrichtung, tf: Zeitraffer
const RT_IN = [{ n: 'NOLKA', x: -330000, z: -34000 }, { n: 'RUVEM', x: -150000, z: 14000 }, { n: 'PHA', x: DME.PHA.x, z: DME.PHA.z }, { n: 'LCA', x: DME.LCA.x, z: DME.LCA.z }];
const RT_OUT = RT_IN.slice().reverse();
const CRZ = { h: 35000, V: 232, conf: 0, gear: 0 };
const appStart = d => { const a = (RWYH - 90) * RD; return { x: T22.x - d * Math.cos(a), z: T22.z - d * Math.sin(a), h: 50 + d * Math.tan(3 * RD) / FT }; };
const DRAG = 31;                       // seitliches Ziehen beim langsamen Spoofing (m/s, rund 1 NM je Minute)
const SC = {
  norm: { n: 'Normal flight', s: 'All sources agree', tx: null, tf: 10, view: 'over', rte: RT_IN, x0: -235000, len: 900 },
  jam: { n: 'Jamming', s: 'The signal drowns in noise', tx: 'ship', kind: 'jam', tf: 10, view: 'over', rte: RT_IN, x0: -205000, len: 720 },
  out: { n: 'Leaving the area', s: 'Westbound, the signal returns', tx: 'ship', kind: 'jam', tf: 10, view: 'over', rte: RT_OUT, x0: -152000, len: 600, west: 1 },
  jump: { n: 'Sudden spoofing', s: 'GPS jumps to an airport', tx: 'ship', kind: 'jump', tf: 8, view: 'map', rte: RT_IN, x0: -200000, len: 640 },
  circ: { n: 'Flying in circles', s: 'GPS draws a pattern', tx: 'ship', kind: 'circ', tf: 10, view: 'map', rte: RT_IN, x0: -200000, len: 700 },
  drag: { n: 'Slow spoofing', s: 'GPS pulls you off the route', tx: 'ship', kind: 'drag', tf: 10, view: 'over', rte: RT_IN, x0: -200000, len: 1000 },
  gnd: { n: 'Spoofed at the gate', s: 'IRS aligned with a false position', tx: 'near', kind: 'jump', tf: 10, view: 'map', ground: 1, len: 240 },
  rnp: { n: 'RNP approach, GPS lost', s: 'Larnaca, runway 22', tx: 'near', kind: 'jam', tf: 2, view: 'chase', app: 'rnp', d0: 14500, len: 400 },
  ils: { n: 'ILS approach, GPS spoofed', s: '«Terrain, pull up!» in the approach', tx: 'near', kind: 'jump', tf: 2, view: 'chase', app: 'ils', d0: 14500, len: 400 },
};
const T_START = 10 * 3600 + 42 * 60;    // 10:42 UTC auf der Armbanduhr
const CLK_OFF = 3 * 3600 + 17 * 60;     // falsche GPS-Zeit (Lehrwert)
function newFlight(id, o) {
  const D = SC[id]; o = o || {}; const C = { id, D, o, t: 0, end: '', ok: 0, gpsSel: o.pre ? 0 : 1, clk: o.pre ? 'INT' : 'GPS', terr: o.pre ? 0 : 1, told: 0, lat: 'NAV', done: {}, ev: {}, warn: 0, msg: [], hold: 0, maxErr: 0, maxOff: 0, noGps: 0, tx: D.tx ? Object.assign({}, TXS[D.tx]) : null, irsT: 0, tL: null, dtClk: 0 };
  if (D.ground) Object.assign(C, { x: T22.x - 1330, z: T22.z + 830, h: 13, V: 0, psi: 135, bank: 0, gam: 0, conf: 0, gear: 1 });
  else if (D.app) Object.assign(C, appStart(D.d0), { V: 72, psi: RWYH, bank: 0, gam: -3, conf: 5, gear: 1 });
  else { const R = D.rte, a = D.x0 + (o.delay ? (D.west ? 1 : -1) * 232 * o.delay : 0); let i = 0; while (i < R.length - 2 && (D.west ? R[i + 1].x > a : R[i + 1].x < a)) i++; const p = R[i], q = R[i + 1], u = (a - p.x) / (q.x - p.x); Object.assign(C, CRZ, { x: a, z: p.z + (q.z - p.z) * u, psi: brg(p, q), bank: 0, gam: 0, leg: i }); }
  C.hC = C.h; C.gp = C.gear; C.selH = Math.round(C.psi); C.irs = { x: 180, z: -140, vx: 0.16, vz: -0.21 };        // Fehler des IRS (m) und Drift (m/s, etwa 0,5 NM/h)
  C.gps = { st: 'ok', cn: cn0(0), x: C.x, z: C.z, h: C.h, gs: C.V, dt: 0 }; C.fms = { x: C.x, z: C.z, src: 'GPS', ex: 0, ez: 0 }; C.epu = 0.05; C.tr = []; sense(C, 0); return C;
}
const irsPos = C => ({ x: C.x + C.irs.x, z: C.z + C.irs.z });
// Empfänger, FMS-Position, Uhr, ADS-B, TAWS
function sense(C, dt) {
  const D = C.D, g = C.gps, tx = C.tx, was = g.st; let kind = '';
  if (tx) { const d = dist(C, tx); C.dTx = d; const seen = d < jamRange(tx.w) * (was === 'ok' ? 1 : 1.12) && los(tx, tx.h, C, Math.max(12, C.h * FT)); g.cn = D.kind === 'jam' && seen ? cn0(tx.w, d) : cn0(0); if (seen) kind = D.kind; if (D.app && C.t < 22 || D.ground && C.t < 20) kind = ''; }
  if (C.o.clean) kind = ''; C.kind = kind;
  if (kind && C.tL === null) C.tL = C.t; const T = C.tL === null ? 0 : C.t - C.tL; C.T = T;
  // vor dem Springen meist kurz gestört
  let st = !kind ? 'ok' : kind === 'jam' ? 'jam' : kind === 'drag' ? 'spoof' : T < (D.app ? 8 : 45) ? 'jam' : 'spoof';
  if (st === 'ok' && was !== 'ok') { C.tBack = C.tBack || C.t; if (C.t - C.tBack < 60) st = was === 'spoof' ? 'spoof' : 'jam'; else { C.tBack = 0; C.tOk = C.t; } } else if (st !== 'ok') C.tBack = 0;
  if (st !== g.st) { C.ev[st] = C.t; g.st = st; if (st === 'spoof') C.t0s = C.t; C.hold = st === 'ok' ? 5 : 7; }
  const Ts = C.t - (C.t0s || 0);
  if (st === 'ok') Object.assign(g, { x: C.x, z: C.z, h: C.h, gs: C.V, dt: 0 });
  else if (st === 'spoof') {
    if (kind === 'drag') { const o = Math.min(26 * NM, DRAG * Ts * Math.min(1, Ts / 60)); C.off = o; Object.assign(g, { x: C.x + C.nx * o, z: C.z + C.nz * o, h: C.h, gs: C.V, dt: 0 }); }
    else if (D.kind === 'circ') { const a = Ts * 140 / 9000, c = { x: BEY.x - 14000, z: BEY.z - 9000 }; Object.assign(g, { x: c.x + Math.cos(a) * 9000, z: c.z + Math.sin(a) * 9000, h: 3300, gs: 140, dt: CLK_OFF }); }
    else if (D.kind === 'jump') Object.assign(g, { x: BEY.x, z: BEY.z, h: BEY.h, gs: 0, dt: CLK_OFF });
  }
  /* FMS: GPS, wenn gewählt, gültig und ohne Sprung; sonst DME/DME; sonst nur IRS */
  const f = C.fms, valid = st !== 'jam' && C.gpsSel; C.rej = 0; let src = '';
  if (valid) { const jump = Math.hypot(g.x - (C.x + f.ex), g.z - (C.z + f.ez)); if (jump < 1200 || f.src === 'GPS' && kind === 'drag') src = 'GPS'; else C.rej = 1; if (C.t < 0.01) src = 'GPS'; }
  const pr = !src && !C.o.nodme && !D.ground ? dmePair(C) : null; C.pair = pr; if (!src) src = pr ? 'DME' : 'IRS';
  if (src !== 'IRS') C.irsT = 0; else C.irsT += dt;
  let ex, ez; if (src === 'GPS') { ex = g.x - C.x; ez = g.z - C.z; } else if (src === 'DME') { ex = 170; ez = 120; } else { if (f.src !== 'IRS') { f.kx = f.ex - C.irs.x; f.kz = f.ez - C.irs.z; } ex = (f.kx || 0) + C.irs.x; ez = (f.kz || 0) + C.irs.z; }
  const lag = src === 'GPS' && kind === 'drag' || !dt ? 1 : 1 - Math.exp(-dt / 12); f.ex += (ex - f.ex) * lag; f.ez += (ez - f.ez) * lag;
  if (D.ground && st === 'spoof' && C.gpsSel && !C.done.gate) { f.ex = BEY.x - C.x; f.ez = BEY.z - C.z; src = 'GPS'; C.rej = 0; } else if (D.ground && C.done.gate) { f.ex = f.ez = 0; src = 'IRS'; C.rej = 0; }
  f.src = src; f.x = C.x + f.ex; f.z = C.z + f.ez;
  const ep = src === 'GPS' ? 0.05 + (kind === 'drag' && st === 'spoof' ? Math.min(0.24, Ts * 0.0004) : 0) : src === 'DME' ? 0.28 : 0.28 + C.irsT / 3600 * 8; C.epu += (ep - C.epu) * (dt ? 1 - Math.exp(-dt / 20) : 1);
  /* Uhr: folgt der GPS-Zeit, ausser sie steht auf INT; nach dem Ende bleibt sie bis zum Neustart des Empfängers richtig */
  C.dtClk = C.clk === 'GPS' ? g.dt : 0; C.adsb = st === 'jam' ? 'lost' : st === 'spoof' ? 'false' : 'ok';
  C.cpdlc = st === 'ok' || C.clk === 'INT' && st === 'spoof' || kind === 'drag' ? 'ok' : st === 'spoof' ? 'time' : 'ok';
  /* TAWS: falsche Lage und falsche GPS-Höhe */
  const tA = D.app ? 34 : 95; let w = 0; if (st === 'spoof' && D.kind === 'jump' && C.terr && !D.ground && Ts > tA - (D.app ? 8 : 45) && !C.done.pull && Ts < tA + (D.app ? 40 : 60)) w = 1;
  if (w && !C.warn) { C.ev.taws = C.t; C.hold = 12; } C.warn = w; C.taws = w ? 'pull' : !C.terr ? 'off' : st === 'jam' ? 'stby' : st === 'spoof' ? 'false' : 'ok';
}
const legOf = C => { const R = C.D.rte, a = R[C.leg], b = R[C.leg + 1], L = dist(a, b), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; return { a, b, L, ux, uz, crs: brg(a, b), xt: p => (p.z - a.z) * ux - (p.x - a.x) * uz, al: p => (p.x - a.x) * ux + (p.z - a.z) * uz }; };
const tfNow = C => C.hold > 0 ? Math.min(C.D.tf, C.D.app ? 1 : 2) : C.D.tf;
function step(C, dt) {
  if (C.end) return; C.t += dt; const D = C.D; C.irs.x += C.irs.vx * dt; C.irs.z += C.irs.vz * dt;
  if (D.ground) { C.nx = 0; C.nz = 0; sense(C, dt); }
  else {
    const q = D.app ? null : legOf(C); if (q) { C.nx = q.uz; C.nz = -q.ux; } else { C.nx = 0; C.nz = 0; }
    sense(C, dt); let cmd = C.psi, hT = C.h, vs = 0;
    if (C.ga) { cmd = RWYH; C.lat = 'GA TRK'; const th = lim_((C.t - C.ga) / 5, 0, 1); vs = C.vs0 + (2300 - C.vs0) * th; if (C.h > 3400) vs = Math.max(0, (3500 - C.h) * 6); C.conf = C.t - C.ga > 4 ? 4 : 5; C.gear = C.t - C.ga > 7 ? 0 : 1; }
    else if (D.app) {
      const p = alongRwy(C.x + (D.app === 'rnp' ? C.fms.ex : 0), C.z + (D.app === 'rnp' ? C.fms.ez : 0)); cmd = RWYH - lim_(p.r / 700 / RD, -25, 25); const r0 = alongRwy(C.x, C.z), d = -r0.a, tgt = 50 + d * Math.tan(3 * RD) / FT;
      vs = -C.V * Math.tan(3 * RD) / FT * 60 + lim_((tgt - C.h) * 5, -300, 300); if (C.h < 42) { vs = lim_(-C.h * 14, -260, -60); } C.vs0 = vs;
    } else {
      if (C.lat === 'NAV') { if (C.leg < D.rte.length - 2 && q.L - q.al(C.fms) < 3000) C.leg++; const k = legOf(C); cmd = k.crs - lim_(k.xt(C.fms) / (C.V * 40) / RD, -30, 30); C.nx = k.uz; C.nz = -k.ux; }
      else cmd = C.selH; const e = C.hC - C.h; vs = C.done.pull ? lim_(e * 6, -2500, 4000) : lim_(e * 6, -1500, 1500); C.vs0 = vs;
    }
    C.vs = (C.vs || 0) + lim_(vs - (C.vs || 0), -900 * dt, 900 * dt); if (D.app && !C.ga) C.vs = vs; const bk = lim_(1.4 * dAng(C.psi, cmd), -25, 25); C.bank += lim_(bk - C.bank, -5 * dt, 5 * dt);
    C.psi = wrap(C.psi + G0 * Math.tan(C.bank * RD) / C.V / RD * dt); const a = (C.psi - 90) * RD; C.x += Math.cos(a) * C.V * dt; C.z += Math.sin(a) * C.V * dt; C.h += C.vs / 60 * dt; C.gam = Math.asin(lim_(C.vs * FT / 60 / C.V, -0.3, 0.3)) / RD; C.gp += lim_(C.gear - C.gp, -dt / 9, dt / 9);
    if (D.app) C.V += lim_((C.ga ? 78 : C.h < 30 ? 66 : 72) - C.V, -1.5 * dt, 2 * dt);
  }
  if (C.gps.st !== 'ok') C.noGps += dt; C.offN = D.rte ? legOf(C).xt(C) / NM : 0; C.maxOff = Math.max(C.maxOff, Math.abs(C.offN)); C.fmsErr = Math.hypot(C.fms.ex, C.fms.ez) / NM; if (!D.ground) C.maxErr = Math.max(C.maxErr, C.fmsErr);
  if (C.t - (C.ltr || -99) > (D.app ? 1 : 4)) { C.ltr = C.t; C.tr.push([C.x, C.h, C.z, C.gps.x, C.gps.h, C.gps.z, C.gps.st, C.fms.x, C.fms.z]); }
  finish(C);
}
const f1_ = v => v.toFixed(1);
function finish(C) {
  const D = C.D, e = (s, ok) => { C.end = s; C.ok = ok; };
  if (C.id === 'drag') { if (Math.abs(C.offN) > 12) return e('12 NM off the route. The map never showed it.', 0); if (C.maxOff > 1.5 && Math.abs(C.offN) < 0.5 && C.fms.src !== 'GPS') return e('Back on the route. Largest deviation: ' + f1_(C.maxOff) + ' NM.', 1); }
  if (D.app) {
    if (C.ga && C.h > 2600) return e(D.app === 'rnp' ? 'Go-around flown. Now ask for the ILS or a VOR approach.' : 'Safe altitude reached. Now find out if the alert was real.', 1);
    if (D.app === 'rnp' && !C.ga && C.ev.jam !== undefined && C.h < 420) return e('Below the minimum without a valid RNP approach.', 0);
    if (C.h <= 11 && !C.ga) { C.h = 11; return e(C.ev.taws !== undefined ? 'Landed. This time the alert was false. In cloud you could not know that.' : 'Landed. The ILS does not need GPS.', C.ev.taws === undefined ? 1 : 0); }
  }
  if (D.ground && C.done.gate && C.t > C.done.gate + 40) return e('IRS aligned with the true gate position. GPS stays off until clear of the area.', 1);
  if (C.t > D.len) e(D.ground ? 'The IRS starts with the position of another airport.' : C.id === 'jam' ? Math.round(C.noGps / 60) + ' min without GPS. Largest error of the FMS position: ' + f1_(C.maxErr) + ' NM.' : C.id === 'out' ? (C.gps.st === 'ok' && C.gpsSel ? 'GPS is back in the FMS.' : 'GPS is back, but the FMS does not use it yet.') : C.id === 'norm' ? 'All sources agreed.' : 'The FMS stayed ' + f1_(C.maxErr) + ' NM or less from the true position.', D.ground ? 0 : C.id === 'drag' ? 0 : 1);
}
/* ---------- Handgriffe der Crew ---------- */
const CREW = {
  gps(C, v) { C.gpsSel = +v; }, clk(C, v) { C.clk = v === 'int' ? 'INT' : 'GPS'; }, terr(C, v) { C.terr = +v; },
  lat(C, v) { if (C.D.app || C.D.ground) return; if (v === 'hdg') { C.lat = 'HDG'; C.selH = Math.round(C.psi); if (C.told) vector(C); } else C.lat = 'NAV'; },
  tell(C) { C.told = 1; C.done.tell = C.t; if (C.lat === 'HDG') vector(C); }, pull(C) { if (!C.done.pull) { C.done.pull = C.t; if (C.D.app) CREW.ga(C); else C.hC = 36500; } },
  ga(C) { if (C.D.app && !C.ga) { C.ga = C.t; C.done.ga = C.t; } }, gate(C) { C.done.gate = C.t; C.gpsSel = 0; },
};
// Lotse führt mit Kurs auf die Strecke zurück
function vector(C) { const k = legOf(C); C.selH = Math.round(wrap(k.crs - lim_(k.xt(C) / 9000 / RD, -35, 35))); }
/* ---------- Vergleich der Quellen: Zeilen [Name, Wert, Vergleich, Urteil 0 gut · 1 auffällig · 2 falsch] ---------- */
const hms = s => { s = ((Math.floor(s) % 86400) + 86400) % 86400; return [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); };
const n0 = v => Math.round(v).toLocaleString('en-US');
function checks(C) {
  const g = C.gps, st = g.st, ip = irsPos(C), dI = Math.hypot(g.x - ip.x, g.z - ip.z) / NM, dD = Math.hypot(C.fms.ex, C.fms.ez) / NM, w = T_START + C.t, no = st === 'jam';
  const R = {
    sat: ['GPS signal', no ? 'lost' : '8 satellites', st === 'spoof' ? 'all equally strong' : no ? 'only noise' : 'different strengths', no ? 2 : st === 'spoof' ? 1 : 0],
    pos: ['GPS and IRS', no ? 'no GPS' : (dI < 10 ? f1_(dI) : n0(dI)) + ' NM', '', no ? 1 : dI > 3 ? 2 : dI > 1.2 ? 1 : 0],
    nav: ['FMS uses', { GPS: 'IRS + GPS', DME: 'IRS + DME', IRS: 'IRS only' }[C.fms.src], 'EPU ' + C.epu.toFixed(2) + ' NM', C.fms.src === 'GPS' ? C.epu > 0.12 ? 1 : 0 : 1],
    dme: ['FMS and VOR/DME', (dD < 10 ? f1_(dD) : n0(dD)) + ' NM', 'LCA', dD > 1.5 ? 2 : dD > 0.6 ? 1 : 0],
    alt: ['GPS altitude', no ? '- - -' : n0(g.h) + ' ft', 'baro ' + n0(C.h) + ' ft', no ? 1 : Math.abs(g.h - C.h) > 500 ? 2 : 0],
    gs: ['Ground speed (GPS)', no ? '- - -' : n0(g.gs / KT) + ' kt', 'TAS ' + n0(C.V / KT) + ' kt', no ? 1 : Math.abs(g.gs - C.V) > 25 ? 2 : 0],
    clk: ['Aircraft clock', hms(w + C.dtClk), 'watch ' + hms(w), C.dtClk ? 2 : 0],
    ads: ['ADS-B sends', { ok: 'true position', lost: 'no position', false: 'false position' }[C.adsb], '', { ok: 0, lost: 1, false: C.D.kind === 'drag' && (C.off || 0) < 900 ? 0 : 2 }[C.adsb]],
    taws: ['Terrain system', { ok: 'normal', stby: 'look-ahead lost', false: 'wrong position', off: 'TERR off', pull: 'PULL UP' }[C.taws], '', { ok: 0, stby: 1, false: C.D.kind === 'drag' && (C.off || 0) < 900 ? 0 : 2, off: 1, pull: 2 }[C.taws]],
  };
  return R;
}
// ECAM- und ND-Meldungen (vereinfacht nach der A320-Familie)
function ecam(C) { const L = [], st = C.gps.st; if (C.warn) L.push(['TERRAIN AHEAD', 'r'], ['PULL UP', 'r']); if (st === 'jam') L.push(['NAV GPS 1 FAULT', 'a'], ['NAV GPS 2 FAULT', 'a'], ['NAV ADS-B RPTG', 'a']); if (C.rej) L.push(['NAV FM/GPS POS', 'a'], ['    DISAGREE', 'a']); if (C.taws === 'stby') L.push(['TERR STBY', 'g']); if (C.taws === 'off') L.push(['TERR OFF', 'g']); if (C.cpdlc === 'time') L.push(['DATALINK FAULT', 'a']); if (!L.length) L.push(['SEAT BELTS', 'g']); return L.slice(0, 5); }
const primary = C => C.fms.src === 'GPS';
// Balken der Empfangsanzeige: acht Satelliten mit eigener Höhe und Stärke (dB-Hz)
const SATS = [[72, 40, 47], [55, 300, 46], [48, 120, 45], [38, 215, 43], [31, 20, 42], [26, 160, 40], [18, 275, 38], [12, 85, 36]];     // [Höhenwinkel, Azimut, C/N0]
const bars = C => { const st = C.gps.st, dn = cn0(0) - (C.D.kind === 'jam' && C.kind ? C.gps.cn : cn0(0)); return SATS.map((s, i) => st === 'spoof' ? 47.5 + 0.3 * Math.sin(i * 2.1) : st === 'jam' ? Math.max(0, C.D.kind === 'jam' ? s[2] - dn : 12 + i % 3) : s[2] - dn); };
if (typeof module !== 'undefined') module.exports = { FT, NM, KT, geo, dist, brg, dAng, wrap, hgt, HF, T22, E22, RWYH, RWYL, alongRwy, cn0, jamRange, jamAt, SAT_DBW, horizon, los, reachGrid, TXS, DME, DMES, BEY, dmePair, SC, newFlight, step, CREW, checks, ecam, irsPos, bars, CN_LOSS, hms, legOf };
