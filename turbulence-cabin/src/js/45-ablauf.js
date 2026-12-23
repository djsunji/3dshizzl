// Abläufe: Böe in der Kabine (ride), Vorbereitung durch die Besatzung (crew), Zahlen am Flugzeug (num). Rechnung in 05-rechnen.js (TC).
let R = null, NOW = { n: 1, hits: [] }, simK = '', SIM = {}, BOB = null, DROP = null;
const inR = () => S.mode === 'ride', inC = () => S.mode === 'crew', inN = () => S.mode === 'num', PO = () => inC() ? { prof: 'severe' } : S.prof === 'custom' ? { prof: 'custom', lo: S.lo, hold: S.hold } : { prof: S.prof };
const X_G = 36.1, X_T = 30.35, X_Y = 29.62;                                  // Küche, Trolley, Platz hinter dem Trolley
const HOME = { you: [X_Y, 0], mate: [X_G, 0.42], walk: [34.42, 0] };

/* ---------- Wo die Besatzung steht ---------- */
// Weg mit Schritten: [[Zeit, X, z], …]
function along(L, t) { if (t <= L[0][0]) return { X: L[0][1], z: L[0][2] }; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const a = L[i - 1], b = L[i], u = (t - a[0]) / Math.max(1e-3, b[0] - a[0]), X = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u), D = Math.hypot(b[1] - a[1], b[2] - a[2]); return D < 0.02 ? { X, z } : { X, z, yaw: Math.atan2(-(b[2] - a[2]), -(b[1] - a[1])), walk: D * u * 5.2 }; } const e = L[L.length - 1]; return { X: e[1], z: e[2] }; }
function youPath() {
  const L = [[0, X_Y, 0]]; let X = X_Y, sit = null, z = 0; const add = (s, x, zz) => { L.push([s, x, zz]); X = x; z = zz; };
  for (const q of R.seg) { const a = q.s0, b = q.s1, d = b - a; add(a, X, z);
    if (q.k === 'stow') { add(a + d * 0.8, X_G - 0.85, 0); add(b, X_G - 0.35, 0.1); } else if (q.k === 'check') { add(a + d * 0.15, X, 0); add(a + d * 0.55, 27, 0); add(b, 33.4, 0); } else if (q.k === 'gal') { add(a + d * 0.4, X_G - 0.05, 0); add(b, X_G - 0.05, 0.3); }
    else if (q.k === 'jump') { add(a + d * 0.6, JS.X + 0.55, 0.1); add(a + d * 0.75, JS.X + 0.55, JS.z[0]); add(a + d * 0.8, JS.X + 0.28, JS.z[0]); sit = { s: a + d * 0.8, k: 'jump' }; } else if (q.k === 'near') { add(a + d * 0.45, FREE.X - 0.12, 0); add(a + d * 0.7, FREE.X + 0.13, 0.49); sit = { s: a + d * 0.7, k: 'near' }; } }
  return { L, sit };
}
function recompute() {
  if (inC()) R = TC.crew(S.warn, S.list, S.wait);
  const o = PO(), k = JSON.stringify([S.mode, o, S.sit, S.belts, S.kid, S.list, S.warn, S.wait]); if (k === simK) return; simK = k; S.paxK = '';
  const f = (X, clear, slack, from) => TC.fly(o, { X, clear, slack, from }), SL = { tight: 0.012, loose: 0.1, open: null };
  SIM = { p3: P3.map((q, i) => f(TRIO.X, CLR.sit, SL[S.belts[i]])), lap: f(TRIO.X, 0.8), kid: f(TRIO.X, 0.5, S.kid === 'loop' ? 0.03 : null), cups: f(X_T, 1.1), pot: f(X_G, 0.95) };
  if (inC()) { SIM.path = youPath(); const e = along(SIM.path.L, R.tb === null ? 1e9 : R.tb), st = !!R.sit; SIM.you = f(e.X, st ? CLR.sit : CLR.stand, st ? 0.012 : null); SIM.mate = f(X_G, CLR.stand, 0.012); SIM.walk = f(HOME.walk[0], CLR.stand); const lk = R.has('lock'), gone = R.has('stow'); SIM.trol = gone ? null : f(X_T, 1.12); SIM.lk = lk; SIM.at = e; }
  else { SIM.you = f(S.sit ? FREE.X : X_Y, S.sit ? CLR.sit : CLR.stand, S.sit ? 0.012 : null); SIM.mate = f(X_G, CLR.stand, S.sit ? 0.012 : null); SIM.walk = f(HOME.walk[0], CLR.stand); SIM.trol = S.sit ? null : f(X_T, 1.12); }
  // Hub des Flugzeugs für den Blick von aussen: Weg ohne langsame Drift
  DROP = TC.drop(o); BOB = []; let y = 0; for (let i = 0; i <= 25 * 30; i++) { const d = DROP(i / 30); y += (d - y) / 30 / 0.7; BOB.push(d - y); }
}
const tEnd = () => inC() ? (R.tb === null ? R.next : R.end) : inN() ? 1 : TC.profile(PO()).end;
const evT = () => inC() ? (R.off === null ? -1 : S.t - R.off) : S.t;         // Zeit in der Böe (Beginn bei TC.T0)
// Zeitlupe, solange jemand ohne Halt in der Luft ist
const airborne = () => { const t = evT(), o = PO(); return S.slow && t > TC.T0 - 0.05 && ((TC.nLoc(o, t, 36) < 0.1) || [SIM.you, SIM.mate, SIM.walk, SIM.p3 && SIM.p3[0], SIM.trol].some(f => f && f.at(t).h > 0.02)); };
const rateNow = () => S.rate * (airborne() ? 0.22 : 1);

/* ---------- Dinge ---------- */
function thing(g, f, t, home, dx, dz, spin) { const a = f ? f.at(t) : { h: 0 }, t1 = f && f.ev[0] ? f.ev[0].t : 1e9, u = clamp((t - t1) / 1.6, 0, 1), on = f && f.max > 0.05 ? 1 : 0, w = on * u * (2 - u); g.visible = true; g.position.copy(home).add(V(-dx * w, a.h * on, dz * w)); g.rotation.set(spin[0] * w, spin[1] * w, spin[2] * w); return w; }
const _m = new T.Matrix4(), _p = V(0, 0, 0), _s = V(1, 1, 1), _q1 = new T.Quaternion();
function coffee(t, from, on) {
  const o = PO(), t1 = SIM.pot.ev[0] ? SIM.pot.ev[0].t : 1e9; DROPS.visible = on && t > t1; if (!DROPS.visible) return; const f = SIM.cof || (SIM.cof = [0.55, 0.8, 1, 1.2].map(c => TC.fly(o, { X: 36, clear: c * 1.02 })));
  for (let i = 0; i < DROPN; i++) { const r = dR[i], q = f[i % 4], a = q.at(t - r[3] * 0.18), l = q.ev.find(e => e.k === 'floor' && e.v > 0.5), te = l ? Math.min(t, l.t) : t, u = Math.max(0, te - t1) * 0.55, fl = l && t > l.t; _p.copy(from).add(V((r[0] - 0.35) * u, a.h, (r[1] - 0.6) * u)); if (fl) _p.y = Math.min(_p.y, FLY + 0.012); _s.set(1, fl ? 0.3 : 1 + r[2], 1).multiplyScalar(0.7 + r[2]); _m.compose(_p, _q1, _s); DROPS.setMatrixAt(i, _m); } DROPS.instanceMatrix.needsUpdate = true;
}
const HW = V(0, 0, 0), hw = (p, x, y, z) => { p.updateMatrixWorld(true); return ACF.worldToLocal(p.localToWorld(HW.set(x, y, z)).clone()); };

/* ---------- Ein Bild ---------- */
function runCabin() {
  const t = evT(), o = PO(), n = TC.nAt(o, t), at = X => TC.nLoc(o, t, X), hide = cutNow === 'cab', crewM = inC(), s = S.t, near = S.view !== 'deck' && S.view !== 'out';
  for (const p of [YOU, MATE, WALK]) p.visible = near; LAPT.visible = near && (crewM || !S.kid); const signOn = crewM ? (R.has('pa') || s > (R.seg[0] && R.seg[0].k === 'pa' ? R.seg[0].s0 + 1 : 1e9)) || (R.tb !== null && s > R.tb - 0.5) : S.sign; SIGNM.color.set(signOn ? 0xffffff : 0x1c1f24);
  const share = crewM ? (R.tb !== null || R.has('pa') ? lerp(60, TC.beltShare(R) * 100, smooth(s, 1, Math.max(2, (R.seg.find(q => q.k === 'check') || R.seg.find(q => q.k === 'pa') || { s1: 2 }).s1))) : 60) : S.share; PAX.show(o, crewM && R.off === null ? 0 : t, share, hide, S.view === 'deck' || S.view === 'out'); NOW.share = share; NOW.sign = signOn;
  // drei Fluggäste in einer Reihe: offener, loser und fester Gurt
  const b3 = crewM ? (share > 92 ? ['tight', 'tight', 'tight'] : share > 75 ? ['open', 'tight', 'tight'] : ['open', 'open', 'tight']) : S.belts; if (crewM && SIM.b3 !== b3.join()) { SIM.b3 = b3.join(); SIM.p3 = b3.map(b => TC.fly(o, { X: TRIO.X, clear: CLR.sit, slack: b === 'tight' ? 0.012 : null })); }
  P3.forEach((q, i) => { const r = poseBody({ p: q.p, X: TRIO.X + 0.13, z: q.z, sit: 1, how: b3[i], look: i === 0 ? -0.3 : 0 }, SIM.p3[i], t, at(TRIO.X), i === 1 && S.kid && t < TC.T0 + (S.kid === 'loop' ? 99 : 0.7) ? [-1, 1].map(s => P(TRIO.X - 0.1, FLY + 0.78, q.z + s * 0.1)) : null); q.p.visible = near; BELT3[i].set(TRIO.X + 0.02, q.z, b3[i], b3[i] === 'open' ? 0 : r.a.h); BELT3[i].g.visible = near; });
  DUM.visible = LOOP.visible = !!S.kid && near && !crewM; if (DUM.visible) { const r = poseBody({ p: DUM, X: TRIO.X - 0.1, z: P3[1].z, sit: 1, how: S.kid === 'loop' ? 'tight' : 'open', tilt: 1 }, SIM.kid, t, at(TRIO.X)); DUM.position.y = FLY + 0.68 + r.a.h; LOOP.visible = S.kid === 'loop'; LOOP.position.copy(P(TRIO.X - 0.1, FLY + 0.755 + r.a.h, P3[1].z)); }
  LAPT.rotation.order = 'YXZ'; thing(LAPT, SIM.lap, t, P(TRIO.X - 0.13, FLY + 0.66, 1.5), 0.2, -0.75, [1.3, 0.9, -2.4]); if (!near || (S.kid && !crewM)) LAPT.visible = false;
  // Fluggast vor der Toilette
  const wQ = crewM && R.seg.find(q => q.k === 'pa' || q.k === 'stow' || q.k === 'jump'), wSit = !!wQ && s > (wQ.k === 'pa' ? wQ.s1 : wQ.s0); if (wSit) WALK.visible = false; else poseBody({ p: WALK, X: HOME.walk[0], z: HOME.walk[1], yaw: Math.PI * 0.72, drift: -0.3, tilt: -1 }, SIM.walk, t, at(HOME.walk[0])); if (!near) WALK.visible = false;
  // du: Trolley, Aufgaben, Sitz
  let you = { X: X_Y, z: 0 }, sit = !crewM && S.sit ? 'near' : null, seg = null, mateSit = !crewM && S.sit;
  if (crewM) { const ts = R.tb === null ? s : Math.min(s, R.tb); you = along(SIM.path.L, ts); seg = R.seg.find(q => ts >= q.s0 && ts < q.s1) || null; if (SIM.path.sit && ts >= SIM.path.sit.s) sit = SIM.path.sit.k; mateSit = R.has('pa') ? s > R.seg.find(q => q.k === 'pa').s1 + 4 || s > (R.tb || 1e9) - 1.5 : R.warn === 'imm' ? s > 2.4 : false; if (mateSit !== SIM.ms) { SIM.ms = mateSit; } }
  if (!crewM && S.sit) you = { X: FREE.X + 0.13, z: 0.49 };
  const stowed = crewM ? R.has('stow') : S.sit, ss = crewM && R.seg.find(q => q.k === 'stow'), pushing = ss && s >= ss.s0 && s < ss.s1, hotGone = crewM ? !!R.seg.find(q => q.k === 'hot' && s > q.s0 + (q.s1 - q.s0) * 0.6) : S.sit;
  // Trolley
  const tX = pushing && s < ss.s0 + (ss.s1 - ss.s0) * 0.8 ? you.X + 0.73 : X_T; if ((stowed && !pushing && (!ss || s >= ss.s1)) || !near) TROL.visible = false; else if (pushing) { TROL.visible = s < ss.s0 + (ss.s1 - ss.s0) * 0.86; TROL.position.copy(P(tX, FLY, 0)); TROL.rotation.set(0, 0, 0); } else { const f = SIM.trol; thing(TROL, f, t, P(X_T, FLY, 0), 0.35, 0.1, [0.5, 0.35, 0.55]); if (f) { const l = f.ev.find(e => e.k === 'floor' && e.v > 1.5), u = l ? smooth(t, l.t, l.t + 0.35) : 0; if (u) { TROL.rotation.set(lerp(TROL.rotation.x, -Math.PI / 2, u), lerp(TROL.rotation.y, 0.25, u), lerp(TROL.rotation.z, 0, u)); TROL.position.y = lerp(TROL.position.y, FLY + 0.16, u) ; TROL.position.z += 0.3 * u - 0.45 * u; } } }
  const cupT = near && TROL.visible && !hotGone; CUPS.forEach((c, i) => { if (!cupT) { c.visible = false; return; } if (pushing) { c.visible = true; c.rotation.set(0, 0, 0); c.position.copy(P(tX - 0.2 + i * 0.15, FLY + 1.0, i % 2 ? 0.05 : -0.06)); } else { const w = thing(c, SIM.cups, t, P(X_T - 0.2 + i * 0.15, FLY + 1.0, i % 2 ? 0.05 : -0.06), (i - 1) * 0.6, i % 2 ? 0.5 : -0.35, [3 + i, 1, -4 + i]); if (w > 0.1) { const l = SIM.cups.ev.find(e => e.k === 'floor' && e.v > 0.5); if (l && t > l.t) c.position.y = FLY + 0.04; } } });
  // du
  if (sit) { const J = sit === 'jump', X = J ? JS.X + 0.27 : FREE.X + 0.13, z = J ? JS.z[0] : 0.49; poseBody({ p: YOU, X, z, yaw: J ? Math.PI : 0, sit: 1, how: 'tight' }, SIM.you, t, at(X)); HARY.visible = J; BELTY.set(X - 0.11, z, 'tight', SIM.you.at(t).h); BELTY.g.visible = !J && near; }
  else { HARY.visible = false; BELTY.g.visible = false; const wk = you.walk !== undefined && (R && crewM && (R.tb === null || s < R.tb)), k = seg && seg.k, yaw = wk ? you.yaw : k === 'gal' ? Math.PI : pushing || !crewM || !stowed ? Math.PI : Math.PI; const H = !crewM || (!stowed && Math.abs(you.X - X_Y) < 0.05) || pushing ? [P((pushing ? tX : X_T) - 0.42, FLY + 1.03, 0.1), P((pushing ? tX : X_T) - 0.42, FLY + 1.03, -0.1)] : null;
    const flying = SIM.you && evT() > (SIM.you.ev[0] ? SIM.you.ev[0].t : 1e9) - 0.05; let hands = H; if (k === 'pa') hands = [null, hw(YOU, 0.17, 0.72, 0.02)]; if (k === 'hot') hands = [P(X_T - 0.18, FLY + 1.05, 0.08), P(X_T - 0.1, FLY + 1.05 - 0.25 * (Math.sin(s * 4) > 0), -0.06)]; if (k === 'gal' && !wk) hands = [P(36.72, FLY + 1.1 + 0.3 * Math.sin(s * 2), 0.6), P(36.72, FLY + 0.95, 0.25)];
    poseBody({ p: YOU, X: you.X, z: you.z, yaw, walk: wk ? you.walk : undefined, drift: 0.2, look: k === 'check' && wk ? Math.sin(s * 3) * 0.6 : 0 }, crewM && R.tb === null ? null : SIM.you, t, at(you.X), flying ? null : hands); }
  if (!near) { YOU.visible = false; }
  // Kollege in der Küche
  const potHome = P(X_G + 0.34, FLY + 1.02, 0.45); HARM.visible = mateSit;
  if (mateSit) poseBody({ p: MATE, X: JS.X + 0.27, z: JS.z[1], yaw: Math.PI, sit: 1, how: 'tight' }, SIM.mateB || (SIM.mateB = TC.fly(o, { X: 35.9, clear: CLR.sit, slack: 0.012 })), t, at(35.9)); else { if (!SIM.mateF) SIM.mateF = TC.fly(o, { X: X_G, clear: CLR.stand }); const fl = t > (SIM.mateF.ev[0] ? SIM.mateF.ev[0].t : 1e9) - 0.05; poseBody({ p: MATE, X: HOME.mate[0], z: HOME.mate[1], yaw: Math.PI, drift: -0.15, tilt: -1 }, crewM && R.tb === null ? null : SIM.mateF, t, at(X_G), fl ? null : [P(X_G + 0.36, FLY + 1.12, 0.55), P(X_G + 0.32, FLY + 1.08, 0.36)]); }
  if (!near) MATE.visible = false; const potOn = near && !hotGone && !(mateSit && !crewM); if (potOn) { thing(POT, crewM && R.tb === null ? null : SIM.pot, t, potHome, 0.5, -0.45, [2.4, 0.8, 3.1]); const l = SIM.pot.ev.find(e => e.k === 'floor' && e.v > 0.5); if (l && t > l.t) { POT.position.y = FLY + 0.06; POT.rotation.set(Math.PI / 2, 0.7, 0); } } else POT.visible = false;
  coffee(t, potHome.clone().add(V(0, 0.2, 0)), potOn);
  const lat = crewM ? (R.seg.find(q => q.k === 'gal') ? smooth(s, R.seg.find(q => q.k === 'gal').s0 + 2, R.seg.find(q => q.k === 'gal').s1) : 0) : S.sit ? 1 : 0; LATCH.forEach((l, i) => { l.rotation.x = Math.PI / 2 * (1 - smooth(lat, i / LATCH.length * 0.7, i / LATCH.length * 0.7 + 0.3)); });
  GAL.visible = near;
  // Treffer: wer, wie schnell, wo
  const H = [], who = (nm, f, st) => { if (!f) return; const e = f.ev.filter(q => q.t <= t && (q.k === 'ceil' || q.k === 'floor') && q.v > 0.35).sort((a, b) => b.v - a.v)[0]; H.push({ nm, v: e ? e.v : 0, k: e ? e.k : '', st }); };
  who('Passenger, belt open', b3[0] === 'open' ? SIM.p3[0] : null); if (!wSit) who('Passenger at the lavatory', SIM.walk); who(crewM ? 'You' : 'Crew at the trolley', sit ? null : SIM.you); who('Crew in the galley', mateSit ? null : SIM.mateF); if (DUM.visible) who('Child dummy', S.kid === 'arms' ? SIM.kid : null); who('Trolley', TROL.visible && !pushing ? SIM.trol : null); NOW.hits = crewM && R.tb === null ? [] : H; NOW.belt = SIM.p3.map((f, i) => ({ how: b3[i], f }));
  return n;
}
function runDeck(t, n) {
  const on = S.view === 'deck'; PIL.forEach((p, i) => { p.visible = on; if (!on) return; const u = p.userData, k = i ? 1 : -1, w = clamp(Math.abs(n - 1), 0, 1.2); u.state({ brain: 1, beat: 1 + 0.4 * w, shut: Math.sin(S.wall * 0.9 + i) > 0.992, op: 1 }); u.up.rotation.z = -0.05 * w * Math.sign(n - 1); u.hd.rotation.set(0, i ? 0.1 : -0.1, 0.12 * (n - 1) * -1); u.up.updateMatrix(); const loc = q => q.clone().sub(p.position), sw = i === 1 && S.t < 3.6 ? smooth(S.t, 0.6, 1.4) * (1 - smooth(S.t, 2.6, 3.4)) : 0, lap = s => V(0.3, 0.15, s * 0.09), out = loc(STK[i]), inn = i ? lap(-1).lerp(loc(SWP), sw) : loc(LEV()); GM.pose(p, { hands: i ? [inn, lap(1)] : [out, inn], out: 0.35 }); });
}

/* ---------- Bild zur Luft: Linien stehen still, die Kabine fällt ---------- */
const AIRL = group(scene); { const m = new T.MeshBasicMaterial({ color: lin('#1d6fe0'), transparent: true, opacity: 0.55, depthTest: false }), m0 = new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.95, depthTest: false }); for (let i = -5; i <= 1; i++) { const q = mesh(new T.BoxGeometry(6.4, i === 0 ? 0.03 : 0.02, 0.01), i === 0 ? m0 : m, AIRL, P(33.6, FLY + i, -0.75).toArray()); q.renderOrder = 28; } AIRL.visible = false; }

/* ---------- Zahlen: eine Scheibe je verletztes Besatzungsmitglied (84 mit bekanntem Ort) ---------- */
const NUM = group(scene), STACK = [[36.3, TC.STAT.gal[0], '#e0364b'], [31.2, TC.STAT.aft[0] - TC.STAT.gal[0], '#f2a516'], [17, TC.STAT.aft[1] - TC.STAT.aft[0], '#1d6fe0']].map(([X, n, c]) => { const g = group(NUM); for (let i = 0; i < n; i++) { const m = cyl(0.42, 0.42, 0.085, c, g, P(X, FLY + 0.06 + i * 0.11, -0.95).toArray(), null, { roughness: 0.45 }); m.castShadow = false; } return { X, n, g, top: P(X, FLY + 0.1 + n * 0.11, -0.95) }; });

function runAll() {
  U.uT.value = S.wall % 4000; VU.uClO.value.set(S.wall * 60, 0); NUM.visible = inN(); const t = evT(), o = PO(); let n = 1, y = 0, pit = 0;
  if (inN()) { for (const p of [YOU, MATE, WALK, TROL, POT, LAPT, DUM, LOOP, DROPS, ...CUPS, ...P3.map(q => q.p), ...BELT3.map(q => q.g), BELTY.g, ...PIL]) p.visible = false; PAX.show({ prof: 'calm' }, 0, 100, true, true); NOW = { n: 1, hits: [], share: 100 }; }
  else { NOW.hits = []; n = runCabin(); runDeck(t, n); if (inC() && R.tb === null) n = 1; const i = clamp(t * 30, 0, BOB.length - 2), b = lerp(BOB[Math.floor(i)], BOB[Math.floor(i) + 1], i % 1); if (S.view === 'out') { y = clamp(b, -14, 14) * 0.8; pit = clamp(-(n - 1) * 0.05, -0.09, 0.09); } else if (S.frame === 'air') y = t > 0 ? DROP(t) : 0; else y = clamp(n - 1, -1.5, 1.5) * 0.012; }
  NOW.n = n; NOW.t = t; ACF.position.y = AY0 + y; ACF.rotation.z = pit; AIRL.visible = S.frame === 'air' && inR();
  const c = inN() ? P(22, 4, 0) : S.view === 'deck' ? P(2.6, 4.3, 0) : S.view === 'out' ? P(20, 3, 0) : P(33, 4.2, 0.5), w = inN() || S.view === 'out' ? 24 : 5, sc = keyL.shadow.camera; if (sc.right !== w) { sc.left = sc.bottom = -w; sc.right = sc.top = w; sc.updateProjectionMatrix(); } keyL.position.copy(c).add(V(-6, 14, -16)); keyL.target.position.copy(c);
}
const AY0 = ACF.position.y;
function lightMode() { const n = S.night ? 1 : 0; U.uNight.value = n; hemiL.intensity = n ? 0.3 : 0.62; keyL.intensity = n ? 0.35 : 1.05; keyL.color.set(n ? 0xaac2ff : 0xfff1dc); if (PIPE) PIPE.CU.uExp.value = n ? 1.05 : 0.95; VU.uCl.value.set(-2600, -1300, 0.6, 1); makeEnv(); }
