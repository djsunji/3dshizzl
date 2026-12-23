// Gegenstände im Bild: Dejans E195-E2, nach Bildschirmgrösse vergrössert, mit Schatten und Fahrwerk; die Bahn mit Vorhang bis zum Boden.
const OWN = group(scene); OWN.rotation.order = 'YXZ'; const BODY = group(OWN); let E195 = null, OWNL = 0.0415, MGP = [], NGR = 0;
const headRot = t => (90 - t) * DEG;
(function makeOwn() {
  try {
    E195 = window.makeE195(T, renderer); const r = E195.ROOT; { const l = []; r.traverse(o => { if (o.isPointLight) l.push(o); }); l.forEach(o => o.parent.remove(o)); }   // das Kabinenlicht würde kilometerweit in den Wald leuchten
   
    r.traverse(o => { if (o.isSprite || o.userData && o.userData.kind) o.visible = false; if (o.isMesh) { o.castShadow = o.receiveShadow = false; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m._e) { m._e = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.45; } } });
    r.scale.setScalar(0.001); r.position.set(-0.0007, 0, 0); BODY.add(r); MGP = E195.gearM.map(m => m.grp.position.clone());
  } catch (e) { console.error('E195', e); mesh(new T.CylinderGeometry(0.0015, 0.0015, 0.036, 12), mStd('#f2f4f7'), BODY, [0, 0.003, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.005, 0.0004, 0.034), mStd('#f2f4f7'), BODY, [0, 0.0025, 0]); }
})();
let cfgK = '';
function setCfg(gear, flap) {
  if (!E195) return; const k = gear.toFixed(2) + flap.toFixed(2); if (k === cfgK) return; cfgK = k; const g = gear;
  for (const u of E195.surfs) { let a = 0; if (u.type === 'flap') a = u.sd * 37 * flap; else if (u.type === 'slat') a = -u.sd * 25 * flap; else continue; u.piv.quaternion.setFromAxisAngle(u.axis, a * DEG); }
  E195.gearN.grp.rotation.z = (1 - g) * 92 * DEG; E195.gearM.forEach((m, i) => { m.grp.rotation.x = m.sd * (1 - g) * 88 * DEG; m.grp.position.set(MGP[i].x, MGP[i].y - (1 - g) * 0.04, MGP[i].z - m.sd * (1 - g) * 0.6); });
  for (const b of E195.braces) if (b && b.m) b.m.visible = g > 0.55; else if (b && b.isObject3D) b.visible = g > 0.55; E195.G.gear.visible = g > 0.01;
}
const SHADOW = (() => {
  const K = canvasTex(128, 128), g = K.g; g.filter = 'blur(2px)'; g.fillStyle = '#000'; g.fillRect(8, 59, 112, 10); g.beginPath(); g.moveTo(78, 62); g.lineTo(46, 6); g.lineTo(38, 6); g.lineTo(50, 64); g.lineTo(38, 122); g.lineTo(46, 122); g.lineTo(78, 66); g.fill(); g.fillRect(10, 44, 9, 40); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.044, 0.04); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2;
  return { update(hdg) { const p = OWN.position, a = p.y - hAt(p.x, p.z), t = Math.max(0, a) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.5 * (1 - sstep(0.15, 0.7, a)); m.visible = OWN.visible && o > 0.01; if (!m.visible) return; m.position.set(x, hAt(x, z) + 0.001, z); m.rotation.y = headRot(hdg); m.scale.setScalar(OWN.scale.x); m.material.opacity = o; } };
})();

/* ---------- Bahn ---------- */
const MAG = '#e0257a', BLU = '#38a3ff', RED = '#ff3b4a', GRN = '#3ddc7f', AMB = '#ffb21e', VIO = '#b18cff', WHT = '#ffffff';
const PATHL = tubes(3.4), CURT = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false })), DROP = tubes(1.5); CURT.frustumCulled = false;
PATHL.renderOrder = 6; CURT.renderOrder = 4; DROP.renderOrder = 5; scene.add(PATHL, CURT, DROP);
flHooks.push(R => {
  const L = [], pos = [], col = [], I = []; let cur = null, last = ''; const cA = new T.Color(MAG), cB = new T.Color(BLU);
  for (let i = 0; i < R.X.length; i += Math.abs(R.BANK[i]) > 4 ? 2 : 4) {
    const v = V(R.X[i], Y(R.FT[i]) + (R.PH[i] === 'td' ? 0.002 : 0), R.Z[i]), miss = R.PH[i] === 'ga' || R.PH[i] === 'turn' || R.PH[i] === 'end', c = miss ? BLU : MAG, k = miss ? cB : cA;
    if (c !== last) { if (cur) cur.p.push(v); cur = { p: [], c }; L.push(cur); last = c; } cur.p.push(v);
    const n = pos.length / 3; pos.push(v.x, v.y, v.z, v.x, Math.min(v.y, hAt(v.x, v.z)), v.z); col.push(k.r, k.g, k.b, k.r, k.g, k.b); if (n) I.push(n - 2, n - 1, n, n, n - 1, n + 1);
  }
  tubeGeo(L.filter(l => l.p.length > 1), PATHL.geometry); const g = CURT.geometry; g.dispose(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(I);
});
let dropK = ''; function drawDrop() { const a = S.ac; DROP.visible = !inCab(S.view) && a.ft - a.g > 150; if (!DROP.visible) return; const k = a.x.toFixed(2) + a.z.toFixed(2); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Y(a.g), a.z), 12), c: WHT, a: 0.85 }], DROP.geometry); }
