// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): Hubschrauber H125 mit Last am Seil als zwei gekoppelte Massen.
// Das Seil ist eine Feder, die nur zieht. Die Last hat Gewicht und Luftwiderstand, je nach Form wird sie ab einer Fahrt unruhig.
// Veröffentlicht sind Rotor, Leistungsgrenze, höchste Masse und Haken der H125. Leermasse, Leistungsbedarf, Widerstand der Lasten,
// Fahrt, ab der eine Last pendelt, und das Verhalten des Piloten sind Lehrwerte, keine Angaben aus dem Flughandbuch.
// Koordinaten eines Flugs: s nach vorn (in Flugrichtung), l nach rechts, h Kufen über dem Ursprung des Orts (m), Geschwindigkeiten in m/s.
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, FPM = 196.85, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HK = { n: 'H125', R: 5.345, A: Math.PI * 5.345 * 5.345, tip: 216, sig: 0.0625, cd: 0.0095, kap: 1.15, eta: 0.885, f: 1.3, xmsn: 535, eng: 710, oew: 1350, max: 2800, hook: 1400, vne: 80 };
const PIV = 0.12;                                                     // Haken über der Unterkante der Kufen (m)
const TRP = [-6.05, 1.95, 0.93];                                      // Heckrotor: Lage hinter dem Mast, Höhe, Radius (m)
/* Lasten: Masse (kg), Widerstandsfläche (m²), halbe Höhe, Länge des Gehänges bis zur Mitte (m), Fahrt, ab der sie sich aufschaukelt (kt) */
const LOADS = {
  skip: { n: 'Concrete skip', m: 900, cda: 1.1, hc: 0.75, leg: 1.5, vc: 110, sp: 0.02 },
  timber: { n: 'Timber bundle', m: 650, cda: 1.7, hc: 0.3, leg: 2.6, vc: 68, sp: 0.05 },
  box: { n: 'Empty container', m: 350, cda: 4.6, hc: 0.95, leg: 2.7, vc: 48, sp: 0.35 },
  roof: { n: 'Roof panel', m: 300, cda: 3.6, hc: 0.12, leg: 2.6, vc: 38, sp: 0.2 },
};

/* ---------- Gelände: Talboden, Hang, Terrasse mit der Hütte, Berge ---------- */
const hsh = (i, j) => { let h = (Math.floor(i) * 374761393 + Math.floor(j) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerpR(lerpR(hsh(i, j), hsh(i + 1, j), u), lerpR(hsh(i, j + 1), hsh(i + 1, j + 1), u), v); };
const HUT = { x: 430, y: 62 };                                        // Abladeplatz auf der Terrasse
const RIVER = z => -355 + 46 * Math.sin(z * 0.0042) + 22 * Math.sin(z * 0.0113 + 1);
function hAt(x, z) {                                                  // Höhe über dem Ladeplatz (m); x nach Osten, z nach Süden
  const rg = (f, a, b) => 1 - Math.abs(2 * vnoise(x * f + a, z * f + b) - 1), k = rg(0.00042, 31, 7), k2 = rg(0.0011, 5, 17), k3 = rg(0.0034, 8, 2), n = vnoise(x * 0.006 + 40, z * 0.006 + 12), kl = vnoise(x * 0.03, z * 0.03) - 0.5;
  const e = Math.max(0, x - 180), w = Math.max(0, -x - 520), hang = e * 0.3 * sst(0, 120, e) + w * 0.34 * sst(0, 160, w), fern = Math.max(sst(480, 2600, x), sst(760, 2900, -x), sst(5200, 11000, Math.abs(z)) * 0.8);
  let h = hang * (0.86 + 0.28 * n) + fern * (190 + 1050 * k * k + 420 * k2 * k2 * k + 120 * k3 * k) + sst(30, 200, hang) * 9 * kl + 2.2 * kl * sst(40, 150, Math.hypot(x, z)) * sst(0, 60, Math.abs(x + 140));
  if (h > 120) { const hw = sst(140, 560, h), wx = x + 90 * vnoise(x * 0.002, z * 0.002), wz = z + 90 * vnoise(x * 0.002 + 9, z * 0.002 + 4), g1 = 1 - Math.abs(2 * vnoise(wx * 0.0026 + 3, wz * 0.0026) - 1), g2 = 1 - Math.abs(2 * vnoise(wx * 0.0068, wz * 0.0068 + 6) - 1); h += hw * (150 * (g1 * g1 - 0.42) + 62 * g1 * (g2 - 0.5)); }   // Grate und Runsen
  h -= 3.2 * (1 - sst(6, 26, Math.abs(x - RIVER(z)))) * (1 - fern);
  const t = 1 - sst(46, 120, Math.hypot((x - HUT.x - 8) / 1.15, z)); return h * (1 - t) + HUT.y * t;
}
/* Orte: Ursprung und Flugrichtung. Arbeit am Hang nach Osten, Reiseflug talaufwärts nach Norden */
const SITE = { job: { x: 0, z: 0, hdg: 90 }, cruise: { x: -140, z: 700, hdg: 360 }, train: { x: -40, z: 60, hdg: 90 } };
function siteW(site, s, l) { const O = SITE[site], a = O.hdg * D2, fx = Math.sin(a), fz = -Math.cos(a); return [O.x + fx * s - fz * l, O.z + fz * s + fx * l]; }
const Y0 = {}; for (const k in SITE) Y0[k] = hAt(SITE[k].x, SITE[k].z);
const groundR = (site, s, l) => { const p = siteW(site, s, l); return hAt(p[0], p[1]) - Y0[site]; };

/* ---------- Atmosphäre und Leistung ---------- */
function atmo(pa, oat) { const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th; return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6 }; }
const pAv = at => Math.min(HK.xmsn, HK.eng * at.de * Math.pow(at.th, -1.9));
// Leistung (kW) für Schub Th (N) bei Fahrt V, Steigen w und Widerstand Dg (N)
function pReq(at, Th, V, w, Dg) { const v0 = Math.sqrt(Math.max(Th, 1) / (2 * at.rho * HK.A)), q = V * V / 2, vi = Math.sqrt(Math.max(0, -q + Math.sqrt(q * q + v0 ** 4))), mu = V / HK.tip, prof = at.rho * HK.A * HK.tip ** 3 * HK.sig * HK.cd / 8 * (1 + 4.65 * mu * mu); return Math.max(40, (HK.kap * Th * vi + prof + (Dg || 0) * V + Th * w) / 1000 / HK.eta); }
// Gesamtmasse, die ausserhalb des Bodeneffekts schwebt (kg)
function hogeM(at, wind) { let a = 800, b = 5200; for (let i = 0; i < 26; i++) { const c = (a + b) / 2; if (pReq(at, c * G, wind || 0, 0, 0) <= pAv(at)) a = c; else b = c; } return a; }
// Nutzlast am Haken: die kleinste der drei Grenzen
function liftM(at, fuel, wind) { const M = HK.oew + fuel, L = { hook: HK.hook, mass: HK.max - M, hover: hogeM(at, wind) - M }; const k = Object.keys(L).reduce((a, b) => L[b] < L[a] ? b : a); return { M, L, k, m: Math.max(0, L[k]) }; }
const downwash = (at, m) => 2 * Math.sqrt(m * G / (2 * at.rho * HK.A));
/* Abwind am Boden unter dem schwebenden Hubschrauber: der Strahl verliert mit dem Abstand an Kraft (Lehrwert) */
const washAt = (at, m, z) => downwash(at, m) * Math.min(1, Math.pow(2.6 * HK.R / Math.max(2.6 * HK.R, z + 3), 1.0));

/* ---------- Pendel ---------- */
const period = L => 2 * Math.PI * Math.sqrt(L / G);                   // Aufhängung fest
const periodF = (L, M, m) => period(L) * Math.sqrt(M / (M + m));      // Hubschrauber frei beweglich, die schwere Last schwingt schneller
const trail = (at, k, V, m) => Math.atan2(0.5 * at.rho * LOADS[k].cda * V * V, (m || LOADS[k].m) * G) / D2;

/* ---------- Ein Flug ---------- */
const KIND = {
  park: { site: 'job', react: [] },
  job: { site: 'job', react: ['norm', 'slant', 'snag'] },
  swing: { site: 'train', react: ['still', 'chase', 'follow'] },
  stop: { site: 'train', react: ['hard', 'soft'] },
  cruise: { site: 'cruise', react: ['ok', 'fast', 'slow'] },
  turn: { site: 'cruise', react: ['norm'] },
  bare: { site: 'cruise', react: ['light', 'bal', 'gentle'] },
  bounce: { site: 'train', react: ['grip', 'loose'] },
  drop: { site: 'cruise', react: ['drop', 'keep'] },
};
const FDEF = { kind: 'job', react: 'norm', load: 'skip', m: null, L: 20, fuel: 150, pa: 4000, oat: 15, ws: 0, dir: 'fa', amp: 25, bank: 30, hand: null };
const CHAN = ['s', 'l', 'h', 'us', 'ul', 'w', 'psi', 'pit', 'rol', 'nr', 'P', 'as', 'bs', 'bl', 'bh', 'qs', 'ql', 'qh', 'ly', 'ten', 'ang', 'th'];
const DT = 0.05, NSUB = 20;
function mkSim(o0) {
  const o = Object.assign({}, FDEF, o0), site = KIND[o.kind].site, D = LOADS[o.load], bare = o.kind === 'bare', mL = bare ? 0 : o.m || D.m, M = HK.oew + o.fuel, at = atmo(o.pa, o.oat), hw = o.ws * KTM;
  const mB = bare ? (o.react === 'bal' ? 20 : 3) : 20, cdB = bare ? 0.024 * o.L * 1.1 + 0.03 : 0.12, Ll = o.L + D.leg, pa = pAv(at);
  const R = { o, site, at, M, mL, mB, Ll, hw, T: [], PH: [], BT: [], dt: DT, ev: {}, end: null, pa, mMax: hogeM(at, hw), angMax: 0 };
  for (const c of CHAN) R[c] = [];
  const gr = (s, l) => groundR(site, s, l); R.gr = gr;
  const s = { t: 0, s: 0, l: 0, h: 0, us: 0, ul: 0, w: 0, fs: 0, fl: 0, Tz: 0, Fs: 0, Fl: 0, Fy: 0, psi: 0, pit: 0, rol: 0, nr: 100, P: 0, ph: '', tp: 0, gnd: false, failed: false };
  // b: was am Seil hängt (Mitte der Last oder unterer Haken); p: die Last, solange sie nicht am Seil hängt
  const b = { k: 'H', s: 0, l: 0, h: 0, vs: 0, vl: 0, vh: 0, ten: 0, gnd: false, fix: false, tp: 0 }, p = { s: 0, l: 0, h: gr(0, 0) + D.hc, vs: 0, vl: 0, vh: 0, gnd: true }, cmd = { x: 0, y: 0, z: 0 };
  let ly = 0.3, bobL = 0, hist = [], stuck = false;
  const set = q => { if (s.ph !== q) { s.ph = q; s.tp = s.t; if (R.ev[q] === undefined) R.ev[q] = s.t; } }, since = () => s.t - s.tp, end = e => { if (R.end === null) { R.end = e; R.tEnd = s.t; } };
  const srv = (g, x, u, vm, am) => clampR((clampR((g - x) * 0.42, -vm, vm) - u) * 0.95, -am, am);
  const len = () => b.k === 'L' ? Ll : o.L, mas = () => b.k === 'L' ? mL : b.k === 'H' ? mB : 0, cda = () => b.k === 'L' ? D.cda : cdB, rel = () => [b.s - s.s, b.l - s.l, b.h - s.h - PIV];
  const angle = () => { if (b.k === '') return 0; const q = rel(); return Math.atan2(Math.hypot(q[0], q[1]), Math.max(0.01, -q[2])) / D2; };
  const hang = (th, dl, k) => { b.k = k; const L = len(); b.s = s.s + L * Math.sin(th) * Math.cos(dl); b.l = s.l + L * Math.sin(th) * Math.sin(dl); b.h = s.h + PIV - L * Math.cos(th); b.vs = s.us; b.vl = s.ul; b.vh = s.w; b.ten = mas() * G; };
  const release = () => { p.s = b.s; p.l = b.l; p.h = b.h; p.vs = b.vs; p.vl = b.vl; p.vh = b.vh; p.gnd = false; p.fall = true; p.line = true; b.k = ''; b.ten = 0; R.tRel = s.t; };
  const V0 = { cruise: 40, turn: 60, bare: 60, drop: 60, stop: 35 }[o.kind], Vc = D.vc * KTM;
  /* Anfang */
  if (o.kind === 'park') { s.h = Ll + D.hc + 6; hang(0, 0, 'L'); set('park'); }
  else if (o.kind === 'job') { s.s = -70; s.h = o.L + 9; s.us = 6; hang(0, 0, 'H'); set('arr'); }
  else if (o.kind === 'swing' || o.kind === 'bounce' || o.hand) {
    s.h = Ll + D.hc + (o.hand === 'place' ? 7 : 6) - PIV + gr(0, 0); if (o.hand === 'place') { s.s = -16; s.l = -7; } const A = o.kind === 'bounce' || o.hand === 'place' ? 0 : o.amp * D2; hang(o.dir === 'lat' ? A : -A, o.dir === 'lat' ? Math.PI / 2 : 0, 'L');
    if (o.dir === 'circ') b.vl = Math.sqrt(G / Ll) * Ll * Math.sin(A); set(o.hand ? 'hand' : o.kind === 'bounce' ? 'calm' : 'free');
  } else { const v = V0 * KTM - hw; s.us = v; s.h = o.kind === 'stop' ? Ll + D.hc + 14 : o.kind === 'drop' ? 135 : 150; s.s = o.kind === 'stop' ? -210 : 0; hang(-Math.atan2(0.5 * at.rho * (bare ? cdB : D.cda) * (V0 * KTM) ** 2, (bare ? mB : mL) * G), 0, bare ? 'H' : 'L'); set(o.kind === 'stop' ? 'run' : 'cruise'); if (o.kind === 'cruise') b.vl = 0.9; }
  s.Fs = -(b.ten * Math.sin(angle() * D2)) * 1; s.Fy = -(mas() * G); s.Tz = M * G - s.Fy; s.fs = -s.Fs / M;
  let calmT = 0;
  /* Der Pilot: gewünschte Beschleunigung nach vorn und rechts, gewünschtes Steigen */
  function pilot() {
    const c = { s: 0, l: 0, w: 0, trim: 1 }, q = rel(), rs = b.vs - s.us, rl = b.vl - s.ul, soft = k => { if (b.k === 'L') { c.s += k * rs; c.l += k * rl; } }, hold = (S, L, v, a) => { c.s = srv(S, s.s, s.us, v || 1.2, a || 0.9); c.l = srv(L, s.l, s.ul, v || 1.2, a || 0.9); }, 
      // «Die Last fliegen»: Ort halten und zugleich der Last folgen (Verstärkungen aus der Pollage des Pendels mit frei beweglicher Aufhängung)
      ruhig = (S, L, v, k) => { const w = Math.sqrt(G / len()), pp = 0.66, z = 0.72, k1 = pp ** 4 * w * w, k2 = 4 * z * pp ** 3 * w, k4 = 4 * z * pp * w - k2, k3 = (4 * z * z + 2) * pp * pp * w * w - w * w - k1, e = (v || 1.2) * k2 / k1, u = k === undefined ? 1 : k; c.s = k1 * clampR(S - s.s, -e, e) - k2 * s.us + u * (k4 * rs + k3 * q[0]); c.l = k1 * clampR(L - s.l, -e, e) - k2 * s.ul + u * (k4 * rl + k3 * q[1]); }, height = (H, v) => { c.w = clampR((H - s.h) * 0.7, -(v || 2), v || 2); };
    const top = gr(0, 0) + 2 * D.hc, cruiseV = V => { c.s = clampR((V * KTM - hw - s.us) * 0.5, -1.4, 0.9); c.l = clampR(-s.ul * 0.5 - s.l * 0.02, -0.8, 0.8); };
    switch (s.ph) {
      case 'park': hold(0, 0); height(Ll + D.hc + 6); break;
      case 'arr': { const d = Math.max(0, -s.s); c.s = clampR((Math.min(7, Math.sqrt(2 * 0.42 * d)) - s.us) * 0.9, -0.9, 0.6); c.l = 0; c.s += 0.3 * rs; if (d < 12) ruhig(0, 0, 2.6); height(top + o.L + D.leg - D.hc + 0.35 - PIV + 7 * sst(8, 45, d), 1.6); if (d < 1 && Math.abs(s.us) < 0.3 && angle() < 2.5 && s.h < top + o.L + D.leg - D.hc + 0.9) { set('hook'); } break; }
      case 'hook': ruhig(0, 0, 0.6); height(top + o.L + D.leg - D.hc + 0.2 - PIV, 0.8); if (R.tSt === undefined && since() > 1.0) R.tSt = s.t; if (since() > 5) { b.k = 'L'; b.s = p.s; b.l = p.l; b.h = p.h; b.vs = b.vl = b.vh = 0; b.gnd = true; b.fix = o.react === 'snag'; stuck = b.fix; set('tens'); } break;
      case 'tens': { const off = o.react === 'slant' ? -0.36 * o.L : 0; hold(off, 0, 1.4, 0.8); if (o.react === 'slant' && !R.ready) { height(top + (o.L + D.leg) * 0.9 - D.hc - 0.5, 1); if (s.s < off * 0.9 && since() > 5) R.ready = true; break; } c.w = b.fix ? (since() < 1.5 ? -0.3 : 0.4) : b.ten > 0.25 * mL * G ? 0.35 : 0.7; if (b.h > gr(b.s, b.l) + D.hc + 0.25) set('lift'); if (b.fix && since() > 2.5 && b.ten > mL * G * 1.12) { set('snag'); } if (since() > (o.react === 'slant' ? 45 : 16) && !b.fix) { set('heavy'); } break; }
      case 'snag': c.w = since() < 4.5 ? 0.3 : -0.6; c.s = since() < 4.5 ? 0.4 : srv(0, s.s, s.us, 1, 0.8); c.l = since() < 4.5 ? 0.35 : srv(0, s.l, s.ul, 1, 0.8); if (since() > 5 && b.k !== '') { release(); end('cut'); set('clear'); } break;
      case 'heavy': hold(0, 0); c.w = -0.5; if (since() > 5) end('heavy'); break;
      case 'clear': hold(-6, 0, 1.5); height(top + o.L + 12, 1.5); break;
      case 'lift': { if (o.react === 'slant' && since() < 14) c.s = clampR(-s.us * 0.8, -0.7, 0.7); else ruhig(0, 0, 1); if (since() > 45) { set('heavy'); } const H = gr(0, 0) + Ll + D.hc + 11; height(H, 1.8); if (s.h > H - 1 && (o.react !== 'slant' || since() > 20)) set('go'); break; }
      case 'go': { const X = HUT.x - s.s, V = Math.min(16 - 0, Math.sqrt(2 * 0.38 * Math.max(0, X))), H = Math.max(gr(0, 0), gr(s.s, 0), gr(Math.min(HUT.x, s.s + 60), 0), gr(Math.min(HUT.x, s.s + 130), 0)) + Ll + D.hc + 11; c.s = clampR((V - s.us) * 0.7, -0.9, 0.75); if (X < 14) ruhig(HUT.x, 0, 3); else { ruhig(s.s, 0, 1); c.s = clampR((V - s.us) * 0.5, -0.8, 0.7) + 0.35 * rs; } height(H, 3.2); if (Math.abs(X) < 1 && Math.abs(s.us) < 0.35 && angle() < 2.5) set('lower'); break; }
      case 'lower': { ruhig(HUT.x, 0, 0.8); const g = b.h - D.hc - gr(b.s, b.l); c.w = g > 3 ? -1.4 : -0.45; if (b.gnd) { R.offT = Math.hypot(b.s - HUT.x, b.l); set('touch'); } break; }
      case 'touch': hold(HUT.x, 0, 0.6, 0.5); c.w = since() < 1.8 ? -0.45 : 0; if (since() > 3.2) { p.s = b.s; p.l = b.l; p.h = b.h; p.gnd = true; const T1 = D.leg; b.k = 'H'; b.h += T1; b.gnd = false; b.vs = b.vl = b.vh = 0; R.tOff = s.t; set('up'); } break;
      case 'up': ruhig(HUT.x, 0, 0.8); c.w = 2; if (since() > 6) set('away'); break;
      case 'away': c.s = -0.9; c.l = -0.2; c.w = 1.6; if (since() > 5) end('ok'); break;
      /* Pendel über dem Übungsplatz */
      case 'free': hold(0, 0, 1.2, 0.8); height(Ll + D.hc + 6 - PIV + gr(0, 0)); if (since() > (o.react === 'still' ? 1e9 : 5)) set(o.react); break;
      case 'chase': { const w2 = G / Ll, n = Math.round(0.95 / DT), H = hist[Math.max(0, hist.length - n)] || [0, 0]; hold(0, 0, 0.8, 0.35); c.s += 0.8 * w2 * H[0]; c.l += 0.8 * w2 * H[1]; height(Ll + D.hc + 7 + gr(0, 0)); if (angle() > 44) { release(); end('jett'); set('clear2'); } break; }
      case 'follow': { const k = Math.min(1, since()); ruhig(0, 0, 1.5, k); height(Ll + D.hc + 6 - PIV + gr(0, 0)); if (angle() < 2.2 && Math.hypot(rs, rl) < 0.4) { if (R.tCalm === undefined && (calmT += DT) > 1.6) R.tCalm = s.t; } else if (R.tCalm === undefined) calmT = 0; break; }
      case 'clear2': hold(0, 0); height(Ll + 10); break;
      case 'run': { cruiseV(35); const a = o.react === 'hard' ? 3.1 : 0.85, x = -s.s; if (x <= s.us * s.us / (2 * a) + (o.react === 'hard' ? 6 : 2)) set('brake'); height(Ll + D.hc + 14); break; }
      case 'brake': { const a = o.react === 'hard' ? 3.1 : 0.85; c.s = clampR((Math.sqrt(2 * a * Math.max(0, -s.s)) - s.us) * 1.4 - a, -a * 1.08, 0.5); if (o.react === 'soft') { c.s += 0.3 * rs; } if (s.us < 0.7) { set('stand'); R.sStop = s.s; } height(Ll + D.hc + 14); break; }
      case 'stand': c.s = srv(R.sStop, s.s, s.us, 1, 0.8); c.l = srv(0, s.l, s.ul, 1, 0.8); if (o.react === 'soft') ruhig(R.sStop, 0, 1); height(Ll + D.hc + 14); break;
      /* Reiseflug */
      case 'cruise': {
        const VF = Math.min(HK.vne, D.vc * 1.28), VO = Math.min(HK.vne, D.vc * 0.8);
        if (o.kind === 'cruise') { R.vT = o.react === 'ok' ? VO : VF; cruiseV(R.vT); if (since() > 6 && angle() > 0 && o.react === 'slow') { const sw = R.swing || 0; if (sw > 14) set('slow'); } if ((R.swing || 0) > 33) { release(); end('jett'); set('fly'); } }
        else if (o.kind === 'turn') { cruiseV(60); if (since() > 4) set('turn'); }
        else if (bare) { cruiseV(o.react === 'gentle' ? 60 : 82); if (since() > (o.react === 'gentle' ? 8 : 15)) set('desc'); }
        else if (o.kind === 'drop') { cruiseV(60); if (since() > 5) { s.failed = true; R.tFail = s.t; set('fail'); } }
        height(o.kind === 'drop' ? 135 : 150); break;
      }
      case 'slow': cruiseV(D.vc * 0.62); height(150); break;
      case 'fly': cruiseV(60); height(150); break;
      case 'turn': { const V = Math.hypot(s.us, s.ul), bk = o.bank * D2 * sst(0, 11, since()), a = G * Math.tan(bk); c.s = -s.ul / V * a; c.l = s.us / V * a; c.bank = bk; const v = 60 * KTM; c.s += s.us / V * (v - V) * 0.5; c.l += s.ul / V * (v - V) * 0.5; height(150, 3); break; }
      case 'desc': cruiseV(o.react === 'gentle' ? 55 : 84); c.w = o.react === 'gentle' ? -2.5 : o.react === 'bal' ? -5 : -15; c.push = o.react === 'light'; break;
      case 'hit': cruiseV(60); c.w = -4; break;
      /* Triebwerksausfall: Autorotation, Last weg, Abfangen, Landung */
      case 'fail': case 'auto': case 'flare': {
        const g = s.h - gr(s.s, s.l), vs = 9.2 * Math.sqrt((M + (b.k === 'L' ? mL : 0)) / 1500); if (s.ph === 'fail' && since() > 1.2) { set('auto'); if (o.react === 'drop') release(); }
        if (s.ph === 'auto' && g < 24) set('flare'); c.s = s.ph === 'flare' ? -s.us * 0.42 : clampR((60 * KTM - hw - s.us) * 0.4, -1, 1); c.l = -s.ul * 0.5; c.w = s.ph === 'fail' ? -4 : s.ph === 'auto' ? -vs : -Math.max(0.7, g * 0.36); break;
      }
      case 'ground': break;
      /* Senkrechte Schwingung */
      case 'calm': hold(0, 0); height(Ll + D.hc + 6 - PIV + gr(0, 0), 0.5); if (since() > 3) { s.w += 0.5; b.vh -= 0.5; set('bob'); } break;
      case 'bob': hold(0, 0); height(Ll + D.hc + 6 - PIV + gr(0, 0), 0.5); if (o.react === 'loose' && (R.tPk || 0) > 1.75) set('relax'); if ((R.tPk || 0) > 2.35) { release(); end('jett'); set('clear2'); } break;
      case 'relax': hold(0, 0); height(Ll + D.hc + 6 - PIV + gr(0, 0), 0.3); break;
      /* Von Hand: Knüppel gibt die Neigung, dazu etwas Dämpfung wie mit einer Stabilisierung */
      case 'hand': c.s = 2.4 * cmd.y - 0.16 * s.us; c.l = 2.4 * cmd.x - 0.16 * s.ul; c.w = cmd.z * 1.5; break;
    }
    return c;
  }
  const bk = [0, 0, 0];
  function step() {
    if (R.end !== null && !o.hand && s.t > R.tEnd + (R.end === 'tail' ? 2.5 : 5)) return false;
    const c = pilot(), dt = DT, h = DT / NSUB, frei = s.ph === 'ground';
    hist.push([b.s - s.s, b.l - s.l]); if (hist.length > 60) hist.shift();
    /* Schub und Neigung folgen mit Verzug; die mittlere Seilkraft trimmt der Pilot aus */
    const am = s.ph === 'turn' ? 11 : 3.6, as = clampR(c.s, -am, am) - s.Fs / M, al = clampR(c.l, -am, am) - s.Fl / M, kf = dt / (0.32 + dt); if (!frei) { s.fs += (as - s.fs) * kf; s.fl += (al - s.fl) * kf; }
    let az = clampR((c.w - s.w) * (c.push ? 1.6 : 1.3), c.push ? -7.5 : s.ph === 'flare' ? -3 : -2.6, s.ph === 'flare' ? 7 : 2.2);
    const lim = s.failed ? 1e9 : R.mMax * G * 1.025 * (1 + 0.012 * Math.min(15, Math.hypot(s.us + hw, s.ul))), thc = Math.min(lim, M * (G + az) - s.Fy); s.Tz += (thc - s.Tz) * dt / (0.22 + dt); let Fs = 0, Fl = 0, Fy = 0;
    const bobK = s.ph === 'bob' ? 2.35 : 0, gust = o.kind === 'cruise' ? 1 : 0, L = len(), m = mas(), Om = o.kind === 'bounce' ? 8.6 : b.k === 'H' ? 30 : 15, k = m * Om * Om, zeta = o.kind === 'bounce' ? 0.05 : 0.16;
    if (s.ph === 'bob' || s.ph === 'relax') bobL += (s.w - bobL) * dt / 1.2; const Vcr = Vc;
    if (b.k !== '' && !frei) for (let i = 0; i < NSUB; i++) {
      const x = b.s - s.s, y = b.l - s.l, z = b.h - s.h - PIV, d = Math.hypot(x, y, z), nx = x / d, ny = y / d, nz = z / d, vr = (b.vs - s.us) * nx + (b.vl - s.ul) * ny + (b.vh - s.w) * nz; let F = 0; if (d > L) F = Math.max(0, k * (d - L) + 2 * zeta * Om * m * vr);
      const ax = b.vs + hw, vv = Math.hypot(ax, b.vl, b.vh), q = 0.5 * at.rho * cda() * vv; let as1 = -F * nx / m - q * ax / m, al1 = -F * ny / m - q * b.vl / m, ah1 = -G - F * nz / m - q * b.vh / m;
      if (b.k === 'L' && !b.gnd) { // Unruhe der Last in der Strömung: unter der kritischen Fahrt gedämpft, darüber angefacht
        const V = Math.hypot(s.us + hw, s.ul), u = V / Vcr, an = Math.abs(y) / L, e = u > 1 ? clampR((u * u - 1) * 0.8 + 0.25, 0, 1) * (an > 0.62 ? 0 : 1) : V > 8 ? -0.1 : -0.012; as1 += e * 0.45 * (b.vs - s.us); al1 += e * (b.vl - s.ul); if (gust) al1 += 0.05 * Math.sin(s.t * 1.1) * u; }
      if (b.fix) { b.vs = b.vl = b.vh = 0; } else { b.vs += as1 * h; b.vl += al1 * h; b.vh += ah1 * h; b.s += b.vs * h; b.l += b.vl * h; b.h += b.vh * h; }
      if (b.k === 'L') { const g = gr(b.s, b.l) + D.hc; if (b.h <= g) { if (!b.gnd && o.hand && R.vT === undefined) R.vT = -b.vh; b.h = g; if (b.vh < 0) b.vh = 0; const fr = Math.exp(-h * (F * -nz > 0.97 * m * G ? 2 : 60)); b.vs *= fr; b.vl *= fr; b.gnd = true; } else if (b.h > g + 0.04) b.gnd = false; }
      s.us += (s.fs + F * nx / M) * h; s.ul += (s.fl + F * ny / M) * h; s.w += ((s.Tz + bobK * M * (s.w - bobL) + F * nz) / M - G) * h; s.s += s.us * h; s.l += s.ul * h; s.h += s.w * h; Fs += F * nx / NSUB; Fl += F * ny / NSUB; Fy += F * nz / NSUB;
    } else if (!frei) { s.us += s.fs * dt; s.ul += s.fl * dt; s.w += (s.Tz / M - G) * dt; s.s += s.us * dt; s.l += s.ul * dt; s.h += s.w * dt; }
    b.ten = Math.hypot(Fs, Fl, Fy); const starr = s.ph === 'free' || s.ph === 'still' || s.ph === 'chase' || o.kind === 'stop', kt = dt / ((starr ? 0.06 : 0.3) + dt), ky = dt / (0.55 + dt); s.Fs += (Fs - s.Fs) * (s.ph === 'turn' ? ky : kt); s.Fl += (Fl - s.Fl) * (s.ph === 'turn' ? ky : kt); s.Fy += (Fy - s.Fy) * (s.ph === 'bob' || s.ph === 'relax' ? dt / 4 : ky);
    if (b.k !== '' && !frei && !isFinite(b.s)) { end('nan'); return false; }
    /* abgeworfene Last */
    if (p.fall && !p.gnd) { const vv = Math.hypot(p.vs, p.vl, p.vh), q = 0.5 * at.rho * D.cda * vv / Math.max(5, mL); p.vs -= q * p.vs * dt; p.vl -= q * p.vl * dt; p.vh -= (G + q * p.vh) * dt; p.s += p.vs * dt; p.l += p.vl * dt; p.h += p.vh * dt; const g = gr(p.s, p.l) + D.hc; if (p.h <= g) { p.h = g; p.gnd = true; R.tImp = s.t; R.vImp = -p.vh; } }
    if (b.k === 'L') { p.s = b.s; p.l = b.l; p.h = b.h; }
    /* Lage des Rumpfs */
    const V = Math.hypot(s.us, s.ul), va = Math.hypot(s.us + hw, s.ul), dg = 0.5 * at.rho * HK.f * va * va / M, cp = Math.cos(s.psi), sp = Math.sin(s.psi), up = Math.max(4, s.Tz / M), af = s.fs * cp + s.fl * sp + dg, ar = s.fl * cp - s.fs * sp;
    const gz = s.h - gr(s.s, s.l); if (s.failed && gz <= 0.02 && s.ph !== 'ground') { R.vLand = -s.w; set('ground'); s.us = s.ul = s.w = 0; s.h = gr(s.s, s.l); end('landed'); }
    if (o.kind === 'drop' && o.react === 'keep' && b.gnd && R.end === null) { R.vHit = -s.w; end('dragged'); }
    const tp = s.ph === 'ground' ? 0 : -Math.atan2(af, up), tr = s.ph === 'ground' ? 0 : Math.atan2(ar, up); s.pit += (tp - s.pit) * Math.min(1, dt * 6); s.rol += (tr - s.rol) * Math.min(1, dt * 6);
    if (o.kind === 'turn' && V > 5) { const q = Math.atan2(s.ul, s.us); let d = q - s.psi; d = Math.atan2(Math.sin(d), Math.cos(d)); s.psi += d * Math.min(1, dt * 4); }
    const pw = s.ph === 'ground' ? 40 : pReq(at, s.Tz, va, s.w, 0.5 * at.rho * HK.f * va * va); s.P = s.failed ? 0 : Math.min(pw, pa * 1.02); if (s.failed) { const n = s.ph === 'fail' ? 87 : s.ph === 'ground' ? 40 : s.ph === 'flare' ? 98 : 101; s.nr += (n - s.nr) * dt * (s.ph === 'ground' ? 0.35 : 1.3); } else s.nr = 100;
    ly += D.sp * (0.15 + va / 25) * Math.sin(s.t * 0.31 + 0.6) * dt * 1.6 + D.sp * (0.1 + va / 40) * 0.5 * dt;
    /* Kennwerte */
    s.t += dt; const an = angle(); if (o.kind === 'stop' && s.ph === 'stand' || o.kind === 'swing' || s.ph === 'lift') R.angMax = Math.max(R.angMax, an);
    if (o.kind === 'cruise') { const y = Math.abs(b.l - s.l), w = [y / Math.max(0.1, L)]; bk[0] = Math.max(bk[0] * (1 - 0.1 * dt), w[0]); R.swing = Math.asin(Math.min(1, bk[0])) / D2; }
    if (o.kind === 'bounce' && s.t > 1) R.tPk = Math.max((R.tPk || 1) - 0.05 * dt, b.ten / (mL * G)); if (o.kind === 'turn' && s.t > 19) R.nMax = Math.max(R.nMax || 0, b.ten / (mL * G));
    if (bare && b.k === 'H') { const w = tailGap(b, s, o.L); R.gap = Math.min(R.gap === undefined ? 99 : R.gap, w); if (w < 0.3 && R.tHit === undefined) { R.tHit = s.t; set('hit'); end('tail'); } }
    const TE = { swing: 48, stop: 45, cruise: 75, turn: 30, bare: 30, bounce: 30, drop: 60, park: 30 }[o.kind]; if (TE && s.t > TE && !o.hand) { end(o.react === 'still' ? 'still' : 'ok'); if (s.t > TE + 0.1) return false; }
    return true;
  }
  const rec = () => { R.T.push(s.t); R.PH.push(s.ph); R.BT.push(b.k + (p.line ? '-' : '') + (b.fix ? '!' : '')); const v = { s: s.s, l: s.l, h: s.h, us: s.us, ul: s.ul, w: s.w, psi: s.psi, pit: s.pit, rol: s.rol, nr: s.nr, P: s.P, as: Math.hypot(s.us + hw, s.ul), bs: b.s, bl: b.l, bh: b.h, qs: p.s, ql: p.l, qh: p.h, ly, ten: b.ten, ang: angle(), th: s.Tz }; for (const c of CHAN) R[c].push(v[c]); };
  return { o, R, s, b, p, cmd, step, rec, angle, release };
}
/* Abstand des Seils zur Scheibe des Heckrotors (m), in Achsen des Rumpfs. Das leichte Seil hängt in der Strömung durch (siehe seilB) */
function seilB(b, s, L, n) {   // Punkte vom Haken zum Ende, in Rumpfachsen (vorn, oben)
  const x = b.s - s.s, y = b.h - s.h - PIV, c = Math.cos(s.pit), q = Math.sin(s.pit), P = []; for (let i = 0; i <= n; i++) { const u = i / n, X = x * u, Y = y * u; P.push([X * c + Y * q, Y * c - X * q + PIV]); } return P;
}
function tailGap(b, s, L) { let g = 99; for (const [x, y] of seilB(b, s, L, 24)) g = Math.min(g, Math.hypot(x - TRP[0], y - TRP[1]) - TRP[2]); return g; }
const TMAX = { park: 30, job: 220, swing: 49, stop: 46, cruise: 80, turn: 31, bare: 36, bounce: 31, drop: 60 }, FLC = new Map();
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), k = JSON.stringify(o); if (FLC.has(k)) return FLC.get(k); const Q = mkSim(o), R = Q.R; Q.rec();
  while (Q.s.t < TMAX[o.kind]) { const go = Q.step(); Q.rec(); if (!go) break; }
  R.n = R.T.length; R.last = R.T[R.n - 1]; if (R.end === null) R.end = 'time'; if (R.tEnd === undefined) R.tEnd = R.last; if (FLC.size > 60) FLC.clear(); FLC.set(k, R); return R;
}
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1), i = Math.max(0, Math.min(R.n - 2, Math.floor(f))), k = f - i, j = Math.min(R.n - 1, Math.round(f)), h = { t, ph: R.PH[j], b: R.BT[j] }, sp = R.BT[i] !== R.BT[i + 1]; for (const c of CHAN) h[c] = sp && ['bs', 'bl', 'bh', 'ten', 'ang'].includes(c) ? R[c][j] : lerpR(R[c][i], R[c][i + 1], k); return h; }
if (typeof module !== 'undefined') module.exports = { HK, LOADS, KIND, CHAN, SITE, HUT, Y0, G, KTM, FTM, FPM, D2, PIV, TRP, hAt, groundR, atmo, pAv, pReq, hogeM, liftM, downwash, washAt, period, periodF, trail, mkSim, flight, stateAt, tailGap };
