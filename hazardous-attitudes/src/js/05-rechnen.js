// Rechnungen (auch mit node prüfbar): fünf Flüge, je einer pro gefährliche Haltung, einmal mit der Haltung und einmal mit dem Gegenmittel;
// zwei Flüge mit einem Schreck; Schreckreflex in Millisekunden; Denkvermögen nach dem Schreck; Handlungen danach; Haltung raten; Selbsttest; Fragen.
// Lehrmodell: Flugleistung, Wetter, Treibstoff und Reaktionszeiten sind plausible Lehrwerte, keine Herstellerdaten.
// Lage: x nach Osten, z nach Süden (km), Höhe in ft über Meer. Start und Landung nach Westen (−x), Piste 27.
const NMK = 1.852, FTK = 0.0003048, G0 = 9.80665, KT = 0.514444, D2R = Math.PI / 180;
const w360 = a => ((a % 360) + 360) % 360, w180 = a => { const b = w360(a); return b > 180 ? b - 360 : b; };
function dirT(t) { const r = t * D2R; return { x: Math.sin(r), z: -Math.cos(r) }; }
const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), smo = (v, a, b) => { const u = clampN((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const THR_FT = 1400, GPA = 3, RWY_LEN = 2.6, RWY_TRK = 270, MAA = 4000, XTURN = -6.6;
const THR27 = { x: RWY_LEN / 2, z: 0 }, THR09 = { x: -RWY_LEN / 2, z: 0 }, THR = THR27;
function rwyDist(x, z) { const u = clampN(x, THR09.x, THR27.x); return Math.hypot(x - u, z); }
const GS = { x: THR27.x - 0.3 };
const pathFt = x => THR_FT + (x - GS.x) * Math.tan(GPA * D2R) / FTK;
const xAt = agl => GS.x + agl * FTK / Math.tan(GPA * D2R);
const VREF = 139, VAPP = 144, V1 = 138, VR = 143, V2 = 148;
const VFE = [350, 243, 225, 215, 195, 186], VLS = [196, 170, 156, 148, 142, 139];
const cfgv = (A, c) => { const i = clampN(Math.floor(c), 0, 4), u = clampN(c - i, 0, 1); return A[i] + (A[i + 1] - A[i]) * u; };

/* ---------- Die fünf Haltungen ---------- */
// th: Gedanke, ant: Gegenmittel (Wortlaut der FAA), saying: weitere Gedanken für den Trainer
const ATT = {
  anti: { n: 'Anti-authority', th: 'Don’t tell me what to do.', ant: 'Follow the rules. They are usually right.', c: '#e0364b', does: 'ignores rules and advice', say: ['That procedure was written by someone who never flew.', 'I don’t need the checklist for this.', 'ATC can say what they like.', 'The manual is for beginners.'] },
  imp: { n: 'Impulsivity', th: 'Do something, quickly!', ant: 'Not so fast. Think first.', c: '#f2a516', does: 'does the first thing that comes to mind', say: ['Just switch it off, now!', 'No time to check, go, go!', 'I have already pulled the lever.', 'Anything is better than waiting.'] },
  inv: { n: 'Invulnerability', th: 'It won’t happen to me.', ant: 'It could happen to me.', c: '#7c3aed', does: 'thinks accidents happen to others', say: ['Those accidents happen to other crews.', 'I have flown through worse and I am still here.', 'Ice? Never had a problem with it.', 'We never needed the extra fuel.'] },
  macho: { n: 'Macho', th: 'I can do it. Watch this!', ant: 'Taking chances is foolish.', c: '#1d6fe0', does: 'takes risks to impress', say: ['Others diverted? Then watch a real pilot.', 'I will show you how this is done.', 'Only weak pilots go around.', 'Bet you I can put it on the numbers.'] },
  res: { n: 'Resignation', th: 'What’s the use?', ant: 'I’m not helpless. I can make a difference.', c: '#64748b', does: 'gives up and leaves it to others', say: ['There is nothing we can do anyway.', 'They will tell us when we may land.', 'If it goes wrong, it goes wrong.', 'The captain will not listen, so why say it.'] },
};
const AKEYS = ['anti', 'imp', 'inv', 'macho', 'res'];

/* ---------- Flug ---------- */
const DT = 0.05, OUT = 4;
// Wind je Flug: hw Gegenwind (m/s), w senkrecht (m/s), cw Wind quer nach Norden (m/s)
const MB = { x: 5.4, a: 0.95, U: 19, W: 11 };                   // Fallwind unter dem Gewitter
const STORM = { x: 6.6, z: 0.2, r: 2.6 };
const burst = (x, z, agl) => { const u = (x - MB.x) / MB.a, k = Math.exp(-Math.pow(z / 1.6, 2)) * smo(agl, 0, 500); return { hw: MB.U * u * Math.exp(0.5 - 0.5 * u * u) * k, w: -MB.W * Math.exp(-u * u) * k }; };
const rainAt = (x, z) => Math.exp(-Math.pow(Math.hypot(x - STORM.x, z - STORM.z) / 2.1, 4));
const XW = { mean: 38, gust: 48 }, gustAt = t => XW.mean + (XW.gust - XW.mean) * Math.max(0, 0.55 * Math.sin(t * 0.83) + 0.45 * Math.sin(t * 1.9 + 1));
const FUEL = { start: 1350, res: 1100, flow: 2400 };             // kg, Endreserve, kg/h
const HOLD = { x: 17, v: 215 };

function fly(sc, how) {
  const haz = how === 'haz', S = [], P = {}, E = []; let n = 0;
  const s = { t: 0, x: 0, z: 0, ft: THR_FT, trk: 270, bank: 0, V: VAPP * KT, gam: -GPA, dg: 0, gear: 1, conf: 5, confT: 5, nn: [0.5, 0.5], dead: [0, 0], gearT: 1, lev: 'CL', ph: 'app', ap: false, pit: 2.6, stk: [0, 0], crab: 0, att: 0, fuel: 4800, rain: 0, stall: 0, hw: 0, w: 0, brkA: 2.4, vz: 0, lv: null, tl: [0, 0] };
  const c = {}, F = { s, c, haz, P }, mk = F.mk = k => { if (P[k] === undefined) P[k] = s.t; return P[k]; };
  F.say = (who, tx, col) => E.push({ t: s.t, who, tx, c: col }); F.once = (k, f) => { if (P[k] === undefined) { mk(k); f(); } }; F.since = k => (P[k] === undefined ? -1 : s.t - P[k]);
  // Entscheidung: bis hier sind beide Flüge gleich. Danach Gedanke, dann entweder die Haltung oder das Gegenmittel
  F.dec = f => F.once('dec', () => { s.att = 1; f(); });
  F.end = t => { F.T1 = Math.min(F.T1, t); }; const Q = SCN[sc]; F.T1 = Q.T; Q.init(s, F);
  const snap = () => S.push({ t: s.t, x: s.x, z: s.z, ft: s.ft, trk: s.trk, crab: s.crab, bank: s.bank, kt: s.V / KT, vs: s.vsNow === undefined ? s.V * Math.sin(s.gam * D2R) * 196.85 : s.vsNow, gam: s.gam, pitch: s.pit, gear: s.gear, gearT: s.gearT, conf: s.conf, confT: s.confT, n1: (s.nn[0] + s.nn[1]) / 2, nl: s.nn[0], nr: s.nn[1], tl: s.tl[0], tr: s.tl[1], lev: s.lev, ph: s.ph, ap: s.ap, att: s.att, fuel: s.fuel, rain: s.rain, stall: s.stall, hw: s.hw, stk: s.stk.slice(), brk: !!s.brk });
  while (s.t <= F.T1 && n < 40000) {
    if (n++ % OUT === 0) snap();
    const agl = F.agl = s.ft - THR_FT, kt = F.kt = s.V / KT, gnd = s.ph === 'roll' || s.ph === 'land'; F.he = s.ft - pathFt(s.x); F.vs = s.V * Math.sin(s.gam * D2R) * 196.85;
    Object.assign(c, { gT: s.gam, gr: 1.6, bT: 0, br: 6, vt: VAPP, amax: 0.4 }); if (F.since('dec') > 1.6) s.att = haz ? 2 : 3;
    Q.law(F); s.stk = [0, 0];
    if (gnd) {
      if (s.ph === 'roll') {
        if (s.brk) { s.V = Math.max(0, s.V - s.brkA * DT); s.lev = 'IDLE'; if (s.V < 0.3) { mk('stopped'); F.end(s.t + 5); } } else s.V += clampN(2.15 - s.V * 0.0075, 0.4, 2.1) * DT;
        if (s.rot) { s.tr = (s.tr || 0) + DT; s.pit = Math.min(12, s.tr * 3); s.stk = [0, -0.5]; if (s.pit > 8) { s.ph = 'air'; s.gam = 0.6; mk('lift'); } }
      } else { s.V = Math.max(0, s.V - s.brkA * DT); s.lev = 'IDLE'; s.pit += clampN(-0.5 - s.pit, -2 * DT, 2 * DT); s.crab += (0 - s.crab) * 0.8 * DT; if (s.V < 0.5) { mk('stopped'); F.end(s.t + 4); } }
      if (s.x < THR09.x - 0.03) F.once('over', () => { P.overKt = kt; F.end(s.t + 3.5); }); if (Math.abs(s.z) > 0.0235) F.once('side', () => { P.sideKt = kt; F.end(s.t + 3); });
      s.bank *= 1 - 2 * DT; s.gam = 0; s.z += s.vz / 1000 * DT; s.vsNow = 0;
    } else {
      s.stk = c.stk || [clampN((c.bT - s.bank) / 25, -1, 1), clampN(-(c.gT - s.gam) / 4, -1, 1)]; if (s.ap) s.stk = [0, 0];
      const dg = clampN((c.gT - s.gam) * 1.4, -c.gr, c.gr); s.dg += clampN(dg - s.dg, -5 * DT, 5 * DT); s.gam += s.dg * DT;
      s.bank += clampN((c.bT - s.bank) * 1.5, -c.br, c.br) * DT; s.trk = w360(s.trk + G0 * Math.tan(s.bank * D2R) / s.V / D2R * DT);
      const g_ = G0 * Math.sin(s.gam * D2R), crz = !!Q.crz;
      if (c.V !== undefined) s.V += clampN(c.V - s.V, -1.2 * DT, 1.2 * DT);                                     // Fahrt vorgegeben (Gleitflug, ein Triebwerk)
      else if (crz) s.V = Math.max(150, s.V + ((c.a || 0) - g_) * DT);
      else {
        const T = s.lev === 'TOGA' ? 0.92 : s.lev === 'IDLE' ? 0.3 : clampN(0.52 + (c.vt - kt) * 0.02 + s.gam * 0.032, 0.3, 0.86), m = (s.nn[0] + s.nn[1]) / 2;
        const drag = 0.35 + 0.62 * s.conf / 5 + 0.25 * s.gear, thr = Math.pow(clampN((m - 0.24) / 0.68, 0, 1.1), 1.8) * 3.3; let a = thr - drag * Math.pow(s.V / 74, 2) - g_;
        if (s.lev === 'CL' && T < 0.86 && T > 0.3) a = clampN((c.vt - kt) * 0.08, -1, a > 0 ? 1.2 : c.amax); if ((s.ph === 'ga' || s.ph === 'air') && kt > V2 + 14 && agl < 1500) a = Math.min(a, 0); s.V = Math.max(56, s.V + a * DT);
      }
      const al = Q.crz ? clampN(2.6 * Math.pow(236 / s.V, 2), 1, 14) + s.stall * 9 : clampN((s.conf > 3 ? 5.6 : s.conf > 0.5 ? 6.6 : 2.6 + (s.V < 130 ? 3.4 : 0)) * Math.pow((s.conf > 3 ? 144 : s.conf > 0.5 ? 175 : s.V < 130 ? 210 : 459) / kt, 2), 1, 12) + s.dg * 0.8;
      const pt = c.pit !== undefined ? c.pit : clampN(s.gam + al, -15, 18), tg = s.ph === 'air' && s.t - P.lift < 5 ? Math.max(12, pt) : pt; s.pit += clampN((tg - s.pit) * 2, -4.5, 4.5) * DT;
      const wd = Q.wind ? Q.wind(s) : null; if (wd) { s.V += clampN(wd.hw - s.hw, -4 * DT, 4 * DT); s.hw = wd.hw; s.w = wd.w; } s.vsNow = F.vs + s.w * 196.85; s.ft += (s.V * Math.sin(s.gam * D2R) + s.w) / 0.3048 * DT;
      if (s.ft <= THR_FT && s.x < THR27.x && s.x > THR09.x && s.ph !== 'air' && Math.abs(s.z) < 0.05) { s.ft = THR_FT; F.once('ground', () => { P.gX = s.x; P.gKt = kt; P.gVs = -s.vsNow; }); if (s.ph !== 'ga') { s.ph = 'land'; s.gam = 0; s.dg = 0; s.w = 0; s.hw = 0; } }
      else if (s.ft <= THR_FT && (s.ph !== 'air' || s.t - P.lift > 5)) { s.ft = THR_FT; F.once('crash', () => { P.gX = s.x; P.gKt = kt; P.gVs = -s.vsNow; F.T1 = s.t; }); } else if (s.ft < THR_FT) s.ft = THR_FT;
    }
    // Triebwerke einzeln: Hebel, Ausfall, Hochlauf
    for (const i of [0, 1]) { const T = Q.crz ? (c.n1 || 0.8) : s.lev === 'TOGA' ? 0.92 : s.lev === 'IDLE' ? 0.3 : clampN(0.52 + (c.vt - kt) * 0.02 + s.gam * 0.032, 0.3, 0.86), g = s.dead[i] ? 0.02 : T; s.nn[i] += clampN(g - s.nn[i], (s.dead[i] ? -0.2 : -0.09) * DT, clampN(0.026 + 0.3 * (s.nn[i] - 0.28), 0.026, 0.16) * DT); s.tl[i] = s.dead[i] === 2 ? 0 : s.lev === 'TOGA' ? 1 : s.lev === 'IDLE' ? 0 : 0.74; }
    if (Q.fuel) s.fuel = Math.max(0, s.fuel - FUEL.flow / 3600 * DT); if (Q.rain) s.rain = rainAt(s.x, s.z);
    s.conf += clampN(s.confT - s.conf, -0.38 * DT, 0.2 * DT); s.gear += clampN(s.gearT - s.gear, -DT / 9, DT / 9);
    const d = dirT(s.trk), vh = (s.V * Math.cos(s.gam * D2R) - s.hw) / 1000; s.x += d.x * vh * DT; s.z += d.z * vh * DT; s.t += DT;
  }
  snap(); return { sc, how, S, P, E, end: S[S.length - 1].t };
}
// Bausteine der Steuerung
const vsGam = (F, v) => Math.asin(clampN(v / 196.85 / F.s.V, -0.3, 0.3)) / D2R;
const holdZ = (F, z, m) => { const s = F.s, tk = 270 + clampN((s.z - z) * 1000 * 0.075, -16, 16); F.c.bT = clampN(w180(tk - s.trk) * 2.2, -(m || 22), m || 22); };
function glide(F) { const c = F.c; c.gT = vsGam(F, clampN(-F.kt * KT * Math.tan(GPA * D2R) * 196.85 - F.he * 5, -1000, 300)); holdZ(F, 0, F.agl < 100 ? 8 : 22); if (F.agl < 48) flare(F); }
function flare(F) { const c = F.c; c.gT = vsGam(F, -(110 + F.agl * 13)); c.gr = 5; F.s.lev = 'IDLE'; F.mk('flare'); }
function goAround(F, z) {
  const s = F.s, c = F.c, left = MAA - s.ft; if (P0G(F)) { s.ph = 'ga'; s.lev = 'TOGA'; s.ap = false; } c.gT = vsGam(F, clampN(left * 6, -900, 2300)); c.gr = s.gam < -0.5 ? 4.2 : 2.6; if (left < 60) F.once('alt', () => F.end(s.t + 12));
  s.nav = s.nav || s.x < XTURN; if (s.nav) c.bT = clampN(w180(360 - s.trk) * 2, -22, 22); else holdZ(F, z || 0, 15); if (F.vs > 350 && F.agl > 40) { F.mk('pos'); if (F.since('pos') > 1.2) s.gearT = 0; } if (F.since('ga') > 2) s.confT = 4; if (F.agl > 1500) { s.lev = 'CL'; c.vt = 190; if (F.kt > 172) s.confT = 1; }
}
const P0G = F => { if (F.P.ga === undefined) { F.mk('ga'); return true; } return false; };
const onGpa = (s, ft) => { s.x = xAt(ft); s.ft = pathFt(s.x); };

const SCN = {
  // Zu hoch und zu schnell an der Grenze von 1,000 ft
  anti: { att: 'anti', T: 170, init(s) { onGpa(s, 1500); s.ft += 330; s.V = 184 * KT; s.conf = s.confT = 3; s.lev = 'IDLE'; }, law(F) {
    const { s, c, haz } = F; s.lev = F.P.ga === undefined ? 'IDLE' : s.lev; c.gT = vsGam(F, -1150); c.vt = VAPP; if (F.P.ga === undefined && s.ph === 'app') c.V = (F.P.dec === undefined ? 180 : 171) * KT; holdZ(F, 0);
    if (F.agl <= 1000) F.dec(() => F.say('Co-pilot', 'One thousand, not stable, go around', 'amber'));
    const d = F.since('dec'); if (d > 1.8) F.once('th', () => F.say('Captain', haz ? 'Don’t tell me what to do' : 'You are right. Go around', haz ? 'red' : 'green'));
    if (d > 2.6 && !haz) { goAround(F); return; }
    if (haz && d > 0) { s.confT = F.kt < 195 ? 4 : 3; const v = F.agl > 70 ? -Math.min(1350, 760 + Math.max(0, F.he - 60) * 2.6) : -(150 + F.agl * 7); c.gT = vsGam(F, v); if (F.agl <= 70) { c.gr = 4; F.mk('flare'); } if (F.agl <= 500) F.once('h500', () => F.say('Co-pilot', 'Speed! Go around!', 'amber')); s.brkA = 3.25; }
    if (s.ph === 'land') F.once('td', () => F.say('Touchdown', Math.round((THR27.x - s.x) * 1000 / 10) * 10 + ' m behind the threshold', 'amber')); if (F.P.over !== undefined) F.once('ov', () => F.say('Runway end', 'Still ' + Math.round(F.kt) + ' kt', 'red'));
  } },
  // Triebwerk 2 fällt kurz nach dem Abheben aus
  imp: { att: 'imp', T: 105, init(s) { s.x = THR27.x - 0.75; s.V = 105 * KT; s.gam = 0; s.conf = s.confT = 2; s.lev = 'TOGA'; s.nn = [0.9, 0.9]; s.tl = [1, 1]; s.ph = 'roll'; s.pit = 0; }, law(F) {
    const { s, c, haz } = F; if (s.ph === 'roll') { if (F.kt >= V1) F.once('v1', () => F.say('Co-pilot', 'V1', 'blue')); if (F.kt >= VR) s.rot = true; return; }
    holdZ(F, 0, 12); c.gT = 7.5; c.gr = 2.6; if (F.vs > 350 && F.agl > 40) { F.mk('pos'); if (F.since('pos') > 1.2) s.gearT = 0; } s.lev = 'TOGA';
    if (F.agl >= 420) F.dec(() => { s.dead[1] = 1; F.say('Warning', 'Engine 2 fails', 'red'); }); const d = F.since('dec'); if (d < 0) return;
    c.V = 152 * KT; c.gT = 2.2; if (d < 2.5) c.bT = 5 * Math.sin(d / 2.5 * Math.PI);                     // kurzes Rollen durch das Giermoment
    if (haz) { if (d > 1.8) F.once('th', () => F.say('Captain', 'Do something, quickly!', 'red')); if (d > 4) F.once('off', () => { s.dead[0] = 2; F.say('Captain', 'Engine 1 off!', 'red'); }); if (d > 8) F.once('wh', () => F.say('Co-pilot', 'That was the wrong one!', 'amber')); if (d > 5.5) { c.gT = -5.2; c.gr = 1.6; c.V = 146 * KT; if (F.agl < 90) { c.gT = -2.6; c.gr = 3; } } }
    else { if (d > 1.8) F.once('th', () => F.say('Captain', 'Not so fast. Think first', 'green')); if (F.agl > 700) F.once('id', () => F.say('Captain', 'Engine 2, confirm?', 'blue')); if (F.since('id') > 3) F.once('cf', () => F.say('Co-pilot', 'Engine 2, confirmed', 'blue')); if (F.since('cf') > 3) F.once('off', () => { s.dead[1] = 2; F.say('Crew', 'Engine 2 off', 'green'); }); if (d > 58) F.end(s.t); }
  } },
  // Gewitter über dem Endanflug
  inv: { att: 'inv', T: 230, rain: true, wind: s => burst(s.x, s.z, s.ft - THR_FT), init(s) { s.x = 16.6; s.ft = MAA; s.gam = 0; s.V = 165 * KT; s.conf = s.confT = 3; }, law(F) {
    const { s, c, haz } = F; if (F.P.ga === undefined && F.P.turn === undefined) { if (s.x > xAt(MAA - THR_FT)) { c.gT = vsGam(F, (MAA - s.ft) * 6); holdZ(F, 0); } else glide(F); c.vt = F.agl > 2200 ? 160 : VAPP; if (F.agl < 2400) s.confT = 5; }
    if (s.t > 8) F.dec(() => F.say('Co-pilot', 'Thunderstorm on final', 'amber')); const d = F.since('dec'); if (d > 1.8) F.once('th', () => F.say('Captain', haz ? 'It won’t happen to me' : 'It could happen to me. We wait', haz ? 'red' : 'green'));
    if (!haz && d > 4) { F.mk('turn'); s.confT = 1; s.gearT = 0; c.vt = 200; c.gT = vsGam(F, (MAA - s.ft) * 6); c.bT = clampN(w180(360 - s.trk) * 2, -25, 25); if (d > 26) F.once('hold', () => F.say('Radio', 'Request holding, 20 minutes', 'blue')); if (d > 75) F.end(s.t); return; }
    if (haz) { if (s.rain > 0.5) F.once('in', () => F.say('Co-pilot', 'Heavy rain, speed is rising', 'amber')); if (F.since('in') > 4 && s.V < 134 * KT && s.hw < 0 && F.P.ga === undefined) { F.once('ws', () => F.say('Warning', 'WINDSHEAR', 'red')); if (F.since('ws') > 3) { goAround(F); F.say('Captain', 'Windshear, TOGA', 'red'); } } else if (F.P.ga !== undefined) { goAround(F); s.gearT = F.agl > 700 ? 0 : 1; s.confT = F.agl > 900 ? 4 : 5; if (F.kt < 124) c.gT = Math.min(c.gT, 0.5 + (F.kt - 112) * 0.35); if (F.agl > 1200) F.once('esc', () => F.say('Captain', 'See? Nothing happened', 'red')); } }
  } },
  // Seitenwind über der Grenze
  macho: { att: 'macho', T: 150, xw: true, init(s) { onGpa(s, 900); s.crab = -15; }, law(F) {
    const { s, c, haz } = F, g = gustAt(s.t), air = s.ph !== 'land'; if (air) s.crab = -Math.asin(clampN(g * KT / s.V, -0.5, 0.5)) / D2R * (F.P.flare === undefined ? 1 : Math.max(0.35, 1 - F.since('flare') * 0.22));
    if (F.P.ga === undefined && air) { glide(F); c.bT += 4 * Math.sin(s.t * 1.7) * smo(s.t, 0, 4); c.br = 9; c.vt = VAPP + 5; }
    if (F.agl <= 640) F.dec(() => F.say('Tower', 'Wind 180 degrees, 38 knots, gusts 48', 'amber')); const d = F.since('dec'); if (d > 3) F.once('lim', () => F.say('Co-pilot', 'Our limit is 38 with gusts', 'amber')); if (d > 5.5) F.once('th', () => F.say('Captain', haz ? 'I can do it. Watch this!' : 'Taking chances is foolish. Go around', haz ? 'red' : 'green'));
    if (!haz && d > 6.4) { goAround(F); return; } if (haz && F.P.flare !== undefined) { s.vz = -0.6 - 1.2 * smo(F.since('flare'), 1, 6); if (air) { s.z += s.vz / 1000 * DT; c.bT = 5; c.br = 8; } s.brkA = 1.6; }
    if (s.ph === 'land') { s.vz = Math.max(-5, s.vz - 1.3 * DT); if (F.P.side === undefined) F.once('td', () => F.say('Co-pilot', 'We are drifting!', 'amber')); } if (F.P.side !== undefined) F.once('sd', () => F.say('Runway edge', 'Off the side at ' + Math.round(F.kt) + ' kt', 'red'));
  } },
  // Warteschleife mit wenig Treibstoff
  res: { att: 'res', T: 1100, fuel: true, init(s) { s.x = 21; s.ft = MAA; s.gam = 0; s.V = HOLD.v * KT; s.conf = s.confT = 0; s.gear = s.gearT = 0; s.ap = true; s.fuel = FUEL.start; s.leg = 'in'; }, law(F) {
    const { s, c, haz } = F; c.gT = vsGam(F, (MAA - s.ft) * 6); c.vt = HOLD.v; c.amax = 0.6; if (s.t > 14) F.dec(() => F.say('Radio', 'Expect another 30 minutes of holding', 'amber')); const d = F.since('dec'); if (d > 4) F.once('fu', () => F.say('Co-pilot', 'Fuel is close to final reserve', 'amber'));
    if (d > 8) F.once('th', () => F.say('Captain', haz ? 'What’s the use? They decide' : 'I can make a difference', haz ? 'red' : 'green'));
    if (!haz && d > 11) { F.once('may', () => F.say('Radio', 'MAYDAY, MAYDAY, MAYDAY FUEL', 'green')); if (F.since('may') > 7) F.once('cl', () => F.say('Radio', 'Cleared ILS 27, number one', 'blue')); if (s.ph === 'land') return; s.ap = F.agl > 500; if (s.x > xAt(MAA - THR_FT) || F.he < -60) holdZ(F, 0); else glide(F); c.vt = s.x > 17 ? 190 : s.x > 12 ? 170 : VAPP; if (s.x < 18) s.confT = 1; if (s.x < 14.5) s.confT = 3; if (s.x < 13) s.gearT = 1; if (s.x < 11) s.confT = 5; return; }
    if (F.P.flame !== undefined) { s.ap = false; s.dead = [1, 1]; c.V = 205 * KT; c.gT = -3.7; c.gr = 1; if (F.agl < 160) { c.gT = -1.8; c.gr = 2.4; c.V = 160 * KT; } holdZ(F, 0); if (F.since('flame') > 5) F.once('ck', () => F.say('Co-pilot', 'Both engines, no fuel!', 'red')); return; }
    // Schleife mit Rechtskurven, 1 min Abflugschenkel
    if (s.leg === 'in') { holdZ(F, 0); if (s.x < HOLD.x) { s.leg = 't1'; F.lap = (F.lap || 0) + 1; } } else if (s.leg === 't1') { c.bT = 25; if (Math.abs(w180(90 - s.trk)) < 6) { s.leg = 'out'; s.to = s.t; } } else if (s.leg === 'out') { c.bT = clampN(w180(90 - s.trk) * 2.2, -20, 20); if (s.t - s.to > 60) s.leg = 't2'; } else { c.bT = 25; if (Math.abs(w180(270 - s.trk)) < 6) { s.leg = 'in'; if (F.lap >= 1) F.once('skip', () => { s.fuel = 34; F.say('29 minutes later', 'Still holding', 'amber'); }); } }
    if (s.fuel <= 0) F.once('flame', () => F.say('Warning', 'Both engines stop', 'red'));
  } },
  // Schreck beim Start: Knall (Reifen) nach V1
  v1: { jolt: true, T: 80, init(s) { s.x = THR27.x - 0.75; s.V = 105 * KT; s.gam = 0; s.conf = s.confT = 2; s.lev = 'TOGA'; s.nn = [0.9, 0.9]; s.tl = [1, 1]; s.ph = 'roll'; s.pit = 0; s.brkA = 2.05; }, law(F) {
    const { s, c, haz } = F; if (F.kt >= V1) F.once('v1', () => F.say('Co-pilot', 'V1', 'blue')); if (F.kt >= V1 + 1.5) F.dec(() => F.say('Bang', 'A tyre bursts', 'red')); const d = F.since('dec');
    if (haz && d > 0.9) { s.brk = true; F.once('act', () => F.say('Captain', 'Stop, stop!', 'red')); if (F.P.over !== undefined) F.once('ov', () => F.say('Runway end', 'Still ' + Math.round(F.kt) + ' kt', 'red')); return; }
    if (!haz) { if (d > 0.9) F.once('act', () => F.say('Captain', 'Above V1. Continue', 'green')); if (F.kt >= VR && s.ph === 'roll') s.rot = true; if (s.ph === 'roll') return; holdZ(F, 0, 10); c.gT = 7; c.gr = 2.6; c.V = Math.min(s.V + 1, 160 * KT); if (F.agl > 1500) F.end(s.t); }
  } },
  // Schreck im Reiseflug: Knall, der Autopilot fällt heraus
  crz: { jolt: true, crz: true, T: 110, init(s) { s.x = 26; s.z = -1.5; s.ft = 35000; s.V = 236; s.gam = 0; s.gear = s.gearT = 0; s.conf = s.confT = 0; s.ap = true; s.nn = [0.8, 0.8]; s.tl = [0.74, 0.74]; }, law(F) {
    const { s, c, haz } = F; c.gT = 0; if (s.t > 10) F.dec(() => { s.ap = false; F.say('Bang', 'Autopilot off', 'red'); }); const d = F.since('dec'); if (d < 0) return;
    if (!haz) { c.bT = 3 * Math.sin(d * 1.3) * Math.exp(-d / 5); c.gT = 0.18 * Math.sin(d * 0.9) * Math.exp(-d / 14) + clampN((35000 - s.ft) * 0.004, -0.4, 0.4); if (d > 1) F.once('act', () => F.say('Captain', 'Pitch 2.5 degrees, thrust, wings level', 'green')); if (d > 14) F.once('ob', () => F.say('Co-pilot', 'Speeds agree, engines normal', 'blue')); if (d > 32) F.once('ap', () => { s.ap = true; F.say('Captain', 'Autopilot on', 'green'); }); if (d > 60) F.end(s.t); return; }
    if (d > 0.6) F.once('act', () => F.say('Captain', 'Pulls the stick back', 'red')); if (d > 9) F.once('cl', () => F.say('Co-pilot', 'You are climbing!', 'amber')); c.bT = 9 * Math.sin(d * 1.1) * Math.exp(-d / 16);
    const lim = 194; if (s.V < lim + 6) F.once('sw', () => F.say('Warning', 'STALL, STALL', 'red')); if (s.V < lim) F.mk('st');
    if (F.P.st === undefined) { c.gT = d > 0.6 ? 9 : 0; c.gr = 1.1; c.stk = [0.2 * Math.sin(d * 3), d > 0.6 ? -0.75 : 0]; c.a = 0.12; } else { s.stall = smo(F.since('st'), 0, 14); c.gT = -11 * s.stall; c.gr = 1.6; c.pit = 13; c.V = 188; c.stk = [0.3 * Math.sin(d * 2), -0.8]; c.bT = 14 * Math.sin(d * 0.7) * s.stall; if (F.since('st') > 40) F.end(s.t); }
  } },
};
function at(F, t) {
  const L = F.S, dt = DT * OUT; let i = clampN(Math.floor(t / dt), 0, L.length - 2); while (i > 0 && L[i].t > t) i--; while (i < L.length - 2 && L[i + 1].t <= t) i++;
  const a = L[i], b = L[i + 1], u = clampN((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1), r = Object.assign({}, a); for (const k of ['x', 'z', 'ft', 'bank', 'crab', 'kt', 'vs', 'gam', 'pitch', 'gear', 'conf', 'n1', 'nl', 'nr', 'fuel', 'rain', 'stall', 'hw']) r[k] = a[k] + (b[k] - a[k]) * u; r.trk = w360(a.trk + w180(b.trk - a.trk) * u); r.stk = a.stk.map((v, k) => v + (b.stk[k] - v) * u); r.t = t; return r;
}
// Zusammenfassung: was der Flug zeigt. rows: [Name, Wert, schlecht]
function result(F) {
  const P = F.P, haz = F.how === 'haz', L = F.S.filter(r => P.dec !== undefined && r.t >= P.dec), air = L.filter(r => r.ph !== 'roll' && r.ph !== 'land'), f = v => Math.round(v).toLocaleString('en-US'), o = { rows: [] };
  o.min = air.length ? Math.min(...air.map(r => r.ft)) - THR_FT : 0; o.max = Math.max(...L.map(r => r.ft)); o.fuel = F.S[F.S.length - 1].fuel; o.td = P.ground === undefined ? null : (THR27.x - P.gX) * 1000;
  const T = {
    anti: haz ? ['runs off the runway end at ' + f(P.overKt || 0) + ' kt', 1] : ['go-around, second try', 0], imp: haz ? ['no engine left, comes down', 1] : ['climbs on one engine', 0], inv: haz ? ['escapes at ' + f(o.min / 10) * 10 + ' ft', 1] : ['waits outside the storm', 0],
    macho: haz ? ['off the side of the runway', 1] : ['go-around, other airport', 0], res: haz ? ['out of fuel, ' + ((P.gX || 0) - THR27.x).toFixed(1) + ' km short', 1] : ['lands with ' + f(o.fuel / 10) * 10 + ' kg', 0], v1: haz ? ['runs off the runway end at ' + f(P.overKt || 0) + ' kt', 1] : ['takes off and climbs', 0], crz: haz ? ['climbs ' + f((o.max - 35000) / 100) * 100 + ' ft, then stalls', 1] : ['stays at 35,000 ft', 0],
  }[F.sc]; if (F.sc === 'inv' && haz) T[0] = 'escapes only ' + f(Math.round(o.min / 10) * 10) + ' ft above ground'; if (F.sc === 'res' && !haz) T[0] = 'lands with ' + f(Math.round(o.fuel / 10) * 10) + ' kg'; if (F.sc === 'crz' && haz) T[0] = 'climbs ' + f(Math.round((o.max - 35000) / 100) * 100) + ' ft, then stalls';
  o.tx = T[0]; o.bad = !!T[1]; return o;
}

/* ---------- Schreckreflex in Millisekunden ---------- */
// Beginn der Muskelantwort nach einem lauten Knall (EMG-Messungen): von oben nach unten durch den Körper
const REF = [{ k: 'eye', n: 'Eyelids', a: 20, b: 40 }, { k: 'neck', n: 'Neck', a: 75, b: 121 }, { k: 'sh', n: 'Shoulders', a: 100, b: 121 }, { k: 'arm', n: 'Arms', a: 125, b: 195 }, { k: 'leg', n: 'Legs', a: 145, b: 395 }];
const LAT = Object.fromEntries(REF.map(r => [r.k, Math.round((r.a + r.b) / 2)])), THINK = 500;
const MSP = [[0, -300], [2.5, 0], [14.5, 480], [20.5, 1500], [25, 6000]], MST = 25;                       // Bildzeit (s) → Millisekunden
const msOf = t => { for (let i = 1; i < MSP.length; i++) if (t <= MSP[i][0]) { const a = MSP[i - 1], b = MSP[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); } return MSP[MSP.length - 1][1]; };
const tOfMs = m => { for (let i = 1; i < MSP.length; i++) if (m <= MSP[i][1]) { const a = MSP[i - 1], b = MSP[i]; return a[0] + (b[0] - a[0]) * (m - a[1]) / (b[1] - a[1]); } return MST; };
const AMP = { ready: 0.45, calm: 0.75, tense: 1.2 }, LAST = { ready: 600, calm: 900, tense: 1500 };        // Stärke und Dauer: erwartet, entspannt, schon angespannt
const reflex = (k, ms, st) => { const l = LAT[k], up = k === 'eye' ? 25 : 70; if (ms < l) return 0; const e = LAST[st]; return AMP[st] * smo(ms, l, l + up) * (1 - smo(ms, k === 'eye' ? 180 : e * 0.45, k === 'eye' ? 330 : e)); };

/* ---------- Denkvermögen nach dem Schreck ---------- */
// wait: nichts tun ausser Fliegen; act: sofort handeln; cool: erst fliegen, dann COOL; brief: vorher besprochen
const HOW = { act: { low: 0.3, tau: 17 }, cool: { low: 0.3, tau: 6 }, brief: { low: 0.55, tau: 4 } };
const cog = (t, h) => (t < 0 ? 1 : 1 - (1 - HOW[h].low) * smo(t, 0, 0.6) * Math.exp(-Math.max(0, t - 1.5) / HOW[h].tau));
const cogBack = h => { for (let t = 1; t < 90; t += 0.1) if (cog(t, h) >= 0.8) return t; return 90; };

/* ---------- Danach: selber handeln ---------- */
const TASKS = [
  { k: 'fly', n: 'Fly', s: 'pitch, thrust, wings level', need: [], d: 4, col: 'green', say: 'Pitch 2.5, wings level' },
  { k: 'calm', n: 'Calm down', s: 'breathe, relax your shoulders', need: ['fly'], d: 5, col: 'blue', say: 'Breathes out, shoulders down' },
  { k: 'obs', n: 'Observe', s: 'say what you see', need: ['fly', 'calm'], d: 6, col: 'blue', say: 'Speed fine. Altitude fine. Engine 2 vibrates' },
  { k: 'out', n: 'Outline', s: 'what is it, what is it not?', need: ['obs'], d: 6, col: 'blue', say: 'Engine 2 surged. Engine 1 is healthy' },
  { k: 'lead', n: 'Lead', s: 'make a plan and carry it out', need: ['out'], d: 6, col: 'green', say: 'Engine 2 to idle, confirm. Then the checklist' },
];
const TK = Object.fromEntries(TASKS.map(t => [t.k, t]));
const WHYNOT = { calm: 'First the flight path. Breathing does not hold the altitude.', obs: 'Without a stable flight path and one deep breath you only see half of it.', out: 'You have not looked at the instruments yet. Observe first.', lead: 'You do not know yet what happened. Think first, then act.', off: 'Which engine? Nobody has checked. This is how crews have shut down the wrong one.' };
const early = (done, k) => (k === 'off' ? WHYNOT.off : TK[k].need.every(q => done.includes(q)) ? null : WHYNOT[k]);

/* ---------- Haltung raten ---------- */
const rng = seed => { let s = seed % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
function randomThought(R, last) { let q; do { const k = AKEYS[Math.floor(R() * 5)], i = Math.floor(R() * ATT[k].say.length); q = { k, tx: ATT[k].say[i] }; } while (last && q.tx === last); return q; }

/* ---------- Selbsttest: zehn Lagen, welcher Gedanke liegt dir am nächsten? ---------- */
const SELF = [
  { q: 'You are late. The walk-around is not done yet.', a: { anti: 'That check is pointless anyway.', imp: 'Skip it, let’s go!', inv: 'This aircraft is always fine.', macho: 'I spot faults from the cockpit.', res: 'Dispatch wants us to go, so we go.' } },
  { q: 'The weather is just below your minimum.', a: { anti: 'Those minimums are far too strict.', imp: 'Down we go, then we will see.', inv: 'It always clears when I arrive.', macho: 'I have landed in worse than this.', res: 'If it doesn’t work, bad luck.' } },
  { q: 'An instructor corrects your approach.', a: { anti: 'Nobody needs to teach me that.', imp: 'I push the nose down at once.', inv: 'It would have worked out anyway.', macho: 'Watch, the next one is perfect.', res: 'I never get it right anyway.' } },
  { q: 'A warning light comes on in cruise.', a: { anti: 'The checklist is not for this case.', imp: 'I press the nearest button.', inv: 'Surely a false alarm.', macho: 'I fix this without a checklist.', res: 'What can I do up here anyway?' } },
  { q: 'Your fuel margin is getting small.', a: { anti: 'Reserves are only a rule.', imp: 'Quick, the first airport we see!', inv: 'I have never run out.', macho: 'I will still make the destination.', res: 'ATC will sort it out.' } },
  { q: 'Ice builds up on the wing.', a: { anti: 'The flight manual exaggerates.', imp: 'Straight down, now!', inv: 'A little ice does nothing to me.', macho: 'A good pilot can handle ice.', res: 'It will melt or it won’t.' } },
  { q: 'Friends in the back ask for a low pass.', a: { anti: 'Who cares about the minimum height?', imp: 'Sure, here we go!', inv: 'Nothing will go wrong.', macho: 'I will show them something.', res: 'If they insist, fine.' } },
  { q: 'You slept only four hours.', a: { anti: 'Duty rules are for the office.', imp: 'No time to think about it.', inv: 'Tiredness does not affect me.', macho: 'I can fly this in my sleep.', res: 'Calling in sick changes nothing.' } },
  { q: 'ATC gives you a heading towards a big cloud.', a: { anti: 'I turn where I like.', imp: 'Hard turn, tell them later.', inv: 'Clouds look worse than they are.', macho: 'Straight through, hold on!', res: 'They must know what they do.' } },
  { q: 'You are high and fast on final.', a: { anti: 'The gate is only a guideline.', imp: 'Spoilers, gear, flaps, everything!', inv: 'It always stops in time.', macho: 'I can still save this one.', res: 'Now it is too late anyway.' } },
];
const profile = A => { const n = Object.fromEntries(AKEYS.map(k => [k, 0])); A.forEach(k => { if (k && n[k] !== undefined) n[k]++; }); return n; };
const topOf = n => { const m = Math.max(...AKEYS.map(k => n[k])); return m === 0 ? [] : AKEYS.filter(k => n[k] === m); };

/* ---------- Fragen ---------- */
const QBANK = [
  { type: 'att', q: '“The checklist is for people who can’t remember things.” Which hazardous attitude is this?', a: ['Anti-authority', 'Macho', 'Resignation', 'Impulsivity'], why: 'The speaker refuses rules and procedures.' },
  { type: 'att', q: '“We have to do something, right now!” Which hazardous attitude is this?', a: ['Impulsivity', 'Invulnerability', 'Macho', 'Anti-authority'], why: 'The first idea is carried out without looking for alternatives.' },
  { type: 'att', q: '“Accidents happen to others.” Which hazardous attitude is this?', a: ['Invulnerability', 'Resignation', 'Anti-authority', 'Impulsivity'], why: 'People who feel invulnerable take more risks, because they do not expect consequences.' },
  { type: 'att', q: '“I’ll show you that I can land in this wind.” Which hazardous attitude is this?', a: ['Macho', 'Impulsivity', 'Resignation', 'Invulnerability'], why: 'The risk is taken to prove something.' },
  { type: 'att', q: '“What’s the use? ATC decides anyway.” Which hazardous attitude is this?', a: ['Resignation', 'Anti-authority', 'Macho', 'Impulsivity'], why: 'The pilot does not see that his or her own action makes a difference.' },
  { type: 'att', q: 'Which statement about hazardous attitudes is correct?', a: ['They can be recognised and corrected', 'They are inborn and cannot change', 'Only inexperienced pilots have them', 'They only matter in an emergency'], why: 'Personality is stable. Attitudes are learned and can be changed.' },
  { type: 'att', q: 'A pilot broke a minimum several times and nothing happened. What is the danger?', a: ['The success strengthens the attitude', 'The pilot becomes more careful', 'The minimum is raised', 'None, it proves skill'], why: 'A good outcome rewards a bad decision, and next time the margin shrinks again.' },
  { type: 'ant', q: 'What is the antidote for impulsivity?', a: ['Not so fast. Think first.', 'It could happen to me.', 'Follow the rules. They are usually right.', 'Taking chances is foolish.'], why: 'The antidote buys the seconds that are needed to look for alternatives.' },
  { type: 'ant', q: 'What is the antidote for resignation?', a: ['I’m not helpless. I can make a difference.', 'Not so fast. Think first.', 'Taking chances is foolish.', 'It could happen to me.'], why: 'It brings the pilot back into the active role.' },
  { type: 'ant', q: 'What is the antidote for macho?', a: ['Taking chances is foolish.', 'Follow the rules. They are usually right.', 'Not so fast. Think first.', 'I’m not helpless. I can make a difference.'], why: 'It takes the value out of the show.' },
  { type: 'ant', q: 'What is the antidote for anti-authority?', a: ['Follow the rules. They are usually right.', 'It could happen to me.', 'Taking chances is foolish.', 'Not so fast. Think first.'], why: 'Many rules were written after an accident.' },
  { type: 'ant', q: 'What is the antidote for invulnerability?', a: ['It could happen to me.', 'Taking chances is foolish.', 'I’m not helpless. I can make a difference.', 'Follow the rules. They are usually right.'], why: 'It makes the risk personal again.' },
  { type: 'ant', q: 'What is the first step in dealing with a hazardous attitude?', a: ['Recognise the thought as hazardous', 'State the antidote', 'Hand over control', 'Write a report'], why: 'Recognise it, name it, then say the antidote.' },
  { type: 'sta', q: 'What is startle?', a: ['An involuntary reflex to a sudden, intense stimulus', 'A conscious decision under stress', 'A mismatch between expectation and reality', 'A long-term reaction to stress'], why: 'The mismatch is surprise. Startle and surprise often come together.' },
  { type: 'sta', q: 'What is the difference between surprise and startle?', a: ['Surprise needs a mismatch with expectation, startle a sudden stimulus', 'Surprise is always louder', 'Startle lasts longer than surprise', 'There is no difference'], why: 'Surprise can even come from something that does not happen.' },
  { type: 'sta', q: 'Which part of the body reacts first in the startle reflex?', a: ['The eyelids', 'The legs', 'The arms', 'The shoulders'], why: 'The blink starts after about 20 to 40 ms. The reaction then runs down the body.' },
  { type: 'sta', q: 'Can the startle reflex be suppressed by willpower?', a: ['No, it comes before conscious thought', 'Yes, with enough experience', 'Yes, by holding the controls firmly', 'Only by young pilots'], why: 'It runs through the brainstem. Conscious processing takes about half a second.' },
  { type: 'sta', q: 'When is the startle reaction stronger?', a: ['When the person is already tense or feels threatened', 'When the event is expected', 'When the same noise is repeated', 'When the person is relaxed'], why: 'This is called fear-potentiated startle.' },
  { type: 'sta', q: 'After a severe startle, for how long can thinking and fine movements be impaired?', a: ['Up to about 30 seconds', 'Up to about 0.3 seconds', 'About 10 minutes', 'Several hours'], why: 'The reflex itself lasts up to about 1.5 seconds. The loss of clear thinking lasts longer.' },
  { type: 'act', q: 'A loud bang, the autopilot disconnects. What comes first?', a: ['Secure the flight path', 'Find the cause', 'Tell the passengers', 'Switch off an engine'], why: 'Pitch, thrust, wings level. Everything else can wait.' },
  { type: 'act', q: 'What does the C in the COOL procedure stand for?', a: ['Calm down', 'Call ATC', 'Check the cabin', 'Climb'], why: 'Calm down, Observe, Outline, Lead.' },
  { type: 'act', q: 'A crew starts a mental procedure such as COOL while the aircraft is still in an upset. What is wrong?', a: ['The flight path must be secured first', 'Nothing', 'The order of the letters', 'It may only be used on the ground'], why: 'In a simulator study trained pilots decided better, but their first flying reaction suffered when they started the procedure too early.' },
  { type: 'act', q: 'An engine fails just after take-off. Why do both pilots confirm the engine before shutting it down?', a: ['Under startle it is easy to pick the wrong one', 'To save fuel', 'Because one pilot cannot reach the lever', 'To let the engine cool'], why: 'Flying comes first. A few seconds for a confirmation cost almost nothing.' },
  { type: 'act', q: 'What reduces surprise before the take-off?', a: ['A briefing of what could happen and who does what', 'A later rotation', 'Radio silence', 'A longer taxi route'], why: 'Whoever expects an event only has to recognise it.' },
  { type: 'act', q: 'The captain wants to continue an unstable approach. What should the co-pilot do?', a: ['Say clearly “go around” and take over if necessary', 'Stay silent, the captain decides', 'Write a report after landing', 'Ask ATC to decide'], why: 'Silence would be resignation. The co-pilot is there to say it.' },
];
function shuffle(q, R) { const o = q.a.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type: q.type, q: q.q, a: o.map(i => q.a[i]), c: o.indexOf(0), why: q.why }; }
function makeQuestion(R, type, lastQ) { const L = QBANK.filter(q => (!type || q.type === type) && q.q !== lastQ); return shuffle(L[Math.floor(R() * L.length)], R); }
if (typeof module !== 'undefined') module.exports = { ATT, AKEYS, fly, at, result, SCN, burst, FUEL, REF, LAT, THINK, MST, msOf, tOfMs, AMP, LAST, reflex, HOW, cog, cogBack, TASKS, early, randomThought, SELF, profile, topOf, QBANK, makeQuestion, rng, THR_FT, THR27, THR09, pathFt, MAA, V1, VR, xAt };
