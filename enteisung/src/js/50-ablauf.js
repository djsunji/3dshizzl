// Ablauf je Ort: Flugzeug, Fahrzeuge, Film, Wetter, Licht. S.t läuft in Sekunden; beim Warten, auf den Platten und im Schnitt entspricht sie Minuten.
const MT = 26, LABH = () => LABSET().map(([f, x]) => DI.hot(f, x, S.oat, S.wx, { skin: 'al' }));
const mEnd = () => S.mode === 'lab' ? Math.min(900, Math.max(...LABH().map(DI.tEnd))) : DI.tEnd(HOT());
const TMAX = () => ({ pad: DI.TP[S.pv], wait: MT, lab: MT, skin: MT, cold: DI.CT, roll: DI.rollT(S.ac), gel: DI.GT }[S.mode] || 0);
const isMin = () => ['wait', 'lab', 'skin'].includes(S.mode), minNow = () => S.t / MT * mEnd() + 1e-6;
let shadowT = 0;
const STUD = () => ['skin', 'cold', 'gel'].includes(S.mode);
const padWx = () => S.pv === 'one' ? 'frost' : 'ls';
const wxNow = () => S.mode === 'pad' ? padWx() : S.mode === 'roll' ? (S.ac === 'c172' ? 'frost' : 'ls') : STUD() ? null : S.wx;
/* ---------- Orte ---------- */
function applyMode() {
  const m = S.mode; if (m === 'pad') { only(ACF, PAD, LAND); LAND.position.set(50, 0, 240); } if (m === 'wait') { only(ACF, NB, LAND); LAND.position.set(120, 0, 180); NB.position.set(64, 0, 0); } if (m === 'lab') { only(ACF, PAD, LAB, LAND); LAND.position.set(50, 0, 240); }
  if (m === 'roll') { if (S.ac === 'c172') cesFilm(); only(...(S.ac === 'c172' ? ['ces'] : [ACF]), LAND); } if (m === 'skin' || m === 'cold') only(SKB); if (m === 'gel') only(GEL);
  CAB.visible = S.view === 'cabin'; if (m !== 'roll') { ACF.position.set(0, 0, 0); ACF.rotation.set(0, 0, 0); LOFF.value.set(LAND.position.x, LAND.position.z); }
  TRK.forEach(q => q.all.forEach(o => { o.visible = m === 'pad'; })); E.pose({ conf: m === 'roll' ? 2 : 0 }); FA.uClip.value.set(m === 'roll' ? 0.17 : -0.01, m === 'roll' ? 0.70 : 1.01); FILMS.crown.forEach(c => { c.visible = m !== 'roll'; }); people(false); shadowT = 0; wxLight();
}
function runAll(t, dt) {
  const m = S.mode; U.uT.value = STILL !== null ? STILL : performance.now() / 1000 % 4000; setMist([], null, 0);
  if (m === 'pad') {
    const q = DI.treat(S.pv, t), one = S.pv === 'one', fr = one; setFilm(FA, { P1: q.p1 > 0 ? q.p1 * 1.08 - 0.03 : -1, P2: q.p2 > 0 ? q.p2 * 1.08 - 0.03 : -1, SnowH: fr ? 0 : 0.075, Frost: fr ? 1 : 0, C1: flCol('t1'), C2: flCol('t4'), A1: flA('t1'), A2: flA('t4'), Fail: 0, Shear: 0, Spd: 0, Ice: q.ice, Miss: S.pv === 'miss' ? 1 : 0, H: 0.004 });
    const s1 = q.ph === 's1', s2 = q.ph === 's2', u = s1 ? q.p1 : s2 ? q.p2 : q.ph === 'mv' ? 1 - smooth(q.u, 0, 1) : q.ph === 'chk' || q.ph === 'find' ? 1 - 0.999 * smooth(q.u, 0.05, 0.75) : q.ph === 'look' ? 0 : 1, away = q.ph === 'look' ? 1 - smooth(q.u, 0.1, 1) : q.ph === 'go' ? smooth(q.u, 0, 0.85) : q.ph === 'gap' || q.ph === 'bad' ? smooth(q.ph === 'gap' ? q.u : 1, 0, 0.3) : 0, M = [];
    TRK.forEach(k => { const no = S.pv === 'miss' && !k.fr && k.sd > 0 && q.ph !== 'find'; truckAt(k, u, no ? 1 : away); if ((s1 || s2) && !no) M.push({ a: k.N, b: k.tg, w: smooth(q.u, 0, 0.03) * (1 - smooth(q.u, 0.97, 1)) }); }); setMist(M, flCol(s2 ? 't4' : 't1'), s1 ? 1 : 0.06);
    PUD.uK.value = clamp(q.p1 * 0.72 + q.p2 * 0.28, 0, 1); PUD.uG.value = q.p2; people(true, q.ph === 'go');
  }
  if (m === 'wait') { const h = HOT(), mi = minNow(), c = flCol(S.fl), a = flA(S.fl, S.mix); setFilm(FA, { P1: 2, P2: 2, C1: c, C2: c, A1: a, A2: a, Fail: DI.fail(h, mi), Shear: 0, Spd: 0, Ice: 0, Miss: 0, SnowH: 0, Frost: 0, H: 0.004 }); }
  if (m === 'lab') { labFrame(minNow()); setFilm(FA, { P1: 2, P2: 2, C2: flCol('t4'), A2: flA('t4'), Fail: 0, Shear: 0, Spd: 0, Ice: 0, Miss: 0, SnowH: 0, Frost: 0 }); PUD.uK.value = 0; }
  if (m === 'skin') skinFrame(minNow(), false); if (m === 'cold') skinFrame(0, true); if (m === 'gel') { const q = gelFrame(t); PREC.set(q.rain > 0.1 ? 'fzra' : null); }
  if (m === 'roll') {
    const r = DI.roll(S.ac, t), c1 = S.ac === 'c172', u = c1 ? cesFilm() : FA, g = c1 ? CES : ACF, c = flCol(S.fl), a = flA(S.fl, 100), old = !!S.old, sh = old ? 0.12 * smooth(r.kt, 40, 130) : 1 - DI.film(S.fl, r.kt); LAND.position.set(1150 - r.x, 0, 0); LOFF.value.set(LAND.position.x, 0);
    setFilm(u, { P1: 2, P2: 2, C1: c, C2: c, A1: a, A2: a, Fail: old ? 0.86 : 0, Shear: sh, Spd: old ? 0 : r.kt, SnowH: 0, Frost: 0, Ice: 0, Miss: 0 });
    const p = (old ? 7 : 9) * r.rot * DEG, px = c1 ? -0.6 : -1; g.rotation.set(0, 0, p); g.position.set(px - px * Math.cos(p), -px * Math.sin(p) + (old ? 0 : 2.2 * smooth(t, r.tr + 2, r.tr + 5) * (c1 ? 0.6 : 1)), 0); if (dt) fans(1, dt); PREC.set(wxNow() === 'frost' ? null : wxNow(), Math.min(26, r.kt * KTM));
  }
}
const KTM = DI.KT; let STILL = null;
/* ---------- Wetter und Licht ---------- */
const fogC = new T.Color(); let wxK = '';
function wxLight() {
  const w = wxNow(), n = S.night ? 1 : 0, st = STUD(), k = [w, n, st, S.mode, S.ac].join(); if (S.mode !== 'gel' && S.mode !== 'roll') PREC.set(w); if (k === wxK) return; wxK = k; const clr = w === 'frost' || w === null, fg = w === 'fzfg';
  U.uNight.value = n; U.uGrey.value = clr ? 0.15 : 1; FOGK.value = { frost: 0.00007, fzfg: 0.011, vls: 0.00035, ls: 0.0009, ms: 0.0028, hs: 0.0060, fzdz: 0.0012, fzra: 0.0008, csw: 0.0005 }[w] || 0.0001; VU.uCl.value.set(fg ? 300 : 700, fg ? 700 : 1500, clr ? 0.36 : 0.97, st ? 0 : 1);
  hemiL.intensity = st ? 0.7 : n ? 0.55 : clr ? 0.75 : 1.05; keyL.intensity = st ? 2.0 : n ? 0.5 : clr ? 2.3 : 0.75; keyL.color.set(n && !st ? 0x9fb8ff : clr ? 0xffeed8 : 0xeef3fa); STU.value = st ? 1 : 0; STA.value.copy(lin(n ? '#33425a' : '#eaf1f9')); STB.value.copy(lin(n ? '#121a2a' : '#b9c9dc')); if (st) studioEnv(); else makeEnv(); WINL.emissiveIntensity = n ? 1.6 : 0.25; if (PIPE) PIPE.CU.uExp.value = st ? 0.95 : n ? 1.9 : 0.92;
  const s = clamp(0.8 + 0.5 * 0.02, 0, 1), g = U.uGrey.value * 0.85, h = Math.pow(0.02, 0.48); fogC.setRGB(lerp(lerp(0.50, 0.075, h), 0.42 * s, g), lerp(lerp(0.63, 0.20, h), 0.47 * s, g), lerp(lerp(0.77, 0.47, h), 0.53 * s, g)); if (n) fogC.setRGB(0.026, 0.037, 0.066); scene.fog = st ? null : new T.FogExp2(0, FOGK.value * 0.85); if (scene.fog) scene.fog.color.copy(fogC); focusSun();
}
function focusSun() { const m = S.mode, f = m === 'lab' ? V(LABX[0], 0, LABX[1]) : m === 'gel' ? V(0, 3, 0) : V(0, 0, 0), k = m === 'lab' ? 30 : STUD() ? 7 : m === 'roll' && S.ac === 'c172' ? 10 : 30, c = keyL.shadow.camera, D = STUD() ? V(-0.35, 0.8, 0.55).normalize() : SUN; keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(D, STUD() ? 30 : 140); if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k, far: 320 }); c.updateProjectionMatrix(); } keyL.shadow.normalBias = STUD() ? 0.02 : 0.05; keyL.target.updateMatrixWorld(); shadowT = 0; }
