// Am Stand: Brücke (in flow durchsichtig, damit man die Leute sieht), zwei Bandlader mit Gepäckzügen, Leute, Papier.
const BRG = makeBridge(0), BRG2 = makeBridge(-44), BRG3 = makeBridge(44); BRG2.set(0.05); BRG3.set(0.1);
const bMats = []; BRG.traverse(o => { if (o.isMesh && (o.material === brM || o.material === brG || o.material === GM.dark && o.position.z > 1)) { o.material = o.material.clone(); bMats.push(o.material); } });
const seeBridge = on => bMats.forEach(m => { m.transparent = on; m.opacity = on ? 0.2 : 1; m.depthWrite = !on; m.needsUpdate = true; });
const LOADER2 = makeBelt(), TRAIN2 = makeTrain(); scene.add(LOADER2, TRAIN2);
const DX = [OX - 8.16, OX - 29.62]; [[LOADER, TRAIN, 0], [LOADER2, TRAIN2, 1]].forEach(([l, t, i]) => { l.position.set(DX[i], 0, 7.4); l.rotation.y = Math.PI / 2; t.position.set(DX[i] + (i ? -1 : -0.6), 0, 14.2 + i); t.rotation.y = 0; });
CONES.forEach((c, i) => c.position.set(CONEP[i][0], 0, CONEP[i][1])); GPU.position.set(25.2, 0, 4.8); GPU.rotation.y = Math.PI; CHN.position.set(OX - R.ARM.nose, 0, 0); CHM.forEach((c, i) => c.position.set(OX - R.ARM.main, 0, i ? 3.8 : -3.8));
const STANDG = [BRG, LOADER, TRAIN, LOADER2, TRAIN2, GPU, CABLE, CHN, ...CHM, ...CONES];
const holdDoor = (i, u) => { const p = E.ANIM.cargo[i]; p.g.quaternion.setFromAxisAngle(p.ax, 2.0 * smooth(u, 0.05, 1)); p.g.position.copy(p.A); };
/* ---------- Nachbar an Stand 10: Dash 8-400 ---------- */
let NBR = null; try { const A = window.makeDash8(T, renderer, { low: true, spin: false }), out = group(scene); A.ANIM.gearM.forEach(g => A.setPivot(g.p, 0)); if (A.ANIM.gearN) A.setPivot(A.ANIM.gearN, 0);
  for (const [x, l, r0, r1, y] of [[5.01, 1.0, 1.31, 1.31, 0], [21.77, 0.9, 1.29, 1.27, 0.02], [23.65, 1.6, 1.24, 1.05, 0.12]]) for (const s of x > 23 ? [0] : [0, Math.PI]) mesh(new T.CylinderGeometry(r0, r1, l, 20, 1, true, s - 0.68, 1.36), mStd('#f2f4f7', { roughness: 0.4, side: T.DoubleSide }), A.root, [x, y, 0], [0, 0, Math.PI / 2]);
  A.ROOT.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.raycast = () => {}; o.castShadow = !(o.material && o.material.transparent); } }); out.add(A.ROOT); out.updateMatrixWorld(true); const b = new T.Box3(), q = new T.Box3(); A.ROOT.traverseVisible(o => { if (o.isMesh && o.geometry && !o.isInstancedMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (isFinite(q.min.x)) b.union(q); } }); A.ROOT.position.x += 16 - b.max.x; A.ROOT.position.y -= b.min.y; out.position.z = 44; NBR = out; } catch (e) { console.error('Dash 8', e); }
/* ---------- Leute ---------- */
const UP1 = { th: [0, 0], kn: [0, 0], ar: [1.1, 1.2], vest: 0 }, VEST = { th: [0, 0], kn: [0, 0], ar: [0.05, 0.08], vest: 0.12 }, LIFT = { th: [0.1, -0.1], kn: [0.1, 0.1], ar: [1.2, 1.2], vest: 0.12 };
const PAPER = mesh(new T.PlaneGeometry(0.24, 0.34), new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveIntensity: 0.35 }), scene);
const inAC = (i, X, y, z, yaw, lean, o) => HM.set(i, P(X, y, z), yaw, lean, o, ACF.matrixWorld);
function people(t, now) {
  for (let i = 0; i < NP; i++) HM.hide(i); PAPER.visible = false; const roll = S.mode === 'case' && S.run, fl = S.mode === 'flow';
  for (const s of [0, 1]) inAC(s, 2.78, E.FLY + 0.62, s ? 0.53 : -0.53, 0, -0.12, HM.POSE.pilot);
  if (!roll) { const cnt = fl && t > FLT.brd[0] - 2 && t < FLT.sign + 2; inAC(5, 4.85, E.FLY + HIP, cnt ? 0.55 : 0.75, cnt ? Math.PI / 2 : Math.PI, 0, cnt ? UP1 : HM.POSE.stand);
    // Turnaround Coordinator: wartet am Bug, bringt nach dem Druck das Blatt ins Cockpit
    const u2 = fl ? smooth(t, 60.5, 63.5) : S.mode === 'lmc' || S.view === 'cap' ? 1 : 0; if (u2 > 0) { inAC(2, lerp(5.4, 3.72, u2), E.FLY + HIP, 0.05, 0, 0.08, u2 < 1 ? HM.walk(u2 * 5, 0.35) : UP1); PAPER.visible = !fl || t > FLT.print; PAPER.position.copy(P(3.3, E.FLY + 1.28, 0.05)).applyMatrix4(ACF.matrixWorld); PAPER.rotation.set(-0.9, Math.PI / 2, 0, 'YXZ'); } else HM.set(2, V(22.4, HIP, -5.4), Math.PI + 0.7, 0, UP1);
    const f = fl && t > FLT.fwd[0] && t < FLT.fwd[1], a = fl && (t > FLT.aft[0] && t < FLT.aft[1] || t > FLT.off[0] && t < FLT.off[1]), sw = Math.sin(now * 5) * 0.25;
    HM.set(3, V(DX[0] + 1.3, HIP, 9.6), 2.4, f ? 0.15 : 0, f ? { th: [0.1, -0.1], kn: [0.1, 0.1], ar: [1.1 + sw, 1.1 - sw], vest: 0.12 } : VEST); HM.set(4, V(DX[1] + 1.3, HIP, 9.8), 2.4, a ? 0.15 : 0, a ? { th: [0.1, -0.1], kn: [0.1, 0.1], ar: [1.1 + sw, 1.1 - sw], vest: 0.12 } : VEST); }
  if (fl) { let k = 6; for (const b of LS.BRD.list) { if (t < b.t0 - 4 || t >= b.t1 || k >= NP) continue; const q = LS.SEATL[b.n]; let x, y = E.FLY, z, yaw, d;
      if (t < b.t0) { const u = (t - b.t0 + 4) / 4; x = lerp(38, 16.4, u); z = lerp(-14.6, -4.4, u); yaw = Math.PI - 0.44; d = u * 23; } else if (t < b.t0 + 0.8) { const u = (t - b.t0) / 0.8; x = lerp(16.4, OX - 5.33, Math.min(1, u * 1.4)); z = lerp(-4.4, 0, u); yaw = -Math.PI / 2; d = u * 4.4; } else { d = (t - b.t0 - 0.8) * 4.4; const X = Math.min(q.X, 5.3 + d); x = OX - X; z = q.X - X < 0.8 ? lerp(q.y * 0.6, 0, clamp((q.X - X) / 0.8, 0, 1)) : 0; yaw = Math.PI; }
      const c = b.k === 'c', w = HM.walk(d * 2.4, 0.5); HM.P2[k].sz = c ? 0.68 : HM.P2[k].sz0; HM.set(k, V(x, y + HIP * HM.P2[k].sz, z), yaw, 0.04, w); k++; } }
  HM.done();
}
const FLT = LS.FL;
