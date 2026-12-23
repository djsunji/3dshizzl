// Drohnen: fünf echte Muster aus ihren Hauptmassen gebaut (Nase nach +x, Boden der Kufen bei y = 0), Rotoren mit Blättern und Unschärfe.
// DJI Mini 4 Pro, Air 3, Mavic 3 Enterprise, Matrice 350 RTK (Masse von dji.com) und Matternet M2 (Datenblatt der Schweizerischen Post).
const MDR = mStd('#ffffff', { vertexColors: true, roughness: 0.42, metalness: 0.08, envMapIntensity: 0.6 }), MGLAS = mStd('#0b0f14', { roughness: 0.06, metalness: 0.3, envMapIntensity: 1.4 });
// Rumpf aus Querschnitten [x, Mitte y, halbe Breite, halbe Höhe, Eckigkeit]: 2 = Ellipse, grösser = eckiger
function rumpf(Q, seg) {
  const n = seg || 24, p = [], ix = [], se = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
  for (const [x, y, b, h, e] of Q) for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push(x, y + se(Math.sin(a), e || 3) * h, se(Math.cos(a), e || 3) * b); }
  for (let k = 0; k < Q.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  for (const [k, d] of [[0, 1], [Q.length - 1, 0]]) { const c = p.length / 3; p.push(Q[k][0], Q[k][1], 0); for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; d ? ix.push(c, a, b) : ix.push(c, b, a); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Drohnenmasse in m: Teile werden mit bau() gesammelt; Hilfen für Arm, Motor, Kamera
function blattGeo(r, n, br) {
  const p = [], q = []; for (let b = 0; b < n; b++) { const a0 = b / n * TAU, m = 9; for (let i = 0; i <= m; i++) { const u = i / m, s = 0.08 + 0.92 * u, c = br * (0.55 + 1.6 * u * (1 - u) + 0.25 * (1 - u)) * (u > 0.96 ? 0.45 : 1), tw = lerp(0.42, 0.14, u); for (const e of [-0.35, 0.65]) { const x = s * r, z = e * c, y = -e * c * Math.sin(tw); p.push(x * Math.cos(a0) - z * Math.sin(a0), y, x * Math.sin(a0) + z * Math.cos(a0)); } if (i < m) { const k = b * (m + 1) * 2 + i * 2; q.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(q); g.computeVertexNormals(); return g;
}
const DISCT = (() => { const k = canvasTex(128, 128), r = k.g.createRadialGradient(64, 64, 2, 64, 64, 63); r.addColorStop(0, 'rgba(30,34,38,.1)'); r.addColorStop(0.5, 'rgba(30,34,38,.42)'); r.addColorStop(0.95, 'rgba(30,34,38,.3)'); r.addColorStop(1, 'rgba(30,34,38,0)'); k.g.fillStyle = r; k.g.fillRect(0, 0, 128, 128); k.t.needsUpdate = true; return k.t; })();
const MBLATT = mStd('#23272c', { roughness: 0.5, side: T.DoubleSide }), MSCH = new T.MeshBasicMaterial({ map: DISCT, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 });
const DBAU = {
  // [Farbe Rumpf, Motoren (x, y, z), Blattradius …]
  mini(b) {
    b.add(rumpf([[-0.075, 0.05, 0.017, 0.014], [-0.068, 0.051, 0.026, 0.022, 3.4], [-0.02, 0.053, 0.03, 0.026, 3.6], [0.03, 0.052, 0.029, 0.024, 3.4], [0.058, 0.05, 0.026, 0.019, 3], [0.073, 0.049, 0.018, 0.012, 2.6]]), '#c9cdd0', [0, 0, 0]);
    b.box('#a9aeb2', -0.022, 0.0785, 0, 0.075, 0.002, 0.036); b.box('#8d9398', -0.076, 0.044, 0, 0.004, 0.014, 0.03); return kamera(b, 0.078, 0.036, 0, 0.014, '#b9bdc1', 1), { m: [[0.082, 0.062, 0.112], [-0.07, 0.05, 0.09]], r: 0.076, arm: 0.0065, col: '#c4c8cb', by: 0.05, bx: [0.05, -0.05], leg: 0.045, br: 0.014 };
  },
  air3(b) {
    b.add(rumpf([[-0.108, 0.062, 0.024, 0.018], [-0.098, 0.063, 0.038, 0.03, 3.6], [-0.03, 0.066, 0.044, 0.035, 3.8], [0.04, 0.066, 0.043, 0.033, 3.6], [0.082, 0.063, 0.038, 0.026, 3], [0.104, 0.06, 0.026, 0.017, 2.6]]), '#8f969b', [0, 0, 0]);
    b.box('#777e84', -0.035, 0.1, 0, 0.11, 0.002, 0.054); b.box('#d0d4d7', 0.045, 0.0985, 0, 0.03, 0.002, 0.012); return kamera(b, 0.112, 0.046, 0, 0.02, '#6f767c', 2), { m: [[0.115, 0.078, 0.145], [-0.105, 0.062, 0.125]], r: 0.11, arm: 0.0095, col: '#8b9297', by: 0.062, bx: [0.075, -0.075], leg: 0.06, br: 0.019 };
  },
  m3e(b) {
    b.add(rumpf([[-0.112, 0.062, 0.027, 0.02], [-0.1, 0.064, 0.042, 0.033, 3.6], [-0.03, 0.068, 0.049, 0.038, 3.8], [0.045, 0.067, 0.047, 0.035, 3.6], [0.09, 0.063, 0.04, 0.027, 3], [0.112, 0.06, 0.028, 0.018, 2.6]]), '#5d646a', [0, 0, 0]);
    b.box('#4b5157', -0.04, 0.105, 0, 0.115, 0.002, 0.06); b.zyl('#2e3338', 0.012, 0.104, 0, 0.026, 0.02, 20); b.zyl('#444a50', 0.012, 0.124, 0, 0.022, 0.006, 20); return kamera(b, 0.12, 0.046, 0, 0.024, '#3f454b', 3), { m: [[0.125, 0.08, 0.142], [-0.112, 0.062, 0.128]], r: 0.119, arm: 0.0105, col: '#5a6167', by: 0.064, bx: [0.08, -0.08], leg: 0.062, br: 0.021 };
  },
  m350(b) {
    const y = 0.27; b.add(rumpf([[-0.215, y, 0.07, 0.055, 4], [-0.205, y, 0.088, 0.072, 4.5], [-0.05, y + 0.004, 0.094, 0.078, 5], [0.09, y + 0.004, 0.09, 0.074, 4.5], [0.17, y - 0.004, 0.074, 0.056, 3.6], [0.215, y - 0.012, 0.05, 0.034, 3]]), '#2b3036', [0, 0, 0]);
    for (const s of [-1, 1]) { b.box('#3c434a', -0.12, y + 0.02, s * 0.047, 0.19, 0.068, 0.082); b.box('#20c27a', -0.217, y + 0.045, s * 0.047, 0.003, 0.006, 0.03); b.stab('#23272c', [-0.02, y - 0.06, s * 0.09], [-0.03, 0.02, s * 0.215], 0.0095); b.stab('#1b1e22', [-0.2, 0.012, s * 0.217], [0.17, 0.012, s * 0.217], 0.011); b.stab('#dfe3e6', [-0.1, y + 0.08, s * 0.06], [-0.1, y + 0.17, s * 0.085], 0.004); }
    b.box('#4a5158', 0.1, y + 0.075, 0, 0.1, 0.008, 0.09); b.box('#c5cbd0', 0.13, y - 0.085, 0, 0.05, 0.03, 0.05); kamera(b, 0.15, y - 0.15, 0, 0.062, '#c3c8cc', 3); return { m: [[0.325, y + 0.03, 0.305], [-0.325, y + 0.03, 0.305]], r: 0.267, arm: 0.0165, col: '#1d2125', by: y + 0.005, bx: [0.13, -0.13], leg: 0, br: 0.04, carb: 1 };
  },
  m2(b) {
    const y = 0.21; b.add(rumpf([[-0.27, y, 0.06, 0.03, 2.4], [-0.24, y, 0.13, 0.062, 2.8], [-0.12, y + 0.005, 0.185, 0.085, 3], [0.06, y + 0.005, 0.185, 0.085, 3], [0.2, y, 0.135, 0.066, 2.8], [0.27, y, 0.065, 0.032, 2.4]], 32), '#f2f4f5', [0, 0, 0]);
    b.box('#d8352b', 0, y - 0.155, 0, 0.21, 0.13, 0.15); b.box('#ffffff', 0.106, y - 0.115, 0, 0.002, 0.045, 0.045); b.box('#d8352b', 0.1075, y - 0.1, 0, 0.002, 0.012, 0.034); b.box('#d8352b', 0.1075, y - 0.111, 0, 0.002, 0.034, 0.012); b.zyl('#3a4148', -0.02, y + 0.084, 0, 0.07, 0.022, 26); b.zyl('#f2c62f', -0.02, y + 0.105, 0, 0.03, 0.004, 20); b.box('#27303a', 0.268, y - 0.006, 0, 0.006, 0.012, 0.08);
    return { m: [[0.36, y + 0.05, 0.36], [-0.36, y + 0.05, 0.36]], r: 0.28, arm: 0.03, col: '#eceff1', by: y, bx: [0.15, -0.15], leg: 0.24, br: 0.036, carb: 0 };
  },
};
// Kamera am Gimbal: Bügel, Kugelkasten, n Linsen
function kamera(b, x, y, z, s, c, n) {
  b.box('#22272c', x - s * 0.9, y + s * 0.75, z, s * 0.5, s * 0.55, s * 1.2); b.stab(c, [x - s * 0.6, y + s * 0.6, z + s * 1.15], [x, y, z + s * 1.15], s * 0.2); b.stab(c, [x - s * 0.6, y + s * 0.7, z - s * 0.3], [x - s * 0.6, y + s * 0.6, z + s * 1.15], s * 0.18);
  b.add(rumpf([[-s * 0.9, 0, s * 0.75, s * 0.75, 3.4], [-s * 0.7, 0, s * 0.98, s * 0.98, 4], [s * 0.6, 0, s * 0.98, s * 0.98, 4], [s * 0.8, 0, s * 0.8, s * 0.8, 3.4]], 20), c, [x, y, z]);
  const P = n === 1 ? [[0, 0, 0.62]] : n === 2 ? [[0.42, 0, 0.44], [-0.42, 0, 0.44]] : [[0.1, -0.3, 0.52], [-0.45, 0.42, 0.34], [0.45, 0.45, 0.34]];
  for (const [py, pz, r] of P) { const ring = new T.CylinderGeometry(r * s, r * s, s * 0.3, 20), lens = new T.SphereGeometry(r * s * 0.8, 16, 10); ring.rotateZ(PI / 2); b.add(ring, '#14171a', [x + s * 0.85, y + py * s, z + pz * s]); lens.scale(0.45, 1, 1); b.add(lens, '#24344f', [x + s * 0.92, y + py * s, z + pz * s]); }
}
const DGEO = {};
function makeDrohne(ty) {
  let D = DGEO[ty];
  if (!D) {
    const b = bau(), q = DBAU[ty](b), rot = [];
    q.m.forEach(([mx, my, mz], k) => { for (const s of [-1, 1]) { const z = s * mz, x0 = q.bx[k], z0 = s * (ty === 'm2' ? 0.13 : ty === 'm350' ? 0.08 : 0.024), ar = q.arm;
      // Arm mit Verjüngung, Motor, Bein, LED
      const A = V(x0, q.by, z0), B = V(mx, my - ar * 0.6, z), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(ar * 0.8, ar * 1.15, L, 12); g.scale(1, 1, q.carb ? 1 : 0.75); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); b.add(g, q.col, A.clone().add(B).multiplyScalar(0.5).toArray());
      const mr = q.r * (ty === 'm2' ? 0.12 : 0.105); b.zyl('#2a2f34', mx, my - mr * 1.1, z, mr * 1.12, mr * 0.9, 18); b.zyl('#9ba2a8', mx, my - mr * 0.2, z, mr, mr * 0.75, 18); b.zyl('#191c1f', mx, my + mr * 0.55, z, mr * 0.45, mr * 0.45, 12);
      if (q.leg && (k === 0 || ty === 'm2')) b.stab(q.col, [mx, my - mr, z], [mx * (ty === 'm2' ? 1.03 : 1), 0.004, z * (ty === 'm2' ? 1.03 : 1)], ar * (ty === 'm2' ? 0.42 : 0.5));
      b.box(k === 0 ? '#ff4036' : '#36e07a', mx + (k ? -1 : 1) * mr * 0.9, my - mr * 1.5, z, mr * 0.5, mr * 0.3, mr * 0.5); rot.push([mx, my + mr * 0.85, z, s * (k ? -1 : 1)]); } });
    D = DGEO[ty] = { g: b.fertig(group(null), MDR).geometry, rot, r: q.r, bl: blattGeo(q.r, 2, q.br), di: new T.CircleGeometry(q.r, 32) }; D.di.rotateX(-PI / 2);
  }
  const G = group(null), k = group(G), body = mesh(D.g, MDR, k); body.castShadow = true; body.receiveShadow = false; body.raycast = () => {};
  const R = D.rot.map(([x, y, z, d]) => { const g = group(k, [x, y, z]), bl = mesh(D.bl, MBLATT, g), di = mesh(D.di, MSCH, g); bl.raycast = di.raycast = () => {}; di.renderOrder = 4; return { g, bl, di, d }; });
  // grünes Blinklicht für die Nacht
  const gl = new T.Sprite(new T.SpriteMaterial({ map: glanzT, color: '#3dff8b', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); gl.position.y = 0.16; gl.scale.setScalar(UA[ty].w * 1.8); gl.raycast = () => {}; k.add(gl);
  return { g: G, k, R, gl, w: UA[ty].w, spin(a, on) { for (const r of R) { r.bl.rotation.y = r.d * a; r.di.visible = on; } } };
}
/* Fallschirm: Kappe aus Bahnen, Leinen */
function makeSchirm() {
  const g = group(null), N = 12, p = [], c = [], ix = [], A = lin('#e4552b'), B = lin('#f5f5f2'); for (let s = 0; s < N; s++) { const col = s % 2 ? A : B, k = p.length / 3; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const v = i / 8 * PI * 0.46, a = (s + j / 4) / N * TAU, bu = 1 + 0.07 * Math.sin(j / 4 * PI) * i / 8, r = Math.sin(v) * 1.45 * bu; p.push(Math.cos(a) * r, 2.6 + Math.cos(v) * 0.95, Math.sin(a) * r); c.push(col.r, col.g, col.b); if (i < 8 && j < 4) { const o = k + i * 5 + j; ix.push(o, o + 5, o + 1, o + 1, o + 5, o + 6); } } }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); q.setIndex(ix); q.computeVertexNormals(); const m = mesh(q, mStd('#ffffff', { vertexColors: true, side: T.DoubleSide, roughness: 0.9 }), g); m.castShadow = true; m.raycast = () => {};
  const b = bau(); for (let s = 0; s < N; s++) { const a = s / N * TAU; b.stab('#e8e8e8', [Math.cos(a) * 1.44, 2.72, Math.sin(a) * 1.44], [0, 0.32, 0], 0.006); } b.fertig(g); return g;
}
