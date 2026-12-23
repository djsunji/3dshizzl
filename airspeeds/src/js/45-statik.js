// «Static port»: Druck entlang des Rumpfs als farbiges Band über dem A321neo (rot über, blau unter dem Aussendruck) und die Öffnung auf der
// Haut. Was dort falsch gemessen wird, ist der Positionsfehler: IAS ungleich CAS.
const PORTG = group(PLANE), PC_Y = 6.5, PC_K = 11, PC_Z = 2.4, PBAND = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, side: T.DoubleSide, depthWrite: false }), PORTG), PLINE = tubes(3), PMARK = group(PORTG); PBAND.frustumCulled = false; PORTG.add(PLINE);
const P_RING = mesh(new T.TorusGeometry(0.62, 0.11, 10, 40), glow('#ffd34d', undefined, 0.8), PMARK), P_DOT = mesh(new T.SphereGeometry(0.42, 18, 12), glow('#ffffff', undefined, 0.6), PORTG), PDROP = tubes(2); PORTG.add(PDROP);
const cpNow = x => cpAt(x, { aoa: S.aoa, gear: S.gear }), pErr = () => portErr(S.now, cpNow(S.port)); let portKey = '', skin = null;
function skinAt(x) {   // Punkt auf der rechten Rumpfseite: Strahl von aussen
  skin = skin || {}; const k = x.toFixed(1); if (skin[k] !== undefined) return skin[k]; PLANE.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(PLANE.matrixWorld).invert(), a = V(-x, 0.5, 30).applyMatrix4(PLANE.matrixWorld), d = V(0, 0, -1).transformDirection(PLANE.matrixWorld), h = new T.Raycaster(a, d).intersectObject(A321.ROOT, true).find(q => q.object.visible && Math.abs(q.point.clone().applyMatrix4(inv).z) < 2.3); return skin[k] = h ? h.point.clone().applyMatrix4(inv).z : 1.98;
}
function drawPort() {
  const k = [S.port, S.aoa, S.gear].join(); if (k === portKey) return; portKey = k; const P = [], pos = [], col = [];
  for (let x = 0; x <= 44.5; x += 0.25) P.push(V(-x, PC_Y + PC_K * clamp(cpNow(x), -1, 1), PC_Z)); const v = (x, y, p) => { pos.push(x, y, PC_Z); col.push(...(p ? [1, 0.36, 0.2] : [0.2, 0.55, 1])); };
  for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], p = (a.y + b.y) / 2 > PC_Y; v(a.x, PC_Y, p); v(b.x, PC_Y, p); v(a.x, a.y, p); v(b.x, PC_Y, p); v(b.x, b.y, p); v(a.x, a.y, p); }
  PBAND.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); PBAND.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  tubeGeo([{ p: P, c: '#ffffff' }, { p: seg(V(0, PC_Y, PC_Z), V(-44.5, PC_Y, PC_Z), 20), c: '#0e1b2c', a: 0.8 }], PLINE.geometry);
  const y = PC_Y + PC_K * cpNow(S.port), z = skinAt(S.port); PMARK.position.set(-S.port, 0.5, z + 0.08); P_DOT.position.set(-S.port, y, PC_Z); tubeGeo([{ p: seg(V(-S.port, 0.5, z + 0.1), V(-S.port, y, PC_Z), 10), c: '#ffd34d', a: 0.95 }], PDROP.geometry);
}
