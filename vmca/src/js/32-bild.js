// Zeichen im Bild, am Flugzeug befestigt: Schub (grün), Widerstand des toten Triebwerks (rot), Kraft am Seitenleitwerk (blau), Anteil des Gewichts
// aus der Querlage (violett); dazu die zwei Giermomente als Bogen über dem Flugzeug (orange Triebwerke, blau Leitwerk), der Schiebewinkel zwischen
// Nase und Bahn, die Anströmung, der alte Kurs und auf der Piste die Grenze von 30 ft.
const KC = { thr: '#1fbf5b', drag: '#f0413c', rud: '#2f8bff', wgt: '#a06bff', eng: '#ff9320', path: '#ff4fa3', wind: '#7fe3ff' };
// Wolken höher als in warnsysteme/: die Flüge finden darunter statt
CU.list.forEach(c => { c.y += 1500; });
const AR = group(scene), mkA = c => { const a = {}; for (const k in GEO) { a[k] = arrow(c, GEO[k].r); a[k].visible = false; const m = a[k].userData.mat; m.toneMapped = false; m.color.set('#000000'); m.emissive.copy(lin(c)); m.emissiveIntensity = 1; AR.add(a[k]); } return a; };
const aThr = [mkA(KC.thr), mkA(KC.thr)], aDrag = mkA(KC.drag), aRud = mkA(KC.rud), aWgt = mkA(KC.wgt);
const bogM = c => new T.MeshBasicMaterial({ color: lin(c), side: T.DoubleSide, toneMapped: false, transparent: true, opacity: 0.96 });
const arcE = new T.Mesh(new T.BufferGeometry(), bogM(KC.eng)), arcR = new T.Mesh(new T.BufferGeometry(), bogM(KC.rud)); arcE.frustumCulled = arcR.frustumCulled = false; AR.add(arcE, arcR);
const lines = tubes(3), oldL = tubes(2.6), trail = tubes(3), lim30 = tubes(3), armL = tubes(3.2), wind = flowTubes(2.4, 1.1); scene.add(lines, oldL, trail, lim30, wind); AR.add(armL);
const fan = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: KC.path, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false })); fan.frustumCulled = false; scene.add(fan);
const TIP = {}; ['thr', 'drag', 'rud', 'wgt', 'eng', 'fin', 'slip', 'old', 'lim', 'nose', 'arm'].forEach(k => { TIP[k] = V(0, 0, 0); });
// Flacher Bogen mit Spitze um die Hochachse, von der Nase aus um den Winkel k (+ = nach rechts)
function bogen(m, R, w, y, k) {
  const s = Math.sign(k), a = Math.abs(k); m.visible = a > 0.05; if (!m.visible) return; const n = 28, hd = Math.min(a * 0.6, w * 3.2 / R), P = [], I = [], pt = (r, q) => P.push(Math.cos(q * s) * r, y, Math.sin(q * s) * r);
  for (let i = 0; i <= n; i++) { const q = (a - hd) * i / n; pt(R - w / 2, q); pt(R + w / 2, q); if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } } const o = P.length / 3; pt(R - w * 1.25, a - hd); pt(R + w * 1.25, a - hd); pt(R, a); I.push(o, o + 1, o + 2);
  m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.geometry.setIndex(I);
}
const _d = V(0, 0, 0), out = (tip, p) => tip.copy(p).applyQuaternion(ACP.quaternion).add(ACP.position), FWD = V(1, 0, 0), BWD = V(-1, 0, 0);
const slipOn = s => has('slip') || Math.abs(s.b) > 1.2 * DEG;
let windT = 0;
function drawForces(s, dt) {
  const seat = S.view === 'seat', g = geo(), jet = s.ac, ot = jet === 'a321' ? 'da42' : 'a321'; AR.visible = !seat; AR.position.copy(ACP.position); AR.quaternion.copy(ACP.quaternion); lines.visible = fan.visible = wind.visible = oldL.visible = !seat;
  [aThr[0], aThr[1], aDrag, aRud, aWgt].forEach(a => { a[ot].visible = false; }); TIP.on = {}; const dead = s.dead[0] ? 0 : s.dead[1] ? 1 : -1, on = TIP.on, vf = V(...s.v).normalize();
  if (!seat) {
    // Kräfte
    [0, 1].forEach(i => { const L = clamp(s.thr[i] / g.T, 0, 1.15) * g.arr, a = aThr[i][jet], p = g.eng(i); if (L > g.arr * 0.03) { a.set(p, FWD, L); on.thr = true; if (i !== dead) out(TIP.thr, p.clone().add(V(L + g.arr * 0.08, 0, 0))); } else a.visible = false; });
    const D = dead < 0 ? 0 : s.dArea[dead] * s.q, Ld = clamp(D / g.T * (s.ac === 'a321' ? 9 : 2.6), 0, 1) * g.arr; if (Ld > g.arr * 0.04) { const p = g.back(dead); aDrag[jet].set(p, BWD, Ld); out(TIP.drag, p.clone().add(V(-Ld, 0, 0))); on.drag = true; } else aDrag[jet].visible = false;
    const Lr = clamp(Math.abs(s.Yf) / (g.T * (s.ac === 'a321' ? 0.36 : 0.42)), 0, 1.5) * g.arr * 0.8, rs = Math.sign(s.Yf) || 1; if (Lr > g.arr * 0.05) { _d.set(0, 0, rs); aRud[jet].set(g.fin, _d, Lr); out(TIP.rud, g.fin.clone().add(V(0, 0, rs * Lr))); on.rud = true; } else aRud[jet].visible = false;
    const wz = Math.sin(s.ph), Lw = has('wgt') ? clamp(Math.abs(wz) / 0.087, 0, 2.2) * g.arr * 0.6 : 0; if (Lw > g.arr * 0.12) { _d.set(0, 0, Math.sign(wz)); const p = V(0, g.up * 0.55, 0); aWgt[jet].set(p, _d, Lw); out(TIP.wgt, p.clone().add(V(0, 0, Math.sign(wz) * Lw))); on.wgt = true; } else aWgt[jet].visible = false;
    // Giermomente: gleicher Massstab, im Gleichgewicht sind beide Bögen gleich lang
    const Nf = s.q * s.A.S * s.A.b * cnOf(s.A, s.b, s.dr, s.cg, 0), nr = g.T * s.A.ye, k = 1.35, kE = clamp(s.Nt / nr, -1.3, 1.3) * k, kF = clamp(Nf / nr, -1.3, 1.3) * k, mo = has('mom'), w = g.R * 0.075;
    if (mo) { bogen(arcE, g.R, w, g.up, kE); bogen(arcR, g.R, w, g.up, kF); on.eng = arcE.visible && Math.abs(kE) > 0.2; on.fin = arcR.visible && Math.abs(kF) > 0.2; out(TIP.eng, V(Math.cos(kE) * g.R, g.up, Math.sin(kE) * g.R)); out(TIP.fin, V(Math.cos(kF) * g.R, g.up, Math.sin(kF) * g.R)); } else arcE.visible = arcR.visible = false;
    // Hebelarme: Mitte bis Schub und Mitte bis Leitwerk
    armL.visible = has('arm'); if (armL.visible) { const li = dead === 0 ? 1 : 0, y = g.up * 0.9, z = (li ? 1 : -1) * s.A.ye + s.A.pf, tk = 1.1 * g.u, cx = -s.cg * s.A.dl * (s.ac === 'a321' ? 4 : 2.5); tubeGeo([{ p: [V(g.eng(0).x, y, 0), V(g.eng(0).x, y, z)], c: KC.thr }, { p: [V(g.eng(0).x - tk, y, z), V(g.eng(0).x + tk, y, z)], c: KC.thr }, { p: [V(cx, y, 0), V(g.fin.x, y, 0)], c: KC.rud }, { p: [V(cx, y, -tk), V(cx, y, tk)], c: KC.rud }, { p: [V(g.fin.x, y, -tk), V(g.fin.x, y, tk)], c: KC.rud }], armL.geometry); out(TIP.arm, V((g.fin.x + cx) / 2, y, 0)); on.arm = true; }
    // Nase (weiss) gegen Bahn (rosa), Fächer dazwischen
    const nf = V(s.R[0], s.R[3], s.R[6]), c = ACP.position, r0 = g.nose + 1.5 * g.u, r1 = g.nose + 17 * g.u, sl = !s.ground && slipOn(s) && !(S.scn === 'cut' && S.mode === 'fly' && dead < 0), hd = V(nf.x, 0, nf.z).normalize(), pd = V(vf.x, 0, vf.z).normalize(), LL = [];
    if (sl) { const at = (d, r) => c.clone().addScaledVector(d, r); LL.push({ p: seg(at(hd, r0), at(hd, r1), 12), c: '#ffffff', a: 0.95, dash: 8 }, { p: seg(at(pd, r0), at(pd, r1 + 3 * g.u), 12), c: KC.path }); const F = [], u0 = at(hd, r1 * 0.97), u1 = at(pd, r1 * 0.97); F.push(c.x, c.y, c.z, u0.x, u0.y, u0.z, u1.x, u1.y, u1.z); fan.geometry.setAttribute('position', new T.Float32BufferAttribute(F, 3)); TIP.slip.copy(at(pd, r1 + 3.5 * g.u)); TIP.nose.copy(at(hd, r1)); on.slip = true; }
    lines.visible = fan.visible = sl; if (sl) tubeGeo(LL, lines.geometry);
    // Anströmung in Höhe der Flügel
    wind.visible = has('wind') && !s.ground; if (wind.visible) { windT += dt * S.slow * (S.play ? 1 : 0); wind.material.uniforms.uT.value = windT; const side = V(-pd.z, 0, pd.x), W_ = []; for (let i = -3; i <= 3; i++) { const o = c.clone().addScaledVector(side, i * g.span * 0.2 + g.span * 0.04).add(V(0, g.u * 0.4, 0)), a = o.clone().addScaledVector(pd, g.nose + 13 * g.u), b = o.clone().addScaledVector(pd, -g.tail - 4 * g.u); W_.push({ p: seg(a, b, 24), c: KC.wind, a: 0.75, a1: 0.25, dash: 5 }); } tubeGeo(W_, wind.geometry); }
    // Alter Kurs, wenn die Nase wegläuft
    const off = Math.abs(s.psi - (S.mode === 'bal' ? 0 : 0)) / DEG; oldL.visible = off > 6 && !s.ground; if (oldL.visible) { tubeGeo([{ p: seg(c.clone().add(V(-g.tail * 0.2, 0, 0)), c.clone().add(V(g.nose + 24 * g.u, 0, 0)), 16), c: '#ffd43b', a: 0.95, dash: 11 }], oldL.geometry); TIP.old.copy(c).add(V(g.nose + 24 * g.u, 0, 0)); on.old = true; }
  }
  // Spur und Grenze auf der Piste
  const H = s.hist || [], pts = []; if (!seat && S.mode === 'fly' && H.length > 3 && !s.ground) { for (let i = Math.max(0, H.length - 110); i < H.length; i += 2) { const p = H[i].p; pts.push(V(p[0] - s.pos[0], p[1] - s.pos[1], p[2] - s.pos[2])); } pts.push(V(0, 0, 0)); } trail.visible = pts.length > 3; if (trail.visible) tubeGeo([{ p: pts, c: KC.path, a: 0, a1: 0.7 }], trail.geometry);
  lim30.visible = S.mode === 'fly' && S.scn === 'gnd'; if (lim30.visible) { const y = 0.12 - WPOS.y, L = []; for (const q of [-9.14, 9.14]) L.push({ p: seg(V(-160, y, q - WPOS.z), V(260, y, q - WPOS.z), 40), c: '#ffd43b', a: 0.95 }); L.push({ p: seg(V(-160, y, -WPOS.z), V(0, y, -WPOS.z + 0), 20), c: '#ffffff', a: 0.0 }); tubeGeo(L, lim30.geometry); TIP.lim.set(30, y, 9.14 - WPOS.z); on.lim = !seat; }
}
