// Ablauf: aus dem Zustand wird die Beladung, daraus Fluggäste, Frachträume, Treibstoff, Trimmung, Schwerpunkt, Tafel, Startlauf und Licht.
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -450, -260, -180, -120, -90, -60, -40, -20, 0, 20, 40, 60, 90, 130, 260, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.z, e[n - Math.floor(k / (n + 1))] - LAND.position.x); g.computeBoundingSphere(); o.geometry = g; });
let shadowT = 0;
const isRun = () => S.mode === 'case' && !!S.run, RUNO = () => LS.runOf(S.c, S.real), CS = () => LS.CASES[S.c];
const TMAX = () => S.mode === 'flow' ? LS.FL.T : isRun() ? RUNO().T : 0;
// Alles Berechnete zum Zustand: o wirklich, a gedruckt (oder null), s Sitze, r Änderungen
let CUR = null, curK = '';
function model() {
  const m = S.mode, k = [m, S.pre, S.ed, JSON.stringify(S.ops), S.c, S.real, m === 'flow' ? S.t.toFixed(2) : 0, JSON.stringify(S.base)].join('|'); if (k === curK) return CUR; curK = k;
  if (m === 'flow') { const f = LS.flowL(S.t), o = LS.solve(f.L), a = S.t >= FLT.print ? LS.solve(LS.PRE.typ) : null; return CUR = { o, a, L: f.L, s: f.s, s0: a ? LS.seatsOf(LS.PRE.typ) : null, r: S.t >= FLT.ent ? LS.lmc(LS.PRE.typ, LS.FLMC) : null }; }
  if (m === 'case') { const c = CS(), L = S.real ? c.real : c.sheet; return CUR = { o: LS.solve(L), a: LS.solve(c.sheet), L, s: S.real && c.seats || LS.seatsOf(L), s0: LS.seatsOf(c.sheet), r: null }; }
  const r = LS.lmc(S.base, S.ops); return CUR = { o: r.b, a: r.a, L: r.L, s: LS.seatsOf(r.L), s0: LS.seatsOf(S.base), r };
}
function paxLook(c) {
  const m = S.mode; let col = n => ZC[LS.SEATL[n].z], g = null, k = m + JSON.stringify(c.s).length;
  if (m === 'flow') { k = 'f' + Object.keys(c.s).length + (S.t >= FLT.miss); if (S.t >= FLT.miss) { g = {}; LS.BRD.gone.forEach(n => { g[n] = '#ff3b52'; }); } }
  if (m === 'lmc') { g = {}; for (const n in c.s0) if (!c.s[n]) g[n] = '#ff3b52'; col = n => c.s0[n] ? '#9aa8ba' : '#ff2f86'; k = 'l' + S.pre + S.ed + JSON.stringify(S.ops); }
  if (m === 'case') { k = 'c' + S.c + S.real; if (S.real) { if (S.c === 'miss') col = n => c.s0[n] === 'c' ? '#ff2f86' : '#9aa8ba'; else if (S.c !== 'hold') { g = {}; for (const n in c.s0) if (!c.s[n]) g[n] = '#8fc0ff'; col = n => c.s0[n] ? '#9aa8ba' : '#ff2f86'; } } }
  if (m === 'sheet') k = 's' + S.pre + S.ed + JSON.stringify(S.ops) + JSON.stringify(S.base); drawPax(c.s, col, g, k);
}
const bigRows = o => [['Take-off CG', f1(o.tow.p) + ' %', o.tow.st === 'ok' ? null : C.red], ['Trim', f1(o.trim) + ' UP'], ['Underload', fmt(o.under) + ' kg', o.under < 0 ? C.red : null], ['Limited by', { ZFW: 'zero fuel wt', TOW: 'take-off wt', LAW: 'landing wt' }[o.by]]];
let SHL = [];
// Übung: gesuchte Zahlen als Fragezeichen, die Höchstmassen nach MAX bleiben, der Buchstabe L verschwindet
const HIDK = ['zfw', 'tow', 'law', 'ttl', 'und', 'mac', 'idx', 'trim'], hideNum = t => { const [a, b] = t.split('MAX'); return a.replace(/\d/g, '?') + (b ? 'MAX' + b.replace(/ +L$/, '') : ''); };
function board(c) {
  const m = S.mode; let ls, q; if (m === 'flow') { const t = S.t, pr = t >= FLT.print, est = pr ? {} : { pax: t < FLT.close, cpt: t < FLT.fwd[0] }; ls = LS.lines(pr ? c.a : c.o, { est, fin: pr, sign: t >= FLT.sign, lmc: c.r }); q = { hl: S.hl, title: pr ? 'Balance' : 'Balance, still loading', pts: pr && c.r ? envPts(c.a, C.grey, 1, true).concat(envPts(c.r.b, C.blue, 2, false, true)) : envPts(c.o, C.blue, 1, false, true) }; if (c.r) Object.assign(q, { rows: c.r.rows, v: c.r.v, foot: 'Corrected TOW ' + kg(c.r.b.tow.m), foot2: 'Within the LMC limits' }); else q.big = pr ? bigRows(c.a) : [['On board', c.o.pax + ' passengers'], ['In the holds', kg(c.o.hold)], ['Fuel', kg(c.o.tof)], ['ZFW so far', kg(c.o.zfw.m)]]; }
  else if (m === 'case') { const a = c.a, b = LS.solve(CS().real); ls = LS.lines(a, { fin: 1, sign: 1 }); q = { hl: S.hl, title: 'Sheet and reality', pts: envPts(a, C.grey, 1, true).concat(envPts(b, C.mag, 2, false, true)), cmp: [['Take-off weight', fmt(a.tow.m), fmt(b.tow.m), a.tow.m !== b.tow.m], ['CG', f1(a.tow.p) + ' %', f1(b.tow.p) + ' %', Math.abs(a.tow.p - b.tow.p) > 0.3], ['Trim', f1(a.trim), f1(b.trim), Math.abs(a.trim - b.trim) > 0.25], ['Zones A / B', a.L.ad[0] + a.L.ch[0] + ' / ' + (a.L.ad[1] + a.L.ch[1]), b.L.ad[0] + b.L.ch[0] + ' / ' + (b.L.ad[1] + b.L.ch[1]), String(a.L.ad.map((n, i) => n + a.L.ch[i])) !== String(b.L.ad.map((n, i) => n + b.L.ch[i]))], ['Holds 1 / 4', fmt(a.h1) + ' / ' + fmt(a.h4), fmt(b.h1) + ' / ' + fmt(b.h4), a.h1 !== b.h1]] }; }
  else { const r = c.r, ch = r.ops.length > 0; ls = LS.lines(r.a, { ed: S.ed, fin: 1, d: S.err, lmc: ch && r.v === 'lmc' && !S.quizOpen ? r : null }); q = { hl: S.hl, title: 'Balance', pts: ch ? envPts(r.a, C.grey, 1, true).concat(envPts(r.b, C.blue, 2, false, true)) : envPts(r.a, C.blue, 1, false, true) }; if (m === 'lmc') Object.assign(q, { rows: r.rows, v: S.quizOpen ? null : r.v, foot: S.quizOpen ? '?' : LS.VERD[r.v][0], foot2: S.quizOpen ? '' : r.v === 'lmc' ? 'Corrected TOW ' + kg(r.b.tow.m) : r.v === 'no' ? LS.why(r.b) : r.v === 'new' ? r.over[0] : 'Sheet and aircraft agree' }); else q.big = S.quizOpen ? [['Take-off CG', '?'], ['Trim', '?'], ['Underload', '?']] : bigRows(r.a); if (S.quizOpen) { q.pts = []; const hide = S.quizOpen === 'all'; if (hide) ls = ls.map(x => HIDK.includes(x.k) ? { k: x.k, t: hideNum(x.t) } : x); } }
  SHL = ls; drawBoard(ls, q, JSON.stringify([ls, q]));
}
/* ---------- Startlauf ---------- */
function runRoll(now) {
  const r = RUNO(), p = LS.runAt(r, S.t); poseAC(RWX, RWZ + p.x, -Math.PI / 2, p.th * DEG, p.h); E.pose({ conf: 2, gear: 1, pitch: clamp(p.e, -1, 1), ths: r.u * 2, spoiler: p.ab ? 1 : 0 });
  // Funken, solange das Heck am Boden schleift
  const on = p.th > 9.55 && p.h < 0.05 && p.v > 8; SPK.visible = on; if (on) { const a = P(34.3, 0.05, 0).applyMatrix4(ACF.matrixWorld), m = new T.Matrix4(); SPD.forEach(([u, y, z, s], i) => { const f = (u + now * 1.9 * s) % 1; m.makeRotationY(Math.PI / 2 + y * 0.5); m.setPosition(a.x + y * 5 * f, 0.08 + z * 2.6 * f * (1 - f), a.z - f * 11 * s); SPK.setMatrixAt(i, m); }); SPK.instanceMatrix.needsUpdate = true; }
}
let fanU = 0;
function runAll(t, dt) {
  const now = performance.now() / 1000, c = model(), roll = isRun(), m = S.mode, fl = m === 'flow'; U.uT.value = now % 1000; VU.uClO.value.set(now * 6, now * 2);
  fuelS = c.L.tof > 1 ? R.fuelAt(c.L.tof).s + 0.05 : -1; FUEL.tanks.forEach(q => { q.visible = c.L.tof > 1; }); FUEL.full.emissiveIntensity = S.hl === 'tof' || S.hl === 'trip' ? 1.1 + 0.6 * Math.sin(now * 4) : 0.25;
  TAF.visible = !roll && (S.view === 'all' || S.view === 'board'); STANDG.forEach(g => { g.visible = !roll; }); if (S.view === 'cap') BRG.visible = false; SPK.visible = false;
  if (roll) runRoll(now); else { poseAC(MLG.x, 0, 0, 0, 0); E.pose({ conf: 0, pitch: 0, spoiler: 0, ths: (c.a || c.o).trim * 2 }); }
  const dk = fl ? smooth(t, 6, 11) * (1 - smooth(t, FLT.sign + 1, FLT.T)) : 0; if (!roll) { BRG.set(dk); const f = fl ? smooth(t, 3, 7) * (1 - smooth(t, FLT.fwd[1], FLT.fwd[1] + 3)) : 0, a = fl ? Math.max(smooth(t, 10, 15) * (1 - smooth(t, FLT.aft[1], FLT.aft[1] + 3)), smooth(t, FLT.miss, FLT.off[0]) * (1 - smooth(t, FLT.off[1], FLT.off[1] + 2))) : 0; holdDoor(0, f); holdDoor(1, a); placeBags(LOADER, t * 0.12, fl && t > FLT.fwd[0] && t < FLT.fwd[1], true); placeBags(LOADER2, t * 0.12, fl && (t > FLT.aft[0] && t < FLT.aft[1] || t > FLT.off[0] && t < FLT.off[1]), t < FLT.aft[1] + 1); LOADER.visible = TRAIN.visible = fl; LOADER2.visible = TRAIN2.visible = fl; } else { holdDoor(0, 0); holdDoor(1, 0); }
  placeHolds({ h1: c.o.h1, h2: c.o.h4 }, true); paxLook(c); board(c); lead(SHL); people(t, now);
  CGB.position.copy(P(c.o.tow.x, CGY, 0)); CGR.position.copy(CGB.position); CGR.rotation.z = now * 0.8; CGR.scale.setScalar(1 + 0.06 * Math.sin(now * 3)); const two = (m === 'lmc' && S.ops.length > 0 || m === 'case' && S.real || fl && c.r) && c.a; CG0.visible = !!two && Math.abs(c.a.tow.x - c.o.tow.x) > 0.012; if (two) CG0.position.copy(P(c.a.tow.x, CGY, 0)); CGR.visible = CGB.visible = !S.quizOpen; if (S.quizOpen) CG0.visible = false;
  const h = S.hl, pu = 0.16 + 0.1 * (0.5 + 0.5 * Math.sin(now * 4)), show = { cabin: ['pax', 'ttl', 'zfw', 'tow', 'law'].includes(h), h1: ['cpt', 'ttl', 'zfw', 'tow', 'law'].includes(h) || m === 'case' && S.c === 'hold' && S.real, h4: ['cpt', 'ttl', 'zfw', 'tow', 'law'].includes(h) || m === 'case' && S.c === 'hold' && S.real }; LS.ZN.forEach(z => { show['z' + z] = h === 'zone'; }); for (const k in GB) { GB[k].visible = !!show[k] && !(roll && m !== 'case'); GB[k].m.material.opacity = pu; }
  ZFL.forEach(z => { z.visible = m !== 'lmc' && m !== 'case'; }); if (dt && roll) { fanU += Math.min(0.17, dt * (4 + 14 * LS.runAt(RUNO(), t).T)); E.fans.forEach(f => f.set(fanU)); } focusSun();
}
/* ---------- Licht ---------- */
const focus = () => isRun() ? V(RWX, 0, ACF.position.z + 4) : V(2, 0, 0); let sunF = V(1e9, 0, 0);
function focusSun(force) { const f = focus(); if (!force && f.distanceTo(sunF) < (isRun() ? 1.5 : 5)) return; sunF.copy(f); const k = 46; keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(SUN, 140); const c = keyL.shadow.camera; if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k, far: 320 }); c.updateProjectionMatrix(); } keyL.target.updateMatrixWorld(); shadeP.position.set(f.z - LAND.position.z, 0.018, LAND.position.x - f.x); shadowT = 0; }
function lightMode() { const n = S.night ? 1 : 0; STU.value = 0; U.uNight.value = n; U.uGrey.value = 0; VU.uCl.value.set(1300, 2100, 0.42, 1); hemiL.intensity = n ? 0.75 : 0.85; keyL.intensity = n ? 0.55 : 2.3; keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); makeEnv(); WINL.emissiveIntensity = n ? 1.6 : 0; if (PIPE) PIPE.CU.uExp.value = n ? 1.7 : 0.92; TAF.face.material.color.setScalar(n ? 0.8 : 1.55); focusSun(true); }
