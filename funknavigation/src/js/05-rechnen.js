// Rechenkern der Funknavigation (auch mit node prüfbar, siehe ../pruefen.js): Peilungen, Radial, QDM/QDR, relative Peilung,
// CDI mit TO/FROM und Flagge, DME-Schrägabstand und DME-Grundgeschwindigkeit, Steuerung (Kurs, Abfangen, Homing, DME-Bogen),
// ein Flugschritt mit Wind und Übungsfragen.
// Bild und Rechnung: 1 Einheit = 1 km, x nach Osten, z nach Süden (geografisch Nord = −z), Höhen in ft.
// Kurse und Peilungen sind missweisend (magnetisch) wie im Cockpit; die Ortsmissweisung VAR (Ost positiv) gilt im ganzen Gebiet.
const NMK = 1.852, FTK = 0.0003048;
const VAR = 3;                                              // 3° Ost, etwa wie im Mittelland
const STN = {                                               // erfundene Anlagen
  vor: { id: 'ALP', n: 'ALP VOR/DME', f: '115.70', x: 0, z: 0, ft: 1400 },
  ndb: { id: 'SBK', n: 'SBK NDB', f: '382', x: -27, z: 13, ft: 1500 },
};
const w360 = a => ((a % 360) + 360) % 360;
const w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
const D2R = Math.PI / 180;
// wahre Peilung (°) von a nach b
function brgT(a, b) { return w360(Math.atan2(b.x - a.x, -(b.z - a.z)) / D2R); }
const magOf = t => w360(t - VAR), trueOf = m => w360(m + VAR);
// Richtung zu einem missweisenden Kurs als Vektor in der Ebene (x, z)
function dirM(m) { const t = trueOf(m) * D2R; return { x: Math.sin(t), z: -Math.cos(t) }; }
const groundKm = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
// Radial (QDR) und QDM zur VOR; QDM zum NDB, relative Peilung (RB)
function radialOf(p, s) { return magOf(brgT(s || STN.vor, p)); }
function qdmOf(p, s) { return magOf(brgT(p, s)); }
function rbOf(p, hdg, s) { return w360(qdmOf(p, s || STN.ndb) - hdg); }
// DME: Schrägabstand und Grundabstand in NM; Höhe des Flugzeugs (ft) über der Anlage
function dmeOf(p, s) {
  s = s || STN.vor; const g = groundKm(p, s) / NMK, h = Math.max(0, (p.ft - s.ft)) * FTK / NMK;
  return { slant: Math.hypot(g, h), ground: g, h, elev: Math.atan2(h, g) / D2R };
}
// Kegel über der VOR (cone of confusion): über 50° Höhenwinkel kein brauchbares Signal
const CONE = 50;
// CDI: Abweichung in Grad (+ = Nadel rechts, der gewählte Kurs liegt rechts), TO oder FROM, Flagge (OFF)
// FROM, wenn das Flugzeug auf der Seite des gewählten Radials liegt (|Radial − OBS| < 90°), sonst TO. Unabhängig vom Steuerkurs.
function cdi(p, obs, s) {
  s = s || STN.vor;
  const r = radialOf(p, s), d = w180(r - obs), from = Math.abs(d) < 90;
  const dev = from ? -d : w180(r - obs - 180);
  const dm = dmeOf(p, s), abeam = Math.abs(Math.abs(d) - 90) < 2.5, cone = dm.elev > CONE, range = dm.ground > 160;
  return { radial: r, dev, from, to: !from, flag: abeam || cone || range, abeam, cone, dots: Math.max(-5, Math.min(5, dev / 2)) };
}
// Seitlicher Abstand (km) zur Kurslinie durch die Anlage in Richtung crs: + = rechts der Linie (in Flugrichtung crs)
function xtk(p, crs, s) { s = s || STN.vor; const d = dirM(crs), dx = p.x - s.x, dz = p.z - s.z; return dx * -d.z + dz * d.x; }
// Wind: aus Richtung wd (missweisend), Stärke ws (kt) → Windvektor in km/h als Bewegung (x, z)
function windVec(wd, ws) { const d = dirM(wd + 180), v = ws * NMK; return { x: d.x * v, z: d.z * v }; }
// Luvwinkel (WCA) für den Kurs trk bei TAS: Steuerkurs = trk + wca
function wcaFor(trk, tas, wd, ws) { if (!ws || !tas) return 0; const s = ws * Math.sin((wd - trk) * D2R) / tas; return Math.asin(Math.max(-1, Math.min(1, s))) / D2R; }
// Steuerkurs, den der Autopilot im gewählten Modus anstrebt
// o: { mode: 'hdg'|'vor'|'home'|'track'|'arc', hdg, crs, ia (Abfangwinkel), arcR (NM), arcDir (+1 rechts herum), tas, wd, ws }
function steer(p, o) {
  const ia = o.ia || 45;
  if (o.mode === 'vor' || o.mode === 'track') {
    const s = o.mode === 'vor' ? STN.vor : STN.ndb, e = xtk(p, o.crs, s);
    // FROM-Seite: Kurs vom Sender weg; TO-Seite: zum Sender hin. Die Kurslinie ist dieselbe, die Abweichung zählt in Richtung crs.
    const cor = Math.max(-ia, Math.min(ia, e * 14));
    const trk = w360(o.crs - cor);
    return { hdg: w360(trk + wcaFor(trk, o.tas, o.wd, o.ws)), trk, e };
  }
  if (o.mode === 'home') { const g = groundKm(p, STN.ndb); return { hdg: g < 0.6 ? o.hdg : qdmOf(p, STN.ndb) }; }
  if (o.mode === 'arc') {
    const dm = dmeOf(p), r = radialOf(p), err = dm.ground - o.arcR;      // + = ausserhalb des Bogens
    const cor = Math.max(-35, Math.min(35, err * NMK * 10));
    const trk = w360(r + 90 * o.arcDir + cor * o.arcDir);
    return { hdg: w360(trk + wcaFor(trk, o.tas, o.wd, o.ws)), trk };
  }
  return { hdg: o.hdg };
}
// Ein Schritt (dt in Sekunden Flugzeit): Kurve mit Standardrate (3°/s), Bewegung mit TAS und Wind. Gibt die Querlage zurück.
function stepFly(st, dt, o) {
  const want = steer(st, o).hdg, d = w180(want - st.hdg), rate = 3;
  const turn = Math.max(-rate * dt, Math.min(rate * dt, d));
  st.hdg = w360(st.hdg + turn);
  st.bank = Math.max(-25, Math.min(25, d * 2.5)) * (Math.abs(d) > 0.2 ? 1 : 0);
  const h = dirM(st.hdg), v = o.tas * NMK / 3600, w = windVec(o.wd || 0, o.ws || 0);
  const vx = h.x * v + w.x / 3600, vz = h.z * v + w.z / 3600;
  st.x += vx * dt; st.z += vz * dt;
  st.gs = Math.hypot(vx, vz) * 3600 / NMK; st.trk = st.gs > 1 ? magOf(w360(Math.atan2(vx, -vz) / D2R)) : st.hdg;
  return st;
}
// Ort aus Radial und DME (Grundabstand NM)
function placeAt(radial, nm, s) { s = s || STN.vor; const d = dirM(radial); return { x: s.x + d.x * nm * NMK, z: s.z + d.z * nm * NMK }; }
// Grundabstand aus Schrägabstand und Höhe (NM, ft)
function groundFromSlant(slant, ft) { const h = ft * FTK / NMK; return Math.sqrt(Math.max(0, slant * slant - h * h)); }

/* ---------- Übungsfragen ---------- */
// Zufall mit Startwert, damit node-Prüfungen wiederholbar sind
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const r3 = a => String(Math.round(w360(a)) % 360).padStart(3, '0');
function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Eine Frage: Lage des Flugzeugs (x, z, ft, hdg), sichtbare Instrumente, Frage, vier Antworten, richtige Antwort c, Erklärung
const QTYPES = ['radial', 'qdm', 'ndbqdm', 'tofrom', 'side', 'slant', 'turn'];
function makeQuestion(R, type) {
  type = type || QTYPES[Math.floor(R() * QTYPES.length)];
  const rad = Math.round(R() * 36) * 10 + (R() < 0.5 ? 5 : 0), nm = 8 + Math.round(R() * 22), hdg = Math.round(R() * 72) * 5;
  const pos = placeAt(w360(rad), nm), p = { x: pos.x, z: pos.z, ft: 4000 + Math.round(R() * 8) * 1000, hdg };
  const radial = Math.round(radialOf(p)), qdm = w360(radial + 180);
  let q, ans, why, inst, obs = w360(Math.round(R() * 36) * 10);
  const opts = (right, wrong) => { const a = [right]; for (const w of wrong) if (!a.includes(w)) a.push(w); return a.slice(0, 4); };
  if (type === 'radial') {
    inst = ['rmi']; q = 'Read the RMI. Which VOR radial is the aircraft on?';
    ans = opts(r3(radial), [r3(qdm), r3(radial + 20), r3(radial - 20), r3(qdm + 10)]);
    why = 'The tail of the VOR needle shows the radial (QDR), ' + r3(radial) + '°. The head shows the QDM, ' + r3(qdm) + '°.';
  } else if (type === 'qdm') {
    inst = ['rmi']; q = 'Read the RMI. Which magnetic track (QDM) leads to the VOR?';
    ans = opts(r3(qdm), [r3(radial), r3(qdm + 15), r3(qdm - 15), r3(radial + 10)]);
    why = 'The head of the VOR needle on the RMI points to the station: QDM ' + r3(qdm) + '°.';
  } else if (type === 'ndbqdm') {
    inst = ['adf']; const rb = Math.round(rbOf(p, hdg)), qn = w360(hdg + rb);
    q = 'Heading ' + r3(hdg) + '°. Read the ADF. What is the QDM to the NDB?';
    ans = opts(r3(qn), [r3(qn + 180), r3(w360(rb - hdg)), r3(rb), r3(qn + 30)]);
    why = 'QDM = heading + relative bearing = ' + r3(hdg) + ' + ' + r3(rb) + ' = ' + r3(qn) + '° (minus 360 if needed).';
  } else if (type === 'tofrom') {
    inst = ['cdi']; obs = w360(radial + (R() < 0.5 ? 0 : 180) + Math.round((R() - 0.5) * 60));
    const c = cdi(p, obs); if (c.abeam) obs = w360(obs + 15);
    const c2 = cdi(p, obs);
    q = 'The OBS is set to ' + r3(obs) + '°. Which flag does the CDI show?';
    ans = opts(c2.to ? 'TO' : 'FROM', [c2.to ? 'FROM' : 'TO', 'OFF', 'It depends on the heading']);
    why = 'Radial ' + r3(radial) + '° is ' + Math.round(Math.abs(w180(radial - obs))) + '° from the selected ' + r3(obs) + '°. ' + (c2.to ? 'More than 90°: the aircraft is on the TO side.' : 'Less than 90°: the aircraft is on the FROM side.') + ' The heading does not matter.';
  } else if (type === 'side') {
    inst = ['cdi']; obs = w360(radial + Math.round((R() < 0.5 ? -1 : 1) * (3 + R() * 6)));
    const c2 = cdi(p, obs), crsR = c2.dev > 0, L = 'To the left, looking along ' + r3(obs) + '°', Rt = 'To the right, looking along ' + r3(obs) + '°';
    q = 'OBS ' + r3(obs) + '°, flag ' + (c2.to ? 'TO' : 'FROM') + '. Where is the selected course?';
    ans = opts(crsR ? Rt : L, [crsR ? L : Rt, 'Right under the aircraft', 'It depends on the heading']);
    why = 'The needle shows where the selected course lies when you face ' + r3(obs) + '°, whatever the heading. Needle ' + (crsR ? 'right' : 'left') + ': the course is to the ' + (crsR ? 'right' : 'left') + '.';
  } else if (type === 'slant') {
    inst = ['hsi']; p.ft = [18000, 24000, 30000, 36000][Math.floor(R() * 4)];
    const sl = Math.round(dmeOf(p).slant * 10) / 10, g = groundFromSlant(sl, p.ft - STN.vor.ft);
    q = 'The DME reads ' + sl.toFixed(1) + ' NM at ' + (p.ft / 1000).toFixed(0) + ',000 ft. About how far is the aircraft from the station over the ground?';
    const gr = g.toFixed(1), hh = ((p.ft - STN.vor.ft) * FTK / NMK).toFixed(1);
    ans = opts(gr + ' NM', [sl.toFixed(1) + ' NM', (sl + +hh).toFixed(1) + ' NM', Math.max(0.5, sl - +hh).toFixed(1) + ' NM']);
    why = 'The DME measures the slant range. Height ' + hh + ' NM (6,076 ft = 1 NM): ground = √(' + sl.toFixed(1) + '² − ' + hh + '²) ≈ ' + gr + ' NM.';
  } else {
    inst = ['hsi']; obs = w360(radial + 180 + (R() < 0.5 ? -8 : 8)); p.hdg = w360(obs + (R() < 0.5 ? -90 : 90) + Math.round((R() - 0.5) * 40));
    const e = xtk(p, obs), good = w360(obs + (e > 0 ? -45 : 45)), bad = w360(obs + (e > 0 ? 45 : -45));
    q = 'You want to fly inbound on course ' + r3(obs) + '° (set on the HSI). Which heading intercepts it at 45°?';
    ans = opts(r3(good), [r3(bad), r3(obs), r3(w360(obs + 180))]);
    why = 'The deviation bar lies ' + (e > 0 ? 'left' : 'right') + ' of the course arrow: the course is to the ' + (e > 0 ? 'left' : 'right') + '. Intercept heading = ' + r3(obs) + (e > 0 ? ' − ' : ' + ') + '45 = ' + r3(good) + '°.';
  }
  const right = ans[0]; shuffle(ans, R);
  return { type, p: { x: p.x, z: p.z, ft: p.ft, hdg: p.hdg }, obs, inst, q, a: ans, c: ans.indexOf(right), why };
}

if (typeof module !== 'undefined') module.exports = { NMK, FTK, VAR, STN, w360, w180, brgT, magOf, trueOf, dirM, groundKm, radialOf, qdmOf, rbOf, dmeOf, CONE, cdi, xtk, windVec, wcaFor, steer, stepFly, placeAt, groundFromSlant, rng, makeQuestion, QTYPES, r3 };
