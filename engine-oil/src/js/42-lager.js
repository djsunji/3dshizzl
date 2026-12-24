// Teil «brg»: ein Kugellager und ein Rollenlager, gross und an der Ecke aufgeschnitten. Lasten, Ölwege, Keramikkugeln, Dehnung der Welle, Trockenlauf.
const RP = 2.6, RB = 0.5;
const quarter = { a0: 0, len: Math.PI * 1.5, seg: 96 }, onX = (parent, g) => { g.rotation.z = -Math.PI / 2; parent.add(g); return g; };
const RACE = mStd('#aeb7c1', { metalness: 0.95, roughness: 0.2, emissive: '#ff3a08' }); RACE.emissiveIntensity = 0;
function cage(parent, n, w, mat) { const c = group(parent), bar = []; for (const s of [-1, 1]) onX(c, rev([[RP - 0.2, s * w - 0.05], [RP + 0.2, s * w - 0.05], [RP + 0.2, s * w + 0.05], [RP - 0.2, s * w + 0.05]], mat, { seg: 96 })); const im = new T.InstancedMesh(rgeo(w * 2, 0.36, 0.13, 0.05, 0.03), mat, n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; o.position.set(0, RP * Math.cos(a), RP * Math.sin(a)); o.rotation.set(a, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; c.add(im); return c; }
function makeBrg(parent) {
  const g = group(parent), U = { g, a: 0 }, arc = (c, s, r0, h) => { const p = []; for (let i = 0; i <= 14; i++) { const t = lerp(-h, h, i / 14); p.push([c + s * r0 * Math.cos(t), r0 * Math.sin(t)]); } return p; };
  const shaftM = MATS.shaft.clone(), cageM = mStd('#c9b27a', { metalness: 0.9, roughness: 0.3 }), hou = castLook(mStd('#7688a0', { metalness: 0.6, roughness: 0.45 })); U.fix = group(g); U.mv = group(g); U.rot = group(U.mv);
  // Gehäuse aussen, Welle innen (hohl)
  onX(U.fix, rev([[3.72, -1.5], [4.25, -1.5], [4.25, 1.5], [3.72, 1.5]], hou, quarter));
  onX(U.rot, rev([[1.05, -3.4], [1.62, -3.4], [1.62, -1.0], [1.72, -1.0], [1.72, -0.78], [1.62, -0.78], [1.62, 3.4], [1.05, 3.4]], shaftM, { seg: 80 })); U.nut = onX(U.rot, rev([[1.62, 0.8], [1.95, 0.8], [1.95, 1.12], [1.62, 1.12]], MATS.nickel, { seg: 6, crease: 10 }));
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const b = mesh(rgeo(6.2, 0.1, 0.03, 0.02, 0.005), M.red, U.rot, [0, 1.63 * Math.cos(a), 1.63 * Math.sin(a)], [a - Math.PI / 2, 0, 0]); b.visible = i === 0; }
  // Kugellager
  const bi = U.bi = group(U.rot), bo = U.bo = group(U.fix), h = Math.acos(0.27 / 0.53); onX(bi, rev([[1.63, -0.78], [RP - 0.27, -0.78], ...arc(RP, -1, 0.53, h), [RP - 0.27, 0.78], [1.63, 0.78]], RACE, { seg: 96, crease: 25 })); onX(bo, rev([[RP + 0.27, -0.78], ...arc(RP, 1, 0.53, h), [RP + 0.27, 0.78], [3.7, 0.78], [3.7, -0.78]], RACE, Object.assign({ crease: 25 }, quarter)));
  // Löcher im Innenring: Ölweg durch die Welle
  U.hol = group(U.rot); const hm = mStd('#20242a', { roughness: 0.8 }); for (let i = 0; i < 12; i++) for (const x of [-0.52, 0.52]) { const a = (i + 0.5) / 12 * TAU, c = mesh(new T.CylinderGeometry(0.055, 0.055, 0.03, 14), hm, U.hol, [x, 2.335 * Math.cos(a), 2.335 * Math.sin(a)], [a, 0, 0]); c.userData.a = a; }
  // Rollenlager: innen Borde, aussen glatt und breit
  const ri = U.ri = group(U.rot), ro = U.ro = group(U.fix); onX(ri, rev([[1.63, -0.78], [2.42, -0.78], [2.42, -0.52], [2.16, -0.52], [2.16, 0.52], [2.42, 0.52], [2.42, 0.78], [1.63, 0.78]], RACE, { seg: 96 })); onX(ro, rev([[3.04, -1.45], [3.7, -1.45], [3.7, 1.45], [3.04, 1.45]], RACE, quarter));
  const NB = 13, NR = 16; U.st = M.chrome.clone(); U.st.emissive = lin('#ff3a08'); U.st.emissiveIntensity = 0; U.ce = new T.MeshPhysicalMaterial({ color: lin('#2a2f38'), roughness: 0.12, metalness: 0.05, clearcoat: 1, envMapIntensity: 1.6 });
  U.balls = new T.InstancedMesh(new T.SphereGeometry(RB, 40, 28), U.st, NB); U.rolls = new T.InstancedMesh(new T.CylinderGeometry(0.44, 0.44, 1.0, 36), U.st, NR); for (const q of [U.balls, U.rolls]) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; U.mv.add(q); }
  U.cb = cage(U.mv, NB, 0.6, cageM); U.cr = cage(U.mv, NR, 0.62, cageM);
  // Lastpfeile und Kraftlinie durch die Kugel oben am Schnitt
  U.ax = arrow(KC.air, 0.13); U.ax2 = arrow(KC.air, 0.13); U.ra = arrow(KC.ok, 0.13); g.add(U.ax, U.ax2, U.ra); U.ln = [1, -1].map(s => { const m = rod(g, [s * 0.34, 1.75, 0.02], [-s * 0.34, 3.45, 0.02], 0.05, new T.MeshBasicMaterial({ color: lin(KC.bad), depthTest: false, transparent: true })); m.renderOrder = 9; return m; }); U.fly = arrow(KC.bad, 0.1); g.add(U.fly);
  // Dehnung: Massband zwischen Rolle und Mitte des Aussenrings
  U.mk = [mesh(new T.BoxGeometry(0.035, 0.7, 0.02), new T.MeshBasicMaterial({ color: lin(KC.ok), depthTest: false, transparent: true }), g, [0, 3.35, 0.05]), mesh(new T.BoxGeometry(0.035, 0.7, 0.02), new T.MeshBasicMaterial({ color: lin(KC.bad), depthTest: false, transparent: true }), U.mv, [0, 2.7, 0.55])]; U.mk.forEach(m => { m.renderOrder = 9; });
  // Öl: Strahldüsen von der Seite oder durch die Welle; Tropfen fliegen nach aussen
  U.noz = group(g); for (const s of [-1, 1]) { hose(U.noz, [[s * 3.1, 4.6, 1.2], [s * 2.3, 3.6, 1.2], [s * 1.5, 2.75, 1.15]], 0.11, MATS.gold, 0.4); mesh(new T.ConeGeometry(0.12, 0.35, 16), MATS.gold, U.noz, [s * 1.4, 2.63, 1.14], [0, 0, s * 2.5]); }
  U.jets = flow(g, [-1, 1].map(s => crv([[s * 1.35, 2.56, 1.13], [s * 0.95, 2.33, 1.05], [s * 0.62, 2.2, 0.95]])), { n: 30, size: 0.09, rad: 0.05, v: 3.4, col: '#ffbf3a' });
  U.bore = flow(g, [-1, 1].flatMap(s => [0.35, 1.0, 1.6].map(a => crv([[-3.4, 0.98 * Math.cos(a), 0.98 * Math.sin(a)], [s * 0.52 - 0.5, 0.98 * Math.cos(a), 0.98 * Math.sin(a)], [s * 0.52, 1.3 * Math.cos(a), 1.3 * Math.sin(a)], [s * 0.52, 2.4 * Math.cos(a), 2.4 * Math.sin(a)]]))), { n: 72, size: 0.09, rad: 0.04, v: 2.2, col: '#ffbf3a' }); U.bore.im.material.depthTest = false; U.bore.im.material.opacity = 0.85;
  const born = p => { const a = Math.random() * 1.75 - 0.1, s = Math.random() < 0.5 ? -1 : 1, v = 2.4 + Math.random() * 2; p.x = s * (0.55 + 0.1 * Math.random()) + U.mv.position.x; p.y = 2.4 * Math.cos(a); p.z = 2.4 * Math.sin(a); const t = 0.7; p.vx = s * (0.6 + Math.random()); p.vy = v * Math.cos(a) - t * Math.sin(a); p.vz = v * Math.sin(a) + t * Math.cos(a); p.L = 0.55 + Math.random() * 0.4; p.s = 0.6 + Math.random() * 0.7; }; U.sp = spray(g, 340, 0.13, born, '#ffb52e', 3);
  U.smk = volume(g, [0, 2.6, 0.4], [0, 0, Math.PI / 2], 3.4, 3.2, 1, { r0: 0.2, sp: 0.6 });
  const o = new T.Object3D(), q0 = new T.Quaternion(), ex = V(1, 0, 0);
  U.upd = (s, dt) => {
    const ball = s.kind === 'ball', D = s.dry ? R.dry(s.tD) : null, stuck = D && D.stuck, w = stuck ? 0 : (ball ? s.n : 85) / 100 * 1.15; U.a += dt * w; const a = U.a, dx = ball ? 0 : R.grow(s.sh) / 6.24 * 0.42; U.mv.position.x = dx; U.rot.rotation.x = a; const ac = a * 0.45; U.cb.rotation.x = U.cr.rotation.x = ac; U.bi.visible = U.bo.visible = U.balls.visible = U.cb.visible = U.nut.visible = ball; U.ri.visible = U.ro.visible = U.rolls.visible = U.cr.visible = !ball; U.hol.visible = ball && s.feed === 'race';
    const im = ball ? U.balls : U.rolls, n = im.count; for (let i = 0; i < n; i++) { const t = i / n * TAU + ac; o.position.set(0, RP * Math.cos(t), RP * Math.sin(t)); if (ball) { o.quaternion.setFromAxisAngle(ex, -a * 2.2); } else { o.quaternion.setFromAxisAngle(V(0, 0, 1), Math.PI / 2); q0.setFromAxisAngle(ex, -a * 2.2); o.quaternion.premultiply(q0); } o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true;
    U.balls.material = s.cer ? U.ce : U.st; const gl = D ? glowK(D.T) : 0; U.st.emissiveIntensity = 1.5 * gl; RACE.emissiveIntensity = 0.9 * gl;
    const ax = s.load !== 'ra', ra = s.load !== 'ax', arr = s.load !== 'no' && !s.dry; U.ax.visible = U.ax2.visible = arr && ax && ball; U.ra.visible = arr && ra; if (arr && ax) { U.ax.set(V(-5.6, 0, 1.5), V(1, 0, 0), 2.0); U.ax2.set(V(3.6, 0, 1.5), V(1, 0, 0), 2.0); } if (arr && ra) U.ra.set(V(-2.6 + dx, 0.4, 1.7), V(0, -1, 0), 2.1); U.ln[0].visible = arr && ax && ball && !s.fly; U.ln[1].visible = false;
    U.fly.visible = !!s.fly && ball; if (s.fly && ball) { const N = R.ball(s.cer ? 'cer' : 'steel', s.n).N; U.fly.set(V(0, 0.71 * RP, 0.71 * RP).multiplyScalar(1.1), V(0, 1, 1), 0.25 + 1.75 * N / 1300); }
    U.mk.forEach(m => { m.visible = !ball; }); const oil = !s.dry && !s.nooil, jet = s.feed === 'jet' || !ball; U.noz.visible = jet; U.jets.on = oil && jet; U.bore.on = oil && !jet; U.sp.amt = !oil ? 0 : jet ? (ball && s.n > 88 ? 0.28 : 0.7) : 1; U.sp.upd(dt); U.smk.set(D ? 0.8 * smooth(D.T, 260, 620) : 0);
  };
  return U;
}
