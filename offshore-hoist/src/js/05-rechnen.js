// Rechenkern ohne Bild (auch mit node prüfbar, siehe pruefen.js): H145 als Massenpunkt mit Rotorschub, Leistung und Drehzahl, Landung und Start auf
// dem Helideck, Triebwerksausfall, Radaranflug, bewegtes Schiffsdeck und Winde mit pendelnder Last. Leistungsmodell aus helikopter-leistung/src/js/05-rechnen.js.
// Veröffentlicht sind Masse, Leistungen und D-Wert des BK117 D-3 (H145). Punkte im Verfahren, Leistungsbedarf, Durchsacken, Deckbewegung, Turbulenz und
// Wärme im Abgas sind Lehrwerte, keine Werte aus dem Flughandbuch.
// Koordinaten eines Flugs: s nach vorn (in Landerichtung), l nach rechts, h Kufen über dem Deck oder Ziel (m). us, ul, w Geschwindigkeit über Grund (m/s).
const G = 9.81, RHO0 = 1.225, KTM = 0.514444, FTM = 0.3048, NMM = 1852, FPM = 196.85, D2 = Math.PI / 180;
const clampR = (v, a, b) => Math.max(a, Math.min(b, v)), lerpR = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clampR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HK = { n: 'H145', R: 5.4, om: 40.1, J: 2300, prof: 137, kap: 1.12, f: 1.05, fl: 4.2, mtom: 3800, m0: 3500, D: 13.54, y0: 3.3,
  gear: { aeo: 838, mcp: 653, o30: 662, o2: 574 }, eng: { aeo: 667, mcp: 575, o30: 800, o2: 775 } };
const VTOSS = 45, VY = 65, H15 = 15 * FTM, H35 = 35 * FTM;
// Orte: y = Höhe des Decks über dem Meer, D = Bezugsgrösse des Decks
const RIG = { y: 40, D: 21, t: 12.6 }, SHIPD = { y: 19.5, D: 17, t: 6.4 }, WTG = { y: 107 }, AFT = { y: 6.6, x: -30 };
const SNAG = [-3.3, 1.32];                                             // Geländer, an dem der Haken hängen bleibt (s, l)
const SITEY = { rig: RIG.y, ship: SHIPD.y, wtg: WTG.y, aft: AFT.y };
const HOI = { s: 1.15, l: 1.42, h: 2.62, cable: 90 };        // Umlenkrolle der Winde am Hubschrauber (rechts aussen), nutzbare Seillänge

/* ---------- Atmosphäre und Leistung ---------- */
function atmo(pa, oat) { const de = Math.pow(1 - 6.87559e-6 * pa, 5.25588), th = (oat + 273.15) / 288.15, sig = de / th; return { pa, oat, de, th, sig, rho: RHO0 * sig, da: (1 - Math.pow(sig, 1 / 4.25588)) / 6.87559e-6 }; }
function pLim(at, r) { const k = Math.min(1.12, at.de * Math.pow(at.th, -1.9)), two = r === 'aeo' || r === 'mcp' ? 2 : 1; return Math.min(HK.gear[r], HK.eng[r] * k * two); }
function geK(ge, ua, vh) { const z = Math.max(0, ge) + HK.y0, q = Math.min(0.42, Math.pow(HK.R / (4 * z), 2) * 3.4); return 1 - q / (1 + Math.pow(ua / vh, 2)); }
function pReq(at, X, Z, ua, w, ge, nr) {
  const n = (nr === undefined ? 100 : nr) / 100, Th = Math.max(50, Math.hypot(X, Z)), A = Math.PI * HK.R * HK.R, vh = Math.sqrt(Th / (2 * at.rho * A)), Vn = (X * ua + Z * w) / Th, V2 = Math.max(0, ua * ua + w * w - Vn * Vn); let vi = vh;
  for (let i = 0; i < 9; i++) vi = 0.5 * (vi + vh * vh / Math.sqrt(V2 + (Vn + vi) * (Vn + vi) + 0.02 * vh * vh));
  const cl = Th / (HK.m0 * G) / (at.sig * n * n), prof = HK.prof * at.sig * n * n * n * (0.6 + 0.4 * Math.min(4, cl * cl)) * (1 + 4.65 * Math.pow(ua / (HK.om * HK.R * n), 2)), ind = HK.kap * Th * vi * geK(ge, ua, vh) / 1000 / Math.max(0.7, n);
  return prof + ind + Th * Vn / 1000 + 14 * n * n * n + 0.04 * ind;
}
const drag = (at, ua) => 0.5 * at.rho * HK.f * ua * Math.abs(ua);
const pHover = (at, m, wind, ge) => pReq(at, drag(at, wind || 0), m * G, wind || 0, 0, ge === undefined ? 99 : ge);
// Grösste Masse zum Schweben ohne Bodeneffekt (kg) mit der Leistung r und Wind (m/s)
function hogeM(at, r, wind) { let a = 1500, b = 6000; for (let i = 0; i < 28; i++) { const c = (a + b) / 2; if (pHover(at, c, wind) <= pLim(at, r)) a = c; else b = c; } return a; }
// Abwind: am Rotor vi, voll entwickelt unter dem Rotor doppelt so schnell (m/s)
const downwash = (at, m) => 2 * Math.sqrt(m * G / (2 * at.rho * Math.PI * HK.R * HK.R));

/* ---------- Wind an der Plattform ---------- */
// Bohrturm und Turbinen stehen im Westen (270°) des Decks. Weht der Wind von dort, liegt das Deck in Wirbeln und Abgas.
const angD = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
const wakeK = wd => Math.exp(-Math.pow(angD(wd, 270) / 34, 2)), plumeK = wd => Math.exp(-Math.pow(angD(wd, 292) / 21, 2));
// Turbulenz: Streuung der senkrechten Windgeschwindigkeit über dem Deck (m/s); Grenze 1.75 nach CAP 437
const sigW = (wd, ws) => ws * KTM * (0.035 + 0.105 * wakeK(wd));
// Erwärmung über dem Deck (°C, 3-Sekunden-Mittel); Grenze 2 °C nach CAP 437
const dTemp = (wd, ws) => ws < 3 ? 0 : 7.5 * plumeK(wd) * clampR(ws / 12, 0, 1) * Math.exp(-Math.max(0, ws - 14) / 26);
// Landerichtung (°): so weit wie möglich gegen den Wind, höchstens 30° von der Querrichtung, damit die Plattform immer seitlich bleibt
function hdgOf(wd) { const b = Math.abs(angD(wd, 180)) <= 90 ? 180 : 360; return ((b + clampR(angD(wd, b), -30, 30)) + 360) % 360; }
const sideOf = hdg => Math.abs(angD(hdg, 180)) < 90 ? -1 : 1;        // Hubschrauber auf der freien Seite: links (−1) oder rechts (1) vom Deck

/* ---------- Bewegung des Schiffs ---------- */
// hs = Wellenhöhe (m). p Nicken, r Rollen (Grad), y Heben (m), v Hebegeschwindigkeit (m/s). Ruhige Abschnitte kehren etwa alle 45 s wieder.
function deckM(t, hs) {
  const e = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (t - 6) / 46), 1.2), S = (a, T, f) => a * Math.sin(2 * Math.PI * t / T + f), C = (a, T, f) => a * 2 * Math.PI / T * Math.cos(2 * Math.PI * t / T + f);
  return { p: hs * e * (S(0.62, 7.9, 0.4) + S(0.38, 6.3, 2.1)), r: hs * e * (S(0.75, 10.7, 1.2) + S(0.35, 8.6, 0.2)), y: hs * e * (S(0.3, 8.4, 0) + S(0.2, 7.1, 1.1)), v: hs * e * (C(0.3, 8.4, 0) + C(0.2, 7.1, 1.1)), e };
}
const LIMD = { ang: 3, v: 1.0 };                                      // Lehrwerte: Nicken und Rollen 3°, Hebegeschwindigkeit 1 m/s
const inclin = m => Math.hypot(m.p, m.r);
const deckOk = m => Math.abs(m.p) <= LIMD.ang && Math.abs(m.r) <= LIMD.ang && Math.abs(m.v) <= LIMD.v;
function motionMax(hs) { let p = 0, r = 0, v = 0; for (let t = 0; t < 300; t += 0.25) { const m = deckM(t, hs); p = Math.max(p, Math.abs(m.p)); r = Math.max(r, Math.abs(m.r)); v = Math.max(v, Math.abs(m.v)); } return { p, r, v }; }

/* ---------- Ein Flug ---------- */
const KIND = {
  park: { site: 'rig', react: [] },
  ldg: { site: 'rig', react: ['norm', 'before', 'after', 'red'] },
  dep: { site: 'rig', react: ['norm', 'pre', 'rp', 'late'] },
  ara: { site: 'rig', react: ['see', 'miss'] },
  ship: { site: 'ship', react: ['wait', 'now', 'dep'] },
  wtg: { site: 'wtg', react: ['norm', 'oei'] },
  vessel: { site: 'aft', react: ['hi', 'free', 'snag'] },
};
const FDEF = { kind: 'ldg', react: 'norm', prof: 'offset', mass: 3300, oat: 15, pa: 0, ws: 20, wdir: 180, hs: 2.5, night: false, hh: 11, rph: 6, hand: false };
const CHAN = ['s', 'l', 'h', 'us', 'ul', 'w', 'psi', 'pit', 'rol', 'nr', 'P', 'Pm', 'as', 'bs', 'bh', 'bl', 'L', 'sw', 'ten'];
const DT = 0.05;                                                      // Zeitschritt
// Unruhe des Schwebens: ruhige Summe aus Sinus, wächst mit Wind und Turbulenz
const rau = (t, f) => 0.55 * Math.sin(t * 0.71 + f) + 0.3 * Math.sin(t * 1.37 + 2.1 * f) + 0.25 * Math.sin(t * 2.23 + 0.7 * f);
function mkSim(o0) {
  const o = Object.assign({}, FDEF, o0), site = KIND[o.kind].site, y0 = SITEY[site], hdg = o.hdg !== undefined ? o.hdg : hdgOf(o.wdir), rig = site === 'rig', hoist = o.kind === 'wtg' || o.kind === 'vessel';
  const dT = rig ? dTemp(o.wdir, o.ws) : 0, at0 = atmo(o.pa, o.oat), atH = atmo(o.pa, o.oat + dT), W = o.ws * KTM, rel = angD(o.wdir, hdg) * D2, hw = W * Math.cos(rel), cw = W * Math.sin(rel), side = rig ? sideOf(hdg) : -1, sg = rig ? sigW(o.wdir, o.ws) : 0.035 * W, dR = (site === 'ship' ? SHIPD.D : RIG.D) / 2;
  // Aufsetzpunkt: der Pilot sitzt über dem gelben Kreis, der Mast steht dann vor der Deckmitte
  const TS = site === 'ship' ? 3 : rig && o.kind !== 'park' ? 4 : 0;
  const off = o.prof === 'offset' || site === 'ship', gate = off ? { s: TS - (site === 'ship' ? 8 : 10), l: side * (dR + HK.R + 4.6), h: 8, v: 0 } : { s: TS - 19, l: side * 9, h: 9, v: 5 }, out = side * (dR + HK.R + 5.5);
  const R = { o, site, hdg, side, TS, hw, cw, at: at0, atH, dT, sg, gate, dR, T: [], PH: [], BT: [], dt: DT, ev: {}, tFail: null, tRec: null, tC: null, tRP: null, tV: null, tTD: null, end: null, marks: {} };
  for (const c of CHAN) R[c] = [];
  const s = { t: 0, s: 0, l: 0, h: 0, us: 0, ul: 0, w: 0, fs: 0, fl: 0, nr: 100, psi: 0, pit: 0, rol: 0, gnd: false, sup: 0, P: 0, Pm: 0, ph: '', tp: 0, as: 0, failed: false, rec: false };
  const b = { on: false, k: 'none', s: 0, h: 0, l: 0, vs: 0, vh: 0, vl: 0, L: 0.9, slack: false, ten: 0, cut: false, snag: false, line: false }, cmd = { s: 0, l: 0, h: o.hh, c: 0 };
  const set = p => { if (s.ph !== p) { s.ph = p; s.tp = s.t; if (R.ev[p] === undefined) R.ev[p] = s.t; } }, since = () => s.t - s.tp, m = () => o.mass + (b.on && b.k === 'two' ? 0 : 0);
  const srv = (g, x, u, vm, am) => clampR((clampR((g - x) * 0.55, -vm, vm) - u) * 1.15, -am, am), fail = () => { if (!s.failed) { s.failed = true; R.tFail = s.t; R.xF = [s.s, s.l, s.h]; } }, end = e => { if (R.end === null) { R.end = e; R.tEnd = s.t; } };
  const ship = t => site === 'ship' || site === 'aft' ? deckM(t + (o.t0 || 0), o.hs) : null;
  // Höhe der Fläche unter einem Punkt, bezogen auf das Ziel (m), und ihre Geschwindigkeit
  const surf = (a, q, t) => { if (site === 'ship') { const D = ship(t); return Math.hypot(a, q) < dR + 0.4 ? [D.y + a * Math.sin(D.p * D2) - q * Math.sin(D.r * D2), D.v] : [-y0, 0]; } if (site === 'aft') { const D = ship(t), x = AFT.x; return Math.abs(a) < 13 && Math.abs(q) < 8 ? [D.y + x * Math.sin(D.p * D2), D.v + x * D2 * (ship(t + 0.05).p - ship(t - 0.05).p) / 0.1] : [-y0, 0]; } if (site === 'wtg') return Math.abs(a) < 2.4 && Math.abs(q) < 2.4 ? [0, 0] : q > 2 && q < 14 && Math.abs(a) < 2.4 ? [-0.4, 0] : [-y0, 0]; return Math.hypot(a, q) < dR + 0.4 ? [0, 0] : [-y0, 0]; };
  R.surf = surf; R.y0 = y0;
  /* Anfang */
  if (o.kind === 'park') { s.gnd = true; set('park'); }
  else if (o.kind === 'ldg') { const X = 620; s.s = gate.s - X; s.us = Math.min(27, gate.v + Math.sqrt(2 * 0.55 * X)); s.h = gate.h + X * Math.tan(5.5 * D2); s.l = gate.l; s.w = -s.us * Math.tan(5.5 * D2); set('app'); }
  else if (o.kind === 'dep') { s.s = 4.8; s.h = 0; s.gnd = true; set('ready'); }
  else if (o.kind === 'ara') { s.s = -4.35 * NMM; s.h = 1500 * FTM - y0; s.us = 70 * KTM; set('faf'); }
  else if (o.kind === 'ship') { if (o.react === 'dep') { s.gnd = true; s.s = TS; set('sit'); } else { s.s = -70; s.l = gate.l; s.h = 13; s.us = 7; set('app'); } }
  else { s.s = -62; s.l = -9; s.h = o.hh + 8; s.us = 8; set('app'); if (o.hand) { s.s = -HOI.s - 3; s.l = -HOI.l - 2; s.h = o.hh; s.us = 0; cmd.s = s.s; cmd.l = s.l; set('hand'); Object.assign(b, { on: true, k: 'man', L: 2.5, s: -3, l: -2, h: o.hh + HOI.h - 2.5 }); } }
  s.as = Math.hypot(s.us + hw, s.ul + cw); s.sup = s.gnd ? 60 : pReq(at0, drag(at0, s.as), o.mass * G, s.as, s.w, 99);
  const MDH = (o.night ? 300 : 200) * FTM - y0;
  let commitD = 1, shipT = null, wOK = 0;
  /* Der Pilot: gewünschte Beschleunigung nach vorn und rechts, gewünschtes Steigen */
  function pilot() {
    const AS = 2.7 - 0.09 * clampR(hw, -4, 11);      // gegen den Wind genügt weniger Neigung
    const c = { as: 0, al: 0, wd: 0, kw: 1.7, lo: -5 }, X = gate.s - s.s, ias = (s.us + hw) * Math.sqrt(at0.sig), V1 = VTOSS * KTM;
    const fahr = () => { c.as = clampR((VY * KTM - hw - s.us) * 0.5, -1.2, 1.5); c.al = srv(0, 0, s.ul, 1, 1); };
    switch (s.ph) {
      case 'park': case 'sit': case 'stop': break;
      case 'app': {
        if (hoist) { const ts = -HOI.s, tl = -HOI.l; c.as = clampR((Math.sign(ts - s.s) * Math.min(8, Math.sqrt(2 * 0.7 * Math.abs(ts - s.s))) - s.us) * 1.1, -1.3, 1); if (Math.abs(ts - s.s) < 2) c.as = srv(ts, s.s, s.us, 1, 0.8); c.al = srv(tl, s.l, s.ul, 2.2, 0.8); c.wd = (o.hh - s.h) * 0.45; if (Math.hypot(ts - s.s, tl - s.l) < 0.45 && Math.hypot(s.us, s.ul) < 0.3) set('settle'); break; }
        if (o.react === 'dep') break;
        const vt = Math.min(27, gate.v + Math.sqrt(2 * 0.55 * Math.max(0, X))), k = Math.tan((site === 'ship' ? 4 : 5.5) * D2); c.as = clampR((vt - s.us) * 1.0, -1.7, 1.2); c.al = srv(gate.l, s.l, s.ul, 6, 1.4); c.wd = -s.us * k + (gate.h + Math.max(0, X) * k - s.h) * 0.6;
        if (off) { if (X < 3) c.as = srv(gate.s, s.s, s.us, 1.5, 1.2); if (Math.abs(X) < 0.7 && Math.abs(s.us) < 0.4) set('hold'); } else if (X < 0.5) { set('commit'); }
        break;
      }
      case 'hold': c.as = srv(gate.s, s.s, s.us, 1.5, 1); c.al = srv(gate.l, s.l, s.ul, 1.5, 1); c.wd = (gate.h - s.h) * 0.8; if (since() > (o.kind === 'ara' ? 1.5 : 3)) set('commit'); break;
      case 'commit': case 'oland': {
        const d = Math.hypot(s.s - TS, s.l), vm = Math.min(s.ph === 'oland' ? 4 : 3.4, 0.35 + Math.sqrt(2 * 0.5 * d)); if (R.tC === null) { R.tC = s.t; commitD = Math.max(d, 1); }
        c.as = clampR(((TS - s.s) / Math.max(d, 0.5) * vm - s.us) * 1.3, -1.6, 1.6); c.al = clampR((-s.l / Math.max(d, 0.5) * vm - s.ul) * 1.3, -1.6, 1.6); if (d < 1.2) { c.as = srv(TS, s.s, s.us, 1, 1); c.al = srv(0, s.l, s.ul, 1, 1); }
        const hh = site === 'ship' ? 4.2 : 1.6; c.wd = clampR((hh + (gate.h - hh) * Math.pow(clampR(d / commitD, 0, 1), 0.8) - s.h) * 1.1, -2.2, 1.5); if (d < 0.8 && Math.hypot(s.us, s.ul) < 0.6 && s.h < hh + 0.8) set(site === 'ship' ? 'watch' : 'land'); break;
      }
      case 'watch': { c.as = srv(TS, s.s, s.us, 1, 1); c.al = srv(0, s.l, s.ul, 1, 1); c.wd = (4.2 - s.h) * 0.8; const lead = [1.2, 2.4, 3.6, 4.8].map(q => ship(s.t + q)); wOK = lead.every(D => inclin(D) < 1.3 * Math.max(0.55, o.hs / 3) && Math.abs(D.v) < 0.45 * Math.max(0.6, o.hs / 3)) ? wOK + DT : 0; if (o.react === 'now' ? ship(s.t + 2.4).v > 0.42 * o.hs * 0.5 && ship(s.t).e > 0.72 : wOK > 0.25) { set('land'); shipT = s.t; } if (since() > 75) end('wait'); break; }
      case 'land': c.as = srv(TS, s.s, s.us, 0.8, 1); c.al = srv(0, s.l, s.ul, 0.8, 1); c.wd = site === 'ship' ? -1.5 : s.failed ? -0.9 : -0.65; c.kw = 2.4; break;
      case 'go': {        // Durchstarten neben dem Deck: Nase tief, Höhe gegen Fahrt, dann steigen
        const lo = -(y0 - 16); c.as = ias < V1 ? AS : 1.1 * clampR((VY * KTM - hw - s.us) * 0.5, -1, 1); c.al = rig ? srv(o.kind === 'dep' ? 0 : Math.sign(gate.l) * Math.max(Math.abs(s.l), Math.abs(out)), s.l, s.ul, 3, 1.5) : srv(gate.l * 1.2, s.l, s.ul, 3, 1.5);
        const over = Math.hypot(s.s, s.l) < dR + 7; c.wd = !s.failed ? 2.5 : ias >= V1 - 0.5 ? 4 : over && o.kind === 'dep' ? 0.4 : s.h > lo + 8 ? -4 : (lo + 3 - s.h) * 0.6; if (ias >= V1 && s.w > 0.3 && R.tV === null) { R.tV = s.t; R.hV = s.h; } if (R.tV !== null && s.t > R.tV + 7) end(s.failed ? 'away' : 'ga'); if (since() > 45) end('away'); break;
      }
      case 'ready': if (since() > 1.6) { s.gnd = false; set('hover'); } break;
      case 'hover': c.wd = (1.5 - s.h) * 1.1; c.as = srv(4.8, s.s, s.us, 1, 1); c.al = srv(0, s.l, s.ul, 1, 1); if (since() > 3.2) set('vert'); break;
      case 'vert': c.wd = 2.3; c.as = srv(4.8, s.s, s.us, 1, 1); c.al = srv(0, s.l, s.ul, 1, 1); if (s.h >= o.rph) { R.tRP = s.t; set('rot'); } break;
      case 'rot': c.as = AS; c.al = srv(0, s.l, s.ul, 1, 1); c.wd = ias < V1 * 0.6 ? 0.3 : 2.5; if (ias >= V1) { set('climb'); R.tV = s.t; } break;
      case 'climb': fahr(); c.wd = 5; if (since() > 9) end('ok'); break;
      case 'rej': c.as = srv(3.2, s.s, s.us, 1.6, 1.6); c.al = srv(0, s.l, s.ul, 1, 1); c.wd = -Math.min(3.6, 0.5 + s.h * 0.55); c.kw = 2.4; break;
      /* Radaranflug: Sinken ab 4 NM auf MDH, ab 1.5 NM weg vom Ziel versetzt, spätestens bei 0.75 NM entscheiden */
      case 'faf': case 'mdh': case 'offs': {
        const d = Math.hypot(s.s, s.l), vG = 70 * KTM; c.as = clampR((vG - Math.abs(s.ul) * 0.1 - s.us) * 0.6, -1, 1); const sl = 0.075; c.wd = d > 4 * NMM ? (1500 * FTM - y0 - s.h) * 0.3 : s.h > MDH + 1.5 ? -Math.min(vG * sl * 1.0, (s.h - MDH) * 0.35 + 0.2) : (MDH - s.h) * 0.5;
        if (s.ph === 'faf' && s.h < MDH + 4) set('mdh'); if (d < 1.5 * NMM && s.ph !== 'offs') { set('offs'); } c.al = s.ph === 'offs' ? clampR((side * vG * Math.sin(12 * D2) - s.ul) * 0.7, -1.4, 1.4) : srv(0, s.l, s.ul, 3, 1);
        if (d <= 0.75 * NMM) { R.marks.map = [s.s, s.l, s.h]; set(o.react === 'miss' ? 'miss' : 'vis'); } break;
      }
      case 'vis': { const d = Math.max(0, X), vt = Math.min(36, Math.sqrt(2 * 0.5 * d) + 0.2); c.as = clampR((vt - s.us) * 1, -1.5, 1); c.al = srv(gate.l, s.l, s.ul, 9, 1.6); c.wd = clampR((Math.max(gate.h, Math.min(MDH, gate.h + d * Math.tan(5 * D2))) - s.h) * 0.6, -3, 2); if (X < 3) c.as = srv(gate.s, s.s, s.us, 1.5, 1.2); if (Math.abs(X) < 0.8 && Math.abs(s.us) < 0.5 && Math.abs(s.l - gate.l) < 1.5) set('hold'); break; }
      case 'miss': { const vG = 72 * KTM, a = 40 * D2 * sst(0, 9, since()); c.as = clampR((vG * Math.cos(a) - s.us) * 0.6, -1.6, 1.4); c.al = clampR((side * vG * Math.sin(a) - s.ul) * 0.7, -2.4, 2.4); c.wd = 6; if (since() > 42) end('ga'); break; }
      /* Start vom bewegten Deck: waagrecht und am höchsten Punkt */
      case 'up': c.as = since() < 1.2 ? 0 : 2.4; c.al = since() < 1.2 ? 0.5 : srv(gate.l * 0.5, s.l, s.ul, 3, 1); c.wd = 4; c.kw = 2.6; if (since() > 13) end('ok'); break;
      /* Winde */
      case 'settle': case 'lower': case 'touch': case 'swap': case 'raise': case 'line': case 'snag': case 'inn': case 'oei': {
        const z = 0.24 * (0.4 + W / 14); c.as = srv(-HOI.s + z * rau(s.t, 1.3), s.s, s.us, 0.8, 0.8); c.al = srv(-HOI.l + z * rau(s.t, 4.1), s.l, s.ul, 0.8, 0.8); c.wd = (o.hh + 0.25 * rau(s.t, 2.7) - s.h) * 0.8; if (s.ph === 'oei') { if (s.h < o.hh - 4.5 || R.drop) { R.drop = true; c.as = 2; c.wd = -1; } } break;
      }
      case 'away': c.as = 1.3; c.al = srv(-14, s.l, s.ul, 3, 1); c.wd = 2; if (since() > 11) end(R.end || 'ok'); break;
      case 'hand': c.as = srv(cmd.s, s.s, s.us, 1.2, 0.9) + 0.16 * rau(s.t, 1.3); c.al = srv(cmd.l, s.l, s.ul, 1.2, 0.9) + 0.16 * rau(s.t, 4.1); c.wd = (cmd.h + 0.2 * rau(s.t, 2.7) - s.h) * 0.7; break;
    }
    return c;
  }
  /* Ablauf der Winde */
  const surfB = () => surf(b.s, b.l, s.t), RATE = 1.25; let nHook = 0, tT = null;
  function winde() {
    if (!hoist || o.hand) { if (o.hand) b.L = clampR(b.L + cmd.c * 1.0 * DT, 0.9, 40); return; }
    const p = s.ph, free = b.k !== 'none' && !b.line, on = k => { const A = anchor(); Object.assign(b, { on: true, k, L: 0.9, s: A[0], l: A[1], h: A[2] - 0.9, vs: s.us, vl: s.ul, vh: 0, slack: false }); };
    if (p === 'settle' && since() > 2.2) { if (o.react === 'hi') { on('weight'); set('line'); } else { on('man'); b.vs += 0.5; b.vl += o.kind === 'vessel' ? 1.6 : 0.15; set('lower'); } }
    else if (p === 'line') { if (!b.slack) b.L += 2.2 * DT; else if (tT === null) tT = s.t; else if (s.t > tT + 2) { tT = null; b.line = true; on('man'); b.vl += 0.5; R.ev.lineOn = s.t; set('lower'); } }
    else if (p === 'lower') { const g = b.h - surfB()[0]; b.L += (g < 2.2 ? 0.8 : RATE) * DT; if (g < 0.75 && R.tSt === undefined) { R.tSt = s.t; } if (b.slack) { R.vT = b.vRel; R.offT = Math.hypot(b.s, b.l); R.tT = s.t; set('touch'); } }
    else if (p === 'touch') { b.L = Math.max(b.L, dist() + 0.5); if (since() > 3.2) { b.k = 'hook'; b.on = true; set('swap'); } }
    else if (p === 'swap') { const u = since(); if (o.react === 'snag') { b.snag = true; b.L = Math.max(b.L - 0.9 * DT * sst(0, 2, u), 1); if (u > 1.5 && b.ten > 3200) { set('snag'); R.tSn = s.t; } } else if (u < 2.6) b.L = Math.max(b.L - 1.0 * DT, dist()); else if (u < 7) b.L += (b.slack ? 0 : 0.9) * DT; else { b.k = 'two'; b.L = Math.max(b.L, dist()); set('raise'); } }
    else if (p === 'snag') { b.L += 1.2 * DT * (since() < 1.2 ? 1 : 0); if (since() > 2.6) { b.cut = true; b.snag = false; R.tCut = s.t; end0('cut'); set('away'); } }
    else if (p === 'raise') { b.L -= 1.1 * DT; if (o.react === 'oei' && !s.failed && b.h - surfB()[0] > 3) { fail(); set('oei'); } if (b.L < 1.0) { b.L = 1; set('inn'); } }
    else if (p === 'oei') { if (!R.drop) { b.L = Math.max(1, b.L - 1.1 * DT); if (b.L <= 1.02 && since() > 4) { end0('held'); b.on = false; b.k = 'none'; set('away'); } } else if (b.h - surfB()[0] < 0.15 && R.hit === undefined) { R.hit = s.t; } if (R.drop && since() > 9) end('drop'); }
    else if (p === 'inn') { if (since() > 1.6) { b.on = false; b.k = 'none'; b.line = false; set('away'); } }
  }
  const end0 = e => { R.res = e; }, anchor = () => [s.s + HOI.s, s.l + HOI.l, s.h + HOI.h], dist = () => { const A = anchor(); return Math.hypot(b.s - A[0], b.l - A[1], b.h - A[2]); };
  /* Last am Seil: Punktmasse, Seil zieht nur; Boden trägt; Hi-Line zieht waagrecht zum Ziel */
  function last() {
    if (!b.on) { const A = anchor(); b.s = A[0]; b.l = A[1]; b.h = A[2] - 0.9; b.ten = 0; b.vs = b.vl = b.vh = 0; return; }
    const n = 5, dt = DT / n, A1 = anchor(), M = { man: 105, two: 200, hook: 8, weight: 5 }[b.k] || 8, A0 = [A1[0] - s.us * DT, A1[1] - s.ul * DT, A1[2] - s.w * DT], T0 = []; b.ten = 0;
    for (let i = 1; i <= n; i++) {
      const q = i / n, A = [0, 1, 2].map(k => lerpR(A0[k], A1[k], q)), gst = 0.05 * W * rau(s.t + i * dt, 7.7), cd = b.k === 'hook' || b.k === 'weight' ? 0.35 : 0.055; let as = -cd * b.vs, al = -cd * b.vl + (b.cut ? 0 : gst * 0.55) + (o.kind === 'vessel' && !b.line && b.k !== 'hook' ? 0.09 * o.hs * Math.sin(b.fi = (b.fi || 0) + Math.sqrt(G / Math.max(1, b.L)) * dt) : 0), ah = -G; as += -gst * 0.2;
      if (b.line && b.k !== 'weight') { const g = Math.max(0, b.h); as += clampR(-1.0 * b.s - 0.95 * b.vs, -1.6, 1.6); al += clampR(-1.0 * b.l - 0.95 * b.vl, -1.6, 1.6); }
      const os = b.s, oh = b.h, ol = b.l; b.vs += as * dt; b.vl += al * dt; b.vh += ah * dt; b.s += b.vs * dt; b.l += b.vl * dt; b.h += b.vh * dt;
      if (b.snag) { const S = surf(0, 0, s.t); { const q = Math.min(1, dt * 2.5); b.s += (SNAG[0] - b.s) * q; b.l += (SNAG[1] - b.l) * q; b.h += (S[0] + 0.75 - b.h) * q; } b.vs = b.vl = b.vh = 0; const d = Math.hypot(b.s - A[0], b.l - A[1], b.h - A[2]); b.ten = Math.max(0, d - b.L) * 9000; continue; }
      if (!b.cut) { const x = b.s - A[0], y = b.h - A[2], z = b.l - A[1], d = Math.hypot(x, y, z); if (d > b.L) { const k = b.L / d; b.s = A[0] + x * k; b.h = A[2] + y * k; b.l = A[1] + z * k; const e = (d - b.L) / dt / dt * M; T0.push(e); b.vs = (b.s - os) / dt; b.vh = (b.h - oh) / dt; b.vl = (b.l - ol) / dt; } else T0.push(0); }
      const S = surf(b.s, b.l, s.t); if (b.h <= S[0]) { if (!b.slack) b.vRel = S[1] - b.vh; b.slack = true; b.h = S[0]; b.vh = S[1]; b.vs *= 0.8; b.vl *= 0.8; } else if (b.h > S[0] + 0.12) b.slack = false;
    }
    if (T0.length) { b.tf = (b.tf || 0) + (T0.reduce((a, c) => a + c, 0) / T0.length - (b.tf || 0)) * DT / 0.5; b.ten = clampR(b.tf, 0, 9000); } else b.tf = b.ten;   // Rucke im Seil geglättet
  }
  const rec = () => { R.T.push(s.t); R.PH.push(s.ph); R.BT.push(b.on ? (b.k + (b.line ? '+' : '') + (b.cut ? '-' : '') + (b.snag ? '!' : '')) : ''); const v = { s: s.s, l: s.l, h: s.h, us: s.us, ul: s.ul, w: s.w, psi: s.psi, pit: s.pit, rol: s.rol, nr: s.nr, P: s.P, Pm: s.Pm, as: s.as, bs: b.s, bh: b.h, bl: b.l, L: b.L, sw: b.on ? Math.hypot(b.s - s.s - HOI.s, b.l - s.l - HOI.l) : 0, ten: b.ten }; for (const c of CHAN) R[c].push(v[c]); };
  function step() {
    const dt = DT, k = o.kind, V1 = VTOSS * KTM;
    /* Störungen */
    if (!s.failed) {
      if (k === 'ldg' && o.react === 'before' && (off ? s.ph === 'hold' && since() > 1.2 : s.ph === 'app' && gate.s - s.s < 26)) fail();
      if (k === 'ldg' && o.react === 'after' && s.ph === 'commit' && Math.hypot(s.s - TS, s.l) < commitD * 0.62) fail();
      if (k === 'dep' && (o.react === 'pre' && s.ph === 'vert' && s.h > Math.min(5, o.rph * 0.75) || o.react === 'rp' && s.ph === 'rot' || o.react === 'late' && s.ph === 'climb' && since() > 1) && o.failT === undefined) fail();
      if (o.failT !== undefined && s.t >= o.failT) fail();
    }
    if (k === 'ldg' && o.react === 'red' && s.ph === 'app' && gate.s - s.s < 120 && R.tRed === undefined) R.tRed = s.t;
    if (R.tRed !== undefined && s.t > R.tRed + 1.2 && s.ph === 'app') { R.tRec = s.t; set('go'); }
    if (s.failed && !s.rec && s.t >= R.tFail + 1) { s.rec = true; R.tRec = s.t; if (k === 'ldg') { if (R.tC !== null && R.tC < R.tFail) set('oland'); else set('go'); } else if (k === 'dep') { if (R.tRP !== null && R.tRP <= R.tFail + 0.01) { if (s.ph !== 'climb') set('go'); } else set('rej'); } }
    if (k === 'ship' && o.react === 'dep' && s.ph === 'sit') { const D = ship(s.t), q = ship(s.t + 0.6); if (since() > 6 && D.y > 0.12 * o.hs && Math.abs(D.v) < 0.12 && inclin(D) < 1 && inclin(q) < 1.4) { s.gnd = false; set('up'); R.tV = s.t; } if (since() > 90) { s.gnd = false; set('up'); } }
    winde();
    const c = pilot(), over = Math.hypot(s.s, s.l) < dR && (rig || site === 'ship'), at = over || rig && Math.hypot(s.s, s.l) < 32 ? atH : at0;
    if (R.end !== null && k !== 'wtg' && k !== 'vessel' && s.t > R.tEnd + 3) return false;
    if ((k === 'wtg' || k === 'vessel') && R.end !== null && s.t > R.tEnd + 1.5) return false;
    /* Neigung folgt mit Verzug */
    s.fs += clampR(clampR(c.as, -4, 3.2) - s.fs, -4.2 * dt, 4.2 * dt); s.fl += clampR(clampR(c.al, -3, 3) - s.fl, -4.2 * dt, 4.2 * dt); if (s.gnd) s.fs = s.fl = 0;
    const as = s.us + hw, al = s.ul + cw, ua = Math.hypot(as, al), dg = drag(at, ua); s.as = ua;
    let az = s.gnd ? 0 : clampR((c.wd - s.w) * c.kw, c.lo, 3); const tb = !s.gnd && rig && Math.hypot(s.s, s.l) < 60 && !hoist ? Math.max(0, sg - 0.05 * W) * 0.9 * rau(s.t * 1.9, 0.4) : 0;
    const X = o.mass * s.fs + dg * (ua > 0.1 ? as / ua : 0), Y = o.mass * s.fl + 0.5 * at.rho * HK.fl * al * Math.abs(al), ge = s.h - surf(s.s, s.l, s.t)[0], need = a => pReq(at, Math.hypot(X, Y), Math.max(0, o.mass * (G + a)), ua, s.w + a * dt * 0.5, ge, s.nr);
    const cush = (s.ph === 'rej' || s.ph === 'oland' || s.ph === 'land') && ge < 5, lim = !s.failed ? pLim(at, s.ph === 'faf' || s.ph === 'climb' ? 'mcp' : 'aeo') : s.t - R.tFail < 30 ? pLim(at, 'o30') : pLim(at, 'o2');
    if (s.cap === undefined) s.cap = lim; if (s.failed) { if (!s.f1) { s.f1 = true; s.cap = pLim(at, 'aeo') * 0.42; } s.cap = s.cap > lim ? Math.max(lim, s.cap - 700 * dt) : Math.min(lim, s.cap + 110 * dt); } else s.cap = lim;
    const nMin = cush ? 78 : s.failed && !s.rec ? 91 : 95.5, extra = s.failed ? clampR((s.nr - nMin) / 2.5, 0, 1) * (cush ? 420 : 70) : 0, av = s.cap + extra;
    let P = s.gnd ? 70 : need(az); if (!s.gnd && P > av) { let a = -6, z = az; for (let i = 0; i < 14; i++) { const q = (a + z) / 2; if (need(q) > av) z = q; else a = q; } az = a; P = need(az); }
    const sp = clampR(P + (100 - s.nr) * 45, 0, s.cap); s.sup += (sp - s.sup) * Math.min(1, dt * 8); const om = HK.om * s.nr / 100; s.nr = clampR(s.nr + (s.sup - P) * 1000 / (HK.J * om) / HK.om * 100 * dt, 60, 101.5); if (!s.failed) s.nr = Math.max(s.nr, 99); s.P = s.sup; s.Pm = lim;
    /* Lage und Bewegung */
    const D = ship(s.t), gp = D && s.gnd && k === 'ship' ? D.p * D2 : 0, gr = D && s.gnd && k === 'ship' ? D.r * D2 : 0, tp = s.gnd ? gp : -Math.atan2(X, Math.max(0.4 * o.mass * G, o.mass * (G + az))), tr = s.gnd ? gr : Math.atan2(Y, Math.max(0.4 * o.mass * G, o.mass * (G + az))) - 0.03 * (s.gnd ? 0 : 1); s.pit += (tp - s.pit) * Math.min(1, dt * (s.gnd ? 14 : 5)); s.rol += (tr - s.rol) * Math.min(1, dt * (s.gnd ? 14 : 5));
    const gs = Math.hypot(s.us, s.ul), yk = sst(6, 16, gs), tpsi = Math.atan2(s.ul, Math.max(1, s.us)) * yk; s.psi += clampR((tpsi - s.psi) * 0.9, -0.35, 0.35) * dt;
    s.us += s.fs * dt; s.ul += s.fl * dt; s.w += (az + tb * 0.8) * dt; if (s.gnd) { s.us = s.ul = 0; s.w = 0; } s.s += s.us * dt; s.l += s.ul * dt; s.h += s.w * dt; s.t += dt;
    const S = surf(s.s, s.l, s.t); if (s.gnd && k === 'ship') s.h = S[0];
    if (!s.gnd && s.h <= S[0] && !(s.ph === 'up' || s.ph === 'hover' || s.ph === 'vert')) { R.vTD = S[1] - s.w; R.tTD = s.t; s.gnd = true; s.h = S[0]; s.w = 0; if (S[0] < -5) { end('sea'); } else { if (D) R.incTD = inclin(ship(s.t)); end(s.failed ? 'oei' : 'ok'); if (D) { R.res = R.vTD > 2.2 || R.incTD > 2 ? 'hard' : 'soft'; } } set('stop'); }
    if (!s.failed || o.kind !== 'dep') { /* nichts */ } else { const x = dR - s.s; if (x < 2.2 && x > -8.5) R.edge = Math.min(R.edge === undefined ? 99 : R.edge, s.h + x * Math.sin(s.pit) + (x < -2 ? 1.2 * sst(2, 7, -x) : 0)); R.hLow = Math.min(R.hLow === undefined ? 999 : R.hLow, s.h + y0); }
    if (k === 'ldg' && s.failed) R.hLow = Math.min(R.hLow === undefined ? 999 : R.hLow, s.h + y0);
    if (hoist) { last(); if (b.on && (b.k === 'man' || b.k === 'two') && s.ph !== 'inn' && !b.slack) { const g = b.h - surfB()[0]; R.swMax = Math.max(R.swMax || 0, Math.hypot(b.s - s.s - HOI.s, b.l - s.l - HOI.l)); if (s.ph === 'lower' && g < 4) R.swLow = Math.max(R.swLow || 0, Math.hypot(b.s, b.l)); } }
    return true;
  }
  s.P = s.sup = s.gnd ? 70 : pHover(at0, o.mass, Math.hypot(s.us + hw, s.ul + cw));
  return { o, R, s, b, cmd, step, rec, ship };
}
const TMAX = { park: 30, ldg: 80, dep: 45, ara: 330, ship: 110, wtg: 130, vessel: 130 }, FLC = new Map();
function flight(o0) {
  const o = Object.assign({}, FDEF, o0), k = JSON.stringify(o); if (FLC.has(k)) return FLC.get(k); const Q = mkSim(o), R = Q.R; Q.rec();
  while (Q.s.t < TMAX[o.kind]) { const go = Q.step(); Q.rec(); if (!go) break; }
  R.n = R.T.length; R.last = R.T[R.n - 1]; if (R.end === null) { R.end = o.kind === 'park' ? 'ok' : 'time'; } if (R.tEnd === undefined) R.tEnd = R.last; if (R.res === undefined) R.res = R.end;
  if (FLC.size > 90) FLC.clear(); FLC.set(k, R); return R;
}
const num = CHAN;
function stateAt(R, t) { const f = clampR(t / R.dt, 0, R.n - 1), i = Math.min(R.n - 2, Math.floor(f)), k = f - i, h = { t, ph: R.PH[Math.min(R.n - 1, Math.round(f))], b: R.BT[Math.min(R.n - 1, Math.round(f))] }; for (const c of num) h[c] = lerpR(R[c][i], R[c][i + 1], k); return h; }
/* Start Klasse 2: ab DPATO gelingt der Weiterflug (15 ft über der Deckkante, 35 ft über dem Meer). Zwischen Rotationspunkt und DPATO liegt die Risikozeit. */
const CLP = new Map(), goOk = R => R.end !== 'sea' && (R.edge === undefined || R.edge >= H15) && (R.hLow === undefined || R.hLow >= H35);
function classPoints(o0) {
  const o = Object.assign({}, FDEF, o0, { kind: 'dep', react: 'norm' }); delete o.failT; const k = JSON.stringify([o.mass, o.oat, o.pa, o.ws, o.wdir, o.rph]); if (CLP.has(k)) return CLP.get(k);
  const N = flight(o), tB = N.tRP; let a = tB, b = N.tV + 1; const ok = t => goOk(flight(Object.assign({}, o, { failT: t }))); let tD = b; if (ok(a + 0.02)) tD = a; else { for (let i = 0; i < 6; i++) { const c = (a + b) / 2; if (ok(c)) b = c; else a = c; } tD = b; }
  const r = { tB, tD, exp: tD - tB }; if (CLP.size > 60) CLP.clear(); CLP.set(k, r); return r;
}
if (typeof module !== 'undefined') module.exports = { HK, RIG, SHIPD, HOI, G, KTM, FTM, NMM, FPM, H15, H35, VTOSS, KIND, CHAN, atmo, pLim, pHover, hogeM, downwash, wakeK, sigW, dTemp, hdgOf, sideOf, angD, deckM, deckOk, inclin, motionMax, LIMD, mkSim, flight, stateAt, classPoints, goOk, SNAG };
