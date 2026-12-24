// SR-71A (beim Bauen ausgeschnitten): der Sternsensor hinter dem Cockpit sucht Sterne von selbst, auch am Tag.
const SR = SC.sr, SRX = 17, TRX = SRX - 10.15; { const h = new T.HemisphereLight(0xcfe2ff, 0x3a5a86, 0.75), l = new T.DirectionalLight(0xffffff, 1.5); l.position.set(6, 9, -8); SR.add(h, l); }
const srSky = mkSky(1200, 5.2, '#1c3f66'), srStars = mkStars(1100, 0.75, true); srSky.material.uniforms.uLim.value = 0.75; srStars.material.uniforms.uMin.value = -90; SR.add(srSky, srStars); let SR71 = null; const srG = new T.Group(); SR.add(srG);
const srSp = [0, 1, 2].map(() => { const s = mkGlow(5); SR.add(s); return s; }), trG = new T.Group();
function sr71() {
  if (SR71) return SR71; const B = window.makeSR71(T, { low: phone() }), seen = new Set(); SR71 = B; srG.add(B.ROOT);
  B.ROOT.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (seen.has(m)) continue; seen.add(m); if (m.isMeshStandardMaterial) { m.envMap = envTex(); m.needsUpdate = true; } m._o = m.opacity; m._t = m.transparent; m._d = m.depthWrite; } }); B.hm = [...new Set(B.haut.children.map(o => o.material))];
  [[6.0, '#ffcf8a'], [7.44, '#8fbcf2']].forEach(([d, c]) => B.root.add(GM.sitz({ helm: 'druck', at: [SRX - d + 0.12, 2.4, 0], k: 0.95, lean: -0.2, tint: c })));
  // Sensor: Fernrohr in Kardanringen unter dem runden Fenster, darunter die Trägheitsplattform
  B.root.add(trG); const y0 = B.topAt(10.15, 0); trG.position.set(TRX, y0, 0); const A = (g, m, x, y, z, to) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); (to || trG).add(o); return o; };
  A(new T.TorusGeometry(0.17, 0.018, 12, 48).rotateX(PI / 2), mAl, 0, 0.012, 0); const w = A(new T.CylinderGeometry(0.165, 0.165, 0.012, 44), mGl, 0, 0.012, 0); w.renderOrder = 6; A(new T.CylinderGeometry(0.26, 0.26, 0.34, 48), mm('#c9762b'), 0, -0.72, 0); A(new T.CylinderGeometry(0.27, 0.27, 0.03, 48), mAl, 0, -0.55, 0); A(new T.BoxGeometry(0.62, 0.12, 0.6), mBlk, 0, -0.95, 0);
  const o1 = B.g1 = new T.Group(); o1.position.y = -0.33; trG.add(o1); o1.add(new T.Mesh(new T.TorusGeometry(0.19, 0.016, 12, 48), mAl)); for (const s of [-1, 1]) A(new T.CylinderGeometry(0.016, 0.016, 0.2, 14), mAl, s * 0.19, -0.1, 0, o1);
  const t = B.tel = new T.Group(); o1.add(t); t.add(new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.27, 32), mm('#e3e8ee'))); A(new T.CylinderGeometry(0.066, 0.066, 0.006, 32), mGl, 0, 0.138, 0, t); A(new T.CylinderGeometry(0.05, 0.06, 0.08, 28), mBlk, 0, -0.17, 0, t); B.tip = V(TRX, y0 - 0.33, 0); return B;
}
const srQ = new T.Matrix4(); let srI = 0;
function updSr(now) {
  const B = sr71(), tk = S.view === 'tracker'; srG.position.set(-0.6, 0, 0); srQ.makeRotationY((250 - 90) * DEG).multiply(skyMatrix(cur.ll, cur.gst)); srStars.matrixAutoUpdate = false; srStars.matrix.copy(srQ); srStars.matrixWorldNeedsUpdate = true; srSky.position.copy(camera.position); srStars.material.uniforms.uD.value = Math.min(2, devicePixelRatio || 1) * 0.9;
  if (B.tkOn !== tk) { B.tkOn = tk; B.hm.forEach(m => { m.transparent = tk || m._t; m.opacity = tk ? Math.min(m._o, 0.3) : m._o; m.depthWrite = tk ? false : m._d; m.needsUpdate = true; }); }
  const D = SETS.set.map(n => { const v = stV(n, 1).applyMatrix4(srQ); return v.normalize(); }), i = Math.floor(now / 3500) % 3, u = clamp((now % 3500) / 900, 0, 1), a = D[(i + 2) % 3], b = D[i], d = a.clone().lerp(b, u * u * (3 - 2 * u)).normalize(); srI = i;
  B.tel.quaternion.setFromUnitVectors(V(0, 1, 0), d); B.g1.rotation.y = 0; const p = B.tip.clone().add(srG.position), far = tk ? 1.15 : 13; srSp.forEach((s, j) => { s.position.copy(p).addScaledVector(D[j], far); s.scale.setScalar((tk ? 0.16 : 3) * (j === i ? 1.25 : 0.8)); });
  dyn('rB', SR, 'b' + i + tk + S.t, () => D.map((q, j) => ({ p: [p.clone().addScaledVector(q, 0.12), p.clone().addScaledVector(q, far)], c: j === i ? '#ffffff' : STC[j], w: j === i ? 4 : 2, dash: j === i ? 0 : far / 40 })), { over: tk });
}
[0, 1, 2].forEach(j => mkLabel(SETS.set[j], 'tag', () => srSp[j].position, { sc: 'sr', pr: 1 + j, c: STC[j] })); mkLabel('Star tracker<small>behind the cockpit</small>', 'note', () => V(TRX - 0.6, 3.1, 0), { sc: 'sr', pr: 0, c: COL.star, show: () => S.view === 'sr' });
mkLabel('Telescope<small>turns to one star after the other</small>', 'note', () => V(TRX - 0.6 + 0.1, 2.72, 0), { sc: 'sr', pr: 0, c: COL.star, show: () => S.view === 'tracker' }); mkLabel('Inertial platform', 'note', () => V(TRX - 0.6 + 0.26, 2.3, 0), { sc: 'sr', pr: 1, c: '#ff9d3c', show: () => S.view === 'tracker' }); mkLabel('Round window', 'note', () => V(TRX - 0.6 - 0.17, 3.1, 0), { sc: 'sr', pr: 2, c: '#bfe4ff', show: () => S.view === 'tracker' });
