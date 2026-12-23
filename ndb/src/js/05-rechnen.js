// Rechenkern des Modells «NDB & ADF from the Inside» (auch mit node prüfbar, siehe ../pruefen.js): Rahmenantenne und Hilfsantenne,
// Peilung aus allen ankommenden Wellen, Bodenwelle und Raumwelle, Küste, Echo, Gewitter, zweite Station, Rumpf und Querlage, Flüge, Fragen.
// Zwei Orte: Waldau (1 Einheit = 1 km, x Osten, z Süden, Station WLD) und die Region an der Küste der Landes (km um das NDB PIN). Höhen in ft.
const NMK = 1.852, FTK = 0.0003048, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360 || 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const sst = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const LK = typeof LANDK !== 'undefined' ? LANDK : new Function(require('fs').readFileSync(__dirname + '/04-karte.js', 'utf8') + 'return LANDK;')();

/* ---------- Orte ---------- */
// Waldau (erfunden, aus ils/): Piste 09/27, 2,600 m, 1,400 ft. Das NDB WLD steht 300 m westlich des Pistenendes.
const THR_FT = 1400, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const STN = { x: -1.6, z: -0.27, f: 350, id: 'WLD', ft: THR_FT }; STN.lam = 299792.458 / STN.f / 1000;   // Wellenlänge in km (0.857)
// Region: drei mögliche Standorte (im Land, an der Küste, weit im Land) und eine fremde Station auf derselben Frequenz
const SITES = { pin: { x: 0, z: 0, id: 'PIN' }, cst: { x: -28.4, z: 0, id: 'PIN' }, far: { x: 75, z: 0, id: 'PIN' } };
const OTH = { x: 205, z: 130, id: 'OCC', P: 400 };
const VARM = reg => (reg ? 1 : 3);                           // Missweisung am Ort des Flugzeugs, Ost
const brgT = (p, q) => w360(Math.atan2(q.x - p.x, -(q.z - p.z)) / D2R);   // rechtweisend von p nach q
const dKm = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
function isLand(x, z) { const j = Math.floor((x + LK.half) / (2 * LK.half) * LK.n), i = Math.floor((z + LK.half) / (2 * LK.half) * LK.n); if (i < 0 || j < 0 || i >= LK.n || j >= LK.n) return true; const c = LK.rows[i], b = parseInt(c[j >> 2], 16); return !!(b & (8 >> (j & 3))); }

/* ---------- Reichweite ---------- */
// Prüfungsregel: Reichweite (NM) = 2·√P über Land, 3·√P über Meer (P in Watt). Auf gemischten Wegen verbraucht jedes Stück seinen Anteil.
const rngLand = P => 2 * Math.sqrt(P), rngSea = P => 3 * Math.sqrt(P);
// Anteil: Summe von Weg / (k·NM) bis zum Punkt; in Reichweite, solange der Wert unter √P bleibt
function pathUse(s, x, z) { const L = Math.hypot(x - s.x, z - s.z), n = Math.max(1, Math.ceil(L / 3)); let u = 0; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; u += L / n / NMK / (isLand(s.x + (x - s.x) * q, s.z + (z - s.z) * q) ? 2 : 3); } return u; }
const inRange = (s, P, x, z) => pathUse(s, x, z) <= Math.sqrt(P);
function rangeAt(s, P, brg) { const d = dirT(brg), m = Math.sqrt(P); let u = 0, r = 0; while (r < 420) { u += 1 / NMK / (isLand(s.x + d.x * (r + 0.5), s.z + d.z * (r + 0.5)) ? 2 : 3); if (u > m) break; r++; } return r; }
// Feldstärke der Bodenwelle nach Norton (Näherung), Erde mit σ: Meer 4 S/m, Land 3 mS/m. Einheit 1/km bei 1 km = 1
function nort(d, f, sig) { const lam = 299.792458 / f * 1, x = 18000 * sig / f, p = Math.PI * d * 1000 / (lam * x), A = (2 + 0.3 * p) / (2 + p + 0.6 * p * p); return A / Math.max(d, 0.05); }
const gLand = d => nort(d, 0.35, 0.003), gSea = d => nort(d, 0.35, 4);
// gemischter Weg: geometrisches Mittel nach dem Anteil des Meers
function gMix(s, p) { const L = dKm(s, p), n = Math.max(1, Math.ceil(L / 6)); let w = 0; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; if (!isLand(s.x + (p.x - s.x) * q, s.z + (p.z - s.z) * q)) w++; } w /= n; return Math.exp((1 - w) * Math.log(gLand(L)) + w * Math.log(gSea(L))); }

/* ---------- Raumwelle ---------- */
// Reflexion an der E-Schicht in 100 km; am Tag schluckt die D-Schicht fast alles. Stärken sind Lehrwerte.
const EH = 100, DH0 = 75, SKYR = { day: 0.006, dusk: 0.24, night: 0.3 };
function skyRay(d) { const el = Math.atan2(EH, d / 2), L = 2 * Math.hypot(EH, d / 2); return { el: el / D2R, L }; }
const skyAmp = (d, tod) => { const r = skyRay(d); return SKYR[tod] * Math.cos(r.el * D2R) / r.L; };
// Phase und Stärke wandern: die Schicht bewegt sich. In der Dämmerung schneller und mit starken Schwankungen
function skyMove(tod, t) { const k = tod === 'dusk' ? 2.2 : 1; return { ph: k * (0.31 * t + 1.1 * Math.sin(0.13 * t)), ph2: k * (0.23 * t + 0.9 * Math.sin(0.17 * t + 1)), am: tod === 'dusk' ? 1.1 + 0.6 * Math.sin(0.41 * t) : 1 + 0.18 * Math.sin(0.27 * t) }; }

/* ---------- Küste ---------- */
// Gerade Näherung der Küste der Landes: x = −30 + 0.12·Nord. Die Welle läuft über Meer etwas schneller: Brechung weg vom Lot.
const CO = { x0: -30, k: 0.12 }, CBRG = Math.atan(CO.k) / D2R, NREF = 1.04;
const coastX = z => CO.x0 - CO.k * z;                        // z nach Süden
// Brechzahl in der Höhe h (ft): der Effekt lässt mit der Höhe nach (Lehrwert)
const nAt = ft => 1 + (NREF - 1) * Math.exp(-ft / 9000);
// Schnellster Weg von s (Land) nach p (Meer): Punkt auf der Küstenlinie (Fermat)
function crossing(s, p, n) { let a = -400, b = 400; const T = z => { const x = coastX(z); return n * Math.hypot(x - s.x, z - s.z) + Math.hypot(p.x - x, p.z - z); }; for (let i = 0; i < 90; i++) { const c = a + (b - a) * 0.382, d = a + (b - a) * 0.618; if (T(c) < T(d)) b = d; else a = c; } const z = (a + b) / 2; return { x: coastX(z), z }; }
const overSea = p => p.x < coastX(p.z);
function coastal(s, p) { if (!overSea(p) || overSea(s)) return null; const q = crossing(s, p, nAt(p.ft || 0)), inc = Math.abs(w180(brgT(s, q) - CBRG)); return { q, brg: brgT(p, q), err: w180(brgT(p, q) - brgT(p, s)), ang: Math.min(inc % 180, 180 - inc % 180) }; }
const coastLine = p => Math.abs(p.x - coastX(p.z)) * Math.cos(CBRG * D2R);   // Abstand zur Küste (km)
// Schnitt der Standlinie durch die Station mit dem Kreis des wahren Abstands: dort glaubt man zu sein
function plotted(s, p, brg) { const d = dirT(brg + 180), L = dKm(s, p); return { x: s.x + d.x * L, z: s.z + d.z * L }; }

/* ---------- Antennen und Peilung ---------- */
// Rahmen: Spannung = Unterschied der beiden senkrechten Seiten, grösst wenn die Rahmenebene zur Station zeigt (Winkel 0), null quer dazu.
const loopV = a => Math.cos(a * D2R), cardV = a => (1 + Math.cos(a * D2R)) / 2;
// Peilung aus Wellen [{ b: Richtung, aus der sie kommt (relativ zur Nase), a: Stärke, ph: Phase, h: waagrecht polarisierter Anteil, hp: dessen
// Phase, g: Gruppe (verschiedene Sender sind nicht phasengleich) }]. Zwei feste, gekreuzte Rahmen; gesucht ist die Richtung mit dem kleinsten Signal quer dazu.
// q: Verstärkung längs durch den Rumpf, bank: Querlage (Grad)
function solve(W, q, bank) {
  const G = {}, k = 1 + (q || 0), cb = Math.cos((bank || 0) * D2R); let S = 0;
  for (const w of W) { const o = G[w.g || 0] || (G[w.g || 0] = { fr: 0, fi: 0, rr: 0, ri: 0, sr: 0, si: 0 }), c = Math.cos(w.b * D2R), s = Math.sin(w.b * D2R), h = w.h || 0, ar = w.a * Math.cos(w.ph || 0), ai = w.a * Math.sin(w.ph || 0), hr = h * Math.cos(w.hp || 0), hi = h * Math.sin(w.hp || 0);
    o.fr += (ar * c - hr * s) * k * cb; o.fi += (ai * c - hi * s) * k * cb; o.rr += ar * s + hr * c; o.ri += ai * s + hi * c; o.sr += ar; o.si += ai; }
  let ff = 0, rr = 0, fr = 0; for (const g in G) { const o = G[g]; ff += o.fr * o.fr + o.fi * o.fi; rr += o.rr * o.rr + o.ri * o.ri; fr += o.fr * o.rr + o.fi * o.ri; S += o.sr * o.sr + o.si * o.si; }
  const m = (ff + rr) / 2, d = Math.hypot((ff - rr) / 2, fr), big = m + d, small = Math.max(0, m - d); let a = 0.5 * Math.atan2(2 * fr, ff - rr) / D2R, sn = 0;
  // Hilfsantenne: wählt eine der beiden Seiten
  for (const g in G) { const o = G[g], u = Math.cos(a * D2R), v = Math.sin(a * D2R); sn += (o.fr * u + o.rr * v) * o.sr + (o.fi * u + o.ri * v) * o.si; } if (sn < 0) a += 180;
  return { rb: w360(a), blur: big > 0 ? Math.sqrt(small / big) : 1, sig: Math.sqrt(S), max: Math.sqrt(big) };
}
const loopTrace = (r, b) => Math.sqrt(Math.cos((b - r.rb) * D2R) ** 2 + (r.blur * Math.sin((b - r.rb) * D2R)) ** 2);   // Signal des Rahmens bei Stellung b
// Rumpf: k aus dem grössten Fehler: sin(E) = k / (2 + k)
const qK = E => { const s = Math.sin(E * D2R); return 2 * s / (1 - s); }, QE0 = 12, QE1 = 1.5;
const qeErr = (rb, E) => w180(solve([{ b: rb, a: 1 }], qK(E)).rb - rb), bankErr = (rb, bank) => w180(solve([{ b: rb, a: 1 }], 0, bank).rb - rb);

/* ---------- Kegel über der Station ---------- */
const CONE = 40;                                             // halber Öffnungswinkel ab der Senkrechten (PANS-OPS, NDB)
const elevF = (p, s) => Math.atan2((p.ft - s.ft) * FTK, dKm(p, s)) / D2R;
const coneNm = agl => agl * FTK * Math.tan(CONE * D2R) / NMK;

/* ---------- Gewitter ---------- */
const CBP = { x: 9, z: -13 };                                // Lage des Gewitters bei Waldau
// Blitzfolge: je Blitz ein Stoss, der abklingt; 0 … 1
const STROKES = (() => { const L = []; let t = 2, s = 17; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; while (t < 900) { L.push([t, 0.6 + 0.4 * R()]); t += 3.2 + 5 * R(); } return L; })();
function strokeAt(t) { const u = t % 900; let v = 0, n = 0; for (let i = 0; i < STROKES.length; i++) { const d = u - STROKES[i][0]; if (d < 0) break; if (d < 6) v = Math.max(v, STROKES[i][1] * (d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) / 0.9))); n = i; } return { v, n, age: u - STROKES[n][0] }; }

/* ---------- Echo an der Bergflanke ---------- */
const MTN = { x: -13.2, z: 5.2, L: 0.9 };                    // Punkt der Flanke, Stärke (Lehrwert, km)
function echoOf(p) { const r0 = dKm(p, STN), r1 = dKm(MTN, STN), r2 = Math.max(0.6, dKm(p, MTN)); return { a: Math.min(0.7, MTN.L * r0 / (r1 * r2)), ph: 2 * Math.PI * (r1 + r2 - r0) / STN.lam }; }

/* ---------- Empfänger ---------- */
// E: { reg, tod, P, site, oth, qe, storm, echo, off }; p: { x, z, ft, trk, bank }; t (s). Peilungen relativ zur Nase (rb), rechtweisend (qdr/qdm in der Anzeige)
function receive0(E, p, t) {
  const s = E.reg ? SITES[E.site] : STN, tb = brgT(p, s), hdg = p.trk, trb = w360(tb - hdg), d = dKm(p, s), W = []; let co = null, g = 1, el = 0, rho = 0, grey = 1;
  const nz = 0.004 * (1 + Math.sin(t * 1.3)); W.push({ b: 90 + 40 * Math.sin(t * 0.37), a: nz, g: 9 });
  if (E.reg) {
    const k = Math.sqrt(E.P / 400); g = gMix(s, p) * 40 * k; let b = tb; co = coastal(s, p); if (co) b = co.brg;
    if (!E.off) { W.push({ b: b - hdg, a: g }); const m = skyMove(E.tod, t), q = skyAmp(d, E.tod) * 40 * k * m.am; rho = q / g; const ra = skyRay(d).el * D2R; W.push({ b: tb - hdg, a: q * Math.cos(ra) * 0.5, ph: m.ph2, h: q, hp: m.ph }); }
    if (E.oth) { const dO = dKm(p, OTH), kO = Math.sqrt(OTH.P / 400), m = skyMove(E.tod, t + 50), q = skyAmp(dO, E.tod) * 40 * kO * m.am, bO = brgT(p, OTH) - hdg; W.push({ b: bO, a: gMix(OTH, p) * 40 * kO, g: 1 }, { b: bO, a: q * 0.8, ph: m.ph2, h: q * 0.6, hp: m.ph, g: 1 }); }
  } else {
    el = elevF(p, STN); const c = Math.cos(el * D2R); g = E.off ? 0 : clampN(3 / Math.max(d, 1), 0.12, 1);
    if (!E.off) { const kg = sst(90 - CONE - 12, 90 - CONE + 18, el); W.push({ b: trb, a: g * c, h: g * 0.42 * kg * Math.sin(t * 0.9), hp: 0.5 * Math.sin(t * 0.7) }); if (E.echo) { const e = echoOf(p); W.push({ b: brgT(p, MTN) - hdg, a: e.a * g, ph: e.ph }); rho = e.a; } }
    if (E.storm) { const v = strokeAt(t).v; W.push({ b: brgT(p, CBP) - hdg + 5 * Math.sin(t * 11), a: 0.02 + 1.6 * v / Math.max(1, dKm(p, CBP) / 9), g: 5 }); }
  }
  const r = solve(W, qK(E.qe || 0), p.bank); grey = clampN(g / 0.05, 0, 1);
  return { tb, trb, rb: r.rb, err: E.off ? 0 : w180(r.rb - trb), blur: r.blur, sig: r.sig, g, d, el, rho, co, off: !!E.off, wrong: false };
}

/* ---------- Flüge ---------- */
// orbit: Kreis um WLD; probe: fester Ort; over: über die Station; turn: stehende Kurve mit Querlage; echo: an den Bergen vorbei; storm: am Gewitter vorbei;
// out: Station fällt aus; reg: fester Ort in der Region; loop: Prüfrahmen am Boden (Flugzeug daneben auf dem Kreis)
const FLY = { over: { x: -13, z: -0.27, trk: 90, kt: 240, ft: 11400 }, echo: { x: -13.5, z: -5, trk: 170, kt: 200, ft: 7000 }, storm: { x: -3, z: -11, trk: 100, kt: 220, ft: 9000 }, out: { x: -13, z: 3.5, trk: 62, kt: 220, ft: 6000 } };
const ENDT = { orbit: 1e9, probe: 1e9, reg: 1e9, turn: 1e9, over: 185, echo: 110, storm: 100, out: 100 }, TFAIL = 25;
function place(scn, o, t) {
  const mv = kt => kt * KT / 1000;
  if (scn === 'reg') { const d = dirT(o.rbrg), x = d.x * o.rnm * NMK, z = d.z * o.rnm * NMK; return { x, z, ft: o.rft, trk: w360(o.rhdg), kt: 0, bank: 0, ty: 'a321', reg: true }; }
  if (scn === 'probe') { const d = dirT(o.pbrg); return { x: STN.x + d.x * o.pnm * NMK, z: STN.z + d.z * o.pnm * NMK, ft: o.pft, trk: w360(o.phdg), kt: 0, bank: o.pbank || 0, ty: 'a321' }; }
  if (scn === 'orbit' || scn === 'turn') {
    // turn: enger Kreis neben der Station mit der gewählten Querlage; Halbmesser aus Fahrt und Querlage
    const kt = scn === 'turn' ? 180 : 250, v = mv(kt), R = scn === 'turn' ? Math.min(9, v * v * 1e3 / (9.81 * Math.tan(o.bk * D2R || 0.01))) : o.onm * NMK, c = scn === 'turn' ? { x: STN.x + 7, z: STN.z + 3 } : STN, a = (scn === 'turn' ? 270 : o.obrg) + t * v / R / D2R, d = dirT(a);
    return { x: c.x + d.x * R, z: c.z + d.z * R, ft: scn === 'turn' ? 6000 : o.oft, trk: w360(a + 90), kt, bank: scn === 'turn' ? o.bk : 0, ty: 'a321', R };
  }
  const F = FLY[scn], d = dirT(F.trk), s = mv(F.kt) * t; return { x: F.x + d.x * s, z: F.z + d.z * s, ft: F.ft, trk: F.trk, kt: F.kt, bank: 0, ty: 'a321' };
}

/* ---------- Kennung ---------- */
const MORSE = { W: '.--', L: '.-..', D: '-..', P: '.--.', I: '..', N: '-.' };
// Folge [ein/aus, Dauer in Punkten]
const identSeq = id => { const L = []; [...id].forEach((c, i) => { if (i) L.push([0, 3]); [...MORSE[c]].forEach((s, k) => { if (k) L.push([0, 1]); L.push([1, s === '.' ? 1 : 3]); }); }); return L; };

/* ---------- Übungsfragen ---------- */
const rng = seed => { let s = (seed % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const QTYPES = ['ant', 'reach', 'path', 'craft', 'num'];
// [Thema, Frage, [richtig, falsch …], Begründung]
const QBANK = [
  ['ant', 'In which signal does an NDB hide the direction?', ['In none, the aircraft finds it with its antenna', 'In the phase of two tones', 'In the time between two pulses', 'In a turning beam'], 'An NDB radiates the same in all directions. The ADF measures where the wave comes from.'],
  ['ant', 'Why does an ADF look for the null and not for the maximum?', ['The null is much sharper', 'The maximum has no signal', 'The null has no 180° ambiguity', 'The maximum is only there at night'], 'Near the null the signal changes quickly with angle. Near the maximum it hardly changes.'],
  ['ant', 'When does a vertical loop antenna receive nothing from an NDB?', ['When its plane is at right angles to the direction of the station', 'When its plane points at the station', 'When the aircraft flies away from the station', 'When it is 45° to the station'], 'Then the wave reaches both vertical sides at the same moment and the voltages cancel.'],
  ['ant', 'What is the sense antenna for?', ['It removes the 180° ambiguity', 'It makes the null sharper', 'It receives the ident only', 'It removes night effect'], 'A loop has two nulls. Loop plus sense signal gives a cardioid with one null.'],
  ['ant', 'Loop and sense antenna together have a polar diagram in the shape of …', ['a cardioid', 'a figure of eight', 'a circle', 'a limaçon with two nulls'], 'The figure of eight belongs to the loop alone, the circle to the sense antenna.'],
  ['ant', 'Which frequency band may NDBs use according to ICAO?', ['190 to 1,750 kHz', '108 to 118 MHz', '329 to 335 MHz', '3 to 30 MHz'], 'LF and MF. In Europe most NDBs work between 255 and 455 kHz.'],
  ['ant', 'An NDB with emission N0N A1A: when is the BFO needed?', ['For tuning, identifying and monitoring', 'Only at night', 'Never', 'Only over the station'], 'The carrier itself is keyed and has no tone. The BFO in the receiver makes it audible.'],
  ['ant', 'An NDB with emission N0N A2A: what is special?', ['The ident is a tone on a carrier that stays on', 'The carrier is switched off during the ident', 'It carries weather only', 'It needs a VOR receiver'], 'The ident can be heard without BFO and the needle stays steady while it is sent.'],
  ['reach', 'What is the main propagation path of an NDB by day?', ['Surface wave', 'Sky wave', 'Space wave', 'Satellite path'], 'LF and MF waves follow the ground. The D layer absorbs the sky wave by day.'],
  ['reach', 'To double the range of an NDB the transmitter power must be …', ['four times as high', 'twice as high', 'eight times as high', '1.4 times as high'], 'Range grows with the square root of the power.'],
  ['reach', 'With the same power an NDB reaches farther …', ['over the sea', 'over dry sand', 'over mountains', 'over ice'], 'Salt water conducts well, so the surface wave loses less.'],
  ['reach', 'What causes night effect?', ['Sky waves that arrive together with the surface wave', 'Cold air near the ground', 'Lower transmitter power at night', 'Dew on the loop antenna'], 'The D layer disappears after sunset. The E layer sends waves back down.'],
  ['reach', 'When is night effect worst?', ['Around dusk and dawn', 'At local noon', 'At midnight only', 'In summer only'], 'The ionised layers move and change quickly then.'],
  ['reach', 'What does the needle do under night effect?', ['It hunts and the ident fades', 'It shows a steady error of 5°', 'It parks at 090', 'The flag appears'], 'Surface and sky wave change against each other all the time.'],
  ['reach', 'How do you reduce night effect?', ['Use the nearest suitable NDB', 'Use a stronger NDB far away', 'Turn the BFO off', 'Fly lower and faster'], 'Close to the station the surface wave is far stronger than the sky wave.'],
  ['reach', 'For which conditions is the promulgated range of an NDB valid?', ['By day only', 'By night only', 'By day and night', 'In winter only'], 'At night sky waves of distant stations can break the 3 : 1 protection.'],
  ['reach', 'What does the 3 : 1 protection ratio mean?', ['The wanted signal is three times stronger than any other on the frequency', 'Three stations share one frequency', 'The range at night is a third', 'The needle is damped three times'], 'It keeps bearing errors within ±5° inside the promulgated range by day.'],
  ['path', 'How does an NDB wave bend when it leaves land for the sea?', ['Away from the normal, towards the coast', 'Towards the normal, away from the coast', 'Upwards', 'Not at all'], 'It travels slightly faster over water.'],
  ['path', 'You are over the sea and plot a bearing from an inland NDB. Coastal refraction puts you …', ['too close to the coast', 'too far from the coast', 'too far from the station', 'exactly right'], 'The wave arrives more parallel to the coast than the straight line.'],
  ['path', 'When is coastal refraction greatest?', ['Small angle to the coast and station far inland', 'Wave at right angles to the coast', 'Station on the beach', 'High altitude'], 'It is strongest below 30° to the coastline.'],
  ['path', 'Which NDB gives the best bearing to an aircraft over the sea?', ['One on the coast, wave leaving at 90°', 'One 50 NM inland, wave leaving at 20°', 'The one with the highest power', 'The one with the lowest frequency'], 'Then there is hardly any bending.'],
  ['path', 'What does mountain effect look like?', ['Bearing swings while you pass, less when you climb', 'A steady error on all headings', 'A flag', 'An error only in turns'], 'Direct and reflected waves mix with changing phase.'],
  ['path', 'Which weather disturbs an ADF most?', ['Thunderstorms', 'Fog', 'Light rain', 'High pressure'], 'Lightning radiates strongly in the LF and MF bands. The needle can point at the storm.'],
  ['path', 'The ADF needle jumps to the right every few seconds and it crackles in the headset. What is likely?', ['A thunderstorm to the right', 'Night effect', 'Coastal refraction', 'The station is overhead'], 'Every lightning stroke pulls the needle for a moment.'],
  ['craft', 'What causes quadrantal error?', ['The metal airframe picks up and re-radiates the wave', 'The iron in the engines disturbs the compass', 'The sky wave', 'Low battery voltage'], 'The error is greatest when the station is 45° off the nose or the tail.'],
  ['craft', 'Heading 030°. For which bearing to the NDB is quadrantal error greatest?', ['075°', '030°', '120°', '210°'], '075° is 45° to the right of the nose.'],
  ['craft', 'Which way does quadrantal error pull the needle?', ['Towards the fore-and-aft axis', 'Towards the wing tips', 'Always to the left', 'Towards the ground'], 'The fuselage is the main electrical axis. The installation compensates for most of it.'],
  ['craft', 'When does bank (dip) error occur?', ['Only while the wings are not level', 'Only at night', 'Only over the sea', 'Only below the cloud base'], 'The tilted loop no longer sees the field of the wave correctly. Read bearings with wings level.'],
  ['craft', 'What tells you that a tuned NDB has failed?', ['The ident disappears', 'A red flag on the ADF', 'The needle always turns to 180', 'The frequency display goes blank'], 'An ADF has no failure flag for the station. Keep the ident audible in an approach.'],
  ['craft', 'What happens to the needle when you fly over an NDB?', ['It becomes erratic and then points to the tail', 'It stays on the nose', 'It points at 090 from then on', 'A flag shows FROM'], 'There is hardly any signal straight above the mast.'],
  ['craft', 'Which magnetic variation belongs to a magnetic bearing taken with an ADF?', ['The one at the aircraft', 'The one at the station', 'The one at the destination', 'None'], 'The bearing is measured from the heading, and the compass is in the aircraft.'],
  ['craft', 'Which accuracy is assumed for an ADF bearing by day inside the promulgated range?', ['±5°', '±1°', '±10°', '±0.5°'], 'It holds without thunderstorms, coast and mountains in the way.'],
];
function shuffleQ(R, type, q, a, why) { const o = a.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(i => a[i]), c: o.indexOf(0), why }; }
const fmtN = n => Math.round(n).toLocaleString('en-US');
function numQ(R) {
  const k = Math.floor(R() * 5), pick = L => L[Math.floor(R() * L.length)], nm = x => fmtN(x) + ' NM';
  const mk = (q, r, wrong, why) => { const a = [r]; for (const w of wrong) if (!a.includes(w)) a.push(w); return ['num', q, a.slice(0, 4), why]; };
  if (k === 0) { const P = pick([25, 100, 400, 900, 1600, 2500]), sea = R() < 0.5, r = (sea ? 3 : 2) * Math.sqrt(P); return mk(`An NDB transmits with ${fmtN(P)} W. About how far does it reach over ${sea ? 'the sea' : 'land'}?`, nm(r), [nm((sea ? 2 : 3) * Math.sqrt(P)), nm(r * 2), nm(r / 2), nm(r * 3)], `${sea ? 3 : 2} × √${fmtN(P)} = ${nm(r)}.`); }
  if (k === 1) { const r = pick([20, 30, 40, 50]), P = pick([50, 100, 200, 400]), f = pick([2, 3]), w = x => fmtN(x) + ' W'; return mk(`An NDB with ${P} W reaches ${r} NM. Which power is needed for ${r * f} NM?`, w(P * f * f), [w(P * f), w(P * f * f * 2), w(P * f * 1.5), w(P * f * f * f)], `Range × ${f} needs power × ${f}² = ${w(P * f * f)}.`); }
  if (k === 2) { const h = 10 * Math.floor(R() * 36), b = 10 * (1 + Math.floor(R() * 35)), r = r3(h + b) + '°'; if (b % 180 === 0) return numQ(R); return mk(`Heading ${r3(h)}° (M), ADF relative bearing ${r3(b)}°. Magnetic bearing to the station?`, r, [r3(h + b + 180) + '°', r3(h - b) + '°', r3(b - h + 90) + '°', r3(h + b + 90) + '°'], `Heading + relative bearing = ${r3(h)} + ${r3(b)} = ${r}.`); }
  if (k === 3) { const h = 10 * Math.floor(R() * 36), r = r3(h + 45) + '°'; return mk(`Heading ${r3(h)}°. Quadrantal error is greatest for a station bearing …`, r, [r3(h) + '°', r3(h + 90) + '°', r3(h + 180) + '°'], `45° off the nose: ${r3(h)} + 45 = ${r}. The same holds for 135°, 225° and 315° off the nose.`); }
  const f = pick([300, 350, 400, 500, 600]), L = 299792 / f, m = x => fmtN(x) + ' m'; return mk(`Wavelength of an NDB on ${f} kHz?`, m(L), [m(L / 10), m(L * 10), m(L / 2), m(L * 2)], `300,000 km/s ÷ ${f} kHz ≈ ${m(L)}.`);
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, D2R, STN, SITES, OTH, w180, w360, r3, dirT, brgT, dKm, isLand, rngLand, rngSea, pathUse, inRange, rangeAt, gLand, gSea, gMix, skyRay, skyAmp, SKYR, CO, CBRG, NREF, coastX, nAt, crossing, coastal, coastLine, plotted, loopV, cardV, solve, loopTrace, qK, QE0, QE1, qeErr, bankErr, CONE, coneNm, CBP, strokeAt, MTN, echoOf, receive0, FLY, place, ENDT, identSeq, QBANK, QTYPES, makeQuestion, rng };
