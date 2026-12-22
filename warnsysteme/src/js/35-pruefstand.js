// Prüfstand für die Stall-Warnung: links ein Flügelschnitt mit Fahne in der Vorderkante (Schalter und Horn, wie bei Leichtflugzeugen),
// rechts ein Steuerhorn mit Stick shaker und Stick pusher, gesteuert von einem Anstellwinkelgeber. Beide hören auf denselben Winkel S.al.
const BEN = group(scene); BEN.visible = false;
const BSW = 11, BSH = 11, BPU = 14.5;                 // Winkel (Grad): Schalter schliesst, Shaker läuft, Pusher drückt (Lehrwerte)
{ const fl = mesh(new T.CircleGeometry(60, 64), mStd('#8d9bab', { roughness: 0.95, metalness: 0, envMapIntensity: 0.5 }), BEN, [0, -1.6, 0], [-Math.PI / 2, 0, 0]); themeHooks.push(d => { fl.material.color.copy(lin(d ? '#1a2331' : '#8d9bab')); }); }
const plinth = (x, w, d) => { mesh(new T.BoxGeometry(w, 0.12, d), mStd('#93a0b0', { roughness: 0.75, envMapIntensity: 0.5 }), BEN, [x, -1.54, 0]); };
/* ---------- Flügelschnitt mit Fahne ---------- */
const FLAPB = (() => {
  const g = group(BEN, [-4.2, 0.25, 0]), rot = group(g), K = 0.72, D = 1.1; plinth(-4.2, 4.6, 2.2);
  const out = JK.outline(120), sh = new T.Shape(); out.forEach((p, i) => i ? sh.lineTo(p[0] * K, p[1] * K) : sh.moveTo(p[0] * K, p[1] * K));
  const geo = new T.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 1 }); geo.translate(0, 0, -D);
  const skin = mStd('#dfe5ec', { roughness: 0.35, metalness: 0.35 }), cut = mStd('#5a6a7e', { roughness: 0.6, metalness: 0.2 }); mesh(geo, [cut, skin], rot);
  mesh(new T.CylinderGeometry(0.05, 0.05, 1.5, 16), mStd('#8f989f', { metalness: 0.8 }), g, [-0.1, -1.0, -D / 2]);
  // Fahne am Ort, den der Staupunkt beim Warnwinkel erreicht
  const s0 = JK.stag(BSW * DEG), fl = group(rot, [s0[0] * K, s0[1] * K, 0.0]);
  const tab = mesh(new T.BoxGeometry(0.24, 0.03, 0.2), mStd('#ff8a1d', { roughness: 0.4 }), fl, [-0.12, 0, 0.02]), sw = mesh(new T.BoxGeometry(0.2, 0.13, 0.1), mStd('#20262e'), rot, [s0[0] * K + 0.2, s0[1] * K + 0.1, 0.03]);
  const stag = mesh(new T.SphereGeometry(0.035, 20, 14), new T.MeshBasicMaterial({ color: lin('#ff3b47'), toneMapped: false }), rot), flow = flowTubes(2.6, 1.5); rot.add(flow);
  // Horn mit Lampe
  const box = group(g, [0.95, -1.2, -0.1]); mesh(new T.BoxGeometry(0.55, 0.42, 0.3), mStd('#2a313b'), box); const horn = mesh(new T.CylinderGeometry(0.17, 0.06, 0.2, 28, 1, true), mStd('#c9ced4', { metalness: 0.9, roughness: 0.25, side: T.DoubleSide }), box, [0.02, 0, 0.22], [Math.PI / 2, 0, 0]);
  const lampM = new T.MeshBasicMaterial({ color: lin('#4a1212'), toneMapped: false }); mesh(new T.SphereGeometry(0.07, 20, 14), lampM, box, [0.02, 0.26, 0]);
  const wire = flowTubes(3.4, 2.4); g.add(wire); let k = '', wave = tubes(2.4); box.add(wave);
  return { g, P: { tab: V(0, 0, 0), stag: V(0, 0, 0), horn: V(0, 0, 0) }, set(al, t) {
    const on = al >= BSW, u = smooth(al, BSW - 0.35, BSW + 0.35); rot.rotation.z = -al * DEG; fl.rotation.z = lerp(0.55, -0.6, u);
    lampM.color.copy(lin(on ? '#ff3030' : '#4a1212')); wave.visible = on; wave.scale.setScalar(1 + (t * 2.2 % 1) * 0.35); horn.rotation.z = on ? Math.sin(t * 90) * 0.02 : 0;
    const q = al.toFixed(1); if (q !== k) { k = q; const a = al * DEG, sp = JK.stag(a); stag.position.set(sp[0] * K, sp[1] * K, 0.02);
      const L = []; for (let i = 0; i < 13; i++) { const p = JK.line(-1.9 + i * 0.3 , a, 230).map(p => V(p[0] * K, p[1] * K, 0.02)).filter(p => p.x > -2.7 && p.x < 2.5); if (p.length > 4) L.push({ p, c: '#2f86e8', a: 0.9, dash: 9 }); }
      flow.geometry = tubeGeo(L, flow.geometry);
      const c = new T.CatmullRomCurve3([V(s0[0] * K + 0.3, s0[1] * K + 0.05, 0.05).applyAxisAngle(V(0, 0, 1), -a), V(-0.75, -0.6, 0.1), V(0.1, -1.05, 0), V(0.7, -1.2, -0.05)]).getPoints(40); wire.geometry = tubeGeo([{ p: c, c: on ? '#ff3b47' : '#55606f', a: 1, dash: 7 }], wire.geometry); wire.material.uniforms.uSp.value = on ? 3 : 0; wire.material.uniforms.uB.value = on ? 0.45 : 0.9;
      wave.geometry = tubeGeo([0.2, 0.25, 0.3].map(r => ({ p: [...Array(25)].map((_, i) => V(0.02 + r * Math.cos(i / 24 * TAU), r * Math.sin(i / 24 * TAU), 0.4 + r * 0.4)), c: '#ff3b47', a: 0.7 })), wave.geometry); }
    rot.updateMatrixWorld(true); this.P.tab.set(-0.2, 0, 0.1).applyMatrix4(fl.matrixWorld); stag.getWorldPosition(this.P.stag); box.getWorldPosition(this.P.horn).add(V(0, 0.4, 0));
  }, tick(dt) { flow.material.uniforms.uT.value += dt; wire.material.uniforms.uT.value += dt; } };
})();
/* ---------- Steuerhorn mit Shaker und Pusher ---------- */
const SHK = (() => {
  const g = group(BEN, [4.2, -1.48, 0]); plinth(4.2, 5.2, 2.6);
  const met = mStd('#aab3bd', { metalness: 0.85, roughness: 0.3 }), blk = mStd('#23282f', { roughness: 0.6 });
  mesh(new T.BoxGeometry(0.8, 0.1, 0.8), blk, g, [0.9, 0.05, 0]); const piv = group(g, [0.9, 0.12, 0]);
  mesh(new T.CylinderGeometry(0.055, 0.075, 1.75, 24), met, piv, [0, 0.87, 0]); mesh(new T.SphereGeometry(0.11, 24, 16), blk, piv);
  // Steuerhorn: Nabe, zwei Griffe
  const hub = group(piv, [0, 1.8, 0]); mesh(new T.BoxGeometry(0.16, 0.26, 0.34), blk, hub);
  for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([V(0, -0.06, s * 0.14), V(0.02, -0.06, s * 0.36), V(0.03, 0.05, s * 0.45), V(0.03, 0.32, s * 0.43)]); mesh(new T.TubeGeometry(c, 40, 0.036, 14), blk, hub); mesh(new T.SphereGeometry(0.037, 14, 10), blk, hub, [0.03, 0.32, s * 0.43]); }
  // Shaker: Motor mit Unwucht, an der Säule verschraubt
  const mot = group(piv, [-0.02, 1.0, 0.19]); mesh(new T.CylinderGeometry(0.095, 0.095, 0.3, 28), mStd('#ff8a1d', { roughness: 0.4 }), mot); mesh(new T.BoxGeometry(0.1, 0.12, 0.16), met, mot, [0, 0, -0.1]);
  const ecc = group(mot, [0, 0.2, 0]); mesh(new T.CylinderGeometry(0.015, 0.015, 0.1, 10), met, ecc); const hs = new T.Shape(); hs.absarc(0, 0, 0.14, 0, Math.PI, false); hs.lineTo(-0.14, 0); const half = new T.ExtrudeGeometry(hs, { depth: 0.05, bevelEnabled: false }); half.rotateX(-Math.PI / 2); mesh(half, mStd('#c8282c', { metalness: 0.4 }), ecc);
  // Pusher: Kolben, der die Säule nach vorn drückt (vorn ist −x)
  const pu = group(g, [2.3, 0.75, 0]); mesh(new T.CylinderGeometry(0.12, 0.12, 0.7, 24), mStd('#2f5d9a', { metalness: 0.3 }), pu, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.2, 0.8, 0.2), blk, pu, [0.2, -0.42, 0]); const rod = mesh(new T.CylinderGeometry(0.045, 0.045, 1, 16), met, pu, [-0.6, 0, 0], [0, 0, Math.PI / 2]);
  // Anstellwinkelgeber auf einem Ständer, mit Rechner
  const vs = group(g, [-1.75, 1.75, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 1.7, 14), met, g, [-1.75, 0.88, -0.1]); const disc = mesh(new T.CylinderGeometry(0.17, 0.17, 0.05, 36), met, vs, [0, 0, -0.03], [Math.PI / 2, 0, 0]);
  const fin = group(vs), fs = new T.Shape(); fs.moveTo(-0.08, 0.04); fs.lineTo(0.42, 0.075); fs.lineTo(0.52, 0); fs.lineTo(0.42, -0.075); fs.lineTo(-0.08, -0.04); mesh(new T.ExtrudeGeometry(fs, { depth: 0.03, bevelEnabled: false }), mStd('#ff8a1d', { roughness: 0.4 }), fin);
  const pc = group(g, [-0.55, 0.3, 0]); mesh(new T.BoxGeometry(0.7, 0.5, 0.45), mStd('#c23a3a', { roughness: 0.45, metalness: 0.3 }), pc); const lm = new T.MeshBasicMaterial({ color: lin('#3a1010'), toneMapped: false }); mesh(new T.SphereGeometry(0.04, 14, 10), lm, pc, [0.22, 0.12, 0.24]);
  const w1 = flowTubes(3.6, 2), w2 = flowTubes(3.6, 3), w3 = flowTubes(3.6, 3), wind = flowTubes(2.6, 1.6); g.add(w1, w2, w3, wind);
  const cr = p => new T.CatmullRomCurve3(p).getPoints(36); w1.geometry = tubeGeo([{ p: cr([V(-1.75, 1.72, -0.08), V(-1.68, 0.9, 0.05), V(-1.3, 0.35, 0.1), V(-0.9, 0.3, 0)]), c: '#2f86e8', a: 1, dash: 7 }]);
  let k = '';
  const wr = (m, on, pts) => { m.geometry = tubeGeo([{ p: cr(pts), c: on ? '#ff3b47' : '#55606f', a: 1, dash: 7 }], m.geometry); m.material.uniforms.uSp.value = on ? 3 : 0; m.material.uniforms.uB.value = on ? 0.45 : 0.9; };
  let push = 0;
  return { g, P: { mot: V(0, 0, 0), vane: V(0, 0, 0), pc: V(0, 0, 0), pu: V(0, 0, 0) }, set(al, t, dt) {
    const on = al >= BSH, pn = al >= BPU; push += ((pn ? 1 : 0) - push) * (1 - Math.exp(-dt * 5)); fin.rotation.z = al * DEG;
    piv.rotation.z = -0.02 + push * 0.24 + (on ? Math.sin(t * 95) * 0.016 : 0); ecc.rotation.y = on ? t * 60 : 0; const L = 1.0 + push * 0.16; rod.scale.y = L; rod.position.x = -0.3 - L / 2; lm.color.copy(lin(on ? '#ff3030' : '#3a1010'));
    const q = al.toFixed(1) + on + pn; if (q !== k) { k = q; wr(w2, on, [V(-0.2, 0.3, 0.1), V(0.3, 0.45, 0.35), V(0.65, 0.95, 0.35), V(0.85, 1.08, 0.24)]); wr(w3, pn, [V(-0.2, 0.18, 0.1), V(0.7, 0.16, 0.75), V(1.7, 0.2, 0.6), V(2.35, 0.7, 0.1)]);
      const a = al * DEG, L_ = []; for (let i = -3; i <= 3; i++) { if (!i) continue; const o = i * 0.17; L_.push({ p: seg(V(-1.75 - 0.95 * Math.cos(a) - o * Math.sin(a), 1.75 - 0.95 * Math.sin(a) + o * Math.cos(a), 0), V(-1.75 + 0.75 * Math.cos(a) - o * Math.sin(a), 1.75 + 0.75 * Math.sin(a) + o * Math.cos(a), 0), 16), c: '#2f86e8', a: 0.8, dash: 4 }); } wind.geometry = tubeGeo(L_, wind.geometry); }
    g.updateMatrixWorld(true); mot.getWorldPosition(this.P.mot).add(V(-0.1, 0.05, 0.1)); vs.getWorldPosition(this.P.vane).add(V(0, 0.35, 0)); pc.getWorldPosition(this.P.pc).add(V(0, 0.3, 0)); pu.getWorldPosition(this.P.pu).add(V(0, 0.15, 0));
  }, tick(dt) { for (const m of [w1, w2, w3, wind]) m.material.uniforms.uT.value += dt; } };
})();
