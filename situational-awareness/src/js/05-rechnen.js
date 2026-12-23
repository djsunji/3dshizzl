// Rechenkern: vier Flüge, je einmal wie sie waren (R) und wie die Crew sie sah (M), mit dem Augenblick, in dem jemand nachprüft (tc).
// Dazu das gemeinsame Bild zweier Piloten (crewSim), der Standbild-Test (freezeCase) und die Fragen. Läuft auch in node (pruefen.js).
// Weltachsen: x und z in km, Höhe in ft. trk: 90 = +x, 180 = +z. hdg: was der Kompass im Cockpit zeigt.
const FT = 0.3048, NM = 1.852, KT = 0.514444;
const cl_ = (v, a, b) => Math.max(a, Math.min(b, v)), lp_ = (a, b, u) => a + (b - a) * u, sm_ = (v, a, b) => { const u = cl_((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const rng = s => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// Kurve durch Punkte [t, v], monoton (Fritsch-Carlson): keine Überschwinger
function mono(P) {
  const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return t => { if (t <= P[0][0]) return P[0][1]; if (t >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (t > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + u) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; };
}

/* ---------- Gelände der Blue Ridge ---------- */
let GELH = null;
function gelH() {
  if (GELH) return GELH; const q = GEL, bin = typeof atob === 'function' ? atob(q.d) : Buffer.from(q.d, 'base64').toString('latin1'), H = new Float32Array(q.nx * q.nz); let k = 0;
  for (let j = 0; j < q.nz; j++) for (let i = 0; i < q.nx; i++) { let d = bin.charCodeAt(k++); if (d === 127) { d = bin.charCodeAt(k) * 256 + bin.charCodeAt(k + 1) - 32768; k += 2; } else if (d > 127) d -= 256; const o = j * q.nx + i; H[o] = d + (i ? H[o - 1] : j ? H[o - q.nx] : 0); }
  return GELH = H;
}
// Höhe des Geländes in ft, x und z in km
function terFt(x, z) { const q = GEL, H = gelH(), u = cl_((x * 1000 - q.x0) / q.st, 0, q.nx - 1.001), v = cl_((z * 1000 - q.z0) / q.st, 0, q.nz - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * q.nx + i; return ((H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + q.nx] * (1 - a) + H[o + q.nx + 1] * a) * b) / FT; }

/* ---------- Pisten und Rollweg ---------- */
// Lexington 2006: Ursprung Schwelle 22, +x in Startrichtung 22 (Kompass 226°), Rollweg A links daneben. Piste 26 liegt 40° weiter rechts.
const LEX = (() => { const c = Math.cos(40 * Math.PI / 180), s = Math.sin(40 * Math.PI / 180), za = -0.13, px = 0.213 + za * c / s; return { za, u: [c, s], p0: [px, za], s0: 0.0404, s1: 0.0404 + 1.067, L22: 7003 * FT / 1000, L26: 1.067, roll: 0.0604, hold: 0.135, turn: 0.1185, r: 0.022 }; })();
const on26 = s => [LEX.p0[0] + LEX.u[0] * s, LEX.p0[1] + LEX.u[1] * s];
// San Francisco: +x in Landerichtung 28, z nach rechts. 28R auf z = 0, 28L links, Rollweg C rechts
const SFO = { zL: -0.2286, zC: 0.152, len: 3.618, thr: 0.091, jets: [[0.07, 'Boeing 787'], [0.346, 'Airbus A340'], [0.76, 'Boeing 787'], [0.898, 'Boeing 737']], tail: [55.8, 55.3, 55.8, 41.2] };

/* ---------- Die vier Fälle ---------- */
// clue: t (s), who, tx, lv (1 sehen, 2 verstehen, 3 vorausdenken). look: Zeitpunkt des letzten eigenen Blicks auf die entscheidende Anzeige
const CASES = {
  bulb: { n: 'The light bulb', sub: 'Eastern 401, Everglades, 29 December 1972', t0: 23 * 3600 + 37 * 60 + 24, T: 288, dt: 0.25, look: 0, watch: 'altimeter', react: 4,
    mind: 'Level at 2,000 ft on autopilot', real: 'Descending, nobody flies', aim: 'Hold 2,000 ft and check the nose gear light',
    clues: [[0, 'Autopilot', 'Altitude hold drops out', 1, 'violet'], [30, 'Altimeter', '1,900 ft, 100 ft too low', 1, 'amber'], [92, 'Cockpit', 'Everybody looks at the bulb', 1, 'blue'], [194, 'Altitude alert', 'One chime: 250 ft too low', 2, 'amber'], [256, 'Controller', 'How are things coming along?', 2, 'blue'], [263, 'Captain', 'Left turn, back to the airport', 3, 'blue'], [281, 'Co-pilot', 'We did something to the altitude', 2, 'amber'], [286, 'Captain', 'Hey, what is happening here?', 2, 'red']] },
  runway: { n: 'The wrong runway', sub: 'Comair 5191, Lexington, 27 August 2006', t0: 6 * 3600 + 5 * 60 + 3, T: 87.9, dt: 0.1, look: 30, watch: 'compass', react: 2,
    mind: 'On runway 22, 2,135 m long', real: 'On runway 26, 1,067 m long', aim: 'Take off from runway 22',
    clues: [[8, 'Cockpit', 'Private talk during taxi', 1, 'blue'], [31, 'Sign', 'The board says runway 26', 1, 'amber'], [47, 'Tower', 'Cleared for take-off', 2, 'blue'], [57, 'Compass', '266°, but the bug is at 227°', 2, 'amber'], [71, 'Co-pilot', 'Weird with no lights', 2, 'amber'], [86, 'Captain', 'V1, rotate', 3, 'blue'], [86.7, 'Captain', 'Whoa', 2, 'red']] },
  ridge: { n: 'The ridge', sub: 'TWA 514, Washington Dulles, 1 December 1974', t0: 11 * 3600 + 4 * 60 + 5, T: 317, dt: 0.25, look: 2, watch: 'chart', react: 4,
    mind: '1,800 ft is safe from here', real: 'The ridge is 1,700 ft high', aim: 'Approach to runway 12, still 44 NM out',
    clues: [[1, 'Controller', 'Cleared for the approach', 2, 'blue'], [7, 'Captain', '1,800 is the bottom', 2, 'amber'], [170, 'Chart', '3,400 ft until Round Hill', 2, 'amber'], [249, 'Flight engineer', 'Dark in here', 1, 'blue'], [260, 'Captain', 'I had ground contact a minute ago', 2, 'amber'], [292, 'Altitude alert', 'Below 1,800 ft', 1, 'amber'], [309, 'Radio altimeter', 'Warning: ground close', 3, 'red'], [315, 'Captain', 'Get some power on', 2, 'red']] },
  taxiway: { n: 'The row of lights', sub: 'Air Canada 759, San Francisco, 7 July 2017', t0: 23 * 3600 + 54 * 60 + 28, T: 126, dt: 0.1, look: 0, watch: 'localizer', react: 3,
    mind: 'In line with runway 28R', real: 'In line with taxiway C', aim: 'Land on runway 28R',
    clues: [[4, 'NOTAM', 'Runway 28L is closed and dark', 2, 'amber'], [20, 'Display', 'No ILS tuned as a cross-check', 1, 'amber'], [77, 'Crew', 'There are lights on the runway', 1, 'amber'], [84, 'Tower', 'No one on 28R but you', 2, 'blue'], [91, 'Aircraft on taxiway C', 'Where is that guy going?', 3, 'red'], [97, 'Crew', 'Go-around', 3, 'green'], [104, 'Tower', 'You were lined up for taxiway C', 2, 'blue']] },
};
const CID = Object.keys(CASES);
const ALT = {
  bulb: mono([[0, 2000], [30, 1900], [124, 1895], [194, 1750], [225, 1400], [256, 900], [272, 480], [288, 5]]),
  ridge: mono([[0, 7000], [5, 6980], [130, 4500], [265, 1750], [280, 1900], [300, 1700], [310, 1725], [317, 1655]]),
  taxiway: mono([[0, 1100], [40, 690], [77, 300], [84, 200], [95, 100], [97, 89], [99, 60], [101, 85], [105, 200], [107, 250], [115, 560], [126, 1000]]),
};
const VW = 69;                                                               // Grundgeschwindigkeit San Francisco, m/s
const clockOf = (id, t) => { const s = CASES[id].t0 + Math.floor(t); return [s / 3600 % 24, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); };

// Fliegt einen Fall durch. tc: Zeitpunkt des Nachprüfens (null = wie es war). Ergebnis: R und M (Listen von Zuständen) und out
function runCase(id, tc) {
  const c = CASES[id], dt = c.dt, R = [], M = [], T1 = tc === null || tc === undefined ? Infinity : tc + c.react, out = { ok: null, end: c.T, tc: tc === undefined ? null : tc };
  if (id === 'runway') return runLex(tc, R, M, out);
  let x = 0, z = 0, ft = ALT[id](0), w = 0, trk = id === 'bulb' ? 270 : 90, bank = 0, min = 1e9, minT = 0, t = 0, dead = false; if (id === 'ridge') x = -35.2; if (id === 'taxiway') { x = SFO.jets[0][0] - VW * 0.095; z = SFO.zC; }
  const wOf = q => (ALT[id](q + 0.25) - ALT[id](q - 0.25)) / 0.5 * FT, gaT = id === 'taxiway' ? Math.min(97, T1) : T1, rec = id === 'taxiway' ? T1 < 97 : T1 < c.T, stop = rec ? T1 + (id === 'ridge' ? 50 : 32) : c.T, goal = { bulb: 2000, ridge: 3400, taxiway: 3000 }[id], wUp = { bulb: 1800, ridge: 2600, taxiway: 2200 }[id] * FT / 60, V0 = { bulb: 97, ridge: 111, taxiway: VW }[id];
  for (; t <= stop + 1e-6; t += dt) {
    const free = t >= T1 && rec; if (!free) { ft = ALT[id](t); w = wOf(t); } else { const wt = Math.min(wUp, Math.max(0, (goal - ft) * FT / 6)); w += cl_(wt - w, -1.6 * dt, 2.4 * dt); ft += w * dt / FT; }
    const V = V0 * (id !== 'bulb' ? 1 : 1 + 0.03 * sm_(-w, 2, 8)), tb = id === 'bulb' && t > 263 && !free ? -28 * sm_(t, 263, 284) : 0; bank += cl_(tb - bank, -8 * dt, 8 * dt); trk += Math.tan(bank * Math.PI / 180) * 9.81 / V * dt * 180 / Math.PI;
    if (t > 0) { const a = trk * Math.PI / 180; x += Math.sin(a) * V * dt / 1000; z -= Math.cos(a) * V * dt / 1000; }
    // Anflug über die Bucht: von links auf die (falsche) Achse
    const off = id === 'taxiway' ? -0.26 * (1 - sm_(t, 0, 34)) : 0, gnd = id === 'ridge' ? terFt(x, z) : id === 'taxiway' ? 13 : 8, ga = t >= gaT, r = { t, x, z: z + off, ft, vs: w * 60 / FT, trk: trk + (id === 'taxiway' && t < 34 ? Math.atan(0.26 * 6 * (t / 34) * (1 - t / 34) / 34 * 1000 / V) * 180 / Math.PI : 0), bank, kt: V / KT, gnd, agl: ft - gnd, gear: id === 'ridge' ? 0 : id === 'taxiway' && ga ? 1 - sm_(t, gaT + 6, gaT + 14) : 1, conf: id === 'taxiway' ? (ga ? 3 : 5) : id === 'bulb' ? 2 : 1, n1: ga || (free && w > 0) ? 0.88 : id === 'taxiway' ? 0.5 : 0.42 };
    r.hdg = id === 'bulb' ? r.trk : id === 'ridge' ? 120 : 284 + (r.trk - 90); r.pitch = Math.atan2(w, V) * 180 / Math.PI + (id === 'ridge' ? 3 : id === 'taxiway' ? (ga ? 7 : 5) : 5.5); R.push(r);
    if (id !== 'taxiway' && r.agl < min) { min = r.agl; minT = t; }
    if (id === 'taxiway') { const j = SFO.jets.findIndex(q => Math.abs(q[0] - x) < 0.03); if (r.ft < min) { min = r.ft; minT = t; } if (j >= 0 && r.ft - 13 < SFO.tail[j] - 13 && z > 0.1) dead = true; if (j >= 0) out['j' + j] = Math.min(out['j' + j] ?? 1e9, r.ft); }
    else if (r.agl <= 0.5) { dead = true; r.agl = 0; }
    // Das Bild der Crew: nach dem Nachprüfen gleich der Wirklichkeit
    const see = tc !== null && tc !== undefined && t >= tc, own = id === 'taxiway' && t >= 97; if (see || own) M.push(Object.assign({}, r, { see: true }));
    else if (id === 'bulb') M.push(Object.assign({}, r, { ft: 2000, vs: 0, pitch: 5.5, agl: 1992, bank: r.bank }));
    else if (id === 'ridge') M.push(Object.assign({}, r, { gnd: 400, agl: ft - 400 }));
    else M.push(Object.assign({}, r, { z: r.z - SFO.zC }));
    if (dead) break;
  }
  out.end = R[R.length - 1].t; out.min = min; out.minT = minT; out.ok = !dead && (id !== 'taxiway' || rec); out.dead = dead; out.rec = rec;
  if (dead) out.tx = id === 'ridge' ? 'Hits the ridge' : id === 'bulb' ? 'Hits the ground' : 'Collision on the taxiway'; else if (id === 'taxiway') out.tx = rec ? 'Go-around at a safe height' : 'Go-around, 60 ft above the ground'; else out.tx = 'Saved, ' + (Math.round(min / 10) * 10).toLocaleString('en-US') + ' ft above the ground';
  return { id, tc: out.tc, R, M, out, end: out.end, dt };
}
// Lexington: rollen, halten, eindrehen, starten. Nachprüfen heisst anhalten
const ACC = 2.13, DEC = 3.5;
// Der geglaubte Weg von der Haltelinie 22 über den Verbindungsweg auf die Piste, u = 0 … 1
function way22(x0, u) {
  const r = 0.022, a = x0 - 0.01, b = Math.PI / 2 * r, c = -LEX.za - 2 * r; let q = u * (a + b + c + b), w;
  if (q < a) return [x0 - q, LEX.za, 270]; if ((q -= a) < b) { w = q / r; return [0.01 - r * Math.sin(w), LEX.za + r - r * Math.cos(w), 270 - w * 180 / Math.PI]; }
  if ((q -= b) < c) return [0.01 - r, LEX.za + r + q, 180]; w = (q - c) / r; return [0.01 - r * Math.cos(w), -r + r * Math.sin(w), 180 - w * 180 / Math.PI];
}
function runLex(tc, R, M, out) {
  const c = CASES.runway, dt = c.dt, T1 = tc === null || tc === undefined ? Infinity : tc + c.react, rollT = 58, v0 = 10; let s = 0, v = 0, phase = 'taxi', x = 0.435, t = 0, dead = false, over = false, arc = 0, stopT = null, back = 0;
  const BEL = LEX.hold - 0.04; // die Crew glaubt sich an der Haltelinie von Piste 22, eine Kreuzung weiter
  const arcL = LEX.r * 140 * Math.PI / 180;
  for (; t < 160; t += dt) {
    const brk = t >= T1; let px, pz, trk;
    if (phase === 'taxi') { const vt = brk ? 0 : t < 25 ? v0 : Math.max(0, Math.min(v0, Math.sqrt(2 * 0.9 * Math.max(0, x - LEX.hold) * 1000))); v += cl_(vt - v, -2 * dt, 1.2 * dt); if (t < dt) v = v0; x -= v * dt / 1000; if (!brk && t > 47) { phase = 'arc'; v = 0; back = x - LEX.turn; } px = x; pz = LEX.za; trk = 270; }
    if (phase === 'arc') { v += cl_((brk ? 0 : 8.2) - v, -2.5 * dt, 2.2 * dt); arc += v * dt / 1000; if (arc < back) { px = LEX.turn + back - arc; pz = LEX.za; trk = 270; } else { const a = Math.min(1, (arc - back) / arcL) * 140, h = (270 - a) * Math.PI / 180; px = LEX.turn + LEX.r * Math.cos(h); pz = LEX.za + LEX.r + LEX.r * Math.sin(h); trk = 270 - a; if (a >= 140) { phase = 'roll'; s = LEX.roll; } } }
    if (phase === 'roll') { const go = t >= rollT; if (brk) v = Math.max(0, v - (over ? 2 : DEC) * dt); else if (go) v = Math.max(v, 0) + ACC * dt; else v = Math.max(0, v - 4 * dt); s += v * dt / 1000; [px, pz] = on26(s); trk = 130; if (s > LEX.s1) over = true; if (s > LEX.s1 + 0.081) { dead = true; } }
    const r = { t, x: px, z: pz, ft: 974, gnd: 974, agl: 0, vs: 0, trk, hdg: ((trk + 136) % 360 + 360) % 360, bank: 0, pitch: 0, kt: v / KT, gear: 1, conf: 2, n1: phase === 'roll' && t >= rollT && !brk ? 0.92 : 0.25, s, over, ph: phase, left: Math.max(0, (LEX.s1 - s) * 1000) }; R.push(r);
    const see = tc !== null && tc !== undefined && t >= tc, m = Object.assign({}, r); if (see) m.see = true; else if (phase !== 'taxi') { if (phase === 'roll') { m.x = 0.01 + (s - LEX.roll); m.z = 0; m.trk = 90; m.hdg = 226; m.left = Math.max(0, (LEX.L22 - (s - LEX.roll) - 0.03) * 1000); } else { const u = cl_(arc / (back + arcL), 0, 1), [qx, qz, qt] = way22(x - BEL, u); m.x = qx; m.z = qz; m.trk = qt; m.hdg = m.trk + 136; } } else m.x = px - BEL * sm_(t, 0, 44); M.push(m);
    if (dead) break; if (brk && v < 0.01) { if (stopT === null) stopT = t; if (t > stopT + 8) break; }
  }
  out.end = R[R.length - 1].t; out.dead = dead; out.ok = !dead && !over; out.rec = T1 < c.T; out.left = R[R.length - 1].left; out.vmax = Math.max(...R.map(r => r.kt)); out.min = 0;
  out.tx = dead ? 'Runs off the end' : over ? 'Stops beyond the end, damaged' : phase === 'roll' && out.vmax > 25 ? 'Stopped, ' + Math.round(out.left / 10) * 10 + ' m left' : 'Stopped before take-off'; return { id: 'runway', tc: out.tc, R, M, out, end: out.end, dt };
}
function atT(L, t) {
  const n = L.length, dt = n > 1 ? L[1].t - L[0].t : 1, q = cl_((t - L[0].t) / dt, 0, n - 1), i = Math.min(n - 1, Math.floor(q)), u = q - i, a = L[i], b = L[Math.min(n - 1, i + 1)]; if (u < 1e-6 || a === b) return Object.assign({}, a);
  const r = Object.assign({}, u < 0.5 ? a : b); for (const k of ['t', 'x', 'z', 'ft', 'gnd', 'agl', 'vs', 'trk', 'hdg', 'bank', 'pitch', 'kt', 'gear', 'n1', 's', 'left']) if (typeof a[k] === 'number' && typeof b[k] === 'number') r[k] = lp_(a[k], b[k], u); if (Math.abs(a.hdg - b.hdg) > 180) r.hdg = b.hdg; return r;
}
// Spätester Zeitpunkt, zu dem Nachprüfen noch hilft (Bisektion auf der gerechneten Reihe)
const LAST = {};
function lastCall(id) { if (LAST[id] !== undefined) return LAST[id]; let a = 0, b = CASES[id].T; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (runCase(id, m).out.ok) a = m; else b = m; } return LAST[id] = a; }
// Unterschied zwischen Bild und Wirklichkeit, als Text
function gapOf(id, r, m) { if (id === 'bulb') return (Math.round((m.ft - r.ft) / 10) * 10).toLocaleString('en-US') + ' ft'; if (id === 'runway') return Math.round(Math.abs(((r.hdg - m.hdg + 540) % 360) - 180)) + '°'; if (id === 'ridge') return m.see ? '0 ft' : Math.max(0, Math.round((r.gnd - m.gnd) / 10) * 10).toLocaleString('en-US') + ' ft'; return Math.round(Math.abs(r.z - m.z) * 1000) + ' m'; }
const ageOf = (id, t, tc) => (tc !== null && tc !== undefined && t >= tc ? 0 : id === 'taxiway' && t >= 97 ? 0 : Math.max(0, t - CASES[id].look));

/* ---------- Drei Stufen: wo es in den Berichten schiefging (Endsley 1995, zitiert in FAA DOT/FAA/AM-97/13) ---------- */
const LEVELS = [{ k: 1, n: 'Perceive', q: 'What is there?', p: 72 }, { k: 2, n: 'Understand', q: 'What does it mean?', p: 22 }, { k: 3, n: 'Project', q: 'What happens next?', p: 6 }];

/* ---------- Gemeinsames Bild ---------- */
const ITEMS = [{ k: 'alt', n: 'Altitude' }, { k: 'rwy', n: 'Runway' }, { k: 'fuel', n: 'Fuel' }, { k: 'wx', n: 'Weather' }, { k: 'trf', n: 'Traffic' }, { k: 'ctl', n: 'Who flies' }];
const EVENTS = [
  [0, 'alt', '6,000 ft', 2, ''], [0, 'rwy', '14', 2, ''], [0, 'fuel', '4.1 t', 2, ''], [0, 'wx', 'Clear', 2, ''], [0, 'trf', 'None', 2, ''], [0, 'ctl', 'Captain', 2, ''],
  [5, 'alt', '4,000 ft', 1, 'Radio: descend 4,000 ft. The captain talks to the cabin.'], [13, 'fuel', '3.4 t', 0, 'The captain sees the fuel. The co-pilot reads the chart.'], [21, 'trf', '737 ahead', 1, 'The co-pilot sees a 737 ahead.'],
  [29, 'wx', 'Fog', 1, 'The co-pilot listens to the ATIS alone: fog.'], [37, 'rwy', '28', 1, 'Radio: runway change to 28. Only the co-pilot hears it.'], [46, 'ctl', 'Co-pilot', 0, 'The captain lets go of the sidestick and says nothing.'], [54, 'alt', '3,000 ft', 0, 'Radio: descend 3,000 ft. Only the captain hears it.'], [62, 'fuel', '2.6 t', 1, 'The co-pilot sees the fuel.'],
].map(([t, k, v, who, tx]) => ({ t, k, v, who, tx }));
const CREWT = 72, TELL = 2.5;
// mode: silent (niemand sagt etwas), talk (jeder sagt es nach 2,5 s), hand (says: Liste [t, k] der eigenen Knopfdrücke, k = 'all' für ein Briefing)
function crewSim(mode, says) {
  const dt = 0.5, S_ = []; const T_ = {}, K = [{}, {}], wait = []; let ev = 0, area = 0, n = 0, si = 0; const L = (says || []).slice().sort((a, b) => a[0] - b[0]);
  const share = k => { const v = T_[k].v; for (const p of K) if (p[k] && p[k].v === v) { K[0][k] = { v }; K[1][k] = { v }; return true; } return false; };
  for (let t = 0; t <= CREWT + 1e-6; t += dt) {
    while (ev < EVENTS.length && EVENTS[ev].t <= t) { const e = EVENTS[ev++]; T_[e.k] = { v: e.v }; for (const p of [0, 1]) if (e.who === 2 || e.who === p) K[p][e.k] = { v: e.v }; if (mode === 'talk' && e.who !== 2) wait.push([t + TELL, e.k]); }
    if (mode === 'talk') while (wait.length && wait[0][0] <= t) share(wait.shift()[1]); while (mode === 'hand' && si < L.length && L[si][0] <= t) { const k = L[si++][1]; if (k === 'all') ITEMS.forEach(i => share(i.k)); else share(k); }
    const st = ITEMS.map(i => ({ k: i.k, v: T_[i.k].v, a: [0, 1].map(p => ({ v: K[p][i.k].v, ok: K[p][i.k].v === T_[i.k].v })) })), sh = st.filter(q => q.a[0].ok && q.a[1].ok).length / ITEMS.length; area += sh; n++; S_.push({ t, st, sh });
  }
  return { S: S_, mean: area / n, last: S_[S_.length - 1].sh, end: CREWT };
}
const crewAt = (F, t) => F.S[cl_(Math.floor(t / 0.5), 0, F.S.length - 1)];

/* ---------- Standbild-Test: ein kurzer Flug, dann drei Fragen (Stufe 1, 2, 3) ---------- */
function freezeCase(seed) {
  const R = rng(seed), pick = a => a[Math.floor(R() * a.length)], T = 22, up = R() < 0.5 ? 1 : -1, vs = up * pick([1000, 1200, 1500, 1800]), kt = pick([210, 230, 250, 270]), hdg = pick([60, 90, 120, 240, 270, 300]);
  // Am Ende des Laufs fehlen noch need s bis zur freigegebenen Höhe
  const need = pick([30, 60, 90]), end = pick([6, 7, 8, 9]) * 1000 + Math.round(R() * 9) * 100, clr = Math.round((end + vs * need / 60) / 100) * 100, ft0 = clr - vs * (need + T) / 60;
  const side = R() < 0.5 ? -1 : 1, trf = pick(['climbs', 'descends', 'level']), tvs = { climbs: 1200, descends: -1200, level: 0 }[trf], above = R() < 0.5 ? 1 : -1, tft0 = Math.round((ft0 + vs * T / 60) / 100) * 100 + above * 1500 - tvs * T / 60;
  const at = t => ({ t, ft: ft0 + vs * t / 60, vs, kt, hdg, x: kt * KT * t / 1000, z: 0, trk: 90, tr: { x: kt * KT * t / 1000 + 5.2 - 0.02 * t, z: side * (2.6 - 0.03 * t), ft: tft0 + tvs * t / 60, vs: tvs, trk: 90 - side * 8 } }), e = at(T), fmtN = v => Math.round(v).toLocaleString('en-US');
  const opts = (right, wrong) => { const a = [right, ...wrong.filter((w, i) => w !== right && wrong.indexOf(w) === i)].slice(0, 4), ix = a.map((_, i) => i); for (let i = ix.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return { a: ix.map(i => a[i]), c: ix.indexOf(0) }; };
  const q1 = pick(['alt', 'kt', 'hdg']), rd = Math.round(e.ft / 100) * 100, o1 = q1 === 'alt' ? ['What was your altitude?', opts('About ' + fmtN(rd) + ' ft', [900, -900, 1800, -1800].map(d => 'About ' + fmtN(rd + d) + ' ft')), `The altimeter showed ${fmtN(rd)} ft.`] : q1 === 'kt' ? ['What was your speed?', opts(kt + ' kt', [210, 230, 250, 270, 290].map(v => v + ' kt')), `The speed tape showed ${kt} kt.`] : ['What was your heading?', opts(String(hdg).padStart(3, '0') + '°', [60, 90, 120, 240, 270, 300].filter(v => v !== hdg).sort(() => R() - 0.5).map(v => String(v).padStart(3, '0') + '°')), `The heading was ${String(hdg).padStart(3, '0')}°.`];
  const o2 = pick([0, 1]) ? ['Where was the other aircraft, and what did it do?', opts(`${e.tr.ft > e.ft ? 'Above' : 'Below'} you, ${trf === 'level' ? 'level' : trf === 'climbs' ? 'climbing' : 'descending'}`, ['Above', 'Below'].flatMap(p => ['climbing', 'descending', 'level'].map(q => `${p} you, ${q}`)).filter(s => s !== `${e.tr.ft > e.ft ? 'Above' : 'Below'} you, ${trf === 'level' ? 'level' : trf === 'climbs' ? 'climbing' : 'descending'}`).sort(() => R() - 0.5)), `It was ${fmtN(Math.abs(e.tr.ft - e.ft))} ft ${e.tr.ft > e.ft ? 'above' : 'below'} you and ${trf === 'level' ? 'stayed level' : 'was ' + (trf === 'climbs' ? 'climbing' : 'descending')}.`]
    : ['What did your altitude mean for the clearance?', opts(vs > 0 ? 'Still below it, climbing towards it' : 'Still above it, descending towards it', vs > 0 ? ['Already above it', 'Level at the cleared altitude', 'Climbing away from it'] : ['Already below it', 'Level at the cleared altitude', 'Descending away from it']), `You were cleared to ${fmtN(clr)} ft and ${vs > 0 ? 'climbing' : 'descending'} through ${fmtN(rd)} ft.`];
  const o3 = ['When do you reach your cleared altitude?', opts(`In about ${need} s`, [15, 30, 60, 90, 180].map(v => `In about ${v} s`).filter(v => v !== `In about ${need} s`).sort(() => R() - 0.5)), `${fmtN(Math.abs(clr - e.ft))} ft to go at ${fmtN(Math.abs(vs))} ft/min takes about ${need} s.`];
  return { seed, T, vs, kt, hdg, clr, need, trf, above, side, at, q: [o1, o2, o3].map(([q, o, why], i) => ({ lv: i + 1, q, a: o.a, c: o.c, why })) };
}

/* ---------- Übungsfragen: [Thema, Frage, richtig, falsch, falsch, falsch, Begründung] ---------- */
const QBANK = [
  ['lev', 'What are the three levels of situational awareness, in order?', 'Perception, comprehension, projection', 'Projection, perception, action', 'Attention, memory, decision', 'Comprehension, perception, projection', 'First see it, then understand it, then think ahead.'],
  ['lev', 'A pilot sees 1,750 ft but does not realise that the clearance is 2,000 ft. Which level fails?', 'Level 2, comprehension', 'Level 1, perception', 'Level 3, projection', 'None', 'The value was seen. Its meaning was not understood.'],
  ['lev', 'A crew reads the fuel, compares it with the plan, and works out what will be left at destination. Which level is the last step?', 'Projection', 'Perception', 'Comprehension', 'Sensation', 'Thinking ahead to a future state is projection.'],
  ['lev', 'At which level do most situational awareness errors in major airline accidents begin?', 'Level 1, perception', 'Level 2, comprehension', 'Level 3, projection', 'Equally at all levels', 'In a review of major accidents 72 % of them were level 1: the information was not taken in.'],
  ['lev', 'Which statement about situational awareness is correct?', 'It is a mental picture that must be kept up to date', 'It is a fixed talent', 'It depends only on flying hours', 'The autopilot provides it', 'It is a product of attention. It ages as soon as you stop looking.'],
  ['lev', 'What does projection need?', 'Correct perception and comprehension first', 'Only good eyesight', 'Only a fast computer', 'No other level', 'Each level builds on the one below.'],
  ['why', 'Three crew members work on one faulty bulb and nobody notices the descent. What is this called?', 'Fixation', 'Hypoxia', 'Vigilance', 'Redundancy', 'All attention goes to one task and the rest of the scan stops.'],
  ['why', 'A crew sees two rows of lights and takes them for the two runways it knows. What misled them?', 'Expectation bias', 'Autokinesis', 'Somatogravic illusion', 'Coriolis effect', 'The brain accepts what it expects to see.'],
  ['why', 'Why does the sterile cockpit rule help situational awareness?', 'It keeps attention on the flight in critical phases', 'It keeps the cockpit clean', 'It replaces the briefing', 'It lowers the noise level', 'Private talk during taxi, take-off and approach takes attention away.'],
  ['why', 'A pilot explains away a clue that does not fit. What is this?', 'Confirmation bias', 'Mental rotation', 'Selective hearing', 'Habituation', 'We look for proof of our picture and discount the rest.'],
  ['why', 'What effect does very high workload have on the scan?', 'It narrows to a few items', 'It gets wider', 'It does not change', 'It improves with every task', 'Attention narrows, so changes elsewhere go unseen.'],
  ['why', 'What effect can very low workload have?', 'Vigilance falls and changes are missed', 'Perception gets sharper', 'Reaction time falls', 'None', 'Too little to do is a risk as well, for example in a long cruise.'],
  ['crew', 'What is a shared mental model?', 'Both pilots have the same picture of the situation and the plan', 'Both pilots look at the same display', 'Both pilots have the same training', 'The captain decides alone', 'Each pilot can then predict what the other will do.'],
  ['crew', 'What builds a shared mental model best?', 'Briefing and speaking changes aloud', 'Silence in the cockpit', 'Doing every task together', 'Trusting that the other one saw it', 'A picture in one head is invisible to the other.'],
  ['crew', 'Both pilots work on a failure. What must be clear first?', 'Who flies the aircraft', 'Who has more hours', 'Who writes the report', 'Who calls the company', 'One pilot flies and monitors, the other works on the problem.'],
  ['crew', 'You are not sure what the clearance means. What is best?', 'Ask the controller', 'Take the most likely meaning', 'Wait until it becomes clear', 'Ask after landing', 'Two different pictures of one clearance are a trap.'],
  ['crew', 'The co-pilot says "that is weird". What is a good reaction?', 'Stop and find out why', 'Continue, it was only a remark', 'Discuss it after the flight', 'Speed up', 'Unease is often the first sign that picture and reality differ.'],
  ['rec', 'Which of these is a typical sign of lost situational awareness?', 'Two sources of information disagree', 'Checklists are complete', 'The flight is on time', 'Both pilots agree and have checked', 'Ambiguity means that at least one source is wrong.'],
  ['rec', 'You notice that you have lost the picture. What comes first?', 'Fly the aircraft to a safe, simple state', 'Find out who made the error', 'Continue and hope', 'Reprogram the FMS', 'Safe altitude and a stable path first, then rebuild the picture.'],
  ['rec', 'What gives you time to rebuild the picture?', 'Holding or a go-around', 'A higher approach speed', 'Skipping the checklist', 'A shorter approach', 'Buy time, for example with a hold or radar vectors.'],
  ['rec', 'How should you rebuild the picture?', 'From the last thing you are sure of, with independent sources', 'From memory only', 'From the most recent guess', 'By asking the passengers', 'Go back to solid ground and cross-check from there.'],
  ['rec', 'What is the best proof that you are on the right runway for take-off?', 'Heading, sign and lights all agree', 'The runway looks familiar', 'The tower has cleared you', 'It is the next runway on the way', 'Use several independent sources.'],
];
function makeQuestion(R, type, last) { let L = QBANK.filter(q => !type || q[0] === type); if (L.length > 1 && last) L = L.filter(q => q[1] !== last); const q = L[Math.floor(R() * L.length)], ix = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; } return { type: q[0], q: q[1], a: ix.map(i => q[2 + i]), c: ix.indexOf(0), why: q[6] }; }

if (typeof module !== 'undefined') module.exports = { FT, NM, KT, rng, mono, terFt, LEX, SFO, on26, CASES, CID, ALT, runCase, atT, lastCall, gapOf, ageOf, clockOf, LEVELS, ITEMS, EVENTS, CREWT, crewSim, crewAt, freezeCase, QBANK, makeQuestion };
