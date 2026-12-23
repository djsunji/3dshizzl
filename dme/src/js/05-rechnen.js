// Rechenkern des Modells «DME from the Inside» (auch mit node prüfbar, siehe ../pruefen.js): Laufzeit und Entfernung, Kanäle und
// Frequenzpaare, Impulspaare und Decoder, Antworten vieler Flugzeuge (Stroboskop), Suchtor mit Gedächtnis, Umweg über den Berg,
// Schrägentfernung und angezeigtes Tempo, Flüge, Sichtlinie über der Erdkrümmung, Auslastung der Station, DME/DME, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft über Meer.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const sst = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const h01 = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + (c || 0) * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

/* ---------- Flugplatz und Anlagen ---------- */
// Waldau (erfunden, wie in ils/): Piste 09/27, 2,600 m, 1,400 ft.
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6, TCH = 50;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
// WAL: DVOR/DME nördlich des Platzes. IWAL: DME des ILS am Gleitwegmast, 300 m nach der Schwelle. BRG: DME auf einem Berg im Süden.
// Höhen (ft) setzt das Gelände beim Start.
const STN = {
  WAL: { k: 'WAL', id: 'WAL', n: 'Waldau VOR/DME', f: 113.3, x: 0.6, z: -2.9, ft: 1430, zero: 0 },
  IWAL: { k: 'IWAL', id: 'IWAL', n: 'ILS DME 27', f: 109.5, x: THR27.x - 0.3, z: 0.12, ft: 1440, zero: 0.3 / NMK },
  BRG: { k: 'BRG', id: 'BRG', n: 'Berg DME', f: 116.4, x: 13.6, z: 14.6, ft: 6000, zero: 0 },
};

/* ---------- Laufzeit ---------- */
const CKM = 0.299792458;                                     // km je µs
const USNM = 2 * NMK / CKM;                                  // µs je NM, hin und zurück: 12.36
const MODES = { X: { qi: 12, qr: 12, dl: 50 }, Y: { qi: 36, qr: 30, dl: 56 } };   // Abstand im Paar (Frage, Antwort), Verzögerung am Boden
const PW = 3.5;                                              // Impulsdauer (µs)
const usOf = (nm, m) => MODES[m || 'X'].dl + nm * USNM, nmOf = (us, m) => (us - MODES[m || 'X'].dl) / USNM;
const slantNm = (p, s) => Math.hypot(p.x - s.x, p.z - s.z, (p.ft - s.ft) * FTK) / NMK;
const groundNm = (p, s) => Math.hypot(p.x - s.x, p.z - s.z) / NMK;
// Anzeige: Laufzeit minus Verzögerung; das DME des ILS antwortet entsprechend früher und zeigt null an der Schwelle
const readNm = (p, s, zeroOn) => Math.max(0, slantNm(p, s) - (zeroOn === false ? 0 : s.zero));

/* ---------- Kanäle ---------- */
// VHF-Frequenz (108.00 bis 117.95) → Kanal: 17 bis 59 für 108.0 bis 112.2, 70 bis 126 für 112.3 bis 117.9; .x5 = Y-Kanal
function chanOf(f) { const k = Math.round((f - 108) * 20), y = k % 2 === 1, t = Math.floor(k / 2); return { n: t <= 42 ? 17 + t : 70 + t - 43, m: y ? 'Y' : 'X' }; }
// Frage 1,025 bis 1,150 MHz; Antwort 63 MHz höher oder tiefer
function freqOf(c) { const q = 1024 + c.n, low = c.n <= 63, r = c.m === 'X' ? (low ? q - 63 : q + 63) : (low ? q + 63 : q - 63); return { q, r }; }
const vhfOf = c => { const t = c.n <= 59 ? c.n - 17 : c.n - 70 + 43; return 108 + t * 0.1 + (c.m === 'Y' ? 0.05 : 0); };

/* ---------- Ein Umlauf in Zeitlupe ---------- */
// T in µs seit der ersten Frage; d in km (Flugzeug – Station)
function cycle(d, m) { const M = MODES[m], a = d / CKM, back = a + M.dl; return { m, d, up: a, back, end: back + a, all: back + a + Math.max(M.qi, M.qr) + 45, q: [0, M.qi], r: [back, back + M.qr], got: [back + a, back + a + M.qr], at: [a, a + M.qi] }; }

/* ---------- Impulse und Decoder ---------- */
// Folge aus Einzelimpulsen (Störung) und Paaren; der Decoder lässt nur Paare mit richtigem Abstand (±1 µs) durch
function decode(list, gap) { const out = []; for (const a of list) if (list.some(b => Math.abs(b.t - a.t - gap) <= 1)) out.push(a.t + gap); return out; }
function pairScene(k) { for (let q = k * 40; ; q++) { const L = pairTry(q); if (decode(L, 12).length === 2 && decode(L, 30).length === 1 && L.every((p, i) => !i || p.t - L[i - 1].t > 4.5)) return L; } }
function pairTry(k) { const L = []; for (let i = 0; i < 6; i++) L.push({ t: 6 + h01(k, i, 3) * 290, own: 0 }); for (const g of [[40 + h01(k, 1, 9) * 40, 12], [140 + h01(k, 2, 9) * 40, 30], [230 + h01(k, 3, 9) * 25, 12]]) { L.push({ t: g[0], own: g[1] }, { t: g[0] + g[1], own: g[1] }); } return L.sort((a, b) => a.t - b.t); }

/* ---------- Wessen Antwort? Stroboskop ---------- */
// Zeile i: alle Antworten der Station, die das eigene Flugzeug innert WIN µs nach seiner i-ten Frage hört.
// n andere Flugzeuge mit je rund prf Fragen je Sekunde; jit: Abstand der Fragen schwankt zufällig
const WIN = 420, EFF = 0.82;                                 // Fenster (µs, 30 NM); so viele der eigenen Fragen werden beantwortet
function strobe(i, o) {
  const L = [], own = usOf(o.nm, o.m);
  if (o.sta !== false && !o.block && h01(i, 7, 1) < EFF) L.push({ t: own, k: 'own' });
  if (o.sta !== false && o.echo && h01(i, 11, 1) < EFF * 0.9) L.push({ t: own + o.echo * USNM, k: 'echo' });
  if (o.sta !== false) {
    if (o.jit) { const lam = (o.n * 25 * EFF) * WIN * 1e-6; let c = 0, q = Math.exp(-lam), s = q; const u = h01(i, 31, 5); while (u > s && c < 9) { c++; q *= lam / c; s += q; } for (let j = 0; j < c; j++) L.push({ t: h01(i, 40 + j, 6) * WIN, k: 'other' }); }
    else for (let j = 0; j < o.n; j++) { const t0 = h01(j, 3, 8) * 40000; if (t0 < WIN && h01(i, j, 9) < EFF) L.push({ t: t0, k: 'other' }); }   // alle genau 25 je Sekunde: jede Antwort kommt immer zur gleichen Zeit
  }
  return L;
}

/* ---------- Suchen, Verfolgen, Gedächtnis ---------- */
// Das Tor läuft von null nach aussen; wo mindestens jede zweite Frage eine Antwort bringt, rastet es ein (mit Lehrwerten für das Tempo)
const GATE = { v: 4.5, w: 0.6, mem: 10, track: 25, search: 140, max: 30 };
const newTrk = () => ({ st: 'search', g: 0, nm: null, tm: 0, was: null });
function stepTrk(K, dt, targets) {   // targets: Entfernungen, in denen wirklich Antworten kommen (nach innen sortiert)
  const near = targets.filter(d => Math.abs(d - K.g) < GATE.w).sort((a, b) => a - b)[0];
  if (K.st === 'search') { const g0 = K.g; K.g += GATE.v * dt; const hit = targets.filter(d => d >= g0 - GATE.w * 0.4 && d <= K.g + 0.05).sort((a, b) => a - b)[0]; if (hit !== undefined) { K.st = 'track'; K.g = hit; K.nm = hit; K.tm = 0; } else if (K.g > GATE.max) K.g = 0; }
  else if (near !== undefined) { K.st = 'track'; K.vd = K.nm === null || dt <= 0 ? 0 : clampN((near - K.nm) / dt, -0.3, 0.3); K.g = near; K.nm = near; K.tm = 0; }
  else { K.st = 'mem'; K.tm += dt; if (K.tm > GATE.mem) { K.st = 'search'; K.g = 0; K.nm = null; K.tm = 0; } }
  return K;
}
// Umweg der Antwort über einen Berg: halber zusätzlicher Weg (NM) erscheint als grössere Entfernung
const echoNm = (p, s, m) => (Math.hypot(p.x - m.x, p.z - m.z, (p.ft - m.ft) * FTK) + Math.hypot(s.x - m.x, s.z - m.z, (s.ft - m.ft) * FTK) - slantNm(p, s) * NMK) / 2 / NMK;

/* ---------- Flüge ---------- */
const FLY = {
  still: { end: 1e9 },
  over: { kt: 420, x0: -15 },                                // geradeaus nach Osten über die Station
  pass: { kt: 300, x0: -17, off: 7.4 },                      // 4 NM neben der Station vorbei
  arc: { kt: 210, r: 10 },                                   // Bogen mit 10 NM im Uhrzeigersinn
  app: { kt: 140, nm: 7 },                                   // Endanflug auf Piste 27
  dd: { kt: 300 },                                           // zwischen zwei DME hindurch
};
for (const k in FLY) FLY[k].k = k;
FLY.over.end = 2 * 15 / (420 * KT / 1000); FLY.pass.end = 2 * 17 / (300 * KT / 1000); FLY.arc.end = 1.5 * Math.PI * 10 * NMK / (210 * KT / 1000);
FLY.app.end = (7 * NMK + 0.25) / (140 * KT / 1000); FLY.dd.end = 38 / (300 * KT / 1000);
const DDW = [[-9, -6], [29, 12]];                            // Weg des Flugs dd
// Lage zur Zeit t (s); o: { nm, ft, brg } für still, ft für die Flüge
function pos(scn, t, o) {
  const F = FLY[scn], W = STN.WAL, v = (F.kt || 0) * KT / 1000, r = { bank: 0, pitch: 2.5, vs: 0, kt: F.kt || 0, ph: 'fly' };
  if (scn === 'still') { const h = (o.ft - W.ft) * FTK, g = Math.sqrt(Math.max(0, Math.pow(o.nm * NMK, 2) - h * h)), d = dirT(o.brg); return Object.assign(r, { x: W.x + d.x * g, z: W.z + d.z * g, ft: o.ft, trk: w360(o.brg + 180), ph: 'still' }); }
  if (scn === 'over') return Object.assign(r, { x: W.x + F.x0 + v * t, z: W.z, ft: o.ft, trk: 90 });
  if (scn === 'pass') return Object.assign(r, { x: W.x + F.x0 + v * t, z: W.z - F.off, ft: o.ft, trk: 90 });
  if (scn === 'arc') { const h = (o.ft - W.ft) * FTK, R = Math.sqrt(Math.pow(F.r * NMK, 2) - h * h), a = 300 + v * t / R / D2R, d = dirT(a); return Object.assign(r, { x: W.x + d.x * R, z: W.z + d.z * R, ft: o.ft, trk: w360(a + 90), bank: Math.atan(Math.pow(F.kt * KT, 2) / (R * 1000 * G0)) / D2R }); }
  if (scn === 'app') { const u = 7 * NMK - v * t, tg = Math.tan(GPA * D2R), gp = TCH * FTK / tg, h = (u + gp) * tg / FTK; return Object.assign(r, { x: THR27.x + u, z: 0, ft: THR_FT + Math.max(0, h), trk: 270, pitch: 2.6, vs: -F.kt * 101.27 * tg, u }); }
  const [A, B] = DDW, L = Math.hypot(B[0] - A[0], B[1] - A[1]), q = v * t / L; return Object.assign(r, { x: A[0] + (B[0] - A[0]) * q, z: A[1] + (B[1] - A[1]) * q, ft: o.ft, trk: w360(Math.atan2(B[0] - A[0], -(B[1] - A[1])) / D2R) });
}
// Angezeigtes Tempo: Änderung der Schrägentfernung (kt, > 0 = Annäherung) und Zeit bis zur Station
function speedOf(scn, t, o, s) { const h = 0.5, a = pos(scn, Math.max(0, t - h), o), b = pos(scn, t + h, o), dt = t + h - Math.max(0, t - h), c = -(slantNm(b, s) - slantNm(a, s)) / dt * 3600; return { kt: c, min: Math.abs(c) > 5 ? slantNm(pos(scn, t, o), s) / Math.abs(c) * 60 : null }; }

/* ---------- Sichtlinie über der Erdkrümmung ---------- */
const RE43 = 6371 * 4 / 3, losNm = (h1, h2) => 1.23 * (Math.sqrt(Math.max(0, h1)) + Math.sqrt(Math.max(0, h2)));
const dropKm = d => d * d / (2 * RE43);
// Höhe (ft), ab der ein Flugzeug in d NM die Station (hs ft) sieht
const minFt = (d, hs) => Math.pow(Math.max(0, d / 1.23 - Math.sqrt(hs)), 2);

/* ---------- Auslastung ---------- */
// Verkehr rund um die Station: Entfernung (NM), Richtung, Höhe (ft über der Station), Sendeleistung (dB um den Mittelwert)
const CAP = 2700, IDLE = 700, DEAD = 60e-6, NAC = 240;
const FLEET = [...Array(NAC)].map((_, i) => { const u = h01(i, 1, 21), d = 9 + 185 * Math.pow(u, 0.72), hi = h01(i, 2, 21), ft = d < 30 ? 4000 + hi * 12000 : d < 70 ? 9000 + hi * 24000 : 20000 + hi * 20000; return { i, d, a: h01(i, 3, 21) * 360, ft: Math.round(ft / 1000) * 1000, db: (h01(i, 4, 21) - 0.5) * 5, trk: h01(i, 5, 21) * 360, s: h01(i, 6, 21) }; });
// Antworten je Sekunde bei D Fragen je Sekunde: nach jeder Frage ist der Empfänger rund 60 µs taub
const served = D => D / (1 + D * DEAD);
function load(n) {
  const L = FLEET.slice(0, n).map(a => { const see = a.d <= losNm(100, a.ft), srch = a.i % 20 === 7; return { a, see, rate: srch ? 150 : 24, sig: a.db - 20 * Math.log10(a.d) }; }), V1 = L.filter(q => q.see).sort((p, q) => q.sig - p.sig);
  const D = V1.reduce((s, q) => s + q.rate, 0); let sum = 0, thr = -1e9, cut = 0; for (const q of V1) { if (served(sum + q.rate) > CAP) { q.no = true; cut++; } else { sum += q.rate; q.ok = true; thr = q.sig; } }
  const rep = served(sum), far = Math.max(0, ...V1.filter(q => q.ok).map(q => q.a.d)); return { L, seen: V1.length, D, rep, squit: Math.max(0, IDLE - rep), out: Math.max(IDLE, rep), ok: V1.length - cut, no: cut, hid: L.length - V1.length, far, thr };
}

/* ---------- DME/DME ---------- */
// Schnittwinkel am Flugzeug und Fehler des Orts (95 %, NM), wenn jede Entfernung e NM genau ist
function cutAng(p, a, b) { const u = Math.atan2(a.z - p.z, a.x - p.x), v = Math.atan2(b.z - p.z, b.x - p.x); return Math.abs(w180((u - v) / D2R)); }
const ddErr = (al, e) => Math.SQRT2 * e / Math.max(0.02, Math.sin(al * D2R));
const ddOk = al => al >= 30 && al <= 150;
const RAD = 0.2;                                             // NM: Gesamtfehler eines DME/N nach Annex 10

/* ---------- Kennung ---------- */
const MORSE = { W: '.--', A: '.-', L: '.-..', B: '-...', R: '.-.', G: '--.', I: '..' };
const morse = id => { const L = []; let t = 0; for (const c of id) { for (const s of MORSE[c]) { const d = s === '-' ? 3 : 1; L.push([t, d]); t += d + 1; } t += 2; } return { L, len: t }; };

/* ---------- Übungsfragen ---------- */
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const fm = n => n.toLocaleString('en-US');
const QBANK = [
  ['prin', 'What does a DME measure?', ['The time between interrogation and reply', 'The phase between two signals', 'The Doppler shift of the carrier', 'The strength of the reply'], 'Time minus the fixed delay, multiplied by the speed of light and halved, gives the slant range.'],
  ['prin', 'Who starts the exchange in a DME system?', ['The interrogator in the aircraft', 'The ground station', 'Air traffic control', 'Both at the same time'], 'It is secondary radar turned round: the aircraft asks, the ground answers.'],
  ['prin', 'How long does the ground station of an X channel wait before it replies?', ['50 µs', '12 µs', '5 ms', 'It replies at once'], 'The receiver subtracts these 50 µs again.'],
  ['prin', 'Why does the ground station wait a fixed time before it replies?', ['So the interrogation is over before the reply starts, also very close to the station', 'To save energy', 'To find the bearing of the aircraft', 'To make the range independent of height'], 'Sender and receiver must not overlap, even at zero range.'],
  ['prin', 'Why does a DME send pulses in pairs?', ['So that single stray pulses are ignored', 'To double the range', 'To send the height too', 'One pulse for each antenna'], 'Only two pulses with the right spacing are accepted.'],
  ['prin', 'DME is best described as …', ['secondary radar in the UHF band', 'primary radar in the UHF band', 'secondary radar in the VHF band', 'a phase comparison system in the VHF band'], 'Interrogator and transponder, between 960 and 1,215 MHz.'],
  ['chan', 'In which frequency band does DME work?', ['UHF, 960 to 1,215 MHz', 'VHF, 108 to 118 MHz', 'SHF, 5,031 to 5,091 MHz', 'LF and MF, 190 to 1,750 kHz'], '108 to 118 MHz is what the pilot tunes for the VOR or ILS. The DME channel follows from it.'],
  ['chan', 'What is the difference between interrogation and reply frequency?', ['63 MHz', '60 MHz', '12 MHz', '200 kHz'], 'The reply is 63 MHz higher or lower, so sender and receiver do not disturb each other.'],
  ['chan', 'Why do interrogation and reply use different frequencies?', ['So that reflections of the interrogation are not taken for replies', 'To measure the bearing', 'To reach further at night', 'Because the ground antenna is larger'], 'An echo of the own pulse comes back on the wrong frequency and is ignored.'],
  ['chan', 'How does the pilot normally select a DME channel?', ['By tuning the VHF frequency of the paired VOR or ILS', 'By typing the UHF frequency', 'With the transponder code', 'With the ADF control panel'], 'VOR or ILS and DME are paired in frequency.'],
  ['chan', 'How many DME channels are there?', ['252', '40', '200', '63'], '126 X and 126 Y channels.'],
  ['chan', 'What is a VORTAC?', ['A VOR and a military TACAN at one place', 'A VOR without distance', 'A DME on a ship', 'Two VORs on one frequency'], 'Civil aircraft use the VOR for the bearing and the distance part of the TACAN like a DME.'],
  ['chan', 'How often is the DME identification sent when it is paired with a VOR?', ['About every 40 seconds', 'Every 10 seconds', 'Every 2 minutes', 'Only on request'], 'In the time between, the VOR identifies itself about three times.'],
  ['chan', 'How does the DME identification sound compared with that of the VOR?', ['Higher: 1,350 Hz instead of 1,020 Hz', 'Lower: 400 Hz instead of 1,020 Hz', 'Exactly the same', 'It is spoken'], 'The higher and rarer Morse code belongs to the DME.'],
  ['own', 'How does an aircraft recognise its own replies?', ['Its random interrogation rhythm: only its own replies keep the same delay', 'By an aircraft address in the reply', 'By the strength of the signal', 'By the bearing of the station'], 'The replies carry no address. This is called the jittered pulse repetition frequency.'],
  ['own', 'During the search the interrogator …', ['asks at a higher rate, up to 150 pulse pairs per second', 'asks at a lower rate than in track', 'sends no pulses', 'changes to another channel'], 'After lock-on the rate falls to about 25 per second.'],
  ['own', 'The replies stop for a few seconds. What does a DME indicator normally do?', ['It keeps the last value or carries on (memory) for about 10 s', 'It shows zero at once', 'It shows the height', 'It changes to another station'], 'If the replies stay away it starts to search again.'],
  ['own', 'A reply also arrives by way of a mountain. Which one does the DME use?', ['The first one, because the direct way is the shortest', 'The strongest one', 'The average of both', 'The last one'], 'If the direct way is blocked, the reading can be too long.'],
  ['own', 'What can a DME reading taken from a reflected reply be?', ['Too long', 'Too short', 'Always zero', 'Unchanged'], 'A detour is always longer than the straight line.'],
  ['slant', 'An aircraft passes overhead a DME station at 30,000 ft. What does the DME show?', ['About 5 NM', '0 NM', 'About 3 NM', 'About 30 NM'], '30,000 / 6,076 ≈ 4.9 NM: the height.'],
  ['slant', 'When is the difference between slant range and ground distance largest?', ['High and close to the station', 'Low and far from the station', 'High and far from the station', 'It is always the same'], 'Overhead the whole reading is height.'],
  ['slant', 'When is the DME ground speed correct?', ['Flying directly to or from the station, some distance away', 'Flying a DME arc', 'Passing abeam the station', 'Overhead the station'], 'The DME only sees how fast the slant range changes.'],
  ['slant', 'An aircraft flies a circle round a DME station. The DME ground speed shows …', ['about zero', 'the true airspeed', 'twice the ground speed', 'the wind speed'], 'The distance does not change.'],
  ['slant', 'A DME is paired with an ILS. Where does it usually read zero?', ['At the threshold or touchdown zone it serves', 'At the outer marker', 'At the localizer antenna', 'At the control tower'], 'The reply delay is adjusted. Check the chart.'],
  ['load', 'About how many aircraft can a standard DME ground station serve?', ['About 100', 'About 10', 'About 1,000', 'Without limit'], 'It is limited by about 2,700 replies per second.'],
  ['load', 'What happens when a DME station is overloaded?', ['It reduces its receiver sensitivity and answers the strongest interrogations', 'It answers the farthest aircraft first', 'It switches itself off', 'It answers on a second frequency'], 'Usually the nearest aircraft are the strongest.'],
  ['load', 'Which aircraft usually loses the DME first when the station is saturated?', ['The one farthest away', 'The nearest one', 'The lowest one', 'The fastest one'], 'Its interrogations arrive weakest.'],
  ['load', 'What does a DME station send when hardly any aircraft ask?', ['Random filler pulse pairs (squitter)', 'Nothing', 'Its position', 'Voice weather reports'], 'They keep the receivers of the aircraft adjusted and the station monitored.'],
  ['load', 'What limits the range of a DME at high level?', ['The line of sight', 'The ionosphere', 'The night effect', 'The cone of confusion'], 'UHF travels in straight lines. Reachable are up to about 200 NM.'],
  ['load', 'What is about the maximum range of a DME?', ['200 NM', '25 NM', '1,000 NM', '60 NM'], 'Only at high level and with a free line of sight.'],
  ['acc', 'What accuracy is required of a modern DME system (95 %)?', ['±0.2 NM', '±2 NM', '±5 NM', '±0.01 NM'], 'Older systems: ±0.25 NM plus 1.25 % of the distance.'],
  ['acc', 'Two DME stations give a position by …', ['the crossing of two circles', 'the crossing of two hyperbolas', 'the crossing of two radials', 'the sum of two distances'], 'Each distance is a circle round its station.'],
  ['acc', 'Which cut angle between two DME stations gives the best position?', ['90°', '30°', '10°', '180°'], 'The circles cross squarely.'],
  ['acc', 'Between which angles may an FMS normally use a pair of DME stations?', ['30° to 150°', '0° to 180°', '80° to 100°', '5° to 20°'], 'Outside this range the crossing becomes too flat.'],
  ['acc', 'Two circles of equal distance cross at two points. How does the FMS know which one is right?', ['It already knows its rough position', 'It asks ATC', 'It always takes the northern one', 'It takes the higher one'], 'Inertial position, a third DME or the last position rules one point out.'],
];
const QTYPES = ['prin', 'chan', 'own', 'slant', 'load', 'acc', 'num'];
function shuffleQ(R, type, q, a, why) { const o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(i => a[i]), c: o.indexOf(0), why }; }
function numQ(R) {
  const k = Math.floor(R() * 6), pick = L => L[Math.floor(R() * L.length)];
  if (k === 0) { const h = pick([12, 18, 24, 30, 36, 42]) * 1000, n = h / 6076.12; return ['num', `You fly overhead a DME at ${fm(h)} ft above the station. What does it read?`, [`about ${n.toFixed(1)} NM`, '0 NM', `about ${(n * 2).toFixed(1)} NM`, `about ${(n / 2).toFixed(1)} NM`], `${fm(h)} / 6,076 ≈ ${n.toFixed(1)} NM.`]; }
  if (k === 1) { const d = pick([10, 20, 40, 50, 80, 100]), t = Math.round(usOf(d)); return ['num', `The reply on an X channel arrives ${fm(t)} µs after the interrogation. One NM takes 12.36 µs there and back. What is the slant range?`, [`${d} NM`, `${(t / USNM).toFixed(0)} NM`, `${d * 2} NM`, `${d / 2} NM`], `(${fm(t)} − 50) / 12.36 ≈ ${d} NM. Do not forget the 50 µs.`]; }
  if (k === 2) { const T3 = pick([[13, 12, 5], [10, 8, 6], [5, 4, 3], [15, 12, 9], [17, 15, 8]]), h = Math.round(T3[2] * 6076.12 / 100) * 100; return ['num', `The DME reads ${T3[0]} NM, you are ${fm(h)} ft above the station. How far is it over the ground?`, [`${T3[1]} NM`, `${T3[0]} NM`, `${T3[0] - T3[2]} NM`, `${T3[0] + T3[2]} NM`], `${fm(h)} ft = ${T3[2]} NM. √(${T3[0]}² − ${T3[2]}²) = ${T3[1]} NM.`]; }
  if (k === 3) { const fl = pick([100, 160, 250, 360, 400]), hs = pick([0, 100, 400]), d = losNm(hs, fl * 100); return ['num', `How far away can an aircraft at FL${fl} receive a DME ${hs ? 'that stands ' + hs + ' ft high' : 'at sea level'}?`, [`about ${Math.round(d)} NM`, `about ${Math.round(d * 0.5)} NM`, `about ${Math.round(d * 1.6)} NM`, `about ${Math.round(d * 0.25)} NM`], `1.23 × (√${fm(fl * 100)}${hs ? ' + √' + hs : ''}) ≈ ${Math.round(d)} NM.`]; }
  if (k === 4) { const n = pick([20, 36, 45, 57, 80, 100, 114]), f = freqOf({ n, m: 'X' }); return ['num', `The aircraft interrogates channel ${n}X on ${fm(f.q)} MHz. Which reply frequency is possible?`, [`${fm(f.r)} MHz`, `${fm(f.q)} MHz`, `${fm(f.q + (f.r > f.q ? 60 : -60))} MHz`, `${fm(f.q + (f.r > f.q ? 12 : -12))} MHz`], `63 MHz apart: ${fm(f.q)} ${f.r > f.q ? '+' : '−'} 63 = ${fm(f.r)} MHz.`]; }
  const d = pick([24, 30, 40, 48, 60]), v = pick([240, 360, 480]), m = d / v * 60; return ['num', `You fly straight to a distant DME. It reads ${d} NM and ${v} kt. How long to the station?`, [`${+m.toFixed(1)} min`, `${+(m * 2).toFixed(1)} min`, `${+(m / 2).toFixed(2)} min`, `${+(m * 1.5).toFixed(1)} min`], `${d} / ${v} × 60 = ${+m.toFixed(1)} min.`];
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, D2R, THR_FT, STN, USNM, CKM, MODES, usOf, nmOf, slantNm, groundNm, readNm, chanOf, freqOf, vhfOf, cycle, decode, pairScene, strobe, WIN, GATE, newTrk, stepTrk, echoNm, FLY, pos, speedOf, losNm, minFt, dropKm, RE43, FLEET, load, served, CAP, IDLE, NAC, cutAng, ddErr, ddOk, RAD, morse, QBANK, QTYPES, makeQuestion, rng, w180, DDW };
