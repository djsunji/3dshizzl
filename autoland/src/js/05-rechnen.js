// Rechnungen (auch mit node prüfbar): automatische Landung des A321neo vom Einfangen des Localizers bis zum Ausrollen, mit Seitenwind,
// Abfangen nach Radiohöhe, Geraderichten, Ausrollen auf dem Localizer, zehn Ausfällen, Warnungen, Entscheid der Crew, Streuung der
// Aufsetzpunkte, Minima und Übungsfragen.
// Lehrmodell: Beiwerte, Schub, Regler und Fehlergrössen sind plausible Lehrwerte, keine Herstellerdaten.
// Lage: x nach Osten, z nach Süden (km), Höhe in ft über Meer. Die Piste 27 wird nach Westen (−x) angeflogen, rechts ist Norden (−z).
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6, RWY_HW = 22.5;             // halbe Pistenbreite 22.5 m
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                                       // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const LOC = { x: THR09.x - 0.3, z: 0, h: 2.6 }, GS = { x: THR27.x - 0.3, z: 0.12 }, LOC_THR = (THR27.x - LOC.x) * 1000;
const pathFt = x => THR_FT + (x - GS.x) * Math.tan(GPA * D2R) / FTK;   // Höhe des 3°-Gleitwegs
const DOT_GS = 0.36, dotM = x => 52.5 * (x - LOC.x) * 1000 / LOC_THR;    // Grad je Punkt Gleitweg; Meter je Punkt Localizer
const xAt = agl => GS.x + agl * FTK / Math.tan(GPA * D2R);
const ALT_FT = THR_FT + 3000, AH = 100, GEAR_HW = 3.8;                     // Anflughöhe, Alert height, halbe Spur des Hauptfahrwerks

/* ---------- Flugzeug (wie stabilised-approach/) ---------- */
const AC = { m: 75000, S: 122.6, CLa: 5.7, k: 0.039, rho: 1.17, T0: 139000, NID: 0.30, NCL: 0.86, NGA: 0.92 }, W = AC.m * G0;
const CF = [{ n: '0', CL0: 0.17, CD0: 0.020, amx: 10.5, vls: 196, vt: 215, vfe: 350 }, { n: '1', CL0: 0.40, CD0: 0.026, amx: 13.2, vls: 170, vt: 195, vfe: 243 }, { n: '1+F', CL0: 0.62, CD0: 0.036, amx: 13.6, vls: 156, vt: 180, vfe: 225 },
  { n: '2', CL0: 0.84, CD0: 0.046, amx: 13.9, vls: 148, vt: 165, vfe: 215 }, { n: '3', CL0: 1.08, CD0: 0.062, amx: 14.2, vls: 142, vt: 152, vfe: 195 }, { n: 'FULL', CL0: 1.32, CD0: 0.088, amx: 14.2, vls: 139, vt: 144, vfe: 186 }];
const VREF = 139, VAPP = 144;
const cfg = (c, k) => { const i = clampN(Math.floor(c), 0, 4), u = clampN(c - i, 0, 1); return CF[i][k] + (CF[i + 1][k] - CF[i][k]) * u; };
const thrF = (n, V) => AC.T0 * (1 - 0.0022 * V) * Math.pow(clampN((n - 0.22) / (AC.NGA - 0.22), 0, 1.1), 1.8);
const n1For = (T, V) => 0.22 + (AC.NGA - 0.22) * Math.pow(Math.max(0, T) / (AC.T0 * (1 - 0.0022 * V)), 1 / 1.8);
const spool = n => clampN(0.026 + 0.3 * (n - 0.28), 0.026, 0.16);
const cdOf = (CL, conf, gear) => cfg(conf, 'CD0') + 0.02 * gear + AC.k * CL * CL;

/* ---------- Können des Flugzeugs und Mindestwerte ---------- */
// dh Entscheidungshöhe (ft, 0 = keine), rvr in m. Werte nach EASA Air OPS als Lehrwerte, der Betreiber legt seine eigenen fest
const CAPS = { DUAL: { n: 'CAT 3 DUAL', dh: 0, ah: AH, rvr: 75, t: 'no DH, alert height 100 ft' }, SINGLE: { n: 'CAT 3 SINGLE', dh: 50, rvr: 175, t: 'DH 50 ft' }, CAT2: { n: 'CAT 2', dh: 100, rvr: 300, t: 'DH 100 ft' }, CAT1: { n: 'CAT 1', dh: 200, rvr: 550, t: 'DH 200 ft' }, NONE: { n: 'none', dh: 200, rvr: 550, t: 'manual landing' } };
// Aufbau: zwei überwachte Autopiloten, ein überwachter, ein einzelner Rechner ohne Überwachung (nur zum Vergleich)
const ARCH = { dual: { n: 'Two monitored', s: 'fail-operational', cap: 'DUAL', ap: 2 }, single: { n: 'One monitored', s: 'fail-passive', cap: 'SINGLE', ap: 1 }, mono: { n: 'One alone', s: 'not monitored', cap: 'NONE', ap: 1 } };
// Ausfälle: fh übliche Höhe (ft), lo/hi Grenzen des Reglers
const FAULTS = {
  none: { n: 'No failure', s: 'everything works' },
  ap1: { n: 'One autopilot', s: 'computer 1 goes wrong', fh: 150, lo: 20, hi: 600 },
  aps: { n: 'Both autopilots', s: 'nobody is flying', fh: 150, lo: 20, hi: 600 },
  ra: { n: 'Radio altimeter', s: 'number 1 reads 25 ft high', fh: 180, lo: 60, hi: 600 },
  loc: { n: 'Localizer signal', s: 'the transmitter stops', fh: 150, lo: 5, hi: 600 },
  gs: { n: 'Glide path signal', s: 'the transmitter stops', fh: 150, lo: 40, hi: 600 },
  bend: { n: 'Localizer bent', s: 'a departing aircraft', fh: 50, lo: 20, hi: 250 },
  ath: { n: 'Autothrust', s: 'thrust stays as it is', fh: 400, lo: 120, hi: 600 },
  flare: { n: 'FLARE missing', s: 'no flare at 40 ft' },
  roll: { n: 'ROLL OUT missing', s: 'no steering on the runway' },
};

/* ---------- Flugschritt ---------- */
const DT = 0.05, OUT = 4, RDT = DT * OUT, REACT = 1.5, YB = 4.6;           // YB: Seitenkraft je rad Schiebewinkel (m/s²)
const H_LAND = 400, H_FL = 42, H_ID = 30, H_AL = 30;                    // Radiohöhen (ft): LAND, FLARE, THR IDLE und ALIGN
// nm Start, y0 seitlich (m, rechts +), trk0; hw Gegenwind, cw Seitenwind von rechts (kt); rvr (m); arch; f Ausfall, fh Höhe; act: handelt die Crew?
// dec Verzögerung; jit Streuung { ra, loc, gs, kf }; stop: beim Aufsetzen aufhören
const DEF_A = { nm: 12.6, y0: -1720, trk0: 300, hw: 8, cw: 6, rvr: 200, arch: 'dual', f: 'none', fh: null, act: true, dec: 1.9, gear: 6, cf: [[99, 1], [9.9, 2], [8.4, 3], [5.3, 4], [4.6, 5]], jit: null, stop: false };
function newS(o) {
  const x = THR27.x + o.nm * NMK, c0 = o.cf.filter(c => c[0] >= o.nm).reduce((a, c) => Math.max(a, c[1]), 1), pf = pathFt(x), high = pf > ALT_FT, V = (cfg(c0, 'vt')) * KT, gs = V - o.hw * KT, J = o.jit || {};
  const s = { t: 0, x, z: -o.y0 / 1000, ft: high ? ALT_FT : pf + (J.gs || 0) * 3, V, da: 0, psi: 0, bank: 0, gam: high ? 0 : -Math.atan(Math.tan(GPA * D2R) * gs / V) / D2R, nz: 1, pitch: 3, al: 4, n1: 0.45, conf: c0, confT: c0, gear: o.gear >= o.nm ? 1 : 0, gearT: o.gear >= o.nm ? 1 : 0, lev: 'CL', ph: 'app', ver: high ? 'ALT' : 'GS', lat: Math.abs(o.y0) > 100 ? 'HDG' : 'LOC', ap: ARCH[o.arch].ap, cap: ARCH[o.arch].cap, light: false, tG: null, vG: 0, minFt: 1e9, man: false, b: 0, sm: 0 };
  // Luftkurs so, dass der Kurs über Grund stimmt
  s.da = w180(o.trk0 - 270) * (s.lat === 'HDG' ? 1 : 0) * D2R; s.da += Math.asin(clampN(o.cw * KT * Math.cos(s.da) / V, -0.4, 0.4)); s.psi = s.da; s.n1 = n1For(need(s, 0) / 2, V); return s;
}
const need = (s, a) => { const q = 0.5 * AC.rho * s.V * s.V * AC.S, CL = W / q; return Math.max(0, q * cdOf(CL, s.conf, s.gear) + W * Math.sin(s.gam * D2R) + AC.m * a); };
const yOf = r => -r.z * 1000;
function step(s, o, dt, P) {
  const mk = k => { if (P[k] === undefined) P[k] = s.t; }, J = o.jit || {}, nm = (s.x - THR27.x) / NMK, ra = s.ft - THR_FT, kt = s.V / KT, y = yOf(s), F = o.f;
  let Gx = s.V * Math.cos(s.gam * D2R) * Math.cos(s.da) - o.hw * KT, Gy = s.V * Math.cos(s.gam * D2R) * Math.sin(s.da) - o.cw * KT; if (s.ph === 'roll') { Gx = s.V * Math.cos(s.psi); Gy = s.wy; } const chi = Math.atan2(Gy, Gx) / D2R;
  const ga = s.tG !== null, act = o.act;
  /* Ausfall tritt ein */
  const fNow = P.fault === undefined && !ga && (F === 'flare' ? ra <= H_FL && nm < 2 : F === 'roll' ? s.ph === 'roll' : F !== 'none' && ra <= (o.fh || FAULTS[F].fh) && s.ph !== 'roll' && nm < 4);
  if (fNow) { mk('fault'); s.fFt = ra; if (F === 'ap1') { if (o.arch === 'dual') s.ap = 1; else if (o.arch === 'single') s.ap = 0; else s.run = true; } if (F === 'aps') s.ap = 0; if (F === 'ath') s.fix = s.n1; }
  const fl = P.fault !== undefined ? F : 'none', dead = s.ap === 0 && !ga && !s.man;
  const raM = ra + (fl === 'ra' ? 25 : 0) + (J.ra || 0), noLoc = fl === 'loc', noGs = fl === 'gs';
  // Verbiegung des Localizers: der Sollkurs wandert nach links und schwingt zurück
  if (fl === 'bend') { const u = s.t - P.fault; s.b = 42 * (u < 6 ? Math.sin(u / 6 * Math.PI / 2) ** 2 : u < 13 ? 1 : Math.max(0, 1 - (u - 13) / 5)); }
  const ye = y + s.b + (J.loc || 0), ld = ye / dotM(s.x), gd = s.x - GS.x > 0.12 ? (Math.atan2((s.ft - THR_FT) * FTK, s.x - GS.x) / D2R - GPA) / DOT_GS : 0;
  s.ld = noLoc ? 0 : ld; s.gd = noGs ? 0 : gd; s.raA = raM - (J.ra || 0); s.raB = ra;
  /* Warnungen und Entscheid der Crew */
  if (ra <= AH && s.ph !== 'roll' && !ga && s.froz === undefined) s.froz = s.cap;       // unter 100 ft bleibt die Anzeige stehen
  if (fl !== 'none' && !ga) {
    const land = ra < H_LAND && s.ph !== 'roll', low = ra < 200 && land;
    if (F === 'ap1' && o.arch === 'dual' && s.cap === 'DUAL') { s.cap = 'SINGLE'; if (s.froz === undefined) mk('trip'); }
    if (F === 'ath' && s.cap !== 'CAT2' && s.cap !== 'NONE') { s.cap = 'CAT2'; mk('trip'); }
    if (dead) { mk('cav'); s.cap = 'NONE'; }
    if ((noLoc && ra > 15) || (noGs && ra > 100)) { mk('flag'); if (s.froz === undefined) s.cap = 'NONE'; }
    if (low && !s.light && ((dead && o.arch !== 'mono') || Math.abs(s.raA - s.raB) > 15 || (noLoc && ra > 15) || (noGs && ra > 100) || (fl === 'bend' && Math.abs(ld) > 0.25 && ra > 15))) { s.light = true; mk('light'); }
  }
  if (P.due === undefined && !ga) {
    const c = CAPS[s.cap], set = (k, w) => { P.due = s.t; s.dueK = k; s.why = w; };
    if (P.light !== undefined) set('ga', 'AUTOLAND light');
    else if (dead || (P.flag !== undefined && ra > 200)) set('ga', dead ? 'no autopilot left' : (noLoc ? 'localizer' : 'glide path') + ' signal lost');
    else if (s.run && s.t > P.fault + 1.2) set('ga', 'the aircraft leaves the path');
    else if (P.trip !== undefined && o.rvr < c.rvr) set('ga', `${c.n} needs RVR ${c.rvr} m, measured ${o.rvr} m`);
    else if (fl === 'flare' && ra < 34 && s.ph === 'app') set('ga', 'FLARE is not displayed');
    else if (fl === 'roll' && s.t > P.fault + 0.8) set('take', 'ROLL OUT is not displayed');
    else if (s.ph === 'roll' && !s.man && Math.abs(y) > 6 && s.V > 15 && (fl === 'bend' || fl === 'loc' || dead)) set('take', 'the aircraft leaves the centre line');
    else if (fl === 'bend' && Math.abs(y) > 6 && ra < 40) set('ga', 'the aircraft drifts off the centre line');
    else if (P.ban === undefined && ra <= 1000 && nm < 5 && ra > 900) { mk('ban'); if (o.arch !== 'mono' && o.rvr < c.rvr) set('ga', `RVR ${o.rvr} m is below the ${c.rvr} m for ${c.n}`); }
  }
  const tc = o.manT !== undefined ? o.manT : act && P.due !== undefined ? P.due + REACT : null;
  if (tc !== null && s.t >= tc && !ga && !s.man) {
    if (s.ph === 'roll') { s.man = true; s.ap = 0; mk('take'); } else { s.tG = s.t; s.gaFt = s.ft; s.vG = Math.max(VAPP, kt); mk('ga'); s.lev = 'TOGA'; s.ph = 'ga'; s.fix = undefined; if (s.run) { s.run = false; s.ap = 0; } }
  }
  /* Klappen, Fahrwerk, Schub */
  if (s.tG === null) { for (const [n, c] of o.cf) if (nm <= n) while (s.confT < c && kt < CF[s.confT + 1].vfe - 4 && s.conf > s.confT - 0.05) s.confT++; if (nm <= o.gear) s.gearT = 1; }
  s.conf += clampN(s.confT - s.conf, -0.38 * dt, 0.2 * dt); s.gear += clampN(s.gearT - s.gear, -dt / 9, dt / 9);
  let T; const vt = cfg(s.confT, 'vt');
  if (s.lev === 'TOGA') T = AC.NGA; else if (s.lev === 'IDLE') T = AC.NID; else if (s.fix !== undefined) T = s.fix; else { T = clampN(n1For(need(s, clampN((vt - kt) * 0.09, -1.2, 1.5)) / 2, s.V), AC.NID, AC.NCL); if (s.ph === 'clb') T = AC.NCL; }
  s.n1 += clampN(T - s.n1, -0.09 * dt, spool(s.n1) * dt);
  const q = 0.5 * AC.rho * s.V * s.V * AC.S;
  /* Quer: Localizer, Ausrichten, Ausrollen */
  if (s.ph === 'roll') {
    let pc; const free = (fl === 'roll' || s.ap === 0) && !s.man; if (free) pc = null; else if (s.man) pc = clampN(-y * 0.16 - Gy * 0.5, -6, 6); else if (noLoc) pc = clampN(chi, -1.5, 1.5) * 0.8; else pc = clampN(-ye * 0.11 - Gy * 0.45, -3.4, 3.4);
    s.psi += pc === null ? (o.cw ? Math.sign(o.cw) * (0.14 + 0.022 * Math.abs(o.cw)) : 0.12) * clampN(s.V / 60, 0.2, 1) * D2R * dt : clampN(pc * D2R - s.psi, -2.4 * D2R * dt, 2.4 * D2R * dt); s.bank += clampN(-s.bank, -4 * dt, 4 * dt); s.wy = s.wy === undefined ? Gy : s.wy + (s.V * Math.sin(s.psi) - s.wy) * Math.min(1, dt / 0.5); s.da = s.psi; Gx = s.V * Math.cos(s.psi); Gy = s.wy;
  } else {
    const al = s.ph === 'flare' && !ga && P.align !== undefined && !dead; let bc;
    if (dead || s.run) bc = 0;
    else if (al) { const ay = noLoc ? -0.5 * Gy : -0.5 * Gy - 0.07 * clampN(ye, -12, 12); bc = clampN(Math.atan2(ay - YB * (s.psi - s.da), G0) / D2R, -5, 5); }
    else {
      let cc; const capY = 690; if (s.lat === 'HDG') { cc = w180(o.trk0 - 270); if (Math.abs(y) < capY) { s.lat = 'LOC*'; mk('locs'); } }
      if (s.lat !== 'HDG') { cc = ga ? clampN(-y * 0.05, -6, 6) : noLoc ? (ra > 15 ? (o.cw < 0 ? -0.8 : 0.8) : 0) : clampN(-ye * (ra < H_LAND ? 0.11 : 0.044), -30, 30); if (s.lat === 'LOC*' && Math.abs(y) < 25 && Math.abs(chi) < 2.5) { s.lat = 'LOC'; mk('loc'); } }
      bc = clampN((cc - chi) * 1.7, ra < 200 ? -8 : -25, ra < 200 ? 8 : 25);
    }
    s.bank += clampN(bc - s.bank, -5 * dt, 5 * dt);
    if (al) s.psi += clampN(-s.psi * 0.9, -3.2 * D2R, 3.2 * D2R) * dt; else s.psi += (s.da - s.psi) * Math.min(1, dt / 1.2);
    s.da += (G0 * Math.tan(s.bank * D2R) + YB * (s.psi - s.da)) / s.V * dt;
  }
  /* Längs: Höhe halten, Gleitweg, Abfangen, Durchstarten */
  const gsp = Math.max(1, Gx); let vc = null, na = 0.1, vs = s.V * Math.sin(s.gam * D2R) * 196.85, nz = null;
  if (s.ph === 'app') {
    const he = s.ft - pathFt(s.x) - (J.gs || 0) * 3, vg = -gsp * Math.tan(GPA * D2R) * 196.85;
    if (s.ver === 'ALT') { vc = clampN((ALT_FT - s.ft) * 6, -600, 600); if (he > -70 && s.lat !== 'HDG') { s.ver = 'GS*'; mk('gss'); } }
    else { if (s.ver === 'GS*' && Math.abs(he) < 14 && s.gam < -2) { s.ver = 'GS'; mk('gs'); } vc = noGs ? vg * 1.13 : clampN(vg - he * 5, -1150, 200); }
    if (ra <= H_LAND && nm < 3 && s.ap > 0 && !noLoc && !noGs) mk('land');
    if (dead) nz = 1; if (s.run) nz = 0.86;
    if (!dead && !s.run && raM < H_FL + (J.kf || 0) * 4 && F !== 'flare' && nm < 2) { s.ph = 'flare'; mk('flare'); }
  }
  if (s.ph === 'flare') { vc = -(125 + Math.max(0, raM) * 13.2 * (1 + (J.kf || 0) * 0.08)); na = 0.28; if (raM < H_ID && s.fix === undefined) { s.lev = 'IDLE'; mk('idle'); } if (raM < H_AL) mk('align'); if (raM < 10) mk('retard'); if (s.ap === 0 && !ga) nz = 1; }
  if (s.ph === 'clb') { vc = clampN((ALT_FT - s.ft) * 6, -900, kt < 200 ? 1300 : 2200); const f = Math.round(s.confT); if (kt > 172 && f > 1) s.confT = 1; }
  if (s.ph === 'ga') {
    const g = s.t - s.tG; if (g > 3 && P.flap === undefined) { mk('flap'); s.confT = Math.min(s.confT, 4); } const pc = clampN(15 + (kt - s.vG) * 0.5, 12, 18);
    s.pr = (s.pr || 0) + clampN(clampN((pc - s.pitch) * 1.2, -3, 3) - (s.pr || 0), -3.5 * dt, 3.5 * dt); s.pitch += s.pr * dt; s.al = Math.min(s.pitch - s.gam, cfg(s.conf, 'amx')); s.pitch = s.gam + s.al;
    const CL = cfg(s.conf, 'CL0') + AC.CLa * s.al * D2R; s.nz = q * CL / W; s.gam += (s.nz * Math.cos(s.bank * D2R) - Math.cos(s.gam * D2R)) * G0 / s.V / D2R * dt;
    if (vs > 250) mk('pos'); if (P.pos !== undefined && s.t > P.pos + 1.2 && P.gear === undefined) { s.gearT = 0; mk('gear'); } if (ra > 1500) { s.ph = 'clb'; s.lev = 'CL'; mk('clb'); s.nz = 1; }
  } else if (s.ph !== 'roll') {
    let n = nz; if (n === null) { const gc = Math.asin(clampN(vc / 196.85 / s.V, -0.4, 0.4)) / D2R; n = 1 + clampN((gc - s.gam) * D2R * s.V / G0 / 0.9, -na, na); }
    s.nz += clampN(n - s.nz, -0.5 * dt, 0.5 * dt); s.gam += (s.nz - 1) * G0 / s.V / D2R * dt; const CL = W * s.nz / Math.cos(s.bank * D2R) / q; s.al = clampN((CL - cfg(s.conf, 'CL0')) / AC.CLa / D2R, -3, cfg(s.conf, 'amx')); s.pitch = s.gam + s.al;
  }
  /* Fahrt und Weg */
  if (s.ph === 'roll') { const off = Math.abs(y) + GEAR_HW > RWY_HW; if (off) mk('off'); const d = s.t - P.td < 1.5 ? 0.8 : off ? 2.6 : o.dec; s.V = Math.max(0, s.V - d * dt); s.gam = 0; s.nz = 1; s.pitch = Math.max(0, s.pitch - 1.6 * dt); if (s.V < 13) mk('end'); }
  else { const CL = W * s.nz / Math.cos(s.bank * D2R) / q, D = q * cdOf(CL, s.conf, s.gear); s.V += ((2 * thrF(s.n1, s.V) - D) / AC.m - G0 * Math.sin(s.gam * D2R)) * dt; }
  vs = s.V * Math.sin(s.gam * D2R) * 196.85; s.ft += vs / 60 * dt; s.vs = vs; s.gs = Math.hypot(Gx, Gy) / KT; s.trk = w360(270 + Math.atan2(Gy, Math.max(0.01, Gx)) / D2R); s.hdg = w360(270 + s.psi / D2R);
  s.x -= Gx / 1000 * dt; s.z -= Gy / 1000 * dt;
  if (s.ft <= THR_FT) {
    s.ft = THR_FT;
    if (ga) { mk('touch'); if (s.gam < 0) { s.gam = 0; s.vs = 0; } }
    else if (s.ph !== 'roll') { s.tdv = -vs; s.tdx = s.x; s.tdy = yOf(s); s.tdk = kt; s.tdh = s.psi / D2R; s.V = Math.max(20, Gx); s.wy = Gy; s.ph = 'roll'; s.lev = 'IDLE'; mk('td'); if (s.tdv > 900 || s.x > THR27.x) mk('crash'); if (F !== 'roll' && s.ap > 0) mk('rollout'); s.vs = 0; }
  }
  if (ga) s.minFt = Math.min(s.minFt, s.ft); s.t += dt;
}
const KEYS = ['t', 'x', 'z', 'ft', 'trk', 'hdg', 'bank', 'pitch', 'gam', 'kt', 'vs', 'gs', 'n1', 'conf', 'confT', 'gear', 'al', 'nz', 'ld', 'gd', 'raA', 'raB'], STEPK = new Set(['confT', 'raA', 'raB']), ANG = new Set(['trk', 'hdg']);
const snap = s => { const r = {}; for (const k of KEYS) r[k] = s[k]; r.kt = s.V / KT + (s.ph === 'roll' ? s.hw * Math.min(1, s.V / 20) : 0); for (const k of ['ph', 'lev', 'ver', 'lat', 'ap', 'light', 'gearT', 'man']) r[k] = s[k]; r.cap = s.froz !== undefined ? s.froz : s.cap; r.ga = s.tG !== null; r.nm = (s.x - THR27.x) / NMK; return r; };
function fly(o) {
  o = Object.assign({}, DEF_A, o); if (o.fh === null && FAULTS[o.f].fh) o.fh = FAULTS[o.f].fh; const s = newS(o), P = { go: 0 }, S = []; s.hw = o.hw; s.vs = s.V * Math.sin(s.gam * D2R) * 196.85; s.gs = s.V / KT - o.hw; s.trk = o.y0 ? o.trk0 : 270; s.hdg = w360(270 + s.psi / D2R); s.ld = yOf(s) / dotM(s.x); s.gd = 0; s.raA = s.raB = s.ft - THR_FT; let n = 0, tEnd = 600;
  while (s.t < tEnd) {
    const ra = s.ft - THR_FT; for (const h of [2500, 1000, 700, 400, 200, 100, 50, 40, 30, 20, 10]) if (ra <= h && P['h' + h] === undefined && s.tG === null) P['h' + h] = s.t;
    if (n++ % OUT === 0) S.push(snap(s)); step(s, o, DT, P); if (o.stop && P.td !== undefined) break;
    if (P.end !== undefined) tEnd = Math.min(tEnd, P.end + 2); if (P.crash !== undefined) tEnd = Math.min(tEnd, P.crash + 0.4); if (P.ga !== undefined) tEnd = Math.min(tEnd, P.ga + 42);
  }
  S.push(snap(s)); S[0].pitch = S[1].pitch; S[0].al = S[1].al; return { o, S, P, end: (S.length - 1) * RDT, tdx: s.tdx, tdv: s.tdv, tdy: s.tdy, tdk: s.tdk, tdh: s.tdh, minFt: s.minFt, gaFt: s.gaFt, fFt: s.fFt, dueK: s.dueK, why: s.why, xE: s.x, yE: yOf(s) };
}
function at(F, t) {
  const L = F.S, u = clampN(t / RDT, 0, L.length - 1), i = Math.min(L.length - 2, Math.floor(u)), f = u - i, a = L[Math.max(0, i)], b = L[i + 1] || a, r = Object.assign({}, a);
  for (const k of KEYS) r[k] = STEPK.has(k) ? a[k] : ANG.has(k) ? w360(a[k] + w180(b[k] - a[k]) * f) : a[k] + (b[k] - a[k]) * f; r.t = t; r.nm = (r.x - THR27.x) / NMK; return r;
}
/* Ergebnis des Flugs */
function result(F) {
  const P = F.P; if (P.ga !== undefined) return { k: 'ga', at: Math.max(0, Math.round(F.gaFt - THR_FT)), loss: Math.round(F.gaFt - F.minFt), min: Math.round(F.minFt - THR_FT), touch: P.touch !== undefined, ok: true };
  const td = Math.round((THR27.x - F.tdx) * 1000), fpm = Math.round(F.tdv), R = F.S.filter(r => r.ph === 'roll'), ym = R.reduce((a, r) => Math.abs(yOf(r)) > Math.abs(a) ? yOf(r) : a, 0), crash = P.crash !== undefined, off = P.off !== undefined, hard = fpm > 360;
  return { k: crash ? 'crash' : off ? 'off' : hard ? 'hard' : 'land', td, fpm, kt: Math.round(F.tdk), y: F.tdy, ym, hard, off, crash, left: Math.round((F.xE - THR09.x) * 1000), ok: !crash && !off && !hard, take: P.take !== undefined };
}
// Alle Modusmarken in der Reihenfolge des Flugs
const MODES = [['locs', 'LOC*'], ['gss', 'G/S*'], ['land', 'LAND'], ['flare', 'FLARE'], ['idle', 'THR IDLE'], ['rollout', 'ROLL OUT']];

/* ---------- Zufall und Streuung der Aufsetzpunkte ---------- */
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const gauss = R => Math.sqrt(-2 * Math.log(Math.max(1e-9, R()))) * Math.cos(2 * Math.PI * R());
function scatter(n, wind, seed) {
  const R = rng(seed || 4242), L = []; for (let i = 0; i < n; i++) {
    const hw = clampN((wind ? wind.hw : 8) + gauss(R) * 5, -10, 30), cw = clampN((wind ? wind.cw : 0) + gauss(R) * 5, -20, 20), F = fly({ nm: 1.05, y0: 0, trk0: 270, hw, cw, cf: [[99, 5]], stop: true, jit: { ra: gauss(R) * 1.3, loc: gauss(R) * 2.2, gs: gauss(R) * 1.6, kf: gauss(R) } });
    L.push({ d: (THR27.x - F.tdx) * 1000, y: F.tdy, fpm: F.tdv });
  } return L;
}
const BOX = { d0: 60, d1: 823, y: 21 };                                   // CS-AWO: 60 m hinter der Schwelle bis Ende der Aufsetzzone, Fahrwerk 21 m

/* ---------- Trainer ---------- */
// want: 'land' (weiter), 'ga' oder 'take'
function randomCase(R, last) {
  const ids = ['none', 'none', 'ap1', 'ap1', 'aps', 'ra', 'loc', 'gs', 'ath', 'flare', 'roll', 'bend'].filter(i => i !== last || i === 'ap1'), f = ids[Math.floor(R() * ids.length)], j = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)], o = { f, nm: 3.4, y0: 0, trk0: 270, cf: [[99, 5]], act: false, arch: 'dual', rvr: pick([75, 100, 200, 250, 350]), hw: Math.round(j(0, 14)), cw: Math.round(j(-12, 12)) };
  if (f === 'none' && R() < 0.4) o.arch = 'single'; if (o.arch === 'single') o.rvr = pick([100, 200, 300]); if (FAULTS[f].fh) o.fh = Math.round((f === 'ap1' ? pick([j(30, 85), j(130, 320)]) : f === 'loc' || f === 'gs' ? j(110, 320) : f === 'bend' ? j(50, 160) : f === 'ath' ? j(200, 450) : f === 'ra' ? j(120, 300) : j(60, 320)) / 5) * 5; return { id: f, o };
}
const wanted = F => (F.P.due === undefined ? 'land' : F.dueK);

/* ---------- Übungsfragen ---------- */
const QBANK = [
  ['sys', 'What does «fail-operational» mean for an automatic landing system?', ['After one failure the remaining part completes the landing', 'After one failure the pilot must land by hand', 'The system cannot fail', 'The system works only with one engine'], 'One failure below the alert height does not stop the landing. The system then works as fail-passive.'],
  ['sys', 'What does «fail-passive» mean?', ['After a failure the aircraft stays in trim and on its path, but the landing is not completed automatically', 'After a failure the landing continues automatically', 'After a failure the aircraft pitches down slowly', 'The failure is not displayed'], 'No significant deviation and no out-of-trim condition, but the pilot has to take over.'],
  ['sys', 'Which arrangement is typically fail-operational?', ['Two monitored autopilots working together', 'One autopilot and one flight director', 'One monitored autopilot', 'Two flight directors'], 'If one monitored autopilot fails, the other one is still monitored and completes the landing. Three autopilots that compare each other do the same.'],
  ['sys', 'Why are both autopilots engaged for the approach?', ['One can take over at once if the other fails', 'Both together give more control force', 'One flies pitch, the other one roll', 'One is for each pilot'], 'Normally only one autopilot is engaged. With the approach mode armed the second one may join.'],
  ['sys', 'Which height source controls the flare?', ['Radio altimeter', 'Barometric altimeter on QNH', 'GNSS height', 'Glide path signal'], 'Only the radio altimeter measures the distance to the runway precisely enough.'],
  ['sys', 'What must the autothrust do during an autoland?', ['Hold the approach speed and reduce to idle in the flare', 'Hold a fixed N1 until taxi speed', 'Set reverse thrust', 'Nothing, thrust is always manual'], 'It keeps the speed and retards at about 30 ft.'],
  ['sys', 'An autopilot computer compares its command with a second monitoring channel. The two disagree. What happens?', ['The autopilot switches itself off', 'The average is used', 'The command channel wins', 'The approach continues with less gain'], 'A monitored autopilot disconnects instead of flying a wrong command.'],
  ['mode', 'In which order do the modes appear on an Airbus A320 family autoland?', ['LAND, FLARE, ROLL OUT', 'FLARE, LAND, ROLL OUT', 'LAND, ROLL OUT, FLARE', 'ROLL OUT, LAND, FLARE'], 'LAND at about 400 ft, FLARE at about 40 ft, ROLL OUT at touchdown.'],
  ['mode', 'At about which radio height does LAND appear on an A320 family aircraft?', ['400 ft', '1,000 ft', '100 ft', '50 ft'], 'It must be there by 350 ft. If not, the crew goes around.'],
  ['mode', 'What does the align phase do in a crosswind?', ['It turns the nose to the runway direction just before touchdown', 'It aligns the inertial system', 'It moves the localizer to the centre line', 'It lowers the nose wheel'], 'Until then the aircraft flies with a crab angle into the wind.'],
  ['mode', 'When is an automatic landing complete?', ['At taxi speed, after the autopilot has been disconnected', 'At touchdown', 'At nose wheel touchdown', 'At 80 kt'], 'During the roll-out the autopilot still steers along the localizer.'],
  ['mode', 'What gives lateral guidance during an automatic roll-out?', ['The localizer', 'The glide path', 'The radio altimeter', 'The centre line lights'], 'Rudder and nose wheel steering follow the localizer.'],
  ['mode', 'In the flare the glide path signal is …', ['no longer used', 'the main reference', 'used for the roll-out', 'replaced by the localizer'], 'Close to the ground it is unusable. The flare follows the radio height.'],
  ['fail', 'What is the alert height?', ['A radio height below which a fail-operational system may continue after a single failure', 'The height at which the crew must see the runway', 'The height of the first callout', 'The lowest height for a manual landing'], 'It belongs to the aircraft and its system. The decision height belongs to what the crew must see.'],
  ['fail', 'One of two autopilots fails at 60 ft. Alert height is 100 ft. What happens?', ['The landing continues automatically', 'A go-around is mandatory', 'The pilot lands by hand', 'The aircraft levels off'], 'Below the alert height a single failure is ignored.'],
  ['fail', 'One of two autopilots fails at 600 ft in a CAT III approach without DH, RVR 75 m. What do you do?', ['Go around, unless higher minima are met', 'Continue to touchdown', 'Continue to 100 ft and look', 'Switch off the autothrust'], 'Above the alert height the lost capability counts. The remaining fail-passive system needs a DH and more RVR.'],
  ['fail', 'The red AUTOLAND light comes on at 120 ft in dense fog. What do you do?', ['Go around', 'Continue, it is below 200 ft', 'Reset the autopilot', 'Reduce the thrust'], 'The light means that the automatic landing can no longer be trusted.'],
  ['fail', 'Below which height is the AUTOLAND warning of the A320 family active?', ['200 ft', '1,000 ft', '400 ft', '50 ft'], 'It works below 200 ft radio height with LAND or FLARE displayed.'],
  ['fail', 'The two radio altimeters differ by more than 15 ft at 150 ft. What do you see on an A320?', ['The AUTOLAND light', 'Only a message after landing', 'A new DH', 'Nothing, the average is used'], 'With a wrong radio height the flare would come at the wrong moment.'],
  ['fail', 'Localizer signal lost at 10 ft during an autoland (A320 family). What happens?', ['The landing continues without a warning', 'The autopilot turns to the missed approach', 'TOGA is set automatically', 'The aircraft turns into the wind'], 'Below 15 ft the aircraft carries on with its inertial reference.'],
  ['fail', 'FLARE does not appear at 40 ft and nothing can be seen outside. What is right?', ['Go around at once', 'Wait until 20 ft', 'Pull the thrust to idle', 'Set the brakes'], 'Without a flare the aircraft hits the runway with more than 700 ft/min.'],
  ['min', 'Which DH and RVR belong to CAT II?', ['DH below 200 ft but not below 100 ft, RVR at least 300 m', 'DH below 100 ft, RVR at least 175 m', 'DH 200 ft, RVR 550 m', 'No DH, RVR 75 m'], 'CAT I ends at 200 ft and 550 m, CAT III begins below 100 ft.'],
  ['min', 'Which system does a CAT III approach without a decision height need?', ['A fail-operational landing system', 'A fail-passive landing system', 'A flight director only', 'One autopilot and visual reference'], 'Nobody sees enough to take over by hand, so a single failure must not end the landing.'],
  ['min', 'What is the lowest DH for a fail-passive autoland without additional means?', ['50 ft', 'No DH', '15 ft', '200 ft'], 'The pilot must be able to take over after a failure and needs visual reference at 50 ft.'],
  ['min', 'Which RVR goes with CAT III without DH and a fail-operational system with roll-out?', ['75 m', '300 m', '550 m', '175 m'], 'The RVR is needed for the roll and for taxiing, not for a decision.'],
  ['min', 'What does the decision height require from the crew?', ['Enough visual reference to continue, otherwise a go-around', 'A check of the second autopilot', 'A call to the tower', 'A change of the QNH'], 'At the DH the crew decides by what it sees.'],
  ['out', 'Why do low visibility procedures keep aircraft further away from the runway?', ['They would disturb the ILS signals', 'They need more time to see the runway', 'Their lights blind the crew', 'The wake is stronger in fog'], 'The critical and sensitive areas of the ILS must stay free.'],
  ['out', 'You plan a practice autoland on a clear day. Low visibility procedures are not in force. What must you expect?', ['Bends of the localizer from other traffic', 'No glide path', 'A higher alert height', 'A shorter runway'], 'Tell ATC, watch closely and be ready to take over.'],
  ['out', 'Which wind component usually has the smallest limit for an autoland?', ['Tailwind', 'Headwind', 'Crosswind', 'All are equal'], 'A320 family: headwind 30 kt, crosswind 20 kt, tailwind 10 kt.'],
  ['out', 'Munich 2011: a Boeing 777 left the runway during an automatic landing. What disturbed the localizer?', ['An aircraft that took off over the antenna', 'Snow on the antenna', 'A mobile phone', 'A power failure'], 'The departing aircraft passed between the antenna and the 777.'],
  ['out', 'Why can the ground before the threshold matter for an autoland?', ['The radio altimeter measures the height above it', 'The localizer is reflected by it', 'The brakes need it', 'The wind is measured there'], 'A slope or a valley before the runway gives a wrong picture shortly before the flare. The runway must be approved for autoland.'],
];
const QTYPES = ['sys', 'mode', 'fail', 'min', 'out'];
function shuffleQ(R, type, q, a, why) { const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(x => x[0]), c: o.findIndex(x => x[1] === 0), why }; }
function makeQuestion(R, type, last) { for (let i = 0; i < 30; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)], L = QBANK.filter(x => x[0] === ty), b = L[Math.floor(R() * L.length)], q = shuffleQ(R, ty, b[1], b[2], b[3]); if (q.q !== last || i === 29) return q; } }
const fmN = n => n.toLocaleString('en-US');
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, KT, THR_FT, ALT_FT, THR27, GS, LOC, RWY_LEN, RWY_HW, VREF, VAPP, CF, CAPS, ARCH, FAULTS, MODES, BOX, QBANK, QTYPES, fly, at, result, scatter, randomCase, wanted, rng, makeQuestion, yOf, dotM, pathFt, xAt, RDT, REACT, w180, DEF_A };
