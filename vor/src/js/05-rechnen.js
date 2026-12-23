// Rechenkern des Modells «VOR from the Inside» (auch mit node prüfbar, siehe ../pruefen.js): die beiden 30-Hz-Signale von
// konventionellem und Doppler-VOR, Empfänger (Phasenvergleich, OBS, TO/FROM, Flagge), Echo an Hindernissen, Kegel über der Station,
// Propeller, Überwachung, Flüge, Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (Nord = −z), Höhen in ft. Radiale missweisend, Kurse rechtweisend.
const NMK = 1.852, FTK = 0.0003048, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const r3 = a => String(Math.round(w360(a)) % 360 || 360).padStart(3, '0');
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const sst = (a, b, x) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Flugplatz und Station ---------- */
// Waldau (erfunden, aus ils/): Piste 09/27, 2,600 m, 1,400 ft. Das VOR steht 300 m westlich des Pistenendes auf dem Platz.
const THR_FT = 1400, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const VAR = 3;                                               // Missweisung 3° Ost
const STN = { x: -1.6, z: -0.27, f: 113.4, id: 'WAL' };
STN.lam = 299.792458 / STN.f;
const RPS = 30, SUB = 9960, DEVI = 480, FMI = DEVI / RPS;    // Umdrehungen je s, Hilfsträger, Hub, Modulationsindex 16
const RING_D = 2 * DEVI * STN.lam / (2 * Math.PI * RPS);     // Durchmesser des Antennenkreises für 480 Hz (rund 13.5 m)
const devFor = D => Math.PI * D * RPS / STN.lam;             // Doppler-Hub (Hz) bei Durchmesser D (m)
const CONE = 40;                                             // Annex 10: Signal bis 40° Höhenwinkel verlangt, darüber der Kegel

const slant = (p, q) => Math.hypot(p.x - q.x, p.z - q.z, (p.ft - (q.ft === undefined ? THR_FT : q.ft)) * FTK);
const hDist = p => Math.hypot(p.x - STN.x, p.z - STN.z);
const brgTrue = p => w360(Math.atan2(p.x - STN.x, -(p.z - STN.z)) / D2R);
const radial = p => w360(brgTrue(p) - VAR);                  // missweisend ab Station
const elev = p => Math.atan2((p.ft - THR_FT) * FTK, hDist(p)) / D2R;
const onRadial = (mag, nm, ft) => { const d = dirT(mag + VAR); return { x: STN.x + d.x * nm * NMK, z: STN.z + d.z * nm * NMK, ft }; };
const coneNm = agl => agl * FTK / Math.tan(CONE * D2R) / NMK;
const rangeNm = (h1, h2) => 1.23 * (Math.sqrt(Math.max(0, h1)) + Math.sqrt(Math.max(0, h2)));   // Fuss, NM

/* ---------- Die beiden Signale ---------- */
// Phasen (Grad) der 30-Hz-Töne in Richtung θ: Ton = cos(ωt − Phase). am: Amplitude des Trägers, fm: Frequenz des Hilfsträgers.
// Konventionell: Bezug im FM (überall gleich), der AM-Ton dreht im Uhrzeigersinn mit. Doppler: Bezug im AM, der FM-Ton dreht im
// Gegenuhrzeigersinn. In beiden Fällen ist am − fm = Radial.
const phases = (type, th) => (type === 'dvor' ? { am: 0, fm: w360(-th) } : { am: w360(th), fm: 0 });
// Komplexe Hüllkurve des Trägers ohne Hilfsträger und Phase des Hilfsträgers zur Zeit wt (rad)
function parts(type, th, wt) { const p = phases(type, th); return { a: 1 + 0.3 * Math.cos(wt - p.am * D2R), s: FMI * Math.sin(wt - p.fm * D2R) }; }

/* ---------- Echo ---------- */
// Hindernis als Punktstreuer: Lage (km), Höhe (ft), L = Stärke (Lernwert, km). Fehler = Direktwelle plus Echo mit Gangunterschied ψ.
const at0 = (brg, km) => { const d = dirT(brg); return { x: STN.x + d.x * km, z: STN.z + d.z * km }; };
const OBST = {
  none: null,
  turbine: Object.assign({ n: 'Wind turbine', ft: THR_FT + 400, L: 0.12 }, at0(20, 1.4)),
  hangar: { n: 'Hangars', ft: THR_FT + 30, L: 0.045, x: -0.86, z: -0.292 },
};
function J1(x) { let s = 0; const n = 64; for (let i = 0; i < n; i++) { const t = Math.PI * (i + 0.5) / n; s += Math.cos(t - x * Math.sin(t)); } return s / n; }
function echoGeo(ob, p) {
  const o = OBST[ob]; if (!o) return null;
  const r0 = slant(p, STN), r1 = Math.hypot(o.x - STN.x, o.z - STN.z), r2 = Math.max(0.05, slant(p, o));
  return { rho: Math.min(0.5, o.L * r0 / (r1 * r2)), psi: 2 * Math.PI * (r1 + r2 - r0) * 1000 / STN.lam, thr: w360(brgTrue(o) - VAR), th0: radial(p) };
}
// Peilfehler (Grad) aus Stärke, Phase und Richtungen
function echoErr(type, g) {
  const d = (g.thr - g.th0) * D2R, c = g.rho * Math.cos(g.psi);
  if (type === 'dvor') return c * 2 * J1(2 * FMI * Math.sin(d / 2)) * Math.cos(d / 2) / FMI / D2R;
  const w0 = 1 + c, w1 = c + g.rho * g.rho; return Math.atan2(w1 * Math.sin(d), w0 + w1 * Math.cos(d)) / D2R;
}
// grösster möglicher Fehler an diesem Ort (über alle Gangunterschiede)
const echoMax = (type, g) => Math.max(Math.abs(echoErr(type, { ...g, psi: 0 })), Math.abs(echoErr(type, { ...g, psi: Math.PI })));
const TAU_RX = 0.7;                                          // Trägheit der Anzeige (s)

/* ---------- Propeller ---------- */
// Ein Zweiblattpropeller moduliert das Signal auch mit seiner Drehzahl. Bei 1,800 U/min sind das 30 Hz: die Nadel schwingt mit der Differenz.
const PROP_A = 6;
const propAmp = rpm => { const df = Math.abs(rpm / 60 - RPS); return PROP_A / Math.sqrt(1 + (2 * Math.PI * df * TAU_RX) ** 2); };

/* ---------- Überwachung ---------- */
// Fehler wächst ab t = 10 s mit 0.15°/s. Bei 1.0° schaltet der Monitor ab (Annex 10, Band I, 3.3.7).
const MONLIM = 1.0, FAULT0 = 10, FRATE = 0.15;
const faultAt = t => clampN((t - FAULT0) * FRATE, 0, 8);
const tOff = FAULT0 + MONLIM / FRATE;

/* ---------- Empfänger ---------- */
// E: { type, obst, rpm, fault, mon, vot }, p: { x, z, ft, vx, vz (km/s) }, t: Zeit (s), los: Sicht zur Station
// Rückgabe: true (wahres Radial), brg (gemessen), err, flag, el, am, fm (Phasen der beiden Töne), eg (Echo)
function receive0(E, p, t, los) {
  const th = E.vot ? 0 : radial(p), el = elev(p); let err = 0, flag = '';
  const eg = E.vot ? null : echoGeo(E.obst, p);
  if (eg) {
    let q = 1; if (p.vx || p.vz) { const h = 0.004, b = echoGeo(E.obst, { x: p.x + p.vx * h, z: p.z + p.vz * h, ft: p.ft }); q = 1 / Math.sqrt(1 + ((b.psi - eg.psi) / h * TAU_RX) ** 2); }
    err += echoErr(E.type, eg) * q;
  }
  if (E.rpm) err += propAmp(E.rpm) * Math.sin(2 * Math.PI * (E.rpm / 60 - RPS) * t);
  if (E.fault) { err += faultAt(t); if (E.mon && t >= tOff) flag = 'off'; }
  if (!E.vot) {
    const k = sst(CONE, 72, el);
    if (k > 0) err += k * k * 70 * (0.6 * Math.sin(t * 0.9 + 1) + 0.4 * Math.sin(t * 2.3) + 0.25 * Math.sin(t * 4.1 + 2));
    if (el > 74) flag = 'cone'; if (los === false) flag = 'los';
  }
  const brg = w360(th + err), f = phases(E.type, brg);
  return { th, brg, err, flag, el, am: f.am, fm: f.fm, eg };
}
// Kursnadel: obs = gewählter Kurs. dots > 0: Nadel rechts (nach rechts fliegen), 5 Punkte = 10°. to: 1 TO, −1 FROM, 0 unklar
function cdi(brg, obs) {
  const d = w180(brg - obs), fr = Math.abs(d) < 90, off = fr ? d : w180(brg - obs - 180);
  return { to: Math.abs(Math.abs(d) - 90) < 2 ? 0 : fr ? -1 : 1, off: fr ? -off : off, dots: clampN((fr ? -off : off) / 2, -5, 5) };
}

/* ---------- Flüge ---------- */
// orbit: Kreis um die Station; radial: gerade über die Station; low: Cessna hinter dem Berg; prop, fault: vom VOR weg; probe: fester Ort; vot: am Boden
const VOTP = [[0.05, -0.155, 90], [-1.05, -0.155, 180], [1.0, -0.155, 270]];
function place(scn, o, t) {
  const mv = (kt) => kt * KT / 1000;
  if (scn === 'orbit') { const v = mv(250), R = o.onm * NMK, a = o.obrg + t * v / R / D2R, p = onRadial(a, o.onm, o.oft), d = dirT(a + VAR + 90); return { ...p, trk: w360(a + VAR + 90), kt: 250, bank: 9, vx: d.x * v, vz: d.z * v, ty: 'a321' }; }
  if (scn === 'low') { const v = mv(105), d = dirT(LOW.trk); return { x: LOW.x + d.x * v * t, z: LOW.z + d.z * v * t, ft: LOW.ft, trk: LOW.trk, kt: 105, bank: 0, vx: d.x * v, vz: d.z * v, ty: 'c172' }; }
  if (scn === 'probe') { const p = onRadial(o.pbrg, o.pnm, o.pft); return { ...p, trk: w360(o.phdg + VAR), kt: 0, bank: 0, vx: 0, vz: 0, ty: 'a321' }; }
  if (scn === 'vot') { const q = VOTP[o.spot]; return { x: q[0], z: q[1], ft: THR_FT, trk: q[2], kt: 0, bank: 0, vx: 0, vz: 0, ty: 'a321', gnd: true }; }
  const S0 = { radial: [240, 9000, -9, 110, 'a321'], prop: [100, 4000, 4, 60, 'c172'], fault: [240, 6000, 6, 60, 'a321'] }[scn], v = mv(S0[0]), d = dirT(S0[3] + VAR), s = S0[2] * NMK + v * t;
  // radial: auf dem Radial 290 herein (Kurs 110), über die Station, auf dem Radial 110 hinaus
  return { x: STN.x + d.x * s, z: STN.z + d.z * s, ft: S0[1], trk: w360(S0[3] + VAR), kt: S0[0], bank: 0, vx: d.x * v, vz: d.z * v, ty: S0[4] };
}
const LOW = { x: -17.5, z: 3.2, ft: 5500, trk: 152 };
const ENDT = { orbit: 1e9, low: 225, radial: 18 * NMK / (240 * KT / 1000), prop: 150, fault: 60, probe: 1e9, vot: 1e9 };

/* ---------- Kennung ---------- */
const MORSE = { W: '.--', A: '.-', L: '.-..' };
// Folge [ein/aus, Dauer in Punkten]
const identSeq = id => { const L = []; [...id].forEach((c, i) => { if (i) L.push([0, 3]); [...MORSE[c]].forEach((s, k) => { if (k) L.push([0, 1]); L.push([1, s === '.' ? 1 : 3]); }); }); return L; };

/* ---------- Übungsfragen ---------- */
const rng = seed => { let s = (seed % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const QTYPES = ['sig', 'need', 'dop', 'err', 'num'];
// [Thema, Frage, [richtig, falsch …], Begründung]
const QBANK = [
  ['sig', 'What does a VOR receiver compare to find the radial?', ['The phase of two 30 Hz signals', 'The strength of two carriers', 'The time between two pulses', 'The frequency of two stations'], 'The phase difference between reference and variable signal equals the magnetic bearing from the station.'],
  ['sig', 'How is the reference signal of a conventional VOR transmitted?', ['30 Hz frequency modulated on a 9,960 Hz subcarrier', '30 Hz amplitude modulated on the carrier', '1,020 Hz tone', 'Pulse pairs'], 'The variable 30 Hz comes from the rotating pattern as AM. The reference is FM, so the two do not mix.'],
  ['sig', 'How fast does the pattern of a conventional VOR rotate?', ['30 revolutions per second', '30 revolutions per minute', '9,960 revolutions per second', '1 revolution per second'], 'That is why the variable signal is a 30 Hz tone.'],
  ['sig', 'On which radial are reference and variable signal in phase?', ['On magnetic north from the station', 'On true north from the station', 'On the runway heading', 'Abeam the station'], 'At magnetic north the phase difference is zero.'],
  ['sig', 'The phase difference between the two VOR signals is 135°. Where are you?', ['South-east of the station', 'North-west of the station', 'South-west of the station', 'North-east of the station'], 'Phase difference 135° = radial 135, seen from the station.'],
  ['sig', 'In which frequency band do VORs work?', ['108.0 to 117.95 MHz', '190 to 1,750 kHz', '329 to 335 MHz', '962 to 1,213 MHz'], 'VHF. Up to 111.95 MHz the band is shared with ILS localizers.'],
  ['sig', 'Which of these is a VOR frequency?', ['110.20 MHz', '110.30 MHz', '111.95 MHz', '109.10 MHz'], 'Between 108 and 112 MHz an even first decimal belongs to a VOR, an odd one to an ILS.'],
  ['sig', 'How do you identify a VOR?', ['Three Morse letters on a 1,020 Hz tone', 'By its frequency alone', 'By the needle movement', 'By a flashing light'], 'Tune, identify, then use it. Without ident the station must not be used.'],
  ['sig', 'Your heading changes from 090° to 180° while you stay at the same place. The VOR radial …', ['stays the same', 'changes by 90°', 'becomes its reciprocal', 'can no longer be received'], 'The radial depends on position only. An RMI needle also keeps pointing at the station.'],
  ['sig', 'Which magnetic variation applies to a VOR radial?', ['The one set at the station', 'The one at the aircraft', 'The one at the destination', 'None, radials are true'], 'The station is aligned with magnetic north. The aircraft compass plays no role.'],
  ['need', 'You are on radial 270 and OBS 090 is selected. What do you see?', ['TO, needle centred', 'FROM, needle centred', 'TO, full scale right', 'Flag'], 'The course 090 leads from the west to the station.'],
  ['need', 'Full scale deflection of a VOR course indicator means at least …', ['10° off the selected course', '2.5° off the selected course', '5 NM off the selected course', '20° off the selected course'], 'Five dots of 2°. An ILS localizer is four times as sensitive.'],
  ['need', 'What does TO/FROM depend on?', ['Aircraft position and OBS setting', 'Heading only', 'Heading and OBS setting', 'Track over ground'], 'Heading does not enter the calculation.'],
  ['need', 'OBS 360, FROM, needle two dots to the left. On which radial are you?', ['004', '356', '184', '176'], 'FROM: you are near radial 360. The course is to your left, so you are 4° clockwise of it.'],
  ['need', 'You fly over the VOR on course. What changes?', ['TO becomes FROM', 'The needle moves to the other side for good', 'The selected course changes', 'The ident stops'], 'In the cone in between the needle swings and the flag may show.'],
  ['need', 'You are abeam the VOR, 90° from the selected course. The TO/FROM indicator …', ['changes over there', 'always shows TO', 'always shows FROM', 'shows the distance'], 'The switch-over line is at right angles to the selected course.'],
  ['dop', 'What is swapped in a Doppler VOR?', ['Reference is AM, variable is FM', 'Reference is FM, variable is AM', 'Both signals are AM', 'Both signals are pulses'], 'The apparent movement of the antenna creates the FM. It carries the direction.'],
  ['dop', 'Why can your normal VOR receiver use a Doppler VOR?', ['The simulated rotation is reversed', 'It switches to a Doppler mode', 'A DVOR sends on two carriers for old receivers', 'It cannot'], 'Modulations swapped and direction reversed: the phase difference is the same.'],
  ['dop', 'Main advantage of a Doppler VOR?', ['Much smaller site errors', 'Longer range', 'No cone of confusion', 'It works below the horizon'], 'The large antenna circle makes echoes from obstacles far less harmful.'],
  ['dop', 'What moves in a Doppler VOR station?', ['Nothing, antennas are switched on one after another', 'A dish turning at 30 revolutions per second', 'The whole counterpoise', 'The central antenna'], 'About 48 fixed antennas in a circle are fed in turn.'],
  ['dop', 'What sets the 480 Hz deviation of a Doppler VOR?', ['Circle diameter, 30 revolutions per second and wavelength', 'Transmitter power', 'Height of the aircraft', 'Speed of the aircraft'], 'Source speed π × D × 30 divided by the wavelength.'],
  ['err', 'A wind turbine near a conventional VOR causes the largest bearing errors …', ['at about 90° to the direction of the turbine', 'exactly behind the turbine', 'over the station', 'on all radials alike'], 'There the echo carries a phase 90° away and pulls most.'],
  ['err', 'What is scalloping?', ['Rhythmic swings of the needle caused by reflections', 'A steady error of the receiver', 'Loss of signal over the station', 'Interference at night'], 'Direct and reflected waves go in and out of phase along the flight path.'],
  ['err', 'What should you do when the VOR needle shows small, regular swings in a propeller aircraft?', ['Change the RPM slightly', 'Turn off the transponder', 'Climb above the freezing level', 'Reset the OBS'], 'A propeller can modulate the signal close to 30 Hz.'],
  ['err', 'What does ICAO say about VOR signals above 40° elevation?', ['Coverage is not guaranteed there', 'They are the most accurate', 'They are limited to ±1°', 'They need a special receiver'], 'That leaves the cone of confusion, 50° to each side of the vertical.'],
  ['err', 'The ground monitor finds a bearing error of more than 1°. What happens?', ['Ident and navigation signals are removed or the station goes off', 'The error is corrected in flight', 'Pilots get a NOTAM by radio at once', 'Nothing, 5° are allowed'], 'It may also change to the standby transmitter.'],
  ['err', 'The VOR flag shows at low level in a valley, 25 NM from the station. Most likely reason?', ['No line of sight', 'Night effect', 'Coastal refraction', 'Cone of confusion'], 'VHF travels in straight lines. Mountains cast a shadow.'],
  ['err', 'What overall accuracy is assumed for VOR navigation on 95 % of occasions?', ['±5°', '±1°', '±10°', '±0.5°'], 'Ground station, site, receiver and pilot together.'],
  ['err', 'With a VOR test signal (VOT) and the needle centred, what should be set?', ['360 with FROM or 180 with TO', '360 with TO or 180 with FROM', 'The runway heading', '090 with FROM'], 'A VOT sends radial 360 in all directions.'],
];
function shuffleQ(R, type, q, a, why) { const o = a.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(i => a[i]), c: o.indexOf(0), why }; }
const fmtN = n => Math.round(n).toLocaleString('en-US');
function numQ(R) {
  const k = Math.floor(R() * 5), pick = L => L[Math.floor(R() * L.length)];
  const mk = (q, r, wrong, why) => { const a = [r]; for (const w of wrong) if (!a.includes(w)) a.push(w); return ['num', q, a.slice(0, 4), why]; };
  if (k === 0) { const am = 10 * Math.floor(R() * 36), d = 10 * (1 + Math.floor(R() * 34)), fm = w360(am - d); if (d % 180 === 0) return numQ(R); return mk(`Conventional VOR: the variable signal lags the reference by ${d}°. Which radial are you on?`, r3(d), [r3(d + 180), r3(360 - d), r3(d + 90), r3(d + 45)], `The lag of the variable signal is the radial: ${r3(d)}.`); }
  if (k === 1) { const nm = pick([20, 30, 40, 60, 90, 120]), g = pick([1, 2, 4, 6]), r = nm * g / 60, f = x => (x < 10 ? x.toFixed(1) : fmtN(x)) + ' NM'; return mk(`You are ${nm} NM from the VOR and ${g / 2 === 0.5 ? 'half a dot' : g / 2 + (g === 2 ? ' dot' : ' dots')} off (1 dot = 2°). How far are you beside the radial?`, f(r), [f(r * 2), f(r / 2), f(r * 4), f(r * 3)], `${g}° × ${nm} / 60 = ${f(r)}.`); }
  if (k === 2) { const fl = pick([50, 100, 160, 250, 360]), r = rangeNm(0, fl * 100), f = x => fmtN(x) + ' NM'; return mk(`Theoretical VHF range of a VOR at sea level for an aircraft at ${fl * 100 >= 1000 ? fmtN(fl * 100) : fl * 100} ft?`, f(r), [f(r * 0.6), f(r * 1.5), f(r * 2), f(r * 0.4)], `1.23 × √${fmtN(fl * 100)} = ${f(r)}.`); }
  if (k === 3) { const h = pick([6, 12, 18, 30, 36]) * 1000, r = coneNm(h), f = x => x.toFixed(1) + ' NM'; return mk(`Radius of the cone of confusion ${fmtN(h)} ft above the VOR (half angle 50°)?`, f(r), [f(r / 2), f(r * 2), f(r * 0.7), f(r * 3)], `Height ${(h * FTK / NMK).toFixed(1)} NM × tan 50° = ${f(r)}.`); }
  const rd = 10 * (1 + Math.floor(R() * 36)), to = R() < 0.5, o = to ? rd + 180 : rd; return mk(`You are on radial ${r3(rd)}. Which OBS setting centres the needle with ${to ? 'TO' : 'FROM'}?`, r3(o), [r3(o + 180), r3(o + 90), r3(o - 90)], to ? `TO uses the course towards the station: ${r3(rd)} ± 180 = ${r3(o)}.` : `FROM uses the radial itself: ${r3(o)}.`);
}
function makeQuestion(R, type, last) {
  for (let i = 0; i < 40; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(q => q[0] === ty), q = ty === 'num' ? numQ(R) : L[Math.floor(R() * L.length)]; if (q[1] !== last || i > 30) return shuffleQ(R, ...q); }
}
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, D2R, THR_FT, VAR, STN, RPS, SUB, DEVI, FMI, RING_D, devFor, CONE, radial, elev, onRadial, coneNm, rangeNm, phases, parts, OBST, J1, echoGeo, echoErr, echoMax, propAmp, faultAt, tOff, receive0, cdi, place, ENDT, LOW, VOTP, identSeq, QBANK, QTYPES, makeQuestion, rng, w180, w360, r3, hDist, brgTrue };
