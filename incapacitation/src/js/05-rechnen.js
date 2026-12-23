// Rechnungen (auch mit node prüfbar): Flüge mit ausfallendem Piloten (Start, Steigflug, Anflug, Reiseflug), Regel der zwei Rufe,
// Übernahme, Folgen; Ablauf im Cockpit danach; Flug mit einem Piloten allein (17.2.2024); 1-%-Regel; Übungsfragen.
// Lehrmodell: Reaktionszeiten, Körperlage am Stick und Flugleistung sind plausible Lehrwerte, keine Herstellerdaten.
// Lage: x nach Osten, z nach Süden (km), Höhe in ft über Meer. Start und Landung nach Westen (−x), Piste 27.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), sgn = v => (v < 0 ? -1 : 1);
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6, RWY_TRK = 270, MAA = 4000, XTURN = -6.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 }, THR = THR27;
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const GS = { x: THR27.x - 0.3 };
const pathFt = x => THR_FT + (x - GS.x) * Math.tan(GPA * D2R) / FTK;
const xAt = agl => GS.x + agl * FTK / Math.tan(GPA * D2R);
const VREF = 139, VAPP = 144, V1 = 138, VR = 143, V2 = 148;
const VFE = [350, 243, 225, 215, 195, 186], VLS = [196, 170, 156, 148, 142, 139];
const cfgv = (A, c) => { const i = clampN(Math.floor(c), 0, 4), u = clampN(c - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * u; };

/* ---------- Flug ---------- */
const DT = 0.05, OUT = 4;
// ph: to, clb, app, crz; kind: none, collapse (fällt auf den Stick), freeze (still, Stick losgelassen), seizure (Krampf)
// at: Höhe über Piste in ft (app), Fahrt in kt (to), Höhe in ft (clb), Sekunden (crz); react: sop, dev, late, never; delay s bei late; act: auto, land
const DEF_O = { ph: 'app', kind: 'freeze', at: 1150, react: 'sop', delay: 30, act: 'auto', vis: true };
const RT = { gap: 3.2, take: 2.2, ans: 1.1 };                       // Pause bis zum zweiten Ruf, bis zur Übernahme, Antwort eines Gesunden
function newS(o) {
  const s = { t: 0, x: 0, z: 0, ft: THR_FT, trk: 270, bank: 0, V: 0, gam: 0, dg: 0, gear: 1, conf: 5, confT: 5, n1: 0.5, gearT: 1, lev: 'CL', ph: o.ph, ap: false, ctl: 'pf', sick: false, pit: 0, stk: [0, 0], ped: 0 };
  if (o.ph === 'app') { s.x = xAt(1500); s.ft = pathFt(s.x); s.V = VAPP * KT; s.gam = -GPA; }
  else if (o.ph === 'to') { s.x = THR27.x - 0.09; s.conf = s.confT = 2; s.lev = 'TOGA'; s.n1 = 0.86; s.ph = 'roll'; s.V = 25 * KT; }
  else if (o.ph === 'clb') { s.x = -1.7; s.ft = 2450; s.V = 185 * KT; s.gam = 5.6; s.gear = s.gearT = 0; s.conf = s.confT = 1; s.n1 = 0.84; }
  else { s.x = 24; s.z = -1.5; s.ft = 35000; s.V = 236; s.gear = s.gearT = 0; s.conf = s.confT = 0; s.ap = true; s.n1 = 0.8; }
  return s;
}
function fly(o0) {
  const o = Object.assign({}, DEF_O, o0), s = newS(o), S = [], P = {}, C = [], E = []; let n = 0, call = null, devT = null;
  const mk = k => { if (P[k] === undefined) P[k] = s.t; }, say = (who, tx, c) => E.push({ t: s.t, who, tx, c });
  const snap = () => { const kt = s.V / KT; S.push({ t: s.t, x: s.x, z: s.z, ft: s.ft, trk: s.trk, bank: s.bank, kt, vs: s.V * Math.sin(s.gam * D2R) * 196.85, gam: s.gam, pitch: s.pit, gear: s.gear, gearT: s.gearT, conf: s.conf, confT: s.confT, n1: s.n1, lev: s.lev, ph: s.ph, ap: s.ap, sick: s.sick, ctl: s.ctl, stk: s.stk.slice(), ped: s.ped, brk: !!s.brk }); };
  const dead = () => s.sick && s.ctl === 'pf';
  // Ruf des überwachenden Piloten: ein Gesunder antwortet, sonst zweiter Ruf und Übernahme
  const ask = (tx, ans, big) => { if (call && !call.done) { if (big && !call.big) { call.big = true; call.t2 = Math.min(call.t2, s.t + 0.9); } return; } call = { t: s.t, tx, ans, n: 1, t2: s.t + RT.gap, done: false, big }; C.push(call); mk('call1'); say('Pilot monitoring', tx, 'blue'); };
  const take = why => { s.ctl = 'pm'; mk('take'); P.why = why; say('Pilot monitoring', 'I have control', 'green'); decide(); };
  function decide() {
    const agl = s.ft - THR_FT;
    if (s.ph === 'roll') { if (s.V / KT < V1 - 1) { s.brk = true; s.lev = 'IDLE'; mk('stop'); say('Pilot monitoring', 'Stop', 'amber'); } else { s.rot = true; mk('go'); } }
    else if (o.ph === 'app') { const he = s.ft - pathFt(s.x), vs = s.V * Math.sin(s.gam * D2R) * 196.85, un = Math.abs(he) > 70 || vs < -1050 || Math.abs(s.bank) > 7 || Math.abs(s.z) > 0.06; P.agl = agl;
      const off = Math.abs(s.bank) > 5 || Math.abs(s.z) > 0.015; if (o.act !== 'ga' && (o.act === 'land' || (agl < 62 && !off))) { P.mode = 'land'; } else if (o.act !== 'ga' && !un && agl > 900) { P.mode = 'land'; } else { P.mode = 'ga'; s.ph = 'ga'; s.lev = 'TOGA'; mk('ga'); say('Pilot monitoring', 'Go around', 'blue'); } }
    else if (o.ph === 'clb') P.mode = 'level';
    else P.mode = 'cruise';
  }
  const T1 = { app: 150, to: 75, clb: 95, crz: 120 }[o.ph]; let endAt = T1;
  while (s.t <= endAt && n < 9000) {
    if (n++ % OUT === 0) snap();
    const agl = s.ft - THR_FT, kt = s.V / KT, vs = s.V * Math.sin(s.gam * D2R) * 196.85, gnd = s.ph === 'roll' || s.ph === 'land', he = s.ft - pathFt(s.x);
    /* Ausfall */
    const hit = o.ph === 'app' ? agl <= o.at : o.ph === 'to' ? kt >= o.at : o.ph === 'clb' ? s.ft >= o.at : s.t >= o.at;
    if (!s.sick && o.kind !== 'none' && hit) { s.sick = true; s.tE = s.t; mk('evt'); P.evAgl = agl; P.evFt = s.ft; P.evKt = kt; }
    const te = s.sick ? s.t - s.tE : -1;
    /* Rufe */
    if (o.ph === 'app') { if (agl <= 1000) mk('h1000'); if (agl <= 500) mk('h500'); if (agl <= 200) mk('h200'); }
    if (s.ctl === 'pf' && !P.ground) {
      if (o.react === 'sop') {
        if (o.ph === 'app') { if (agl <= 1000 && !s.c1) { s.c1 = 1; ask('One thousand', 'Stable, continue'); } if (agl <= 500 && !s.c2) { s.c2 = 1; ask('Five hundred', 'Continue'); } if (agl <= 215 && !s.c3) { s.c3 = 1; ask('Minimum', 'Runway in sight, landing'); } if (agl < 62 && dead() && s.ph === 'app') ask('Flare', '', true); }
        if (o.ph === 'to' && s.ph === 'roll') { if (kt >= 100 && !s.c1) { s.c1 = 1; ask('One hundred knots', 'Checked'); } if (kt >= V1 && !s.c2) { s.c2 = 1; say('Pilot monitoring', 'V1', 'blue'); } if (kt >= VR && !s.c3) { s.c3 = 1; ask('Rotate', ''); } }
        if (o.ph === 'clb' && s.ft >= 3000 && !s.c1) { s.c1 = 1; ask('One thousand to go', 'Checked'); }
        if (o.ph === 'crz' && s.t >= 12 * ((s.c1 || 0) + 1)) { s.c1 = (s.c1 || 0) + 1; ask(['Frequency change', 'Fuel check', 'Waypoint', 'Next sector'][s.c1 % 4], 'Checked'); }
      }
      if (o.react === 'sop' || o.react === 'dev') {
        if (dead() && o.kind !== 'freeze' && te > (gnd || o.ph === 'crz' ? 2 : 3.6) && !s.vis) { s.vis = true; ask('Are you all right?', '', true); }   // Sturz und Krampf sieht man
        const D = gnd || o.ph === 'crz' ? null : o.ph === 'app' ? (vs < -1080 && agl > 60 ? 'Sink rate' : Math.abs(s.bank) > 9 ? 'Bank' : Math.abs(he) > 75 && agl > 120 ? 'Glide slope' : Math.abs(s.z) > 0.055 ? 'Localizer' : null) : o.ph === 'clb' ? (s.ft > MAA + 90 ? 'Altitude' : Math.abs(s.bank) > 9 && !s.nav ? 'Bank' : vs < 600 && s.ft < MAA - 350 ? 'Pitch' : null) : (agl > 30 && (Math.abs(s.bank) > 9 || vs < 300) && s.t - (P.lift || 0) > 4 ? (Math.abs(s.bank) > 9 ? 'Bank' : 'Sink rate') : null);
        const big = !!D && ((o.ph === 'app' && (vs < -1700 || agl < 350)) || Math.abs(s.bank) > 22 || (o.ph === 'to' && agl < 600)); if (o.ph === 'to' && s.ph === 'roll' && kt > VR + 11 && !s.c4) { s.c4 = 1; ask('Rotate', '', true); }
        if (D) { if (devT === null) devT = s.t; if (s.t - devT > 1.0) { mk('dev'); ask(D, 'Correcting', big); } } else devT = null;
      }
      if (o.react === 'late' && s.sick && te >= o.delay) take('late'); if (o.takeAt && s.t >= o.takeAt) take('you');
    }
    if (call && !call.done && s.ctl === 'pm') call.done = true;
    if (call && !call.done) {
      if (!dead() && o.slow && call.n === 1) { if (s.t >= call.t2) { call.n = 2; call.t = s.t; mk('call2'); say('Pilot monitoring', call.tx + '!', 'amber'); } }
      else if (!dead()) { if (s.t - call.t >= RT.ans) { call.done = true; call.ok = true; if (call.ans) say('Pilot flying', call.ans, 'grey'); } }
      else if (call.n === 1 && s.t >= call.t2) { if (call.big) { mk('due'); if (o.manual) { call.n = 3; call.t2 = s.t + 2.5; } else { call.done = true; take('big'); } } else { call.n = 2; call.t2 = s.t + RT.take; mk('call2'); say('Pilot monitoring', call.tx + '!', 'amber'); } }
      else if (call.n >= 2 && s.t >= call.t2) { if (call.n === 2) mk('due'); if (o.manual) { call.n = 3; call.t2 = s.t + 3.5; if (s.ctl === 'pf') say('Pilot monitoring', call.tx + '!', 'amber'); } else { call.done = true; take(call.big ? 'big' : 'two'); } }
    }
    /* Steuerung */
    let gT = s.gam, gr = 1.6, bT = 0, br = 6, vt = o.ph === 'app' ? VAPP : o.ph === 'clb' ? 190 : 200; s.stk = [0, 0]; s.ped = 0;
    if (gnd) {
      if (s.ph === 'roll') {
        if (kt >= VR && !dead() && s.ctl === 'pf') s.rot = true;
        if (s.brk) { s.V = Math.max(0, s.V - 4.0 * DT); s.lev = 'IDLE'; if (s.V < 0.3) { mk('stopped'); endAt = Math.min(endAt, s.t + 5); } } else s.V += clampN(2.15 - s.V * 0.0075, 0.4, 2.1) * DT;
        if (dead() && o.kind === 'seizure' && te < 40) { s.ped = 0.5; s.z -= 0.00004 * Math.min(te, 6) * s.V * DT; } else s.z += -s.z * 0.25 * DT;
        if (s.rot) { s.tr = (s.tr || 0) + DT; mk('rot'); s.pit = Math.min(12, s.tr * 3); s.stk = [0, -0.5]; if (s.pit > 8 && s.V / KT > VR) { s.ph = 'air'; s.gam = 0.6; mk('lift'); } }
        if (s.x < THR09.x - 0.03 && !s.off) { s.off = true; mk('over'); P.overKt = kt; endAt = Math.min(endAt, s.t + 3.5); }
      } else { s.V = Math.max(0, s.V - (s.ctl === 'pf' && dead() ? 0.9 : 2.3) * DT); s.pit += clampN(-0.5 - s.pit, -2 * DT, 2 * DT); if (s.ctl === 'pf' && !dead() || s.ctl === 'pm') s.z += -s.z * 0.4 * DT; if (s.V < 1) mk('stopped'); if (P.stopped !== undefined || s.x < THR09.x - 0.03) endAt = Math.min(endAt, s.t + 3); }
      s.bank = 0;
    } else {
      const well = !dead();
      if (o.ph === 'crz') { gT = 0; bT = 0; vt = kt; if (well && s.sick === false) s.stk = [0, 0]; if (dead() && o.kind === 'seizure' && te > 3 && te < 40) { s.ped = 0.7; bT = 5 * Math.exp(-Math.max(0, te - 8) / 6); br = 3; } }
      else if (well) {
        if (s.ph === 'app') { const vc = clampN(-kt * KT * Math.tan(GPA * D2R) * 196.85 - he * 5, -1000, 300); gT = Math.asin(clampN(vc / 196.85 / s.V, -0.3, 0.3)) / D2R; if (agl < 48) { gT = Math.asin(-(110 + agl * 13) / 196.85 / s.V) / D2R; gr = 5; s.lev = 'IDLE'; vt = 128; mk('flare'); } const tk = 270 + clampN(s.z * 1000 * 0.075, -16, 16), e = w180(tk - s.trk); bT = clampN(e * 2.2, agl < 100 ? -8 : -22, agl < 100 ? 8 : 22); }
        else if (s.ph === 'ga' || s.ph === 'air' || s.ph === 'clb' || s.ph === 'lvl') {
          const left = MAA - s.ft, vc = clampN(left * 6, -900, s.ph === 'ga' || s.ph === 'air' ? 2300 : 2000); gT = Math.asin(clampN(vc / 196.85 / s.V, -0.2, 0.2)) / D2R; gr = s.gam < -0.5 ? 4.2 : 2.6; if (left < 60) mk('alt');
          s.nav = s.nav || s.x < XTURN; const e = w180((s.nav ? 360 : 270 + clampN(s.z * 1000 * 0.05, -12, 12)) - s.trk); bT = clampN(e * 2, s.nav ? -22 : -15, s.nav ? 22 : 15); br = Math.abs(s.bank) > 12 && !s.nav ? 12 : 6;
          if (vs > 350 && agl > 40) { if (P.pos === undefined) { mk('pos'); s.tp = s.t; } if (s.t - s.tp > 1.2) { s.gearT = 0; } } if (s.ph === 'ga' && s.t - P.ga > 2) s.confT = 4; if (agl > 1500) { s.lev = 'CL'; if (kt > 172) s.confT = 1; }
        }
        s.stk = [clampN((bT - s.bank) / 25, -1, 1), clampN(-(gT - s.gam) / 4, -1, 1)]; if (s.ctl === 'pm' && s.t - P.take > 7 && agl > 400) { s.ap = true; mk('ap'); s.stk = [0, 0]; }
      } else if (o.kind === 'collapse') { gT = s.ph === 'app' ? -11 : -9; gr = 1.5; bT = 17; br = 1.6; s.stk = [0.5, 0.8]; }
      else if (o.kind === 'seizure') { s.ped = 0.8; bT = 24 + 6 * Math.sin(te * 2.1); br = 5; gT = s.gam0 === undefined ? (s.gam0 = s.gam) : s.gam0 - 1.6 + 2 * Math.sin(te * 1.7); gr = 3; s.stk = [0.7 + 0.3 * Math.sin(te * 9), 0.5 * Math.sin(te * 7)]; }
      else { if (s.gam0 === undefined) s.gam0 = s.gam; gT = s.gam0 - (o.ph === 'app' ? 0.42 : 0); gr = 0.05; bT = s.bank; if (o.ph === 'app') bT = 0.55; br = 0.3; }        // Stick losgelassen: die Bahn bleibt, nur der Wind zieht
      const dg = clampN((gT - s.gam) * 1.4, -gr, gr); s.dg += clampN(dg - s.dg, -5 * DT, 5 * DT); s.gam += s.dg * DT;
      s.bank += clampN(clampN((bT - s.bank) * 1.5, -br, br), -br, br) * DT; s.trk = w360(s.trk + G0 * Math.tan(s.bank * D2R) / s.V / D2R * DT);
      // Fahrt: Regler zwischen Leerlauf und Vollschub, dazu der Hangabtrieb
      const g_ = G0 * Math.sin(s.gam * D2R), T = s.lev === 'TOGA' ? 0.92 : s.lev === 'IDLE' ? 0.3 : clampN(0.52 + (vt - kt) * 0.02 + s.gam * 0.032, 0.3, 0.86); if (o.ph !== 'crz') { s.n1 += clampN(T - s.n1, -0.09 * DT, clampN(0.026 + 0.3 * (s.n1 - 0.28), 0.026, 0.16) * DT); const drag = 0.35 + 0.62 * s.conf / 5 + 0.25 * s.gear, thr = Math.pow(clampN((s.n1 - 0.24) / 0.68, 0, 1.1), 1.8) * 3.3; let a = thr - drag * Math.pow(s.V / 74, 2) - g_; if (s.lev === 'CL' && T < 0.86 && T > 0.3) a = clampN((vt - kt) * 0.08, -1, a > 0 ? 1.2 : 0.4); if ((s.ph === 'ga' || s.ph === 'air') && kt > V2 + 14 && agl < 1500) a = Math.min(a, 0); s.V = Math.max(60, s.V + a * DT); }
      const al = clampN((s.conf > 3 ? 5.6 : s.conf > 0.5 ? 6.6 : 2.6) * Math.pow((s.conf > 3 ? 144 : s.conf > 0.5 ? 175 : 459) / (s.V / KT), 2), 1, 12) + s.dg * 0.8, pt = clampN(s.gam + al, -15, 18), tg = s.ph === 'air' && s.t - P.lift < 5 ? Math.max(12, pt) : pt; s.pit += clampN((tg - s.pit) * 2, -4.5, 4.5) * DT;
      s.ft += s.V * Math.sin(s.gam * D2R) / 0.3048 * DT;
      if (s.ft <= THR_FT && s.ph === 'ga' && vs > -1100) { s.ft = THR_FT; s.gam = Math.max(0, s.gam); s.dg = Math.max(0, s.dg); mk('touch'); } else if (s.ft <= THR_FT && s.ph !== 'air') { s.ft = THR_FT; mk('ground'); P.gVs = -vs; P.gX = s.x; P.gBank = Math.abs(s.bank); P.gKt = kt; const off = s.x > THR27.x || Math.abs(s.z) > 0.024 || s.x < THR09.x; P.gKind = off || P.gVs > 1200 || P.gBank > 9 ? 'crash' : P.gVs > 420 ? 'hard' : 'soft'; if (P.gKind === 'crash') { endAt = s.t; } else { s.ph = 'land'; s.gam = 0; s.dg = 0; s.lev = 'IDLE'; } }
      if (s.ph === 'air' && s.ft < THR_FT) { if (P.lift !== undefined && s.t - P.lift > 5) { s.ft = THR_FT; mk('ground'); P.gVs = -vs; P.gKind = 'crash'; P.gX = s.x; endAt = s.t; } else s.ft = THR_FT; }
    }
    s.conf += clampN(s.confT - s.conf, -0.38 * DT, 0.2 * DT); s.gear += clampN(s.gearT - s.gear, -DT / 9, DT / 9);
    const d = dirT(s.trk), vh = s.V * Math.cos(s.gam * D2R) / 1000 * (o.ph === 'crz' ? 0.42 : 1); s.x += d.x * vh * DT; s.z += d.z * vh * DT; s.t += DT;
    if (P.ap !== undefined && (o.ph === 'app' || o.ph === 'to') && P.alt !== undefined) endAt = Math.min(endAt, P.alt + 14);
  }
  snap(); return { o, S, P, C, E, end: S[S.length - 1].t };
}
function at(F, t) {
  const L = F.S, dt = DT * OUT; let i = clampN(Math.floor(t / dt), 0, L.length - 2); while (i > 0 && L[i].t > t) i--; while (i < L.length - 2 && L[i + 1].t <= t) i++;
  const a = L[i], b = L[i + 1], u = clampN((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1), r = Object.assign({}, a); for (const k of ['x', 'z', 'ft', 'bank', 'kt', 'vs', 'gam', 'pitch', 'gear', 'conf', 'n1', 'ped']) r[k] = a[k] + (b[k] - a[k]) * u; r.trk = w360(a.trk + w180(b.trk - a.trk) * u); r.stk = a.stk.map((v, k) => v + (b.stk[k] - v) * u); r.t = t; return r;
}
// Zusammenfassung: was hat der Ausfall gekostet
function result(F) {
  const P = F.P, o = F.o, L = P.evt === undefined ? [] : F.S.filter(r => r.t >= P.evt), out = {};
  out.det = P.take === undefined || P.evt === undefined ? null : P.take - P.evt; out.bank = L.reduce((a, r) => Math.max(a, Math.abs(r.nav || (P.ap !== undefined && r.t > P.ap) ? 0 : r.bank)), 0); out.sink = L.reduce((a, r) => Math.max(a, -r.vs), 0);
  const air = L.filter(r => r.ph !== 'roll' && r.ph !== 'land'); out.min = air.length ? Math.min(...air.map(r => r.ft)) - THR_FT : null; out.max = L.length ? Math.max(...L.map(r => r.ft)) : 0;
  if (o.ph === 'app') { const c = L.filter(r => P.take === undefined || r.t <= P.take + 6); out.low = c.reduce((a, r) => (r.ph === 'land' ? a : Math.max(a, pathFt(r.x) - r.ft)), 0); }
  const k = o.kind === 'none' ? 'fine' : P.ground !== undefined && P.gKind === 'crash' ? 'crash' : P.over !== undefined ? 'over' : o.ph === 'to' ? (P.stop !== undefined ? 'stop' : P.lift !== undefined ? 'fly' : 'open') : o.ph === 'clb' ? (out.max > MAA + 200 ? 'bust' : 'level') : o.ph === 'crz' ? (P.take === undefined ? 'unseen' : 'seen') : P.gKind === 'hard' ? 'hard' : P.ga !== undefined ? 'ga' : P.ground !== undefined ? 'land' : 'open';
  out.k = k; out.tx = { fine: 'normal flight', crash: P.gVs > 1200 || P.gX > THR27.x ? 'hits the ground' : 'leaves the runway', over: 'runs off the runway at ' + Math.round(P.overKt || 0) + ' kt', stop: 'rejected, stops on the runway', fly: 'takes off and climbs', bust: 'climbs ' + (Math.round((out.max - MAA) / 50) * 50).toLocaleString('en-US') + ' ft too high', level: out.max < MAA - 150 ? 'sinks, then climbs again' : 'levels off at 4,000 ft', unseen: 'nobody notices', seen: 'noticed in level flight', hard: 'very hard landing', ga: 'go-around', land: 'lands', open: 'still flying' }[k];
  out.bad = ['crash', 'over', 'bust', 'unseen', 'hard'].includes(k); return out;
}

/* ---------- Danach: Handlungen im Cockpit ---------- */
const TASKS = [
  { k: 'ctl', n: 'I have control', s: 'fly from your seat', need: [], d: 3 }, { k: 'ap', n: 'Autopilot on', s: 'frees your hands and head', need: ['ctl'], d: 3 },
  { k: 'cab', n: 'Call cabin crew', s: 'to the flight deck', need: ['ap'], d: 7 }, { k: 'may', n: 'MAYDAY', s: 'tell ATC, squawk 7700', need: ['ap'], d: 5 },
  { k: 'sec', n: 'Secure the pilot', s: 'harness locked, seat back', need: ['cab'], d: 7 }, { k: 'aid', n: 'First aid, oxygen', s: 'done by the cabin crew', need: ['sec'], d: 5 },
  { k: 'plan', n: 'Plan the landing', s: 'airport, weather, autoland', need: ['ap', 'may'], d: 5 }, { k: 'land', n: 'Start the approach', s: 'early, checklists aloud', need: ['sec', 'plan'], d: 5 },
];
const TK = Object.fromEntries(TASKS.map(t => [t.k, t]));
// Warum eine Handlung noch zu früh ist; null = passt
const WHYNOT = { ap: 'First say "I have control". Until then nobody is flying.', cab: 'First the autopilot. Hands and head must be free.', may: 'Aviate before you communicate. Autopilot first.', sec: 'You cannot do this alone from your seat. Call the cabin crew first.', aid: 'First pull the body away from the controls, then help.', plan: 'First stabilise the flight and tell ATC what you need.', land: 'The pilot must be secured and the landing planned.' };
const early = (done, k) => (TK[k].need.every(q => done.includes(q)) ? null : WHYNOT[k]);

/* ---------- Ein Pilot allein: 17.2.2024, A321 Frankfurt–Sevilla (Sekunden ab 10:31:30 UTC, Bericht CIAIAC IN-001/2024) ---------- */
const SOLO = { alone: [[0, 'Captain leaves the flight deck', '10:31:30', 'blue'], [36, 'Co-pilot suddenly incapacitated', '10:32:06', 'red'], [45, 'Hits a flight control computer switch', '10:32:15', 'red'], [49, 'Pushes the right rudder pedal', '10:32:19', 'red'], [201, 'ATC calls three times, no answer', '10:34:51', 'amber'], [477, 'Captain asks for the door, up to five times', '10:39:27', 'amber'], [557, 'Cabin crew call the cockpit, no answer', '10:40:47', 'amber'], [622, 'Captain uses the emergency access', '10:41:52', 'blue'], [634, 'Co-pilot opens the door, captain takes over', '10:42:04', 'green'], [741, 'Captain asks for a diversion to Madrid', '10:43:51', 'green']],
  // Lehrwerte: mit einer zweiten Person im Cockpit
  two: [[0, 'Captain leaves, a cabin crew member comes in', '', 'blue'], [36, 'Co-pilot suddenly incapacitated', '', 'red'], [41, 'The second person sees it at once', '', 'amber'], [52, 'Opens the door and calls the captain', '', 'blue'], [75, 'Captain takes over', '', 'green'], [150, 'Diversion', '', 'green']] };
const SOLO_BACK = { alone: 634, two: 75 }, SOLO_END = { alone: 780, two: 200 }, SOLO_EV = 36;
const soloAt = (m, t) => SOLO[m].reduce((a, e) => (e[0] <= t ? e : a), SOLO[m][0]);
const unatt = m => SOLO_BACK[m] - SOLO_EV;                                  // Sekunden ohne handlungsfähigen Piloten

/* ---------- 1-%-Regel ---------- */
// p: Risiko in % pro Jahr, len: Flugdauer in min, crit: kritische Minuten, fail: von 100 Ausfällen in der kritischen Phase enden im Unfall
const HOURS = 8760;
function risk(p, len, crit, fail, crew) {
  const perH = p / 100 / HOURS, share = Math.min(1, crit / len), acc = crew === 1 ? 1 : fail / 100;
  return { perH, every: 1 / perH, share, crit: Math.round(1000 * share), acc: crew === 1 ? 1000 : 1000 * share * acc, fatal: crew === 1 ? perH : perH * share * acc, per9: (crew === 1 ? perH : perH * share * acc) * 1e9 };
}

/* ---------- Fragen ---------- */
const QBANK = [
  { type: 'rec', q: 'What is the danger of subtle incapacitation?', a: ['The pilot looks normal but does not function', 'The pilot collapses onto the controls', 'It only happens in cruise', 'It is always painful'], why: 'Skills or judgement are lost with little outward sign, so it is found late.' },
  { type: 'rec', q: 'When do you suspect subtle incapacitation?', a: ['No proper response to a second call', 'No proper response to a tenth call', 'Only when the pilot loses consciousness', 'Only when the autopilot disconnects'], why: 'Two-communication rule: no appropriate response to two calls, or to one call together with a significant deviation.' },
  { type: 'rec', q: 'The aircraft is far off the flight path and the pilot flying does not answer your first call. What do you do?', a: ['Take control at once', 'Call a second and third time', 'Wait for the next standard call', 'Ask the cabin crew first'], why: 'One call without response together with a significant deviation is enough.' },
  { type: 'rec', q: 'What is also checked by the "one hundred knots" call during take-off?', a: ['That the pilot flying responds', 'That the flaps are extended', 'That the doors are closed', 'That the brakes are cold'], why: 'It compares the airspeed indications and shows that both pilots are still taking part.' },
  { type: 'rec', q: 'An aircraft flies on autopilot in cruise. How does the incapacitation of the pilot flying show up?', a: ['Only when that pilot has to respond or act', 'By an immediate altitude loss', 'By a warning on the ECAM', 'By a change of thrust'], why: 'The autopilot keeps the path. Only communication reveals the problem.' },
  { type: 'rec', q: 'Which form of incapacitation is usually easier to recognise?', a: ['Obvious incapacitation', 'Subtle incapacitation', 'Both equally', 'Neither, it always needs a doctor'], why: 'Collapse, seizure or severe pain is noticed at once.' },
  { type: 'act', q: 'What is the first action when the pilot flying is incapacitated?', a: ['Take control and keep the flight path safe', 'Give first aid', 'Call the cabin crew', 'Look for a doctor among the passengers'], why: 'Aviate first. Everything else can wait for a few seconds.' },
  { type: 'act', q: 'Why is the incapacitated pilot strapped back with the harness locked and the seat moved aft?', a: ['To keep the body away from the controls', 'To make breathing easier', 'To clear the way to the door', 'To reach the oxygen mask'], why: 'A slumped body or cramping legs can block stick, pedals and levers.' },
  { type: 'act', q: 'Who should restrain and look after the incapacitated pilot?', a: ['The cabin crew', 'The remaining pilot', 'ATC by radio', 'Nobody until landing'], why: 'The remaining pilot flies. Moving a body from the other pilot seat is not possible alone.' },
  { type: 'act', q: 'Which call to ATC fits the loss of one of two pilots?', a: ['MAYDAY with the request for priority and medical help', 'No call, the crew handles it alone', 'A position report', 'Only a company message'], why: 'An emergency gives priority, direct routing and an ambulance at the stand.' },
  { type: 'act', q: 'On approach at 600 ft the pilot flying collapses and the approach becomes unstable. What is right after taking control?', a: ['Go around, then reorganise', 'Land as fast as possible', 'Dive back to the glide path', 'First move the seat back'], why: 'A go-around gives height and time. Then autopilot, help and a prepared approach.' },
  { type: 'act', q: 'The captain is incapacitated. Who commands the flight?', a: ['The co-pilot', 'The senior cabin crew member', 'ATC', 'The operator by radio'], why: 'Command passes to the next pilot in the chain. In a two-pilot crew that is the co-pilot.' },
  { type: 'act', q: 'Pilot flying does not react after V1, at "Rotate". What must the other pilot do?', a: ['Take control and continue the take-off', 'Reject the take-off', 'Wait until the end of the runway', 'Retract the flaps'], why: 'Above V1 the take-off is continued.' },
  { type: 'act', q: 'On an Airbus with sidesticks, how do you exclude the inputs of a pilot who lies on the stick?', a: ['Press and hold the sidestick pushbutton', 'Pull harder than the other pilot', 'Switch off both flight directors', 'Set the thrust levers to idle'], why: 'Without priority both inputs are added. Holding the button for about 40 s latches it.' },
  { type: 'prev', q: 'Why should the two pilots eat different meals?', a: ['So that food poisoning does not hit both', 'Because of the weight', 'To save time', 'Because of the cabin pressure'], why: 'Gastrointestinal illness is a leading cause of incapacitation.' },
  { type: 'prev', q: 'Which cause of incapacitation is the most frequent in airline operations?', a: ['Gastrointestinal illness', 'Heart attack', 'Stroke', 'Epileptic seizure'], why: 'Heart disease is the main cause of death in flight, but stomach and bowel illness is far more frequent.' },
  { type: 'prev', q: 'One pilot leaves the flight deck. What does EASA recommend?', a: ['A second authorised person in the flight deck', 'The door stays open', 'The other pilot hand-flies', 'Nothing special'], why: 'At least two authorised persons in the flight deck and at least one pilot at the controls (SIB 2016-09R1).' },
  { type: 'prev', q: 'From which age may a pilot no longer fly as a pilot in commercial air transport under EASA rules?', a: ['65', '60', '70', '55'], why: 'From 60 to 64 only in a multi-pilot crew, from 65 no longer in commercial air transport (FCL.065).' },
  { type: 'num', q: 'What does the 1 % rule say?', a: ['The risk of a medical incapacitation should not exceed 1 % per year', '1 % of flights may be without a co-pilot', '1 % of pilots are unfit', 'Every hundredth flight is checked'], why: 'About 1 % per year is roughly one event in a million hours.' },
  { type: 'num', q: 'In the 1 % rule the critical phases make up 6 minutes of a 60-minute flight. Which share of incapacitations falls into them?', a: ['1 in 10', '1 in 6', '1 in 60', '1 in 100'], why: '6 / 60 = 1/10.' },
];
const rng = seed => { let s = seed % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
function makeQuestion(R, type, lastQ) {
  if (type === 'num' || (!type && R() < 0.2)) { const w = Math.floor(R() * 3), P = [0.5, 1, 2, 4][Math.floor(R() * 4)], len = [60, 90, 120, 180][Math.floor(R() * 4)];
    const mix = (q, r, W, why) => shuffle({ type: 'num', q, a: [r].concat(W), why }, R);
    if (w === 0) { const h = Math.round(HOURS * 100 / P / 1000) * 1000, f = n => 'about ' + n.toLocaleString('en-US') + ' h'; return mix(`A pilot has an incapacitation risk of ${P} % per year. One year has 8,760 hours. How many hours pass on average between two events?`, f(h), [f(h / 10), f(h * 10), f(h * 2)], `8,760 h / ${P / 100} = ${h.toLocaleString('en-US')} h.`); }
    if (w === 1) { const r = len / 6; return mix(`Critical phases last 6 minutes, the flight ${len} minutes. Which share of incapacitations falls into the critical phases?`, `1 in ${r}`, [`1 in ${r * 2}`, `1 in ${Math.round(r / 2 * 10) / 10}`, `1 in ${r * 10}`], `6 / ${len} = 1/${r}.`); } }
  const L = QBANK.filter(q => (!type || q.type === type) && q.q !== lastQ); return shuffle(L[Math.floor(R() * L.length)], R);
}
function shuffle(q, R) { const o = q.a.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type: q.type, q: q.q, a: o.map(i => q.a[i]), c: o.indexOf(0), why: q.why }; }
// Trainer «Catch it»: zufälliger Anflug mit gesundem oder ausgefallenem Piloten
function randomCase(R, last) { const L = ['freeze', 'freeze', 'collapse', 'seizure', 'none', 'none', 'slow']; let k; do k = L[Math.floor(R() * L.length)]; while (k === last && k !== 'freeze'); return { k, at: Math.round(560 + R() * 760) }; }
if (typeof module !== 'undefined') module.exports = { fly, at, result, TASKS, early, SOLO, SOLO_BACK, SOLO_END, unatt, soloAt, risk, QBANK, makeQuestion, randomCase, rng, THR_FT, THR27, THR09, pathFt, MAA, V1, VR, xAt };
