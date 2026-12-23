// Rechnungen (auch mit node prüfbar): Anflug, Landung und Durchstarten des A321neo in Längs- und Querbewegung, acht Prüfpunkte eines
// stabilisierten Anflugs, fertige Situationen (SCN), Folgen beim Weiterfliegen, Steigwinkel, Übungsfragen.
// Lehrmodell: Beiwerte, Schub, Hochlaufzeit und Regler sind plausible Lehrwerte, keine Herstellerdaten.
// Lage: x nach Osten, z nach Süden (km), Höhe in ft über Meer. Die Piste 27 wird nach Westen (−x) angeflogen.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 };
const THR = THR27, RWY_TRK = 270;                            // für das Gelände
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const LOC = { x: THR09.x - 0.3, z: 0 }, GS = { x: THR27.x - 0.3, z: 0.12 }, LOC_THR = (THR27.x - LOC.x) * 1000;
const pathFt = x => THR_FT + (x - GS.x) * Math.tan(GPA * D2R) / FTK;   // Höhe des 3°-Gleitwegs
const DOT_GS = 0.36;                                                     // Grad je Punkt; Localizer: 1 Punkt = 52.5 m an der Schwelle
const gsDots = r => r.x - GS.x < 0.12 ? 0 : (Math.atan2((r.ft - THR_FT) * FTK, r.x - GS.x) / D2R - GPA) / DOT_GS;
const locDots = r => -r.z * 1000 / (52.5 * (r.x - LOC.x) * 1000 / LOC_THR);   // + = rechts (nördlich) der Achse
const xAt = agl => GS.x + agl * FTK / Math.tan(GPA * D2R);                // wo der Gleitweg diese Höhe hat

/* ---------- Flugzeug ---------- */
const AC = { m: 75000, S: 122.6, CLa: 5.7, k: 0.039, rho: 1.17, T0: 139000, NID: 0.30, NCL: 0.86, NGA: 0.92 };
const W = AC.m * G0;
// Klappenstufen wie im Flugzeugmodell: 0, 1, 1+F, 2, 3, FULL
const CF = [{ n: '0', CL0: 0.17, CD0: 0.020, amx: 10.5, vls: 196, vt: 215, vfe: 350 }, { n: '1', CL0: 0.40, CD0: 0.026, amx: 13.2, vls: 170, vt: 195, vfe: 243 }, { n: '1+F', CL0: 0.62, CD0: 0.036, amx: 13.6, vls: 156, vt: 180, vfe: 225 },
  { n: '2', CL0: 0.84, CD0: 0.046, amx: 13.9, vls: 148, vt: 165, vfe: 215 }, { n: '3', CL0: 1.08, CD0: 0.062, amx: 14.2, vls: 142, vt: 152, vfe: 195 }, { n: 'FULL', CL0: 1.32, CD0: 0.088, amx: 14.2, vls: 139, vt: 144, vfe: 186 }];
const VREF = 139, VAPP = 144;
const cfg = (c, k) => { const i = clampN(Math.floor(c), 0, 4), u = clampN(c - i, 0, 1); return CF[i][k] + (CF[i + 1][k] - CF[i][k]) * u; };
const amax = c => cfg(c, 'amx');                                            // Anstellwinkelschutz, Warnung (Grad)
const thrF = (n, V) => AC.T0 * (1 - 0.0022 * V) * Math.pow(clampN((n - 0.22) / (AC.NGA - 0.22), 0, 1.1), 1.8);   // Schub eines Triebwerks
const n1For = (T, V) => 0.22 + (AC.NGA - 0.22) * Math.pow(Math.max(0, T) / (AC.T0 * (1 - 0.0022 * V)), 1 / 1.8);
const spool = n => clampN(0.026 + 0.3 * (n - 0.28), 0.026, 0.16);        // Hochlauf je Sekunde: im Leerlauf träge
const cdOf = (CL, conf, gear) => cfg(conf, 'CD0') + 0.02 * gear + AC.k * CL * CL;
// Steigwinkel (%) im Gleichgewicht mit Durchstartschub
function gradient(conf, gear, eng, kt) { const V = kt * KT, q = 0.5 * AC.rho * V * V * AC.S, CL = W / q, D = q * (cdOf(CL, conf, gear) + (eng === 1 ? 0.012 : 0)); return (thrF(AC.NGA, V) * eng - D) / W * 100; }

/* ---------- Flugschritt ---------- */
const DT = 0.05, OUT = 4, MAA = 4000, ACC = 1500, XTURN = -6.6, DA = 200;
// Vorgabe: nm (Start), hOff(nm) Höhe über dem Gleitweg, v0, hw Gegenwind, gear und conf nach Entfernung, vt Zielfahrt, vsMax, n1 fest
const DEF_A = { nm: 7, h0: 0, v0: 165, hw: 5, gear: 5.6, cf: [[9, 3], [4.9, 4], [4.4, 5]], vsMax: 1100, fix: null, hOff: null, zOff: null, vOff: null, chk: 9, eng: 2, dec: 2.4, bk: 25, block: false, fog: 0, imc: false };
const pl = (P, x) => { if (!P) return 0; if (x >= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x >= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return b[1] + (a[1] - b[1]) * (x - b[0]) / (a[0] - b[0]); } return P[P.length - 1][1]; };
function newS(o) {
  const x = THR27.x + o.nm * NMK, c0 = o.cf.filter(c => c[0] >= o.nm).reduce((a, c) => Math.max(a, c[1]), 1), V = o.v0 * KT;
  const s = { t: 0, x, z: pl(o.zOff, o.nm), ft: pathFt(x) + o.h0 + pl(o.hOff, o.nm), trk: 270, bank: 0, V, gam: -Math.atan(Math.tan(GPA * D2R) * (V - o.hw * KT) / V) / D2R, nz: 1, pitch: 2, n1: 0.42, n1b: o.eng === 2 ? 0.42 : 0, conf: c0, confT: c0, gear: o.gear >= o.nm ? 1 : 0, lev: 'CL', ph: 'app', al: 5, gearT: o.gear >= o.nm ? 1 : 0, tC: null, tG: null, vG: 0, minFt: 1e9, clr: false, srs: 0, cap: false };
  if (s.gear && c0 === 5) s.tC = -20; s.n1 = o.fix && o.nm <= o.fix[0] ? o.fix[1] : n1For(need(s, 0) / o.eng, V); if (o.eng === 2) s.n1b = s.n1; return s;
}
const need = (s, a) => { const q = 0.5 * AC.rho * s.V * s.V * AC.S, CL = W / q; return Math.max(0, q * cdOf(CL, s.conf, s.gear) + W * Math.sin(s.gam * D2R) + AC.m * a); };
// Befehle: toga, clb, rot, push, flap (eine Stufe), flap0, gear, turn, idle
function cmd(s, c, P) {
  const mk = k => { if (P && P[k] === undefined) P[k] = s.t; };
  if (c === 'ga') { s.tG = s.t; s.vG = Math.max(VAPP, Math.min(s.V / KT, VREF + 25)); mk('ga'); s.gaFt = s.ft; }
  else if (c === 'toga') { s.lev = 'TOGA'; mk('toga'); }
  else if (c === 'clb') { s.lev = 'CL'; mk('clb'); }
  else if (c === 'rot') { s.ph = 'ga'; s.pc = s.pitch; mk('rot'); }
  else if (c === 'push') { s.push = s.t; mk('push'); }
  else if (c === 'flap') { s.confT = Math.max(1, Math.round(s.confT) - 1); mk('flap'); }
  else if (c === 'flap0') { s.confT = 0; mk('flap'); }
  else if (c === 'gear') { s.gearT = 0; mk('gear'); }
  else if (c === 'turn') { s.turn = true; mk('turn'); }
}
function step(s, o, g, dt, P) {
  const mk = k => { if (P[k] === undefined) P[k] = s.t; }, nm = (s.x - THR27.x) / NMK, agl = s.ft - THR_FT, kt = s.V / KT, gs = s.V * Math.cos(s.gam * D2R) - o.hw * KT * -Math.cos((s.trk - 90) * D2R);
  // Klappen, Fahrwerk
  if (s.tG === null) { for (const [n, c] of o.cf) if (nm <= n) while (s.confT < c && kt < CF[s.confT + 1].vfe - 4 && s.conf > s.confT - 0.05) s.confT++; if (nm <= o.gear) s.gearT = 1; }
  s.conf += clampN(s.confT - s.conf, -0.38 * dt, 0.2 * dt); s.gear += clampN(s.gearT - s.gear, -dt / 9, dt / 9);
  if (s.tC === null && s.conf > 4.98 && s.gear > 0.99) s.tC = s.t;
  // Triebwerke: Regler hält die Fahrt, fester Schub, Durchstartschub
  let vt = cfg(s.confT, 'vt') + pl(o.vOff, nm), T = null;
  if (s.lev === 'TOGA') T = AC.NGA; else if (s.lev === 'IDLE') T = AC.NID; else if (o.fix && nm <= o.fix[0] && s.tG === null) T = o.fix[1];
  else { if (s.ph === 'clb' || s.ph === 'lvl') vt = s.conf > 3.4 ? 185 : 215; T = clampN(n1For(need(s, clampN((vt - kt) * 0.09, -1.2, 1.5)) / o.eng, s.V), AC.NID, AC.NCL); if (s.ph === 'clb' && s.ft < MAA - 500) T = AC.NCL; }
  const sp = (n, q) => n + clampN(q - n, -0.09 * dt, spool(n) * dt); s.n1 = sp(s.n1, T); s.n1b = o.eng === 2 ? sp(s.n1b, T) : 0;
  const Th = thrF(s.n1, s.V) + (o.eng === 2 ? thrF(s.n1b, s.V) : 0), q = 0.5 * AC.rho * s.V * s.V * AC.S;
  // Querlage: Achse halten, im Fehlanflug geradeaus und dann nach rechts
  let tk; const dz = (pl(s.tG === null ? o.zOff : null, nm) - s.z) * 1000, nav = s.turn || (s.tG !== null && s.x < XTURN);
  if (nav) { tk = 360; mk('nav'); } else tk = 270 - clampN(dz * (s.ph === 'roll' ? 0.03 : 0.075), -16, 16);
  const e = w180(tk - s.trk), bm = agl < 60 ? 8 : nav ? 22 : o.bk; if (s.ph === 'roll') { s.bank = 0; s.trk = w360(s.trk + clampN(e, -2 * dt, 2 * dt)); }
  else { const b = clampN(e * 2.2, -bm, bm); s.bank += clampN(b - s.bank, -6 * dt, 6 * dt); s.trk = w360(s.trk + G0 * Math.tan(s.bank * D2R) / s.V / D2R * dt); }
  let CL = W * s.nz / Math.cos(s.bank * D2R) / q, vs = s.V * Math.sin(s.gam * D2R) * 196.85, vc = null, na = 0.1;
  if (s.ph === 'app') {
    const he = s.ft - pathFt(s.x) - pl(o.hOff, nm); vc = clampN(-gs * Math.tan(GPA * D2R) * 196.85 - he * 5, -o.vsMax, 700);
    if (agl < 48) { s.ph = 'flare'; mk('flare'); }
  }
  if (s.ph === 'flare') { s.lev = s.tG === null ? 'IDLE' : s.lev; vc = kt > VREF + 6 ? -(60 + agl * 9) : -(110 + agl * 13); na = 0.3; }
  if (s.ph === 'clb' || s.ph === 'lvl') { vc = clampN((MAA - s.ft) * 6, -900, kt < 200 ? 1300 : 2200); if (MAA - s.ft < 60 && s.ph === 'clb') { s.ph = 'lvl'; mk('alt'); } const f = Math.round(s.confT); if (kt > 172 && f > 1) s.confT = 1; if (kt > 200 && f === 1) s.confT = 0; }
  if (s.ph === 'ga') {
    // nach Längsneigung: 15° (ein Triebwerk 12.5°), danach hält SRS die Fahrt
    const G = g || {}, base = o.eng === 1 ? 12.5 : 15, vT = s.vG; let pc;
    if (G.pitch) pc = G.pitch; else pc = clampN(base + (kt - vT) * (o.eng === 1 ? 0.9 : 0.5), o.eng === 1 ? 6 : 12, o.eng === 1 ? 14 : 18);
    if (s.push && s.t - s.push < (G.pushT || 9)) pc = -9;
    s.pr = (s.pr || 0) + clampN(clampN((pc - s.pitch) * 1.2, -3, 3) - (s.pr || 0), -3.5 * dt, 3.5 * dt); s.pitch += s.pr * dt; s.al = s.pitch - s.gam; { const am = amax(s.conf); if (s.al > am) { s.al = am; s.pitch = s.gam + am; mk('prot'); } }
    CL = cfg(s.conf, 'CL0') + AC.CLa * s.al * D2R; s.nz = q * CL / W; s.gam += (s.nz * Math.cos(s.bank * D2R) - Math.cos(s.gam * D2R)) * G0 / s.V / D2R * dt;
    if (vs > 250) mk('pos'); if (agl > ACC && !s.hold) { s.ph = 'clb'; s.lev = 'CL'; mk('clb'); s.nz = 1; }
  } else if (s.ph !== 'roll') {
    const gc = Math.asin(clampN(vc / 196.85 / s.V, -0.4, 0.4)) / D2R, n = 1 + clampN((gc - s.gam) * D2R * s.V / G0 / 0.9, -na, na); s.nz += clampN(n - s.nz, -0.5 * dt, 0.5 * dt); const nm_ = q * (cfg(s.conf, 'CL0') + AC.CLa * amax(s.conf) * D2R) / W; if (s.nz > nm_) { s.nz = nm_; mk('prot'); } CL = W * s.nz / Math.cos(s.bank * D2R) / q;
    s.gam += (s.nz - 1) * G0 / s.V / D2R * dt; s.al = clampN((CL - cfg(s.conf, 'CL0')) / AC.CLa / D2R, -3, amax(s.conf)); s.pitch = s.gam + s.al;
  }
  // Fahrt und Weg
  if (s.ph === 'roll') { s.V = Math.max(0, s.V - (s.t - P.td < 1.5 ? 0.8 : o.dec) * dt); s.gam = 0; s.nz = 1; s.pitch = Math.max(0, s.pitch - 1.6 * dt); if (s.V < 13) mk('end'); }
  else { const D = q * (cdOf(CL, s.conf, s.gear) + (o.eng === 1 ? 0.012 : 0)); s.V += ((Th - D) / AC.m - G0 * Math.sin(s.gam * D2R)) * dt; }
  vs = s.V * Math.sin(s.gam * D2R) * 196.85; s.ft += vs / 60 * dt; s.vs = vs; s.gs = gs / KT;
  const d = dirT(s.trk), v = (s.ph === 'roll' ? s.V : gs) / 1000 * dt; s.x += d.x * v; s.z += d.z * v;
  if (s.ft <= THR_FT) { s.ft = THR_FT; if (s.ph === 'ga') { mk('touch'); if (s.gam < 0) { s.gam = 0; s.vs = 0; } } else if (s.ph !== 'roll') { s.tdv = -vs; s.ph = 'roll'; mk('td'); s.tdx = s.x; s.vs = 0; } }
  if (s.tG !== null) s.minFt = Math.min(s.minFt, s.ft); s.t += dt;
}
const KEYS = ['t', 'x', 'z', 'ft', 'trk', 'bank', 'pitch', 'gam', 'kt', 'vs', 'gs', 'n1', 'n1b', 'conf', 'confT', 'gear', 'al', 'nz'], STEPK = new Set(['confT']);
const snap = s => { const r = {}; for (const k of KEYS) r[k] = s[k]; r.kt = s.V / KT; r.ph = s.ph; r.lev = s.lev; r.tC = s.tC; r.ga = s.tG !== null; r.gearT = s.gearT; r.nav = !!s.turn || (s.ph !== 'app' && s.tG !== null && s.x < XTURN); r.nm = (s.x - THR27.x) / NMK; return r; };
const RES = {};
/* fly(o, g): Anflug nach Vorgabe o. g: Durchstarten { agl | t, late (s bis TOGA), pitch, flaps: one|none|zero, gear: ja/nein, push, turn, stop (Hebel nicht ganz vorn) } oder null */
function fly(o, g) {
  o = Object.assign({}, DEF_A, o); const s = newS(o), P = { go: 0 }, S = [], q = []; s.vs = s.V * Math.sin(s.gam * D2R) * 196.85; s.gs = s.V / KT - o.hw; let n = 0, tEnd = 420;
  const at_ = (dt, c) => q.push([s.t + dt, c]);
  while (s.t < tEnd) {
    const agl = s.ft - THR_FT; for (const h of [1000, 500, 300, 200, 100, 50]) if (agl <= h && P['h' + h] === undefined && s.tG === null) P['h' + h] = s.t;
    if (g && s.tG === null && s.ph !== 'roll' && (g.t !== undefined ? s.t >= g.t : agl <= g.agl)) {
      cmd(s, 'ga', P); s.ph === 'flare' && (s.ph = 'app'); const L = g.late || 0, b = g.stop ? 8 : L; if (g.stop) P.stop = s.t; at_(b + 0.3, 'toga'); at_(b + 0.7, 'rot'); if (g.flaps !== 'none') at_(b + 3, g.flaps === 'zero' ? 'flap0' : 'flap'); if (g.push) at_(b + g.push, 'push'); if (g.turn) at_(b + 5, 'turn');
      tEnd = s.t + (g.long || 75);
    }
    for (let i = q.length - 1; i >= 0; i--) if (s.t >= q[i][0]) { cmd(s, q[i][1], P); q.splice(i, 1); }
    if (g && g.gear !== false && P.pos !== undefined && P.gear === undefined && s.t > P.pos + 1.2) cmd(s, 'gear', P);
    if (n++ % OUT === 0) S.push(snap(s)); step(s, o, g, DT, P); if (P.end !== undefined) tEnd = Math.min(tEnd, P.end + 1.5);
  }
  return { o, g, S, P, end: S[S.length - 1].t, minFt: s.minFt, gaFt: s.gaFt, tdx: s.tdx, tdv: s.tdv };
}
const RDT = DT * OUT;
function at(F, t) {
  const L = F.S, u = clampN(t / RDT, 0, L.length - 1), i = Math.min(L.length - 2, Math.floor(u)), f = u - i, a = L[Math.max(0, i)], b = L[i + 1] || a, r = Object.assign({}, f > 0.5 ? b : a);
  for (const k of KEYS) r[k] = STEPK.has(k) ? r[k] : k === 'trk' ? w360(a[k] + w180(b[k] - a[k]) * f) : a[k] + (b[k] - a[k]) * f; r.nm = (r.x - THR27.x) / NMK; return r;
}

/* ---------- Acht Prüfpunkte ---------- */
const CHK = [['path', 'Glide path', '± 1 dot'], ['loc', 'Localizer', '± 1 dot'], ['spd', 'Speed', '139 to 159 kt'], ['vs', 'Sink rate', 'max 1,000 ft/min'], ['cfg', 'Gear and flaps', 'down, FULL'], ['thr', 'Thrust', 'N1 above 47 %'], ['att', 'Small corrections', 'bank max 7°'], ['chk', 'Checklist', 'complete']];
const CKT = 9;                                                          // s: Klappenanzeige bis Checkliste fertig
function checks(r, o) {
  const g = gsDots(r), l = locDots(r), agl = r.ft - THR_FT, c = r.conf > 4.95 && r.gear > 0.98;
  const v = { path: [agl < 90 || Math.abs(g) <= 1, Math.abs(g) < 0.05 ? 'on path' : Math.min(9.9, Math.abs(g)).toFixed(1) + ' dot ' + (g > 0 ? 'high' : 'low')], loc: [Math.abs(l) <= 1, Math.abs(l) < 0.05 ? 'on course' : Math.min(9.9, Math.abs(l)).toFixed(1) + ' dot ' + (l > 0 ? 'right' : 'left')],
    spd: [r.kt >= VREF - 0.6 && r.kt <= VREF + 20.5, Math.round(r.kt) + ' kt'], vs: [r.vs >= -1010, fmN(Math.round(-r.vs / 10) * 10) + ' ft/min'], cfg: [c, (r.gear > 0.98 ? 'down' : r.gear < 0.02 ? 'gear up' : 'moving') + ', ' + CF[Math.round(r.conf)].n],
    thr: [r.n1 > 0.475, 'N1 ' + Math.round(r.n1 * 100) + ' %'], att: [Math.abs(r.bank) <= 7, Math.round(Math.abs(r.bank)) + '° bank'], chk: [r.tC !== null && r.t - r.tC > ((o && o.chk) || CKT), r.tC !== null && r.t - r.tC > ((o && o.chk) || CKT) ? 'done' : 'open'] };
  return CHK.map(([k, n, lim]) => ({ k, n, lim, ok: v[k][0], v: v[k][1] }));
}
const fmN = n => n.toLocaleString('en-US');
const stable = (r, o) => checks(r, o).every(c => c.ok);
const fails = (r, o) => checks(r, o).filter(c => !c.ok);
// Beurteilung am Tor: die fehlenden Punkte bei 1,000 und 500 ft
function gate(F, h) { const t = F.P['h' + h]; return t === undefined ? null : fails(at(F, t), F.o); }
// Ab wann muss durchgestartet werden? Erste Zeit unter dem Tor mit einem Fehler, der länger als 1.5 s dauert (bis 100 ft), Hindernis ab 400 ft, Nebel ab DA
function due(F) {
  const h0 = F.o.imc ? 1000 : 500; let t0 = null, why = null, run = 0;
  for (const r of F.S) { const agl = r.ft - THR_FT; if (agl > h0 || r.ph !== 'app' || r.ga) { run = 0; continue; } if (F.o.fog && agl <= DA && F.o.fog < DA) { t0 = r.t; why = ['No runway in sight at the decision altitude']; break; } if (F.o.block && agl < 400) { t0 = r.t; why = ['An aircraft is on the runway']; break; }
    const f = agl > 100 ? fails(r, F.o) : []; if (f.length) { run += RDT; if (run >= 1.5) { t0 = r.t; why = f.map(c => c.n + ': ' + c.v); break; } } else run = 0; }
  return t0 === null ? null : { t: t0, why };
}
// Landung: Aufsetzpunkt ab Schwelle (m), Rollstrecke bis Stillstand, Rest der Piste
function landing(F) { if (F.P.td === undefined) return null; const r = at(F, F.P.td), td = Math.round((THR27.x - F.tdx) * 1000), roll = Math.pow(r.gs * KT, 2) / (2 * F.o.dec) + 75; return { td, kt: Math.round(r.kt), fpm: Math.round(F.tdv), stop: Math.round(td + roll), left: Math.round(RWY_LEN * 1000 - td - roll) }; }
// Durchstarten: Höhenverlust, Berührung, kleinste Fahrt, Zeit bis 400 ft über dem Auslösepunkt, Steigwinkel danach
function goRes(F) {
  if (F.P.ga === undefined) return null; const t0 = F.P.ga, R = F.S.filter(r => r.t >= t0), up = R.find(r => r.ft > F.gaFt + 400), lo = R.reduce((a, r) => r.ft < a.ft ? r : a), e = R.find(r => r.t > lo.t + 25) || R[R.length - 1];
  return { loss: Math.max(0, F.gaFt - F.minFt), min: F.minFt - THR_FT, touch: F.P.touch !== undefined, vmin: Math.min(...R.filter(r => r.ph !== 'lvl').map(r => r.kt)), t400: up ? up.t - t0 : null, grad: (e.ft - lo.ft) * FTK / Math.max(0.01, Math.hypot(e.x - lo.x, e.z - lo.z)) * 100, pmax: Math.max(...R.map(r => r.pitch)), amax: Math.max(...R.map(r => r.al)), prot: F.P.prot !== undefined, low: Math.min(...R.filter(r => r.t > t0 + 10).map(r => r.ft)) - THR_FT };
}

/* ---------- Situationen ---------- */
const SCN = {
  good: { n: 'By the book', s: 'gear and flaps early', o: {} },
  rush: { n: 'High and fast', s: '900 ft high, 212 kt', o: { hw: -4, nm: 5.9, h0: 900, v0: 212, cf: [[9, 1], [5.2, 3], [3.2, 4], [2.5, 5]], gear: 5.8, vsMax: 1750, dec: 1.9 } },
  late: { n: 'Late flaps', s: 'FULL only at 750 ft', o: { v0: 185, cf: [[9, 2], [4.2, 3], [2.95, 4], [2.6, 5]], gear: 3.9, chk: 6 } },
  slow: { n: 'Too slow', s: 'thrust forgotten', o: { fix: [2.75, 0.465] } },
  sink: { n: 'Dive at the end', s: 'corrects a high path', o: { hOff: [[9, 0], [4.6, 0], [3.2, 60], [2.2, 150], [1.75, 170], [1.15, 0]], vsMax: 1450 } },
  offs: { n: 'Beside the centre line', s: 'late S-turn', o: { zOff: [[9, -0.32], [2.6, -0.3], [1.9, -0.24], [1.55, 0]], bk: 24 } },
  tail: { n: 'Tailwind', s: '15 kt from behind', o: { hw: -15 } },
  block: { n: 'Runway occupied', s: 'stable, but not clear', o: { block: true } },
  fog: { n: 'Nothing in sight', s: 'fog down to 120 ft', o: { fog: 120, imc: true } },
};
// Zufall für «Decide»
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function randomCase(R, last) {
  const ids = ['good', 'good', 'rush', 'late', 'slow', 'sink', 'offs', 'tail', 'block', 'fog'].filter(i => i !== last), id = ids[Math.floor(R() * ids.length)], o = Object.assign({}, SCN[id].o), j = (a, b) => a + (b - a) * R();
  o.nm = 5.5; if (id === 'rush') { o.h0 = 520 + j(0, 200); o.v0 = 185 + j(0, 14); o.cf = [[9, 2], [4.7, 3], [3.1, 4], [2.4, 5]]; } else if (id === 'late') o.v0 = 175; else { o.v0 = 158 + j(-4, 4); o.cf = [[9, 3], [4.9, 4], [4.4, 5]]; }
  if (id === 'slow') o.fix = [j(2.2, 3.0), j(0.44, 0.47)]; if (id !== 'tail') o.hw = Math.round(id === 'rush' ? j(-7, -1) : j(0, 12)); if (id !== 'fog') o.imc = R() < 0.4; return { id, o };
}

/* ---------- Übungsfragen ---------- */
const QBANK = [
  ['crit', 'In IMC, by which height above the aerodrome should an approach be stabilised at the latest?', ['1,000 ft', '500 ft', '300 ft', '2,000 ft'], 'The common gates are 1,000 ft in IMC and 500 ft in VMC.'],
  ['crit', 'In VMC, by which height above the aerodrome should an approach be stabilised at the latest?', ['500 ft', '1,000 ft', '200 ft', '50 ft'], 'The common gates are 1,000 ft in IMC and 500 ft in VMC.'],
  ['crit', 'What is the usual limit for the sink rate on a stabilised approach?', ['1,000 ft/min', '500 ft/min', '1,500 ft/min', '700 ft/min'], 'More than 1,000 ft/min needs a special briefing, for example on a steep approach.'],
  ['crit', 'Which speed range fits a stabilised approach?', ['VREF to VREF + 20 kt', 'VREF − 10 kt to VREF', 'VREF + 20 to VREF + 40 kt', '1.1 VS to VREF'], 'Never below VREF and not more than 20 kt above it.'],
  ['crit', 'How far may you be off the glide path or localizer on a stabilised ILS approach?', ['One dot', 'Two dots', 'Full scale', 'Half a mile'], 'Both needles stay within one dot.'],
  ['crit', 'Circling approach: by which height should the wings be level on final?', ['300 ft above the aerodrome', '1,000 ft above the aerodrome', '100 ft above the aerodrome', '50 ft above the threshold'], 'The recommended elements ask for wings level on final at 300 ft.'],
  ['crit', 'Which of these belongs to a stabilised approach?', ['Landing configuration set and checklist complete', 'Landing gear still moving', 'Thrust at idle', 'Bank angles of 25°'], 'Configuration, checklist, path, speed, sink rate and thrust must all fit.'],
  ['crit', 'Why should the engines not be at idle on final approach?', ['They need several seconds to spool up for a go-around', 'The generators would stop', 'The flaps would retract', 'The localizer would be disturbed'], 'A jet engine accelerates slowly from idle and quickly from approach thrust.'],
  ['dec', 'At 1,000 ft in IMC the flaps are still moving to FULL. What do you do?', ['Go around', 'Continue to 500 ft', 'Continue to the decision altitude', 'Extend the speed brakes'], 'Not stabilised at the gate means go around.'],
  ['dec', 'You were stable at 1,000 ft. At 400 ft the sink rate is 1,400 ft/min. What now?', ['Go around', 'Continue, the gate has been passed', 'Reduce thrust', 'Wait for 200 ft'], 'The criteria apply all the way down, not only at the gate.'],
  ['dec', 'Until when may a jet crew still decide to go around?', ['Until the thrust reversers are selected', 'Until the decision altitude', 'Until 50 ft', 'Until the nose wheel is down'], 'After reverse thrust has been selected a full-stop landing must follow.'],
  ['dec', 'At the decision altitude the required visual reference is not there. What do you do?', ['Go around at once', 'Level off and look for it', 'Descend another 50 ft', 'Slow down'], 'The go-around starts at the DA. The aircraft may sink a little below it while it changes to a climb.'],
  ['dec', 'Who may call «go around» on the flight deck?', ['Either pilot', 'Only the commander', 'Only the pilot flying', 'Only ATC'], 'Good procedures let both pilots call it, and the call is always followed.'],
  ['dec', 'According to the Flight Safety Foundation study, how many unstable approaches end in a go-around?', ['About 3 %', 'About 30 %', 'About 60 %', 'About 97 %'], 'Around 97 % of unstable approaches were continued to a landing.'],
  ['dec', 'A continued high and fast approach most likely leads to …', ['a long landing and runway excursion', 'a hard landing before the threshold', 'an engine fire', 'a tail wind'], 'Too much energy makes the aircraft float and leaves too little runway.'],
  ['ga', 'What is the first action of a go-around in an Airbus A320 family aircraft?', ['Thrust levers to TOGA and rotate', 'Gear up', 'Flaps to 0', 'Turn to the missed approach track'], 'TOGA gives thrust and engages the go-around modes.'],
  ['ga', 'When is the landing gear retracted during a go-around?', ['When a positive climb is confirmed', 'Before setting thrust', 'At the acceleration altitude', 'Together with the first flap step before rotation'], 'The aircraft may still touch the runway, so the gear stays down until it climbs.'],
  ['ga', 'By how much are the flaps retracted at first?', ['One step', 'To zero', 'Not at all', 'Two steps'], 'One step cuts a lot of drag and costs little lift.'],
  ['ga', 'What happens if the flaps go straight to zero at approach speed?', ['Lift is lost and the aircraft sinks or stalls', 'The gradient doubles', 'The gear warning stops the engines', 'Nothing'], 'The minimum speed with clean wings is far above the approach speed.'],
  ['ga', 'Which pitch attitude does an A320 family crew aim for first, all engines running?', ['About 15° nose up', 'About 5° nose up', 'About 25° nose up', 'Level'], 'With one engine it is about 12.5°. After that the flight director (SRS) guides.'],
  ['ga', 'Which flight mode annunciation do you expect after TOGA?', ['MAN TOGA, SRS, GA TRK or NAV', 'SPEED, G/S, LOC', 'THR IDLE, DES, NAV', 'SPEED, ALT, HDG'], 'If SPEED, G/S and LOC remain, the levers are not at TOGA.'],
  ['ga', 'What does strong acceleration at go-around make you feel without a visible horizon?', ['The nose is too high', 'The nose is too low', 'A turn to the left', 'A descent'], 'This is the somatogravic illusion. Pushing would lead into the ground, so trust the attitude indicator.'],
  ['ga', 'Go-around at 20 ft with idle thrust. What must you expect?', ['The wheels may touch the runway', 'An immediate climb', 'An engine failure', 'A loss of the localizer'], 'Until thrust and lift build up, the aircraft keeps sinking.'],
  ['ma', 'What is the standard missed approach climb gradient for obstacle clearance?', ['2.5 %', '3.3 %', '5.2 %', '1.2 %'], 'The missed approach surface rises with 2.5 % unless the chart gives another value.'],
  ['ma', 'Where does the initial missed approach phase end?', ['At the start of climb (SOC)', 'At the decision altitude', 'At the first turn', 'At 1,500 ft'], 'It reaches from the MAPt to the SOC. No turns are planned in it.'],
  ['ma', 'Obstacle clearance in the intermediate missed approach phase is at least …', ['30 m', '50 m', '90 m', '300 m'], '30 m in the intermediate phase, 50 m in the final phase.'],
  ['ma', 'Obstacle clearance in the final missed approach phase is at least …', ['50 m', '30 m', '75 m', '150 m'], '50 m applies once it can be kept, until a new approach, a hold or the en-route phase begins.'],
  ['ma', 'You go around well before the missed approach point. What do you do?', ['Climb, but fly to the MAPt before turning', 'Turn at once', 'Descend to the MAPt first', 'Fly back to the initial approach fix'], 'The missed approach track is only protected from the MAPt.'],
  ['ma', 'Approach climb of a twin with one engine inoperative (CS-25): which gradient at least?', ['2.1 %', '3.2 %', '2.5 %', '1.2 %'], '2.1 % for two engines, 2.4 % for three, 2.7 % for four.'],
  ['ma', 'Landing climb with all engines in landing configuration: which gradient at least?', ['3.2 %', '2.1 %', '2.4 %', '5.0 %'], 'With the thrust that is available 8 seconds after moving the levers from idle.'],
];
const QTYPES = ['crit', 'dec', 'ga', 'ma', 'num'];
function shuffleQ(R, type, q, a, why) { const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type, q, a: o.map(x => x[0]), c: o.findIndex(x => x[1] === 0), why }; }
function numQ(R) {
  const k = Math.floor(R() * 3);
  if (k === 0) { const g = 120 + 10 * Math.floor(R() * 7), v = g * 5; return shuffleQ(R, 'num', `Groundspeed ${g} kt on a 3° path. Which sink rate do you expect?`, [fmN(v) + ' ft/min', fmN(v - 200) + ' ft/min', fmN(v + 250) + ' ft/min', fmN(g * 10) + ' ft/min'], `Groundspeed × 5 = ${fmN(v)} ft/min.`); }
  if (k === 1) { const g = 2 + Math.floor(R() * 4), kt = 140 + 10 * Math.floor(R() * 4), v = Math.round(g * kt * 1.0127 / 10) * 10; return shuffleQ(R, 'num', `The missed approach needs ${g} %. Groundspeed ${kt} kt. Which rate of climb is that?`, ['about ' + fmN(v) + ' ft/min', 'about ' + fmN(Math.round(v / 20) * 10) + ' ft/min', 'about ' + fmN(v * 2) + ' ft/min', 'about ' + fmN(v + 550) + ' ft/min'], `Gradient × groundspeed: ${g} × ${kt} = ${fmN(g * kt)} ft/min, close to the exact value.`); }
  const h = [500, 1000, 1500][Math.floor(R() * 3)], d = h / 318; return shuffleQ(R, 'num', `How far from the touchdown zone are you on a 3° path at ${fmN(h)} ft?`, ['about ' + d.toFixed(1) + ' NM', 'about ' + (d * 2).toFixed(1) + ' NM', 'about ' + (d * 0.5).toFixed(1) + ' NM', 'about ' + (d + 2.2).toFixed(1) + ' NM'], 'A 3° path has about 320 ft per NM.');
}
function makeQuestion(R, type, last) { for (let i = 0; i < 30; i++) { const ty = type || QTYPES[Math.floor(R() * QTYPES.length)]; let q; if (ty === 'num') q = numQ(R); else { const L = QBANK.filter(x => x[0] === ty), b = L[Math.floor(R() * L.length)]; q = shuffleQ(R, ty, b[1], b[2], b[3]); } if (q.q !== last || i === 29) return q; } }
if (typeof module !== 'undefined' && module.exports) module.exports = { NMK, FTK, KT, THR_FT, THR27, GS, RWY_LEN, VREF, VAPP, CF, AC, DT, RDT, MAA, DA, SCN, CHK, QBANK, fly, at, checks, stable, fails, gate, due, landing, goRes, gradient, gsDots, locDots, pathFt, xAt, randomCase, rng, makeQuestion, newS, step, cmd, snap, DEF_A, n1For, thrF, spool, amax, pl };
