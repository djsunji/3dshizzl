// Setzt das Wetter aus dem Zustand S zusammen (Rechenkern IF) und gibt es an Nebelvolumen, Himmel, Lichter und Gelände weiter; dazu der Ablauf eines Starts.
const KT = { ice: -42, dust: -28, frz: -7, mist: 2 }, VISK = { dust: 6000, frz: 300, mist: 2500 }, QZ = { i: -1, opts: [], pick: '', n: 0, ok: 0, last: -1 };
const W = { k: 'ice', t: -42, ext: 0, extT: 0, vis: 1e4, visT: 1e4, H: 12, iwc: 0, dd: 0 };       // ext: Auslöschung am Flugplatz, extT: in der Stadt
function wetter() {
  const c = S.mode === 'identify' && QZ.i >= 0 ? IF.CASES[QZ.i] : null, k = W.k = c ? c.k : S.mode === 'takeoff' || S.mode === 'lab' ? 'ice' : S.k, t = W.t = c ? c.t : S.t, wd = W.wind = c ? c.wind : S.wind; W.dd = 0; W.iwc = 0;
  if (k === 'ice') {
    const o = { t, wind: wd, inv: S.inv, src: S.src }, a = IF.fog(Object.assign({ k: 1 / 3 }, o)), b = IF.fog(o); W.H = Math.min(a.H, 60); W.iwc = a.iwc; W.ext = a.ext; W.extT = b.ext;
    if (S.mode === 'takeoff') { W.iwc = S.base; W.ext = W.extT = IF.extOf(S.base, IF.R_IF); W.H = 14; } if (S.mode === 'lab') { W.ext *= 0.12; W.extT *= 0.5; } if (c) { W.ext = IF.extVis(c.vis); W.extT = W.ext * 2; W.H = 16; }
  } else { const v = c ? c.vis : VISK[k]; W.ext = W.extT = IF.extVis(v); W.H = k === 'frz' ? 90 : k === 'mist' ? 160 : 320; if (k === 'dust') { W.dd = W.ext; W.ext = W.extT = 0; } W.vis = W.visT = v; return W; }
  W.vis = Math.min(1e4, IF.visOf(Math.max(W.ext, W.dd) + 1.2e-4)); W.visT = Math.min(1e4, IF.visOf(Math.max(W.extT, W.dd) + 1.2e-4)); return W;
}
const SUN_EL = 6, _amb = V(0.62, 0.65, 0.70);
function setSky() {
  wetter(); const n = S.night && S.mode !== 'lab', grau = W.k === 'frz' ? 1 : W.k === 'mist' ? 0.45 : 0, e = SUN_EL * DEG; SUN.set(0.12 * Math.cos(e), Math.sin(e), Math.cos(e)).normalize(); setDay(n ? 0 : 1, n ? 0 : 0.55 * (1 - grau)); keyL.position.copy(SUN).multiplyScalar(1000);
  if (grau && !n) { const g = _cb.set('#b4bcc7'); skyU.uTop.value.lerp(g, grau * 0.92); skyU.uHor.value.lerp(g, grau * 0.92); skyU.uHazeC.value.lerp(g, grau); DAY.k = -1; } if (n) keyL.intensity = 0.04;
  skyU.uWarm.value = n ? 0 : (1 - grau) * 0.92; skyU.uAur.value = n ? 1 : 0; if (!n && !grau) skyU.uTop.value.set('#4a7dc0'); SCH.an = n || W.k === 'frz' ? 0 : 0.94 * (1 - 0.5 * grau); for (const m of TAG) m.emissiveIntensity = n ? 0.12 : 1; for (const m of NACHT) m.emissiveIntensity = n ? m.userData.k || 1 : grau * 0.4 + 0.08;
  NU.uNight.value = terrU.uNight.value = n ? 1 : 0; NU.uLow.value = 0.6 * (1 - grau); terrU.uVis.value = W.k === 'mist' ? 26000 : 75000; if (n) terrU.uAmb.value.set(0.15, 0.20, 0.31); else terrU.uAmb.value.set(0.40, 0.475, 0.66).lerp(_amb, grau); terrU.uKey.value.set(1.0, 0.76, 0.50).multiplyScalar(n ? 0.02 : 1 - grau);
  NU.uF.value.set(W.ext, W.H, W.extT, W.k === 'ice' ? 0.75 : 0.35); NU.uCol.value.set(1, 1, 1).multiplyScalar(W.k === 'mist' ? 0.66 : W.k === 'frz' ? 0.84 : 1); NU.uDd.value.set(W.dd, 320, 1);
  const w = W.wind * 0.514; NU.uWi.value.set(0.94, 0.34, Math.max(0.55, w)); const kalt = smooth(-W.t, 5, 30), heat = S.src.includes('heat') || W.k !== 'ice' ? 1 : 0.12, mix_ = S.mode === 'lab' && S.lab === 'mix';
  if (mix_) { const m = IF.mixing(S.t).ex, k = clamp(m / 40, 0, 1); NU.uPl.value.set(k * 0.42, 9, 0); NU.uWi.value.set(-RU[0], -RU[1], 2.2); RAMP.forEach((p, i) => NU.uSt.value[i].set(p.x, p.y, p.z, i < 3 && k > 0.02 ? 1 : 0)); } else { NU.uPl.value.set(0.55 * lerp(0.25, 1, kalt) * heat, S.inv ? 75 + 6 * w : 260, 0); STACKS.forEach((p, i) => NU.uSt.value[i].set(p.x, p.y, p.z, 1)); }
  NU.uHs.value = W.k === 'ice' && S.inv && S.mode === 'field' ? heat * kalt * (1 - smooth(W.wind, 4, 9)) : 0; const T_ = S.mode === 'takeoff'; NU.uWk.value.set(S.st, IF.TO.ff * IF.EI * 1000 * IF.pIce(S.t) * IF.extOf(1, IF.R_IF), S.wind, T_ ? 1 : 0);
  const dst = W.dd > 0; if (dst) { setCrystals(SUN_EL, 2, 0, 0.12); OPT.uW.value.set(0, 1, 0.22, 0.09); } else OPT.uW.value.set(0, 0, 0, 0); FLIT.visible = dst; FLIT.material.uniforms.uK.value = dst ? clamp(6000 / W.vis, 0.5, 1) : 0; FLIT.material.uniforms.uW.value.set(0.94 * w, 0, 0.34 * w); const pl = dst && n; PILLAR.m.visible = pl; PILLAR.m.material.uniforms.uA.value = pl ? 1.9 : 0; PILLAR.pts.visible = n;
}

/* ---------- Start: Lage der beiden A321neo zur Zeit S.st ---------- */
const HOLD = [-RL / 2 + 14, 96], TOFF = { R: [[], [], []], ready: 0, now: [0, 0, 0], key: '' };
const RAMP = [0, 0, 0, 0].map(() => V(0, 0, 0)), RP = [150, 400];      // Stand vor dem Terminal
function rechneStart() { const k = [S.t, S.wind, S.base, S.min].join(); if (k !== TOFF.key) { TOFF.key = k; const o = { t: S.t, wind: S.wind, base: S.base }; TOFF.R = IF.series(o, 1200, 10); TOFF.ready = IF.ready(o, S.min); TOFF.o = o; } TOFF.now = IF.SPOT.map(p => IF.rvrAt(TOFF.o, p[1], S.st)); }
const setP = (g, s, y, q, head, pitch) => { const p = rel(s, q); g.position.set(p[0], GND + 0.6 + y, p[1]); g.rotation.set(0, yaw + head, pitch || 0, 'YXZ'); };
function parken() { const an = S.mode === 'field' || S.mode === 'identify' || S.mode === 'takeoff'; if (an && !PLN.g && !['over', 'town'].includes(S.view)) { if (window.ICEFOG_STOP) plane(); else if (!parken.t) parken.t = setTimeout(() => { plane(); uiDirty = true; platziere(); }, 120); } if (PLN.park) PLN.park.visible = an; }
function platziere() {
  parken();   const mix_ = S.mode === 'lab' && S.lab === 'mix', on = S.mode === 'takeoff'; if (!on && !mix_) { if (PLN.g) PLN.g.visible = PLN.two.visible = false; return; } const P = plane(); if (mix_) { setP(P.g, RP[0], 0, RP[1], 0); P.g.visible = true; P.two.visible = false; P.g.updateMatrixWorld(); [[-1, 1.9, -5.8], [-1, 1.9, 5.8], [-P.len / 2 - 0.4, 5.6, 0]].forEach((v, i) => RAMP[i].set(...v).applyMatrix4(P.g.matrixWorld)); return; }
  const x = IF.posAt(S.st), v = S.st > IF.TO.at + IF.TO.tRoll ? S.st - IF.TO.at - IF.TO.tRoll : 0, y = v ? Math.max(0, 78 * v * 0.105 - 6 * (1 - Math.exp(-v / 2)) * 0.6) : 0, pit = 13 * DEG * smooth(S.st, IF.TO.at + IF.TO.tRoll - 3, IF.TO.at + IF.TO.tRoll + 3); setP(P.g, -RL / 2 + 45 + x, y, 0, 0, pit); P.g.visible = x < 14000;
  // Der Nächste wartet am Rollhalt und rollt dann auf die Schwelle
  const a = smooth(S.st, 125, 170), q = lerp(HOLD[1], 0, a), h = lerp(Math.PI / 2, 0, smooth(a, 0.55, 1)); setP(P.two, HOLD[0] + 22 * a, 0, q, h); P.two.visible = S.view !== 'eye';
}
