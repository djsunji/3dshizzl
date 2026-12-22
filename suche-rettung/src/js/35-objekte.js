// Flugzeuge und Dinge: Dejans Cessna 172 (Unfallflugzeug) und Dash 8-400 (Suchflugzeug), ein Rettungshubschrauber (hier gebaut),
// Rettungsinsel, Schiff und Menschen. Alles in Metern, Nase nach +x; im Suchgebiet wird auf km verkleinert und vergrössert gezeigt.
const headRot = t => (90 - t) * DEG;
function shadows(g, on) { g.traverse(o => { if (o.isMesh) { o.castShadow = on !== false; o.receiveShadow = true; } }); return g; }
const glowT = (() => { const K = canvasTex(64, 64), q = K.g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.2, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); K.g.fillStyle = q; K.g.fillRect(0, 0, 64, 64); K.t.needsUpdate = true; return K.t; })();
function glow(c, s, p, g) { const o = new T.Sprite(new T.SpriteMaterial({ map: glowT, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.position.set(...p); o.scale.setScalar(s); o.renderOrder = 7; g.add(o); return o; }

/* ---------- Cessna 172 ---------- */
let C172 = null, C172_PROP = null;
(function () {
  try {
    const C0 = makeC172(T), r = C0.root; r.rotation.z = 0;
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { if (m._lin) continue; m._lin = 1; if (m.color) m.color.convertLinearToSRGB(); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c);
    C172 = new T.Group(); C172.add(r); C172.userData = { L: b.max.x - b.min.x, H: b.max.y - b.min.y };
    const pr = r.getObjectByName('propeller'); C172_PROP = pr ? pr.children[0] : null;
  } catch (e) { console.error('C172', e); C172 = new T.Group(); C172.userData = { L: 8.3, H: 2.7 }; mesh(new T.CylinderGeometry(0.6, 0.4, 8, 14), mStd('#f2f4f7'), C172, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(1.5, 0.15, 11), mStd('#f2f4f7'), C172, [0.8, 0.8, 0]); }
})();

/* ---------- Dash 8-400: erst bauen, wenn sie gebraucht wird ---------- */
const PLANE = new T.Group(); PLANE.rotation.order = 'YXZ'; let PLANE_L = 0; const PL = {};
function needPlane() {
  if (PLANE_L) return; PLANE_L = 32.8;
  try {
    const D = window.makeDash8(T, renderer, { srgb: false, low: true });
    (D.ANIM.props || []).forEach(p => { p.blades.forEach(b => { b.visible = false; }); p.disc.visible = true; p.disc.material.opacity = 0.32; if (p.tipRing) { p.tipRing.visible = true; p.tipRing.material.opacity = 0.5; } });
    (D.comps || []).forEach(c => { const n = ((c.id || '') + ' ' + (c.name || '')).toLowerCase(); if (/gear|wheel|tyre|tire|fahrwerk/.test(n)) c.g.visible = false; });
    const b = new T.Box3().setFromObject(D.root), c = b.getCenter(V(0, 0, 0)), inner = new T.Group(); inner.add(D.root); inner.rotation.y = Math.PI; inner.position.set(c.x, -c.y, 0); PLANE.add(inner); PLANE_L = b.max.x - b.min.x;
  } catch (e) { console.error('Dash8', e); mesh(new T.CylinderGeometry(1.3, 1, 32, 16), mStd('#f2f4f7'), PLANE, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(3, 0.3, 28), mStd('#f2f4f7'), PLANE, [2, 1.4, 0]); }
  PL.red = glow('#ff3020', 2.4, [1, 1.4, -14.2], PLANE); PL.green = glow('#22ff66', 2.4, [1, 1.4, 14.2], PLANE); PL.strobe = glow('#ffffff', 6, [-15, 4, 0], PLANE);
  PL.land = [-4.4, 4.4].map(z => glow('#fff6dc', 26, [5, 0.4, z], PLANE)); PL.land.forEach(s => { s.visible = false; });
}
// Schatten des Suchflugzeugs auf dem Meer: weicher Fleck in Flugzeugform
const PSH = (() => { const K = canvasTex(128, 128), g = K.g; g.filter = 'blur(3px)'; g.fillStyle = '#000'; g.fillRect(58, 14, 12, 100); g.fillRect(12, 46, 104, 13); g.fillRect(44, 104, 40, 8); K.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: K.t, transparent: true, opacity: 0.32, depthWrite: false }), AREAG); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; })();

/* ---------- Hubschrauber (10 m Rumpf, Rotor 11 m, ummantelter Heckrotor), eigener Entwurf ---------- */
const HELI = new T.Group(); HELI.rotation.order = 'YXZ'; const HL = {};
(function heli() {
  const K = canvasTex(1024, 512), g = K.g;                        // u entlang x (−2.6 … 4.3), v rund um den Rumpf (0 und 1 unten, 0.5 oben)
  const X = x => (x + 2.6) / 6.9 * 1024, vy = v => (1 - v) * 512, red = '#d3202e', wh = '#f1f3f6', gl = '#121c28';
  g.fillStyle = wh; g.fillRect(0, 0, 1024, 512);
  for (const s of [0, 1]) { const f = v => vy(s ? 1 - v : v);
    const poly = (c, P) => { g.fillStyle = c; g.beginPath(); P.forEach(([x, v], i) => (i ? g.lineTo(X(x), f(v)) : g.moveTo(X(x), f(v)))); g.closePath(); g.fill(); };
    poly(red, [[-2.6, 0], [4.3, 0], [4.3, 0.15], [2.2, 0.2], [0, 0.18], [-2.6, 0.3]]); poly(red, [[-2.6, 0.42], [0.4, 0.44], [0.1, 0.5], [-2.6, 0.5]]);
    poly(gl, [[2.35, 0.24], [4.05, 0.2], [4.3, 0.24], [4.3, 0.42], [3.2, 0.5], [2.5, 0.5], [2.35, 0.41]]);
    poly(gl, [[0.95, 0.25], [2.2, 0.245], [2.2, 0.4], [1.0, 0.4]]); poly(gl, [[-0.55, 0.26], [0.8, 0.255], [0.85, 0.395], [-0.45, 0.395]]);
    g.strokeStyle = 'rgba(30,40,55,.55)'; g.lineWidth = 2; for (const x of [2.28, 0.88, -0.75]) { g.beginPath(); g.moveTo(X(x), f(0.06)); g.lineTo(X(x), f(0.43)); g.stroke(); }
    g.save(); g.translate(X(-1.65), f(0.245)); g.scale(s ? 1 : -1, s ? 1 : -1); if (!s) g.scale(-1, -1); g.scale(s ? 1 : -1, s ? -1 : 1); g.restore(); }
  K.t.anisotropy = 8; K.t.needsUpdate = true;
  const body = new T.MeshStandardMaterial({ map: K.t, roughness: 0.28, metalness: 0.15 }), redM = mStd(red, { roughness: 0.32 }), whM = mStd(wh, { roughness: 0.32 }), dk = mStd('#262d37', { roughness: 0.6, metalness: 0.4 });
  // Rumpf als Schale aus Querschnitten [x, Mitte y, halbe Breite, halbe Höhe]
  const SC = [[4.3, -0.42, 0.02, 0.02], [4.24, -0.4, 0.3, 0.24], [4.0, -0.33, 0.55, 0.46], [3.5, -0.2, 0.8, 0.7], [2.9, -0.06, 0.93, 0.92], [2.2, 0, 1.0, 1.05], [0.6, 0.02, 1.02, 1.1], [-0.6, 0.04, 1.02, 1.08], [-1.4, 0.12, 0.96, 0.98], [-2.0, 0.28, 0.72, 0.72], [-2.45, 0.42, 0.42, 0.44], [-2.6, 0.44, 0.34, 0.36]];
  const at = x => { let i = 0; while (i < SC.length - 2 && SC[i + 1][0] > x) i++; const a = SC[i], b = SC[i + 1], u = (a[0] - x) / (a[0] - b[0]); return [0, 1, 2, 3].map(k => lerp(a[k], b[k], u)); };
  const nx = 70, na = 48, P = [], U = [], I = [];
  for (let i = 0; i <= nx; i++) { const x = i < 14 ? 4.3 - 0.45 * Math.pow(i / 14, 1.7) : lerp(3.85, -2.6, (i - 14) / (nx - 14)), [, cy, w, h] = at(x); for (let k = 0; k <= na; k++) { const a = -Math.PI / 2 + k / na * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.72; P.push(x, cy + Math.sign(s) * Math.pow(Math.abs(s), e) * h, Math.sign(c) * Math.pow(Math.abs(c), e) * w); U.push((x + 2.6) / 6.9, k / na); } }
  for (let i = 0; i < nx; i++) for (let k = 0; k < na; k++) { const a = i * (na + 1) + k, b = a + na + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); body.side = T.DoubleSide; mesh(G, body, HELI);
  mesh(new T.CylinderGeometry(0.17, 0.37, 4.6, 24), redM, HELI, [-4.85, 0.62, 0], [0, 0, Math.PI / 2 - 0.05]);       // Heckausleger
  const eng = mesh(new T.SphereGeometry(1, 24, 14), whM, HELI, [-0.35, 1.18, 0]); eng.scale.set(1.9, 0.42, 0.72);      // Triebwerksverkleidung
  for (const z of [-0.36, 0.36]) mesh(new T.CylinderGeometry(0.13, 0.16, 0.5, 16), dk, HELI, [-2.05, 1.22, z], [0, 0, Math.PI / 2 + 0.35]);
  mesh(new T.CylinderGeometry(0.09, 0.14, 0.75, 14), dk, HELI, [0, 1.75, 0]); mesh(new T.CylinderGeometry(0.3, 0.3, 0.14, 18), dk, HELI, [0, 2.12, 0]);
  // Heck: Ring, Nabe, Flossen
  const fin = new T.Shape(); fin.moveTo(0.62, -0.1); fin.lineTo(-0.35, 1.75); fin.lineTo(-0.9, 1.75); fin.lineTo(-0.62, 0.2); fin.lineTo(-0.72, -0.75); fin.lineTo(-0.1, -0.75); fin.closePath();
  const fh = new T.Path(); fh.absarc(-0.08, 0.02, 0.0001, 0, TAU); const fg = new T.ExtrudeGeometry(fin, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); fg.translate(0, 0, -0.05); mesh(fg, redM, HELI, [-7.6, 0.85, 0]);
  mesh(new T.TorusGeometry(0.52, 0.12, 14, 36), redM, HELI, [-7.55, 0.8, 0]); HL.tail = mesh(new T.CylinderGeometry(0.47, 0.47, 0.05, 30), mStd('#39424f', { transparent: true, opacity: 0.85 }), HELI, [-7.55, 0.8, 0], [Math.PI / 2, 0, 0]);
  mesh(new T.BoxGeometry(0.55, 0.05, 2.3), whM, HELI, [-6.3, 0.75, 0]); for (const z of [-1.15, 1.15]) mesh(new T.BoxGeometry(0.7, 0.6, 0.05), redM, HELI, [-6.35, 0.85, z]);
  // Kufen
  for (const z of [-1.05, 1.05]) { mesh(new T.CylinderGeometry(0.05, 0.05, 4.2, 10), dk, HELI, [0.6, -1.65, z], [0, 0, Math.PI / 2]); const t = mesh(new T.CylinderGeometry(0.05, 0.05, 0.6, 10), dk, HELI, [2.9, -1.52, z], [0, 0, -Math.PI / 2 + 0.55]); t.position.x = 2.93; for (const x of [-0.6, 1.7]) mesh(new T.CylinderGeometry(0.045, 0.045, 0.85, 8), dk, HELI, [x, -1.3, z * 0.82], [z > 0 ? -0.55 : 0.55, 0, 0]); }
  // Winde rechts, Suchscheinwerfer
  mesh(new T.BoxGeometry(0.7, 0.12, 0.12), dk, HELI, [1.3, 1.05, 1.15]); mesh(new T.CylinderGeometry(0.13, 0.13, 0.35, 14), redM, HELI, [1.3, 0.95, 1.5], [Math.PI / 2, 0, 0]);
  // Rotor: vier Blätter und eine zarte Scheibe
  HL.rot = group(HELI, [0, 2.2, 0]); for (let i = 0; i < 4; i++) { const b = group(HL.rot); b.rotation.y = i * Math.PI / 2; mesh(new T.BoxGeometry(5.3, 0.035, 0.3), dk, b, [2.85, 0, 0]); }
  HL.disc = mesh(new T.CircleGeometry(5.5, 60), new T.MeshBasicMaterial({ color: '#2a3340', transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false }), HELI, [0, 2.22, 0], [-Math.PI / 2, 0, 0]);
  shadows(HELI); HL.disc.castShadow = false;
  HL.beacon = glow('#ff3020', 1.6, [-0.4, 1.7, 0], HELI); HL.lamp = glow('#fff6dc', 4, [2.6, -1.3, 0], HELI);
})();

/* ---------- Menschen: 1.75 m, mit beweglichen Armen ---------- */
function person(jacket, trousers) {
  const g = new T.Group(), sk = mStd('#d9a583', { roughness: 0.8 }), ja = mStd(jacket, { roughness: 0.85 }), tr = mStd(trousers || '#2c3a52', { roughness: 0.9 }), dk = mStd('#2a2622', { roughness: 0.9 });
  for (const s of [-1, 1]) { mesh(new T.CylinderGeometry(0.085, 0.07, 0.82, 10), tr, g, [0, 0.45, s * 0.11]); mesh(new T.BoxGeometry(0.27, 0.09, 0.11), dk, g, [0.04, 0.045, s * 0.11]); }
  const to = mesh(new T.CylinderGeometry(0.21, 0.17, 0.6, 14), ja, g, [0, 1.14, 0]); to.scale.x = 0.68; const sh = mesh(new T.SphereGeometry(0.2, 14, 10), ja, g, [0, 1.42, 0]); sh.scale.set(0.68, 0.5, 1.05);
  mesh(new T.CylinderGeometry(0.055, 0.06, 0.1, 10), sk, g, [0, 1.53, 0]); const h = mesh(new T.SphereGeometry(0.115, 16, 12), sk, g, [0, 1.66, 0]); h.scale.y = 1.15; const ha = mesh(new T.SphereGeometry(0.122, 14, 10, 0, TAU, 0, 1.6), dk, g, [-0.012, 1.68, 0]); ha.scale.y = 1.1;
  const arms = [-1, 1].map(s => { const a = group(g, [0, 1.41, s * 0.2]); mesh(new T.CylinderGeometry(0.05, 0.045, 0.62, 10), ja, a, [0, -0.3, 0]); mesh(new T.SphereGeometry(0.05, 10, 8), sk, a, [0, -0.64, 0]); return a; });
  shadows(g); g.userData.arms = arms; return g;
}
// Arme: Winkel vom Hängen nach aussen (0 = unten, 180 = oben)
function armPose(p, l, r) { const a = p.userData.arms; a[0].rotation.x = l * DEG; a[1].rotation.x = -r * DEG; }

/* ---------- Rettungsinsel mit Dach, Farbfleck im Wasser ---------- */
const RAFT = group(AREAG);
(function () {
  const or = mStd('#ff6a13', { roughness: 0.6 }), bk = mStd('#20262e', { roughness: 0.7 }), ye = mStd('#ffd21f', { roughness: 0.6 });
  mesh(new T.TorusGeometry(1.5, 0.27, 14, 40), bk, RAFT, [0, 0.22, 0], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(1.5, 0.25, 14, 40), or, RAFT, [0, 0.62, 0], [Math.PI / 2, 0, 0]);
  const c = mesh(new T.SphereGeometry(1.5, 28, 14, 0.5, TAU - 1, 0, Math.PI / 2), or, RAFT, [0, 0.7, 0]); c.scale.y = 0.85; c.material.side = T.DoubleSide; mesh(new T.CylinderGeometry(0.03, 0.03, 0.5, 8), bk, RAFT, [0, 2.1, 0]); mesh(new T.CylinderGeometry(0.09, 0.09, 0.14, 10), ye, RAFT, [0, 2.38, 0]);
  const p = person('#ffd21f'); p.position.set(1.05, 0.25, 0.1); p.scale.setScalar(0.8); RAFT.add(p); armPose(p, 160, 120); RAFT.userData.p = p;
})();
const DYE = (() => { const K = canvasTex(256, 256), g = K.g, R = rnd(5); for (let i = 0; i < 260; i++) { const u = R(), a = (R() - 0.5) * (0.5 + u), x = 40 + u * 180, y = 128 + a * 90 * u, r = 8 + R() * 22; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(150,240,60,.16)'); q.addColorStop(1, 'rgba(150,240,60,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } K.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false }), AREAG, [0, 0.004, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = 2; return m; })();

/* ---------- Küstenschiff (90 m) ---------- */
const SHIP = group(AREAG); SHIP.rotation.order = 'YXZ';
(function () {
  const sh = new T.Shape(); sh.moveTo(-44, -6.5); sh.lineTo(30, -6.5); sh.quadraticCurveTo(41, -5, 47, 0); sh.quadraticCurveTo(41, 5, 30, 6.5); sh.lineTo(-44, 6.5); sh.closePath();
  const hull = (d, y, m) => { const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 14 }); g.rotateX(-Math.PI / 2); mesh(g, m, SHIP, [0, y, 0]); };
  hull(1.6, 0, mStd('#8c2f2a', { roughness: 0.7 })); hull(5.2, 1.6, mStd('#1f3f63', { roughness: 0.6 })); hull(0.5, 6.8, mStd('#e8ecef', { roughness: 0.6 }));
  const wh = mStd('#f0f2f4', { roughness: 0.55 }), gl = mStd('#17212d', { roughness: 0.2, metalness: 0.4 }), dk = mStd('#6f3a2c', { roughness: 0.8 }), or = mStd('#f08a24');
  mesh(new T.BoxGeometry(14, 6, 11.5), wh, SHIP, [-34, 10.2, 0]); mesh(new T.BoxGeometry(11, 3, 11), wh, SHIP, [-34, 14.6, 0]); mesh(new T.BoxGeometry(9, 2.8, 13), wh, SHIP, [-33, 17.4, 0]); mesh(new T.BoxGeometry(9.1, 1.2, 13.1), gl, SHIP, [-32.9, 17.7, 0]);
  mesh(new T.CylinderGeometry(1.5, 1.8, 6, 16), or, SHIP, [-39, 19, 0]); mesh(new T.CylinderGeometry(0.18, 0.3, 9, 8), wh, SHIP, [-31, 23, 0]); mesh(new T.CylinderGeometry(0.25, 0.4, 12, 8), wh, SHIP, [38, 13, 0]);
  for (let i = 0; i < 4; i++) mesh(new T.BoxGeometry(12, 1.8, 9.5), i % 2 ? dk : mStd('#7d4a3a', { roughness: 0.8 }), SHIP, [-18 + i * 14, 8.1, 0]); mesh(new T.CylinderGeometry(1, 1.2, 3, 12), or, SHIP, [-27, 11, 7.2], [Math.PI / 2, 0, 0]);
})();
const WAKE = (() => { const K = canvasTex(256, 128), g = K.g, R = rnd(9); for (let i = 0; i < 900; i++) { const u = R(), y = 64 + (R() < 0.35 ? (R() - 0.5) * 14 : (R() < 0.5 ? -1 : 1) * (6 + u * 46 + R() * 6)), a = 0.32 * (1 - u); g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(250 - u * 244, y, 1 + R() * 3.4, 0, TAU); g.fill(); } K.t.needsUpdate = true; const m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false }), AREAG); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; })();
