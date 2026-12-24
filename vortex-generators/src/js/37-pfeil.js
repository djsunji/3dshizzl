// Pfeilflügel im Windkanal: Oberflächenströmung zur Spitze, Zaun, Sägezahn, Vortilon oder Bleche, Abriss an der Spitze, Nickmoment. Rechnung: PL mit den Regeln aus VG.
const SWP = group(TUN), SW = group(SWP), SD = group(SW), PB = { key: '', al: 0 };
const fixKey = () => S.fix === 'none' || S.fix === 'vg' ? S.fix : S.fix === 'fence' ? 'fence:' + S.fpos + ':' + S.fn : S.fix + ':' + S.fpos;
const secAt = t => cutC(PB.w.chains[0], clamp(t, 0, 0.999), clamp(t, 0, 0.999) + 0.001, PB.w.h)[0], swPt = sd => (t, x) => { const q = secAt(t); return V(-(q.le + x * q.c), (hC(x) + hT(x) * 0.12) * q.c, sd * q.s); };
PB.w = PL.wingT('swept', 'none').w;
const PSK = [1, -1].map(s => sepSkin(SW, swPt(s), { nu: 60, scale: 1 })), PTF = [1, -1].map(s => makeTufts(SW, 14, 6, 0.075, 0.0036)), PST = makeLines(SW, 56, LOW ? 50 : 80, 0.0060), PHX = makeLines(SW, 40, LOW ? 80 : 120, 0.0045), PVN = makeVanes(SW, 90, devM), PSM = makeStrands(SWP, 0.007), PWK = makeWake(SWP, LOW ? 60 : 110, 0.0075); PWK.U.uAmp.value = 0.13; PWK.U.uL.value = 3.0;
const MOM = group(SWP); MOM.up = arcArrow(1.15, 0.022, '#e0364b', -0.25, 0.75, MOM); MOM.position.set(-0.25, 0, 0);
function buildSw() {
  for (const c of SD.children.slice()) { SD.remove(c); c.geometry.dispose(); } const w = PB.w, M0 = w.chains[0], h = w.h, me = M0[M0.length - 1]; SWU.uW.value.set(M0[0].le, M0[0].c, me.le, me.c); SWU.uH.value.x = me.s; const cu = VG.cuts(fixKey());
  for (const sd of [1, -1]) { loftWing(M0, sd, 0, 1, 0, skinM, SD, 0.12);
    if (S.fix === 'fence') for (const c of cu) { const q = secAt(c), n = 24, sh = new T.Shape(), up = x => x > 0 ? hC(x) + hT(x) * 0.12 : 0; for (let i = 0; i <= n; i++) { const x = lerp(-0.05, 0.92, i / n), y = 0.105 * Math.pow(Math.sin(Math.PI * clamp((x + 0.05) / 0.97, 0, 1)), 0.45) + up(x); i ? sh.lineTo(-(q.le + x * q.c), y * q.c) : sh.moveTo(-(q.le + x * q.c), y * q.c); } for (let i = n; i >= 0; i--) { const x = lerp(-0.05, 0.92, i / n); sh.lineTo(-(q.le + x * q.c), (up(x) - 0.02) * q.c); } mesh(new T.ExtrudeGeometry(sh, { depth: 0.005, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 }), devM, SD, [0, 0, sd * q.s - 0.0045]).castShadow = true; }
    if (S.fix === 'vort') for (const c of cu) { const q = secAt(c), sh = vortShape(p => new T.Vector2(-(q.le + p[0] * q.c), p[1] * q.c)); mesh(new T.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 }), devM, SD, [0, 0, sd * q.s - 0.006]).castShadow = true; }
    if (S.fix === 'saw') { const C = cutC(M0, cu[0] + 0.012, 0.995, h).map(q => Object.assign({}, q, { le: q.le - 0.002, c: q.c * 1.004 })); loftWing(C, sd, 0, 0.055, 0, devM, SD, 0.128); } }
  const L = []; if (S.fix === 'vg') for (const sd of [1, -1]) for (let i = 0; i < 36; i++) { const t = lerp(0.45, 0.965, i / 35), pt = swPt(sd), f = frameAt(pt, t, 0.15); L.push({ p: pt(t, 0.15), n: f.n, t: V(-1, f.t.y, 0).normalize(), yaw: sd * 20 * DEG, l: 0.045, h: 0.018, w: 0.004 }); } PVN.set(L);
  [1, -1].forEach((s, i) => { PSK[i].build(swPt(s)); PTF[i].build(swPt(s), 0.14, 0.92); });
}
const swF = t => 1 - PL.sepAt(PB.st, t * PB.w.h);
// Wirbel vom Zusatzteil: beim Zaun und Sägezahn ab mittlerem Winkel, beim Vortilon erst bei grossem
const devV = () => S.fix === 'vort' ? VG.sm(PB.al, 9, 13) : VG.sm(PB.al, 3, 10);
function placeSwp(dt) {
  if (S.play) { playT += dt; S.sal = Math.round(lerp(4, 20, VG.sm(playT / PLAY, 0.04, 0.92)) * 4) / 4; if (playT > PLAY) { S.play = false; uiDirty = true; } }
  const q = dt ? 1 - Math.exp(-dt * 6) : 1; PB.al += (S.sal - PB.al) * q; if (Math.abs(S.sal - PB.al) < 0.03) PB.al = S.sal; SW.rotation.z = PB.al * DEG; const fk = fixKey();
  if (PB.fk !== fk) { PB.fk = fk; PB.w = PL.wingT('swept', fk).w; buildSw(); PB.key = ''; }
  const ar = Math.round(PB.al * 4) / 4, key = ar + fk; if (PB.key !== key) {
    PB.key = key; const st = PB.st = PL.stall('swept', ar, fk), w = PB.w, cu = VG.cuts(fk), sa = Math.sin(ar * DEG), ca = Math.cos(ar * DEG); PSK.forEach(m => m.set(swF));
    const kt = t => { let c0 = 0; for (const c of cu) if (t > c) c0 = c; return (c0 ? 0.35 + 0.5 * (t - c0) : 0.55 + 0.6 * t) * (S.fix === 'vg' && t > 0.45 ? 0.6 : 1) * (S.fix === 'vort' && c0 ? lerp(1.5, 1, devV()) : 1); };
    [1, -1].forEach((sd, i) => streaks(PST, i * 28, 28, { pt: swPt(sd), hs: w.h, c: t => secAt(t).c, cuts: S.fix === 'fence' ? cu : [], k: 1.5 * VG.sm(ar, 0.5, 13), kt, f: swF, off: 0.006 })); PST.done(0.55, 0.9, 0.012);
    let k = 0; const dv = devV(); if (S.fix === 'vg') { for (const sd of [1, -1]) for (let i = 0; i < 20; i++) { const t = lerp(0.46, 0.96, i / 19), f = swF(t), pt = swPt(sd); helix(PHX, k++, u => { const x = lerp(0.16, Math.max(0.3, Math.min(0.97, f)), u), t1 = Math.min(0.99, t + 0.03 * u), fr = frameAt(pt, t1, x); return { p: pt(t1, x).addScaledVector(fr.n, 0.016 + 0.012 * u), n: fr.n, s: fr.s }; }, u => 0.006 + 0.012 * u, 5, sd, i, i % 2 ? '#ffffff' : LINE.edge, 0.9); } }
    else if (cu.length) for (const c of cu) for (const sd of [1, -1]) for (let j = 0; j < 4; j++) { const pt = swPt(sd), side = S.fix === 'fence' ? 0.02 : 0.0; helix(PHX, k++, u => { const x = lerp(-0.05, 1.7, u), xx = clamp(x, 0.01, 0.985), t1 = Math.min(0.99, c + side + 0.05 * clamp(x, 0, 1)), fr = frameAt(pt, t1, xx), p = pt(t1, xx).addScaledVector(fr.n, 0.05 + 0.03 * u + (S.fix === 'fence' ? 0.03 : 0)); if (x > 0.985) { const d = (x - 0.985) * secAt(t1).c; p.x -= d * ca; p.y += d * sa * 0.75; } if (x < 0.01) p.x += (0.01 - x) * secAt(t1).c; return { p, n: fr.n, s: fr.s }; }, u => lerp(0.012, 0.05, Math.min(1, u * 1.6)) * (0.7 + 0.3 * (j % 2)), 4.5, sd, j / 4 * TAU, j % 2 ? '#ffffff' : LINE.edge, 0.95 * dv); }
    while (k < PHX.N) PHX.off(k++); PHX.done(0.5, 1.2, 0.03);
    const vis = 1 - 0.85 * VG.sm(st.sep, 0.02, 0.35), fl = flowOf(st.sol, st.sol.at(Math.min(st.CL, st.CLl)), { X: 6.5, k: 1.4, up: LOW ? 4 : 6, tip: LOW ? 5 : 7, th: 0.12, lead: 2.4, gap: 0.05, rt: 0.02, pitch: ar }); fl.L.forEach(p => { p.a *= vis; }); PSM.set(fl.L, 1.5, 0.9);
    const L = [], n = LOW ? 60 : 110; for (let i = 0; i < n; i++) { const t = ((i * 0.618034) % 1) * 0.99, sd = i % 2 ? 1 : -1, f = swF(t); if (f > 0.95) continue; const p = swPt(sd)(t, lerp(f, 0.98, (i * 0.381) % 1)); L.push([p.x * ca - p.y * sa, p.x * sa + p.y * ca + 0.02, p.z, 0.8 * VG.sm(1 - f, 0.03, 0.3)]); } PWK.set(L); shadows();
  }
  PTF.forEach((m, i) => { m.visible = !S.streak; if (m.visible) m.step(FL.t.value, swF, (t, x) => (i ? -1 : 1) * 0.6 * VG.sm(S.sal, 2, 14) * x); }); PST.visible = S.streak; PSM.visible = S.smoke; PHX.visible = true; MOM.visible = S.moment && PB.st.dcp > 0.03;
}
