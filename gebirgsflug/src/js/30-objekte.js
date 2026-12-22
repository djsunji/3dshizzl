// Gegenstände im Bild: Dejans Cessna 172 (cessna-172/src), nach Bildschirmgrösse vergrössert, ihr Schatten, Bahn und Spur am Boden,
// Höhenmarken über dem Pass, Kreis der Umkehrkurve, Luftströmung mit Auf- und Abwind in Farbe.
const OWN = group(scene); OWN.rotation.order = 'YXZ'; let PROP = null, OWNL = 0.0083;
(function makeOwn() {
  try {
    const C2 = makeC172(T), r = C2.root; r.rotation.z = 0;
    // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null;
    r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); OWNL = b.max.x - b.min.x; OWN.add(r);
  } catch (e) { console.error('C172', e); mesh(new T.CylinderGeometry(0.0005, 0.0005, 0.008, 12), mStd('#f2f4f7'), OWN, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.0015, 0.0002, 0.011), mStd('#f2f4f7'), OWN, [0.001, 0.0005, 0]); }
})();
const SHADOW = (() => {
  const K = canvasTex(128, 128), g = K.g, X = q => 64 + q * 9; g.filter = 'blur(2px)'; g.fillStyle = '#000'; g.fillRect(X(-4), 64 - 5, 72, 10); g.fillRect(X(0.6), X(-5.5), 14, 99); g.fillRect(X(-4), X(-1.7), 9, 31); K.t.needsUpdate = true;
  const geo = new T.PlaneGeometry(0.0142, 0.0142); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2;
  return { update(hdg) { const p = OWN.position, a = p.y - hAt(p.x, p.z), t = Math.max(0, a) / SUN.y, x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.45 * (1 - sstep(0.08, 0.5, a)); m.visible = OWN.visible && o > 0.01; if (!m.visible) return; m.position.set(x, hAt(x, z) + 0.0015, z); m.rotation.y = headRot(hdg); m.scale.setScalar(OWN.scale.x); m.material.opacity = o; } };
})();
const headRot = t => (90 - t) * DEG;
function spinFans(dt) { if (PROP) PROP.rotation.x += dt * 40; }

/* ---------- Bahn, Spur am Boden, geflogener Weg ---------- */
const MAG = '#e0257a', AMB = '#ffb21e', RED = '#ff3b4a', GRN = '#3ddc7f';
const PATHL = tubes(3.2), PATHG = tubes(1.6), DROP = tubes(1.4), TRAIL = { mesh: tubes(3.6), pts: [] }; PATHL.renderOrder = 6; PATHG.renderOrder = 3; DROP.renderOrder = 4; TRAIL.mesh.renderOrder = 7; scene.add(PATHL, PATHG, DROP, TRAIL.mesh);
flHooks.push(R => {
  const L = [], g = []; let cur = null, last = '', gi = -99;
  for (let i = 0; i < R.X.length; i += Math.abs(R.BANK[i]) > 8 ? 1 : 3) {
    const v = V(R.X[i], Y(R.FT[i]), R.Z[i]), c = R.PH[i] === 'rev' || R.PH[i] === 'back' ? AMB : MAG;
    if (c !== last) { if (cur) cur.p.push(v); cur = { p: [], c }; L.push(cur); last = c; } cur.p.push(v); if (i - gi >= 12) { gi = i; g.push(V(R.X[i], Y(R.G[i]) + 0.015, R.Z[i])); }
  }
  if (R.hit >= 0) L.push({ p: [-1, 1].map(s => V(R.X[R.hit] + s * 0.09, Y(R.FT[R.hit]) + 0.09, R.Z[R.hit])).concat(V(R.X[R.hit], Y(R.FT[R.hit]), R.Z[R.hit])), c: RED, closed: true });
  tubeGeo(L.filter(l => l.p.length > 1), PATHL.geometry); tubeGeo(g.length > 1 ? [{ p: g, c: '#ffffff', a: 0.55, dash: Math.round(g.length * 0.8) }] : [], PATHG.geometry); trailClear();
});
function trailClear() { TRAIL.pts = []; tubeGeo([], TRAIL.mesh.geometry); }
function trailAdd() {
  const a = S.ac, p = V(a.x, Y(a.ft), a.z), l = TRAIL.pts[TRAIL.pts.length - 1]; if (l && l.distanceTo(p) < 0.06) return;
  TRAIL.pts.push(p); if (TRAIL.pts.length > 600) TRAIL.pts.shift(); if (TRAIL.pts.length > 1) tubeGeo([{ p: TRAIL.pts, c: '#28b4ff', a: 0.15, a1: 0.95 }], TRAIL.mesh.geometry);
}
/* ---------- Höhe über dem Pass: 1,000 und 2,000 ft ---------- */
const GATE = tubes(2.6); GATE.renderOrder = 5; scene.add(GATE);
{ const L = [], X = d => PASS.x + d * 0.98, Z = d => PASS.z + d * 0.2, y = f => Y(PASS.ft + f);
  for (const [f, c] of [[1000, GRN], [2000, '#7cc4ff']]) L.push({ p: seg(V(X(-0.85), y(f), Z(-0.85)), V(X(0.85), y(f), Z(0.85)), 12), c }); for (const d of [-0.85, 0, 0.85]) L.push({ p: seg(V(X(d), d ? Math.max(hAt(X(d), Z(d)), y(0)) : y(0), Z(d)), V(X(d), y(2000), Z(d)), 16), c: '#ffffff', a: 0.7 }); tubeGeo(L, GATE.geometry); }
/* ---------- Kreis der Umkehrkurve in Flughöhe: rot, wo Gelände im Weg ist ---------- */
const RING = tubes(3); RING.renderOrder = 8; scene.add(RING); const RG = { r: 0, free: true, c: V(0, 0, 0), k: '' };
function drawRing() {
  const on = S.ring && S.mode !== 'leve' && !inCab(S.view); RING.visible = on; if (!on) return;
  const a = FL.rev >= 0 && S.ac.i >= FL.rev ? acAt(FL.rev * DT) : S.ac, k = [a.x.toFixed(2), a.z.toFixed(2), S.ias, S.bank, S.dT].join(); if (k === RG.k) return; RG.k = k;
  const r = turnR(tasOf(S.ias, a.ft, S.dT), S.bank), d = FL.dir || (S.side === 'left' ? 1 : -1), cx = a.x + Math.cos(a.hdg * DEG) * d * r, cz = a.z + Math.sin(a.hdg * DEG) * d * r, P = [], cs = []; let free = true;
  for (let t = 0; t <= 180; t += 5) { const b = (a.hdg - d * 90 + d * t) * DEG, x = cx + Math.sin(b) * r, z = cz - Math.cos(b) * r, ok = gFt(x, z) < a.ft - 150; if (!ok) free = false; P.push(V(x, Y(a.ft), z)); cs.push(ok ? [0.24, 0.86, 0.5] : [1, 0.23, 0.29]); }
  RG.r = r; RG.free = free; RG.c.copy(P[P.length >> 1]); tubeGeo([{ p: P, cs }], RING.geometry);
}
/* ---------- Luftströmung: Stromlinien durch das Windfeld, grün steigend, rot sinkend ---------- */
const AIR = flowTubes(3, 0.9); AIR.renderOrder = 5; AIR.material.uniforms.uB.value = 0.5; scene.add(AIR); let airK = '';
const airCol = f => { const u = clamp(Math.abs(f) / 350, 0, 1), c = f > 0 ? [0.2, 0.9, 0.48] : [1, 0.2, 0.26]; return c.map(v => lerp(0.93, v, u)); };
function drawAir() {
  const W = windNow(), k = S.mode === 'leve' ? W.breeze : W.wd + '|' + W.ws; if (k === airK) return; airK = k; const L = [];
  const run = (x, y, z, n, ds, keep) => { const p = [], cs = []; let c0 = y - hS(x, z); for (let i = 0; i < n; i++) { const w = windAt(x, z, y / FTK, W), h = Math.hypot(w.u, w.v); if (h < 0.8) break; p.push(V(x, y, z)); cs.push(airCol(w.fpm)); x += w.u / h * ds; z += w.v / h * ds; y = Math.max(hAt(x, z) + 0.06, y + clamp(w.w / h, -0.6, 0.6) * ds + (hS(x, z) + c0 - y) * keep); if (Math.abs(x) > 15.5 || Math.abs(z) > 15.5) break; } if (p.length > 5) L.push({ p, cs, a: 0.95, dash: p.length * ds / 0.95 }); };
  if (S.mode === 'leve') {
    const up = W.breeze === 'day', R = VROAD[3]; for (let i = 20; i < R.length - 20; i += 16) { const a = R[i], b = R[i + 6], l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
      for (const [o, h] of [[-0.25, 0.25], [0, 0.45], [0.25, 0.2]]) run(a.x + nx * o, hAt(a.x, a.z) + h, a.z + nz * o, 34, 0.06, 0);
      for (const s of [-1, 1]) { const o = s * (up ? 0.55 : 1.35); run(a.x + nx * o, hAt(a.x + nx * o, a.z + nz * o) + 0.08, a.z + nz * o, 24, 0.05, 0.3); } }
  } else if (W.ws) {
    const dx = -Math.sin(W.wd * DEG), dz = Math.cos(W.wd * DEG), cx = 1, cz = -1; for (let q = -6; q <= 6; q += 0.75) for (const h of [0.22, 0.6]) run(cx - dx * 8 - dz * q, hS(clamp(cx - dx * 8 - dz * q, -15, 15), clamp(cz - dz * 8 + dx * q, -15, 15)) + h, cz - dz * 8 + dx * q, 130, 0.12, 0.25);
  }
  tubeGeo(L, AIR.geometry);
}
// Senkrechte Linie zum Boden: Höhe über Grund
let dropK = ''; function drawDrop() { const a = S.ac; DROP.visible = !inCab(S.view) && a.ft - a.g > 200; if (!DROP.visible) return; const k = a.x.toFixed(2) + a.z.toFixed(2); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Y(a.g), a.z), 12), c: a.ft - a.g < 500 ? RED : '#ffffff', a: 0.8 }], DROP.geometry); }
// Der richtige Weg zum Pass (Lektion «Two valleys»)
const RIGHTL = tubes(3, {}); RIGHTL.renderOrder = 6; scene.add(RIGHTL); { const w = road(VAL.gott); tubeGeo([{ p: w.filter((q, i) => i % 3 === 0 && q.z > -9.4).map(q => V(q.x, Math.max(hAt(q.x, q.z) + 0.25, Y(7900)), q.z)), c: '#38a3ff' }], RIGHTL.geometry); }
/* ---------- Flugplatz Ambrì: Hallen und Häuser an den Stellen im Luftbild (Lage in Bildpunkten zu 1.333 m) ---------- */
(function ambri() {
  const X = q => 7.4 + (560 + q / 1.5) * 0.002, Z = q => 4.2 + (440 + q / 1.5) * 0.002, k = 0.001333, R = rng(77), pos = [], col = [], c = new T.Color();
  const tri = (a, b, d, q) => { pos.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) col.push(q.r, q.g, q.b); }, quad = (a, b, d, e, q) => { tri(a, b, d, q); tri(a, d, e, q); };
  const haus = (px, py, l, w, rot, h, roof, wall, gab) => {
    const x = X(px), z = Z(py), y = Math.min(hAt(x, z), hAt(x + l * k / 2, z), hAt(x, z + w * k / 2)) - 0.001, ca = Math.cos(rot * DEG), sa = Math.sin(rot * DEG), P = (u, v, t) => [x + (u * ca - v * sa) * k / 2, y + t / 1000, z + (u * sa + v * ca) * k / 2], W = c.clone().set(wall), D = W.clone().multiplyScalar(0.7), F = c.clone().set(roof), G = F.clone().multiplyScalar(0.78);
    quad(P(-l, w, 0), P(l, w, 0), P(l, w, h), P(-l, w, h), W); quad(P(l, -w, 0), P(-l, -w, 0), P(-l, -w, h), P(l, -w, h), D); quad(P(l, w, 0), P(l, -w, 0), P(l, -w, h), P(l, w, h), W); quad(P(-l, -w, 0), P(-l, w, 0), P(-l, w, h), P(-l, -w, h), D);
    const o = 1.08, g = h + gab; quad(P(-l * o, w * o, h - 0.3), P(l * o, w * o, h - 0.3), P(l * o, 0, g), P(-l * o, 0, g), F); quad(P(l * o, -w * o, h - 0.3), P(-l * o, -w * o, h - 0.3), P(-l * o, 0, g), P(l * o, 0, g), G); tri(P(l, w, h), P(l, -w, h), P(l, 0, g), W); tri(P(-l, -w, h), P(-l, w, h), P(-l, 0, g), D);
  };
  for (const [x, y, l, w, r, h, a, b] of [[1140, 252, 88, 62, 13, 13, '#6f757d', '#aab0b6'], [75, 203, 128, 42, 8, 11, '#c4c8c8', '#d9d6cc'], [185, 215, 52, 42, 8, 8, '#8d7f70', '#cfc8ba'], [264, 298, 32, 72, 12, 9, '#c7ccd2', '#d5d2ca'], [219, 302, 18, 52, 12, 7, '#77797c', '#cfcac0'], [454, 269, 58, 20, 8, 7, '#7c7a72', '#cdc7b8'], [776, 406, 36, 44, 8, 8, '#a9bac6', '#d9d9d4'], [780, 368, 36, 26, 8, 8, '#9fb0bd', '#d9d9d4'], [277, 160, 20, 22, 8, 6, '#dfe2e4', '#c9c9c6'], [950, 192, 26, 40, 10, 8, '#e2e3e2', '#cfcfca']]) haus(x, y, l, w, r, h, a, b, 1.6);
  for (const [cx, cy, sx, sy, n] of [[590, 415, 60, 18, 12], [700, 445, 70, 14, 12], [410, 420, 40, 36, 12], [1015, 455, 55, 22, 14], [1090, 425, 24, 24, 5], [250, 400, 40, 18, 7], [540, 460, 30, 12, 6]]) for (let i = 0; i < n; i++) haus(cx + (R() * 2 - 1) * sx, cy + (R() * 2 - 1) * sy, 8 + R() * 4, 6.5 + R() * 2.5, 8 + (R() < 0.3 ? 90 : 0) + R() * 12, 5 + R() * 3, ['#8a4b3c', '#7a6a60', '#6c6f73', '#a0664e'][Math.floor(R() * 4)], ['#efe9dc', '#e6dcc4', '#d9d5cc', '#b98f68'][Math.floor(R() * 4)], 3);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); mesh(g, m, scene); themeHooks.push(d => m.color.set(d ? '#4a5876' : '#ffffff'));
})();
