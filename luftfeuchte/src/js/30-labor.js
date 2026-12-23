// Labor auf dem Vorfeld: 1 kg Luft im Glaskasten mit Wassermolekülen, Messglas und Thermometer; Eis, Wasser und Dampf auf drei Sockeln;
// Psychrometer und Taupunktspiegel; Wassertropfen und Reif; Cessna 172.
const LAB = { x: -150, z: 262 };
const M = {
  wh: mStd('#eef1f3', { roughness: 0.55 }), zn: mStd('#aab2ba', { roughness: 0.42, metalness: 0.65 }), al: mStd('#d3d8dd', { roughness: 0.24, metalness: 0.85 }), dk: mStd('#23282e', { roughness: 0.6 }), gr: mStd('#6d7782', { roughness: 0.6 }), pl: mStd('#39434f', { roughness: 0.7 }),
  glass: new T.MeshStandardMaterial({ color: lin('#cfe6f2'), roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.075, depthWrite: false, side: T.DoubleSide }), tube: new T.MeshStandardMaterial({ color: lin('#8fa9ba'), roughness: 0.04, transparent: true, opacity: 0.13, depthWrite: false }),
  cloth: mStd('#f7f7f4', { roughness: 1 }), water: new T.MeshStandardMaterial({ color: lin('#4b9fdb'), roughness: 0.05, transparent: true, opacity: 0.62, depthWrite: false }), brass: mStd('#b9954e', { roughness: 0.35, metalness: 0.8 }), blk: mStd('#101316', { roughness: 0.4 }), card: mStd('#fbfbf8', { roughness: 0.8 }), fin: mStd('#8d97a1', { roughness: 0.4, metalness: 0.7 }),
};
const NLAB = Object.values(M).filter(m => !m.transparent); for (const m of NLAB) NDIM.push([m, 0.5]);
const bx = (p, l, h, w, m, x, y, z, r) => mesh(new T.BoxGeometry(l, h, w), m, p, [x, y, z], r), cy = (p, r, h, m, x, y, z, rot, r2) => mesh(new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, 40), m, p, [x, y, z], rot);
function rod(p, a, b, r, m) { const A = V(...a), B = V(...b), d = B.clone().sub(A), o = mesh(new T.CylinderGeometry(r, r, d.length(), 12), m, p); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; }
const lathe = (pts, m, p, pos, a0, a1, n) => mesh(new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), n || 48, a0 || 0, a1 || TAU), m, p, pos);
function slab(l, h, w, r) { const s = new T.Shape(), a = l / 2 - r, b = w / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, TAU); const c = 0.006, g = new T.ExtrudeGeometry(s, { depth: h - 2 * c, bevelEnabled: true, bevelSize: c, bevelThickness: c, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, c, 0); return g; }
const shadows = g => { g.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
function lcd(p, w, h, pos, rot) { const k = canvasTex(256, Math.round(256 * h / w)), m = new T.MeshStandardMaterial({ map: k.t, roughness: 0.3, emissive: 0xffffff, emissiveMap: k.t, emissiveIntensity: 0.25 }), o = mesh(new T.PlaneGeometry(w, h), m, p, pos, rot); let last = ''; return { o, set(a, b) { const s = a + '|' + b; if (s === last) return; last = s; const g = k.g, W = k.c.width, H = k.c.height; g.fillStyle = '#b9cbb4'; g.fillRect(0, 0, W, H); g.fillStyle = '#13201a'; g.textAlign = 'center'; g.font = `700 ${Math.round(H * 0.46)}px ` + FONT; g.fillText(a, W / 2, H * 0.54); g.font = `600 ${Math.round(H * 0.20)}px ` + FONT; g.fillText(b, W / 2, H * 0.86); k.t.needsUpdate = true; } }; }

/* ---------- Wassermolekül: ein Sauerstoff, zwei Wasserstoffe (104,5°), als Vielfaches gezeichnet ---------- */
function molGeo(k, d) {
  const P = [], N = [], K = [], add = (g, c) => { g = g.index ? g.toNonIndexed() : g; const q = new T.Color(c).convertSRGBToLinear(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) K.push(q.r, q.g, q.b); }, a = 52.25 * DEG;
  add(new T.IcosahedronGeometry(0.0105 * k, d), '#1f7fe8'); for (const s of [-1, 1]) add(new T.IcosahedronGeometry(0.0068 * k, d).translate(s * Math.sin(a) * 0.0118 * k, -Math.cos(a) * 0.0118 * k, 0), '#f4f8ff');
  const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); r.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return r;
}
const molM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0, emissive: 0x0b2a55, emissiveIntensity: 0.35 });
function mols(n, k, parent, d) {
  const im = new T.InstancedMesh(molGeo(k, d === undefined ? 1 : d), molM, n), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = V(1, 1, 1), p = V(0, 0, 0); im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); parent.add(im);
  im.put = (i, x, y, z, sc, a, b) => { m4.compose(p.set(x, y, z), q.setFromEuler(e.set(a, b, a * 0.7)), s.setScalar(sc)); im.setMatrixAt(i, m4); }; im.done = () => { im.instanceMatrix.needsUpdate = true; }; return im;
}
// Hin und her zwischen 0 und 1
const tri = x => { x = ((x % 2) + 2) % 2; return x < 1 ? x : 2 - x; };

/* ---------- Tropfen: flache Kuppen auf einer Fläche, jede mit eigener Endgrösse; k = 0 … 1 lässt sie wachsen ---------- */
const dropGeo = (() => { const g = new T.SphereGeometry(1, 14, 7, 0, TAU, 0, Math.PI / 2); g.scale(1, 0.62, 1); return g; })();
const dropM = new T.MeshStandardMaterial({ color: lin('#dbeefa'), roughness: 0.03, metalness: 0.15, transparent: true, opacity: 0.5, envMapIntensity: 1.7 });
dropM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <output_fragment>', 'float rim = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0); diffuseColor.a = mix(0.30, 0.92, pow(rim, 1.7)); outgoingLight = mix(outgoingLight * 1.05, outgoingLight * 0.42, smoothstep(0.35, 0.85, rim)) + vec3(1.0) * pow(max(dot(normalize(vNormal), normalize(vec3(-0.35, 0.75, 0.55))), 0.0), 60.0) * 1.4;\n#include <output_fragment>'); };
// L: [[Punkt, Normale, Halbmesser], …]
function drops(L, parent) {
  const n = L.length, im = new T.InstancedMesh(dropGeo, dropM, n), m4 = new T.Matrix4(), q = new T.Quaternion(), up = V(0, 1, 0), s = V(1, 1, 1), th = L.map(() => rnd()); im.frustumCulled = false; im.renderOrder = 6; parent.add(im); let last = -1;
  im.grow = k => { if (Math.abs(k - last) < 0.004) return; last = k; im.visible = k > 0.002; if (!im.visible) return; for (let i = 0; i < n; i++) { const u = clamp((k - th[i] * 0.45) / 0.55, 0, 1); s.setScalar(Math.max(1e-5, L[i][2] * Math.pow(u, 0.6))); m4.compose(L[i][0], q.setFromUnitVectors(up, L[i][1]), s); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; }; im.grow(0); return im;
}
// Punkte mit Abstand: neuer Tropfen nur, wenn er keinen alten berührt
function scatter(n, u1, v1, r0, r1, big) { const L = [], cell = r1 * 2.2, H = new Map(); for (let t = 0; t < n * 9 && L.length < n; t++) { const u = rnd() * u1, v = rnd() * v1, r = lerp(r0, r1, Math.pow(rnd(), big || 3)), a = Math.floor(u / cell), b = Math.floor(v / cell); let ok = true; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (const q of H.get((a + i) + ',' + (b + j)) || []) if (Math.hypot(q[0] - u, q[1] - v) < (q[2] + r) * 1.03) { ok = false; break; } if (!ok) continue; const k = a + ',' + b; if (!H.has(k)) H.set(k, []); H.get(k).push([u, v, r]); L.push([u, v, r]); } return L; }

/* ---------- Skala mit Strichen und Zahlen ---------- */
function scale(parent, w, h, pos, a, b, st, big, fs, unit, left) {
  const k = canvasTex(160, Math.round(160 * h / w), (g, W, H) => { g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, W, H); g.fillStyle = '#1b2430'; g.textBaseline = 'middle'; g.font = `700 ${fs}px ` + FONT; for (let v = a; v <= b + 1e-6; v += st) { const y = H - (v - a) / (b - a) * H, B = Math.abs(v / big - Math.round(v / big)) < 1e-6, L = B ? 40 : 20; g.fillRect(left ? 0 : W - L, clamp(y - 1.5, 0, H - 3), L, B ? 6 : 3); if (B) { g.textAlign = left ? 'left' : 'right'; g.fillText(sgn(v) + (v === b && unit ? '' : ''), left ? 50 : W - 50, clamp(y, fs * 0.5, H - fs * 0.5)); } } });
  const m = new T.MeshStandardMaterial({ map: k.t, roughness: 0.8 }); NDIM.push([m, 0.5]); return mesh(new T.PlaneGeometry(w, h), m, parent, pos);
}

/* ---------- 1 kg Luft ---------- */
const BOX = (() => {
  const g = group(scene, [LAB.x, 0, LAB.z]), f = group(g), y0 = 0.42, X = 0.5, HM0 = 1.42, GMAX = 38, GH = 1.33, TH = 1.33, T0 = -30, T1 = 40, molN = 1100, PER = 0.05;
  mesh(slab(2.62, 0.40, 1.36, 0.10), M.pl, f, [0, 0, 0]); mesh(slab(1.10, 0.024, 1.10, 0.03), M.al, f, [0, 0.398, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { rod(f, [x * 0.512, y0, z * 0.512], [x * 0.512, y0 + HM0, z * 0.512], 0.010, M.al); cy(f, 0.016, 0.02, M.al, x * 0.512, y0 + HM0 + 0.008, z * 0.512); } for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bx(f, a ? 0.012 : 1.02, 0.012, a ? 1.02 : 0.012, M.al, a * 0.512, y0 + HM0, b * 0.512);
  const pane = []; for (const [x, z, r] of [[0, -0.5, 0], [0, 0.5, 0], [-0.5, 0, Math.PI / 2], [0.5, 0, Math.PI / 2]]) { const p = mesh(new T.PlaneGeometry(1, HM0), M.glass, g, [x, y0 + HM0 / 2, z], [0, r, 0]); p.renderOrder = z > 0 ? 9 : 2; pane.push(p); }
  // Deckel: Rahmen mit Glas, gleitet, damit der Druck gleich bleibt
  const lid = group(g), lf = group(lid); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) bx(lf, a ? 0.03 : 0.99, 0.026, a ? 0.99 : 0.03, M.al, a * 0.48, 0.013, b * 0.48); rod(lf, [-0.12, 0.03, 0], [-0.12, 0.075, 0], 0.007, M.al); rod(lf, [0.12, 0.03, 0], [0.12, 0.075, 0], 0.007, M.al); rod(lf, [-0.13, 0.075, 0], [0.13, 0.075, 0], 0.010, M.dk); const lg = mesh(new T.PlaneGeometry(0.96, 0.96), M.glass, lid, [0, 0.010, 0], [-Math.PI / 2, 0, 0]); lg.renderOrder = 8;
  // Luftteilchen blass, Wassermoleküle blau und weiss
  const aM = new T.MeshStandardMaterial({ color: lin('#c3cad2'), roughness: 0.6, transparent: true, opacity: 0.55 }), nA = 420, air = new T.InstancedMesh(new T.IcosahedronGeometry(0.0058, 1), aM, nA); air.frustumCulled = false; g.add(air); air.renderOrder = 3;
  const wat = mols(molN, 1, g, 1), Q = []; for (let i = 0; i < molN + nA; i++) { const a = rnd() * TAU, b = Math.acos(2 * rnd() - 1), v = 0.10 + 0.08 * rnd(); Q.push([rnd() * 2, rnd() * 2, rnd() * 2, Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v * 1.1, Math.sin(b) * Math.sin(a) * v, rnd() * 9, rnd() * 9]); }
  // Messglas: Dampf hellblau, ausgeschiedenes Wasser dunkelblau, roter Ring = Höchstmenge
  const gx = 0.93, gz = 0.12, R = 0.078, yG = y => y0 + y / GMAX * GH; lathe([[R + 0.012, 0], [R + 0.014, 0.012], [R, 0.018]], M.al, f, [gx, 0.402, gz]); const tube = lathe([[R, 0], [R, GH + 0.03], [R + 0.006, GH + 0.034], [R + 0.006, GH + 0.04], [R - 0.004, GH + 0.04]], M.tube, g, [gx, y0, gz]); tube.renderOrder = 8;
  const mV = new T.MeshStandardMaterial({ color: lin('#2f95ea'), roughness: 0.25, transparent: true, opacity: 0.86, emissive: lin('#1c6fb8'), emissiveIntensity: 0.25 }), mL = new T.MeshStandardMaterial({ color: lin('#123f9c'), roughness: 0.2, emissive: lin('#0a2b78'), emissiveIntensity: 0.4 }), cV = cy(g, R - 0.007, 1, mV, gx, 0, gz), cL = cy(g, R - 0.007, 1, mL, gx, 0, gz); cV.renderOrder = 4;
  const ring = group(g, [gx, 0, gz]), rM = new T.MeshStandardMaterial({ color: lin('#e0242f'), roughness: 0.35, emissive: lin('#a00f1a'), emissiveIntensity: 0.4 }); mesh(new T.TorusGeometry(R + 0.010, 0.0075, 12, 56), rM, ring, null, [Math.PI / 2, 0, 0]); bx(ring, 0.05, 0.010, 0.012, rM, -R - 0.03, 0, 0);
  scale(f, 0.115, GH, [gx + 0.155, y0 + GH / 2, gz - 0.01], 0, GMAX, 1, 5, 60, 'g', true); bx(f, 0.125, GH + 0.02, 0.012, M.wh, gx + 0.155, y0 + GH / 2, gz - 0.018); bx(f, 0.03, 0.02, 0.03, M.al, gx + 0.10, y0 + GH - 0.1, gz - 0.02); bx(f, 0.03, 0.02, 0.03, M.al, gx + 0.10, y0 + 0.2, gz - 0.02);
  // Thermometer mit Taupunktmarke
  const tx = -0.90, tz = 0.12, yT = v => y0 + 0.07 + (clamp(v, T0, T1) - T0) / (T1 - T0) * (TH - 0.08), redM = new T.MeshStandardMaterial({ color: lin('#d3122c'), roughness: 0.3, emissive: lin('#a00d20'), emissiveIntensity: 0.45 });
  const tt = cy(g, 0.022, TH, M.tube, tx, y0 + 0.05 + TH / 2, tz); tt.renderOrder = 8; const bl = mesh(new T.SphereGeometry(0.036, 28, 18), redM, g, [tx, y0 + 0.035, tz]), col = cy(g, 0.0125, 1, redM, tx, 0, tz); void bl; scale(f, 0.115, TH - 0.08, [tx - 0.115, (yT(T0) + yT(T1)) / 2, tz - 0.01], T0, T1, 2, 10, 60, '', false); bx(f, 0.125, TH + 0.02, 0.012, M.wh, tx - 0.115, y0 + 0.05 + TH / 2, tz - 0.018); cy(f, 0.028, 0.02, M.al, tx, y0 + 0.06 + TH, tz); cy(f, 0.05, 0.012, M.al, tx, 0.406, tz);
  const tdM = new T.MeshStandardMaterial({ color: lin('#1d6fe0'), roughness: 0.35, emissive: lin('#0d4bb0'), emissiveIntensity: 0.5 }), mk = group(g, [tx, 0, tz]); mesh(new T.ConeGeometry(0.026, 0.075, 4), tdM, mk, [0.066, 0, 0.0], [0, 0, Math.PI / 2]); mesh(new T.TorusGeometry(0.0245, 0.0045, 10, 40), tdM, mk, null, [Math.PI / 2, 0, 0]);
  // Wasserschale mit Pfeilen: hinaus und zurück
  const pan = group(g, [0, y0, 0.02]); lathe([[0, 0.004], [0.24, 0.004], [0.262, 0.045], [0.268, 0.045], [0.247, 0], [0, 0]], M.al, pan); cy(pan, 0.252, 0.002, M.water, 0, 0.034, 0);
  const arrow = (c, sx) => { const m = new T.MeshStandardMaterial({ color: lin(c), roughness: 0.4, emissive: lin(c), emissiveIntensity: 0.35 }), a = group(pan, [sx, 0.06, 0.05]), s = cy(a, 0.019, 1, m, 0, 0.5, 0), h = mesh(new T.ConeGeometry(0.044, 0.085, 28), m, a); return { a, set(L, up) { L = Math.max(0.02, L); s.scale.y = L; s.position.y = L / 2 + (up ? 0 : 0.08); h.position.y = up ? L + 0.04 : 0.04; h.rotation.x = up ? 0 : Math.PI; a.visible = L > 0.025; } }; }, aU = arrow('#ff9f1c', -0.09), aD = arrow('#1d6fe0', 0.09);
  // kalte Flasche
  const can = group(g, [0, y0, 0.08]), CP = [[0, 0], [0.085, 0], [0.092, 0.010], [0.092, 0.36], [0.088, 0.40], [0.062, 0.45], [0.040, 0.475], [0.036, 0.50]]; lathe(CP, mStd('#b9c4cf', { roughness: 0.30, metalness: 0.75 }), can, null, 0, 0, 72); cy(can, 0.041, 0.045, M.dk, 0, 0.52, 0); lathe([[0.0925, 0.30], [0.0929, 0.30], [0.0929, 0.325], [0.0925, 0.325]], mStd('#1d6fe0'), can);
  const cd = drops(scatter(TOUCH ? 1100 : 2200, TAU * 0.092, 0.355, 0.0012, 0.0062, 5).map(([u, v, r]) => { const a = u / 0.092, n = V(Math.cos(a), 0, Math.sin(a)); return [V(n.x * 0.092, 0.012 + v, n.z * 0.092), n, r]; }), can);
  // Tropfen auf der Rückwand und der linken Wand
  const wd = drops([...scatter(TOUCH ? 350 : 800, 0.96, 0.66, 0.002, 0.0085, 4).map(([u, v, r]) => [V(u - 0.48, y0 + 0.01 + v, -0.496), V(0, 0, 1), r]), ...scatter(TOUCH ? 200 : 450, 0.96, 0.66, 0.002, 0.0085, 4).map(([u, v, r]) => [V(-0.496, y0 + 0.01 + v, u - 0.48), V(1, 0, 0), r])], g);
  const fog = fogBox(g); fog.renderOrder = 5;
  bake(f); bake(lf); shadows(g); g.visible = false;
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), s1 = V(1, 1, 1), pv = V(0, 0, 0);
  function set(P, A, tm) {                                         // P: Rechnung, A: gezeigte Werte (fog, dew, can, up, dn), tm: Zeit für die Bewegung
    const H = Math.min(HM0 - 0.03, P.vol), n = P.vap / PER; lid.position.y = y0 + H;
    for (let i = 0; i < molN; i++) { const q = Q[i], s = clamp(n - i, 0, 1); wat.put(i, (tri(q[0] + q[3] * tm / 0.96) - 0.5) * 0.95, y0 + 0.02 + tri(q[1] + q[4] * tm / H) * (H - 0.045), (tri(q[2] + q[5] * tm / 0.96) - 0.5) * 0.95, Math.max(s, 1e-4), q[6] + tm * 1.1, q[7] + tm * 0.8); } wat.count = clamp(Math.ceil(n), 1, molN); wat.done();
    for (let i = 0; i < nA; i++) { const q = Q[molN + i]; air.setMatrixAt(i, m4.compose(pv.set((tri(q[0] + q[3] * tm / 0.96) - 0.5) * 0.95, y0 + 0.02 + tri(q[1] + q[4] * tm / H) * (H - 0.045), (tri(q[2] + q[5] * tm / 0.96) - 0.5) * 0.95), q4, s1)); } air.instanceMatrix.needsUpdate = true;
    const hv = P.vap / GMAX * GH, hl = Math.min(GMAX - P.vap, P.liq) / GMAX * GH; cV.scale.y = Math.max(1e-4, hv); cV.position.y = y0 + hv / 2; cL.visible = hl > 0.0006; cL.scale.y = Math.max(1e-4, hl); cL.position.y = y0 + hv + hl / 2; ring.position.y = yG(Math.min(GMAX, P.max)); 
    const y = yT(P.T); col.scale.y = y - y0 - 0.03; col.position.y = (y + y0 + 0.03) / 2; mk.position.y = yT(P.td); mk.visible = P.td > T0 - 0.5; ring.visible = true;
    pan.visible = S.pan; can.visible = S.can; if (S.pan) { aU.set(A.up, true); aD.set(A.dn, false); } if (S.can) cd.grow(A.can); wd.grow(A.dew); fog.set(A.fog, H, tm);
  }
  return { g, set, y0, yG, yT, gx, gz, tx, tz, ring, mk, wat, per: PER };
})();
// Nebel im Kasten: Strahl durch den Quader, Dichte aus dem 3D-Rauschen
function fogBox(parent) {
  const U1 = { tN: VU.tN, uK: { value: 0 }, uH: { value: 0.8 }, uT: { value: 0 }, uCL: { value: V(0, 0, 0) }, uNight: U.uNight }, m = new T.ShaderMaterial({ uniforms: U1, transparent: true, depthWrite: false, side: T.BackSide,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp sampler3D; uniform sampler3D tN; uniform float uK, uH, uT, uNight; uniform vec3 uCL; varying vec3 vP;
void main(){ vec3 b0 = vec3(-0.49, 0.0, -0.49), b1 = vec3(0.49, uH, 0.49), rd = normalize(vP - uCL), i0 = (b0 - uCL) / rd, i1 = (b1 - uCL) / rd, a = min(i0, i1), b = max(i0, i1); float t0 = max(max(a.x, max(a.y, a.z)), 0.0), t1 = min(b.x, min(b.y, b.z)); if (t1 <= t0) discard;
  float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), dt = (t1 - t0) / 26.0, Tr = 1.0; vec3 col = vec3(0.0);
  for (int i = 0; i < 26; i++) { vec3 p = uCL + rd * (t0 + (float(i) + j) * dt); vec3 q = p * 0.42 + vec3(uT * 0.006, -uT * 0.004, uT * 0.003); float n = texture(tN, q).r * 0.62 + texture(tN, q * 2.7 + 0.3).r * 0.38, h = p.y / uH;
    float d = clamp(0.35 + 1.9 * (n - 0.42) + 0.35 * (0.5 - h), 0.04, 1.4) * uK * 4.2, e = 1.0 - exp(-d * dt); float li = 0.66 + 0.34 * h - 0.25 * (n - 0.5); col += Tr * e * mix(vec3(0.70, 0.75, 0.80) * li * 1.15, vec3(0.03, 0.035, 0.045), uNight); Tr *= 1.0 - e; if (Tr < 0.02) break; }
  gl_FragColor = vec4(col / max(1.0 - Tr, 1e-3), 1.0 - Tr); }` });
  const g = new T.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const o = mesh(g, m, parent, [0, 0.42, 0]); const c = V(0, 0, 0);
  // Kasten in Metern: Ecken im Shader, daher wird die Geometrie und nicht das Netz gestreckt
  const base = Float32Array.from(g.attributes.position.array); let hL = -1;
  o.set = (k, H, tm) => { o.visible = k > 0.003 && GL2; if (!o.visible) return; U1.uK.value = k; U1.uT.value = tm; if (Math.abs(H - hL) > 1e-3) { hL = H; U1.uH.value = H; const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, base[3 * i] * 0.98, base[3 * i + 1] * H, base[3 * i + 2] * 0.98); a.needsUpdate = true; } o.parent.updateWorldMatrix(true, false); o.updateWorldMatrix(false, false); U1.uCL.value.copy(o.worldToLocal(c.copy(camera.position))); }; return o;
}

/* ---------- Eis, Wasser, Dampf: Moleküle auf drei Sockeln ---------- */
const PHA = (() => {
  const g = group(scene, [LAB.x, 0, LAB.z]), f = group(g), XP = [-0.98, 0, 0.98], y0 = 0.62, K = 3.1, NS = 44, NV = 40, all = mols(NS * 3 + NV, K, g, 2);
  for (const x of XP) { lathe([[0, 0], [0.33, 0], [0.33, 0.02], [0.30, 0.05], [0.30, y0 - 0.05], [0.33, y0 - 0.02], [0.33, y0], [0, y0]], M.pl, f, [x, 0, 0], 0, 0, 64); lathe([[0.30, y0], [0.305, y0 + 0.004], [0, y0 + 0.004]], M.al, f, [x, 0, 0], 0, 0, 64); }
  // Schale fürs Wasser, Glocke für den Dampf
  const bowl = lathe([[0, 0.006], [0.20, 0.006], [0.255, 0.05], [0.27, 0.12], [0.27, 0.27], [0.277, 0.27], [0.277, 0.12], [0.26, 0.04], [0.20, 0], [0, 0]], M.tube, g, [XP[1], y0 + 0.005, 0]); bowl.renderOrder = 8; const wtr = lathe([[0, 0], [0.19, 0], [0.245, 0.045], [0.262, 0.12], [0.262, 0.205], [0, 0.205]], new T.MeshStandardMaterial({ color: lin('#5fb0ea'), roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false }), g, [XP[1], y0 + 0.012, 0]); wtr.renderOrder = 7;
  const bell = lathe([[0.285, 0], [0.285, 0.50], [0.26, 0.62], [0.19, 0.72], [0.08, 0.775], [0.02, 0.78]], M.tube, g, [XP[2], y0 + 0.005, 0]); bell.renderOrder = 8;
  // Plätze: Gitter aus Sechserringen, Flüssigkeit dicht und beweglich, Dampf frei
  const LAT = []; { const a = 0.092, dy = 0.082; for (let k = 0; k < 4; k++) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const s of [0, 1]) { const x = a * (1.5 * i) + (s ? a : 0), z = a * Math.sqrt(3) * (j + i / 2), r = Math.max(Math.abs(x), Math.abs(x * 0.5 + z * 0.866), Math.abs(x * 0.5 - z * 0.866)); if (r < 0.185) LAT.push([x, 0.045 + k * dy + (s ? 0.018 : 0), z, k * 9 + r]); } LAT.sort((p, q) => p[3] - q[3]); }
  const LIQ = []; for (let t = 0; t < 9000 && LIQ.length < NS + NV; t++) { const a = rnd() * TAU, r = 0.225 * Math.sqrt(rnd()), y = 0.03 + rnd() * 0.17, x = Math.cos(a) * r, z = Math.sin(a) * r; if (y < 0.07 && r > 0.19) continue; if (LIQ.every(p => Math.hypot(p[0] - x, p[1] - y, p[2] - z) > (t < 5000 ? 0.060 : 0.050))) LIQ.push([x, y, z]); }
  const GAS = []; for (let i = 0; i < NS + NV; i++) GAS.push([rnd() * 2, rnd() * 2, rnd() * 2, (rnd() - 0.5) * 0.5 + 0.35, (rnd() - 0.5) * 0.5 + 0.4, (rnd() - 0.5) * 0.5 - 0.35]);
  const N0 = Math.min(NS, LAT.length), rot = GAS.map(() => [rnd() * 6, rnd() * 6]), out = V(0, 0, 0);
  function home(ph, i, tm) {
    if (ph === 0) { const p = LAT[i % LAT.length], j = 0.0035; return out.set(XP[0] + p[0] + Math.sin(tm * 9 + i) * j, y0 + p[1] + Math.sin(tm * 8 + i * 2.1) * j, p[2] + Math.cos(tm * 9.5 + i) * j); }
    if (ph === 1) { const p = LIQ[i % LIQ.length], j = 0.017; return out.set(XP[1] + p[0] + Math.sin(tm * 1.3 + i * 1.7) * j, y0 + p[1] + Math.sin(tm * 1.7 + i * 2.3) * j * 0.7, p[2] + Math.cos(tm * 1.1 + i) * j); }
    const p = GAS[i], a = tri(p[0] + p[3] * tm) * 2 - 1, b = tri(p[2] + p[5] * tm) * 2 - 1, h = tri(p[1] + p[4] * tm), r = 0.17 * (1 - 0.35 * h * h); return out.set(XP[2] + a * r, y0 + 0.05 + h * 0.62, b * r);
  }
  // Wärmepfeile: rot hinein, orange hinaus
  const hot = (c) => { const m = new T.MeshStandardMaterial({ color: lin(c), roughness: 0.4, emissive: lin(c), emissiveIntensity: 0.55 }), a = group(g); for (let i = 0; i < 3; i++) { const b = group(a); b.rotation.y = [-0.75, 0, 0.75][i]; const q = group(b); q.userData.q = 1; mesh(new T.CylinderGeometry(0.016, 0.016, 0.16, 18), m, q, [0, 0, 0.08], [Math.PI / 2, 0, 0]); mesh(new T.ConeGeometry(0.038, 0.075, 24), m, q, [0, 0, 0.195], [Math.PI / 2, 0, 0]); } return a; }, HIN = hot('#f0342f'), HOUT = hot('#ff9a1f');
  // Wärmesäulen im wahren Verhältnis hinter den Sockeln entfallen: sie stehen in der Wertekarte
  bake(f); shadows(g); g.visible = false; const CYC = 11, A = V(0, 0, 0), B = V(0, 0, 0);
  function set(pr, tm) {
    const P = HM.PROC[pr], cyc = tm % CYC; let n = 0; for (let ph = 0; ph < 3; ph++) for (let i = 0; i < NS; i++) { if (i >= N0 && ph === 0) { all.put(n++, 0, -5, 0, 1e-4, 0, 0); continue; } const h = home(ph, i, tm); all.put(n++, h.x, h.y, h.z, 1, ph === 0 ? (i % 3) * 2.09 : rot[i][0] + tm * (ph === 1 ? 0.5 : 1.5), ph === 0 ? (i % 2) * 3.14 : rot[i][1] + tm * (ph === 1 ? 0.4 : 1.1)); }
    // Wanderer: starten nacheinander, fliegen im Bogen; am Ziel nehmen sie die nächsten freien Plätze ein
    for (let i = 0; i < NV; i++) { const s = 0.6 + i / NV * 7.2, u = smooth(cyc, s, s + 1.5), k = NS + i, h0 = home(P.a, P.a === 0 ? N0 + i : k, tm); A.copy(h0); const h1 = home(P.b, P.b === 0 ? N0 + i : k, tm); B.copy(h1); const x = lerp(A.x, B.x, u), arc = Math.sin(Math.PI * u) * (P.a + P.b === 2 ? 0.55 : 0.30); all.put(n++, x, lerp(A.y, B.y, u) + arc, lerp(A.z, B.z, u), (P.a === 0 || P.b === 0) && N0 + i >= LAT.length && (P.a === 0 ? u < 0.02 : u > 0.98) ? 1e-4 : 1, rot[i][0] + tm, rot[i][1] + tm); } all.done();
    const inn = P.q > 0, o = inn ? HIN : HOUT, w = inn ? P.a : P.b, ph = (tm * 0.55) % 1; HIN.visible = inn && cyc < 9.4; HOUT.visible = !inn && cyc < 9.6; o.position.set(XP[w], y0 + (w === 2 ? 0.3 : 0.12), 0); for (const b of o.children) { const q = b.children[0]; q.position.z = inn ? lerp(0.78, 0.60, ph) : lerp(0.34, 0.54, ph); q.rotation.y = inn ? Math.PI : 0; const e = Math.min(1, ph * 6, (1 - ph) * 6); q.scale.setScalar(0.55 + 0.45 * e); }
  }
  return { g, set, XP, y0 };
})();
