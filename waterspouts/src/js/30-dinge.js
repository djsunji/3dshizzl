// Dinge: Dejans Cessna 172 mit drehendem Propeller, Spannseile, gestreckte Luftsäule, Strömungslinien der Wirbel, Bahnen und Pfeile.
let C2 = null, PROP = null; const ACG = group(scene); ACG.rotation.order = 'YZX'; const ACB = group(ACG), ROPES = group(scene);
function needAC() {
  if (C2) return; try { C2 = makeC172(T); } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); return; }
  const r = C2.root;                                              // Meter, Nase nach +x; die Räder kommen auf y = 0
  r.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.55; } });
  const p = r.getObjectByName('propeller'); PROP = p ? p.children[0] : null; ACB.add(r); r.updateMatrixWorld(true); ACB.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(r), i = ACB.matrixWorld.clone().invert(); b.applyMatrix4(i); r.position.y -= b.min.y; r.position.x -= (b.min.x + b.max.x) / 2 + 0.6;
}
// Spannseile: Flügel und Heck zum Boden
const ropeM = mStd('#e8c33a', { roughness: 0.8 }); const PARK = V(-60, 0, 236);
for (const [x0, y0, z0, x1, z1] of [[0.75, 2.0, 3.1, 1.6, 4.4], [0.75, 2.0, -3.1, 1.6, -4.4], [-4.6, 0.75, 0, -5.9, 0]]) { const a = V(x0, y0, z0), b = V(x1, 0.02, z1), m = mesh(new T.CylinderGeometry(0.022, 0.022, a.distanceTo(b), 6), ropeM, ROPES); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; mesh(new T.CylinderGeometry(0.12, 0.14, 0.05, 14), mStd('#55585c'), ROPES, [x1, 0.03, z1]); }
ROPES.position.copy(PARK);

/* ---------- Pfeile ---------- */
const arrow = ([a, b], p, q, k) => { const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length() || 1; d.multiplyScalar(1 / l); const h = Math.min(k, l * 0.45), c = V(camera.position.x - q[0], camera.position.y - q[1], camera.position.z - q[2]).cross(d).normalize().multiplyScalar(h * 0.55); a.set([p, q]); b.set([[q[0] - d.x * h + c.x, q[1] - d.y * h + c.y, q[2] - d.z * h + c.z], q, [q[0] - d.x * h - c.x, q[1] - d.y * h - c.y, q[2] - d.z * h - c.z]]); };
const mkArr = (c, px, hid) => [fatLine(2, c, px, hid), fatLine(3, c, px, hid)], showArr = (A, on) => { A[0].visible = A[1].visible = on; };

/* ---------- Strömung im Wirbel: am Boden in Spiralen hinein, dann drehend nach oben ---------- */
const NF = 6, FLN = 110, FLOW = Array.from({ length: NF }, (_, i) => fatLine(FLN, '#ffffff', 4.5, 0.55)), FDOT = dots(NF * 5, 10), SINK = [0, 1].map(() => mkArr(C.vio, 5, 0.5));
const cBl = rgb('#2f8bff'), cRe = rgb('#ff5a3c'), mixC = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// u 0..1: erst Zustrom (u < 0.42), danach Aufstieg; R Halbmesser des Kerns, H gezeichnete Höhe
function flowPt(u, i, R, H, sg, top) {
  const a0 = i / NF * TAU, k = u < 0.42 ? u / 0.42 : 1, w = u < 0.42 ? 0 : (u - 0.42) / 0.58, r = u < 0.42 ? lerp(8.5, 1.25, Math.pow(k, 0.72)) * R : R * lerp(1.25, top, Math.pow(w, 0.8)), y = u < 0.42 ? R * (0.12 + 0.45 * k * k) : R * 0.57 + (H - R * 0.57) * Math.pow(w, 1.25);
  const a = a0 + sg * (u < 0.42 ? 2.6 * Math.pow(k, 2.2) : 2.6 + 9.5 * w * (1 - 0.35 * w)); return [r * Math.cos(a), y, r * Math.sin(a), w];
}
let flowK = '';
function flow(on, x, z, R, H, sg, top, ph, sink) {
  FLOW.forEach(l => { l.visible = on; }); FDOT.visible = on; SINK.forEach(a => showArr(a, on && sink)); if (!on) { flowK = ''; return; }
  const k = [x, z, R, H, sg, top].map(v => v.toFixed(1)).join(); if (k !== flowK) { flowK = k; FLOW.forEach((l, i) => { const L = [], K = []; for (let j = 0; j < FLN; j++) { const u = j / (FLN - 1), p = flowPt(u, i, R, H, sg, top); L.push([x + p[0], p[1], z + p[2]]); K.push(mixC(cBl, cRe, smooth(u, 0.30, 0.55))); } l.set(L, K); }); }
  const D = [], K = []; for (let i = 0; i < NF; i++) for (let j = 0; j < 5; j++) { const q = (ph + j / 5 + i * 0.037) % 1, u = q < 0.5 ? 0.42 * Math.pow(q / 0.5, 0.8) : 0.42 + 0.58 * Math.pow((q - 0.5) / 0.5, 1.1), p = flowPt(u, i, R, H, sg, top); D.push([x + p[0], p[1], z + p[2]]); K.push(mixC(cBl, cRe, smooth(u, 0.30, 0.55))); } FDOT.set(D, K);
  if (sink) SINK.forEach((a, i) => { const q = Math.atan2(camera.position.x - x, -(camera.position.z - z)) + i * Math.PI, r = R * 7.0, y = H * (0.80 - 0.06 * Math.sin(ph * TAU * 3)); arrow(a, [x + r * Math.cos(q), y, z + r * Math.sin(q)], [x + r * Math.cos(q), y - H * 0.42, z + r * Math.sin(q)], H * 0.08); });
}

/* ---------- Luftsäule strecken: gleiche Luft, höher und schmaler, dreht schneller ---------- */
const COLG = group(scene), NC = 8, COLL = Array.from({ length: NC }, () => fatLine(60, '#ffffff', 4, 0.5)), RINGS = [0, 0.25, 0.5, 0.75, 1].map(() => fatLine(73, C.amber, 3.5, 0.4)), CDOT = dots(NC * 5, 10), CARR = [mkArr(C.red, 7, 0.8), mkArr(C.blue, 6, 0.8), mkArr(C.blue, 6, 0.8)];
const colM = ovMat('#ffb87a', 0.20, 0.10); const colC = mesh(new T.CylinderGeometry(1, 1, 1, 64, 1, true), colM, COLG); over(COLG); colC.renderOrder = 12;
let colS = 1, colA = 0;
function columnDraw(on, dt) {
  COLG.visible = on; COLL.forEach(l => { l.visible = on; }); RINGS.forEach(l => { l.visible = on; }); CDOT.visible = on; CARR.forEach(a => showArr(a, on)); if (!on) return;
  colS += (S.str - colS) * (dt ? 1 - Math.exp(-dt * 2.4) : 1); const q = WD.column(colS), sg = 1, x = 0, z = -170; colA += dt * TAU / q.turn * 6; const y0 = 3;
  colC.position.set(x, y0 + q.h / 2, z); colC.scale.set(q.r, q.h, q.r); const D = [], K = [];
  COLL.forEach((l, i) => { const L = [], CC = [], a0 = i / NC * TAU - colA; for (let j = 0; j < 60; j++) { const u = j / 59, a = a0 - u * 1.4; L.push([x + q.r * Math.cos(a), y0 + q.h * u, z + q.r * Math.sin(a)]); CC.push(i ? rgb('#ffffff') : rgb('#e0364b')); } l.set(L, CC); for (let j = 0; j < 5; j++) { const u = (j + 0.5) / 5, a = a0 - u * 1.4; D.push([x + q.r * Math.cos(a), y0 + q.h * u, z + q.r * Math.sin(a)]); K.push(i ? cRe : rgb('#e0364b')); } }); CDOT.set(D, K);
  RINGS.forEach((l, i) => { const L = []; for (let j = 0; j <= 72; j++) { const a = j / 72 * TAU; L.push([x + q.r * Math.cos(a), y0 + q.h * i / 4, z + q.r * Math.sin(a)]); } l.set(L); });
  arrow(CARR[0], [x, y0 + q.h + 4, z], [x, y0 + q.h + 34, z], 9); arrow(CARR[1], [x - q.r - 34, 12, z], [x - q.r - 5, 12, z], 8); arrow(CARR[2], [x + q.r + 34, 12, z], [x + q.r + 5, 12, z], 8); void sg;
}

/* ---------- Bahnen ---------- */
const TRK = fatLine(900, '#ffffff', 4, 0.5), GSL = fatLine(40, '#ffffff', 2.5, 0.25), RTE = [fatLine(60, C.red, 4.5, 0.6), fatLine(120, C.green, 4.5, 0.6)], DRF = mkArr(C.blue, 5, 0.6), WNDA = [mkArr(C.blue, 6, 0.7), mkArr(C.blue, 6, 0.7), mkArr(C.blue, 6, 0.7), mkArr(C.blue, 6, 0.7)];
{ const D = [], y = 380; for (let i = 0; i < 60; i++) D.push([lerp(-5200, 5200, i / 59), y, -170 - 300 * (Math.sin(lerp(-5200, 5200, i / 59) / 2700 + 0.6) - 0.565)]); RTE[0].set(D); const cu = new T.CatmullRomCurve3([V(-5200, y, 900), V(-3800, y, 2300), V(-1500, y, 3300), V(1500, y, 3300), V(3800, y, 2700), V(5200, y, 2100)]); RTE[1].set(cu.getPoints(119).map(p => p.toArray())); }
