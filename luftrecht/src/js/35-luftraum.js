// Blockbild (1 Einheit = 1 km, Höhe gleich massstäblich): Staat B, Staat A, Küstenmeer 12 NM = 22,2 km, hohe See.
// Drei Lufträume mit Wänden nach oben offen, Flüge je Szenario (S.sc). Flugzeuge rund 100-fach vergrössert.
const BX = 66, BZ = 27, NM12 = 22.224;
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(h2(i, j), h2(i + 1, j), a), lerp(h2(i, j + 1), h2(i + 1, j + 1), a), b); };
const fbm = (x, y) => n2(x, y) * 0.5 + n2(x * 2.1, y * 2.1) * 0.25 + n2(x * 4.3, y * 4.3) * 0.125 + n2(x * 8.7, y * 8.7) * 0.0625;
const coast = z => 9 + 2.6 * Math.sin(z * 0.17 + 0.6) + 1.2 * Math.sin(z * 0.43), border = z => -31 + 2.2 * Math.sin(z * 0.14 + 2) + 0.9 * Math.sin(z * 0.37), limit = z => coast(z) + NM12;
const APT = { A: [-6, 9], B: [-50, 6] }, flat = (x, z) => { let k = 1; for (const a of Object.values(APT)) k = Math.min(k, smooth(Math.hypot((x - a[0]) * 0.55, (z - a[1]) * 1.4), 2.2, 4.4)); return k; };
function landH(x, z) {
  const c = coast(z) - x; if (c < 0) return -0.25 - Math.min(2.2, -c * 0.16) - 0.25 * fbm(x * 0.2, z * 0.2);
  const m = smooth(Math.abs(x + 33 - z * 0.12), 15, 2) * smooth(z, 30, -8), hill = fbm(x * 0.13 + 7, z * 0.13 + 3); return 0.10 + smooth(c, 0, 9) * (hill * 0.95 * (0.35 + 0.65 * flat(x, z)) * flat(x, z) + m * (1.0 + 4.6 * Math.pow(fbm(x * 0.19 + 20, z * 0.19), 1.5)) * flat(x, z)) + 0.12;
}
(() => { // Gelände mit Farben, Seitenflächen, Meer
  const NX = 220, NZ = 90, P = [], C = [], I = [], c = new T.Color(), pal = { sand: '#e6d6a3', g1: '#8fb765', g2: '#a9c46f', g3: '#d2c77a', wood: '#4f8250', rock: '#9a9488', snow: '#f6f8fb', sea: '#2f6f96' };
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = lerp(-BX, BX, i / NX), z = lerp(-BZ, BZ, j / NZ), h = landH(x, z); P.push(x, h, z); const d = coast(z) - x;
    if (h < 0) c.set(pal.sea).lerp(new T.Color(pal.sand), smooth(d, -3, 0) * 0.8); else if (d < 0.9) c.set(pal.sand); else { const cx = Math.floor(x * 0.62 + 0.25 * z), cz = Math.floor(z * 0.8 - 0.2 * x), q = h2(cx, cz); c.set(q < 0.4 ? pal.g1 : q < 0.72 ? pal.g2 : pal.g3); if (fbm(x * 0.33 + 40, z * 0.33) > 0.52 && flat(x, z) > 0.6) c.set(pal.wood); c.lerp(new T.Color(pal.rock), smooth(h, 1.3, 2.1)); c.lerp(new T.Color(pal.snow), smooth(h, 2.5, 3.1)); }
    C.push(c.r, c.g, c.b); if (i && j) { const k = j * (NX + 1) + i; I.push(k - NX - 2, k - 1, k, k - NX - 2, k, k - NX - 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), AG); m.castShadow = false;
  const side = (pts, col) => { const q = [], ix = []; pts.forEach((p, i) => { q.push(p[0], p[1], p[2], p[0], -4.2, p[2]); if (i) { const k = i * 2 - 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }); const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); e.setIndex(ix); e.computeVertexNormals(); const o = mesh(e, new T.MeshStandardMaterial({ color: col, side: T.DoubleSide, roughness: 1 }), AG); o.castShadow = false; };
  const row = (n, f) => { const o = []; for (let i = 0; i <= n; i++) o.push(f(i / n)); return o; }, at = (x, z) => [x, landH(x, z), z];
  side(row(NX, u => at(lerp(-BX, BX, u), BZ)), '#a98a63'); side(row(NX, u => at(lerp(-BX, BX, u), -BZ)), '#a98a63'); side(row(NZ, u => at(-BX, lerp(-BZ, BZ, u))), '#9d7f5a'); side(row(NZ, u => at(BX, lerp(-BZ, BZ, u))), '#9d7f5a'); box(AG, BX * 2 + 1.2, 0.8, BZ * 2 + 1.2, '#3a4660', 0, -4.6, 0);
  const wM = new T.MeshStandardMaterial({ color: '#2f7fb4', transparent: true, opacity: 0.78, roughness: 0.22, metalness: 0.1, depthWrite: false }), sp = [], si = []; for (let j = 0; j <= 60; j++) { const z = lerp(-BZ, BZ, j / 60), x0 = coast(z) - 0.6; sp.push(x0, 0, z, BX, 0, z); if (j) { const k = j * 2 - 2; si.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); sg.setIndex(si); sg.computeVertexNormals(); const sea = mesh(sg, wM, AG); sea.castShadow = false; sea.renderOrder = 1;
  for (const s of [1, -1]) { const q = [], ix = []; for (let i = 0; i <= 40; i++) { const x = lerp(coast(s * BZ), BX, i / 40); q.push(x, 0, s * BZ, x, landH(x, s * BZ), s * BZ); if (i) { const k = i * 2 - 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); e.setIndex(ix); e.computeVertexNormals(); const o = mesh(e, new T.MeshStandardMaterial({ color: '#2a78ab', transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }), AG); o.castShadow = false; o.renderOrder = 1; }
  { const q = [], ix = []; for (let j = 0; j <= 40; j++) { const z = lerp(-BZ, BZ, j / 40); q.push(BX, 0, z, BX, landH(BX, z), z); if (j) { const k = j * 2 - 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(q, 3)); e.setIndex(ix); e.computeVertexNormals(); const o = mesh(e, new T.MeshStandardMaterial({ color: '#2a78ab', transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false }), AG); o.castShadow = false; o.renderOrder = 1; }
  // Städte, Wald, Pisten
  const B = [[], [], []]; for (const [cx, cz, n, r] of [[-3, -12, 150, 4.6], [-19, 16, 60, 2.8], [-52, -13, 110, 3.8], [-41, 18, 40, 2.4], [2, 20, 45, 2.4]]) for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = Math.sqrt(rnd()) * r, x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; if (coast(z) - x < 1 || Math.abs(z) > BZ - 1) continue; const t = 0.25 + 1.5 * Math.pow(1 - q / r, 2) * rnd() + 0.15 * rnd(), w = 0.28 + 0.25 * rnd(), h = landH(x, z); B[i % 3].push([x, h + t / 2 - 0.05, z, Math.floor(a * 3) * 0.3, [w, t, w]]); }
  ['#f3efe6', '#d9dee6', '#e2c9ae'].forEach((c, i) => inst(new T.BoxGeometry(1, 1, 1), c, B[i], AG));
  const W = []; for (let i = 0; i < 2600; i++) { const x = lerp(-BX + 1, 10, rnd()), z = lerp(-BZ + 1, BZ - 1, rnd()), h = landH(x, z); if (coast(z) - x > 1.5 && h < 2 && flat(x, z) > 0.75 && fbm(x * 0.33 + 40, z * 0.33) > 0.52) W.push([x, h + 0.2, z, 0, 0.7 + 0.5 * rnd()]); } inst(new T.ConeGeometry(0.17, 0.55, 5), '#3d7046', W, AG);
  for (const a of Object.values(APT)) { const y = Math.max(landH(a[0] - 3, a[1]), landH(a[0] + 3, a[1]), landH(a[0], a[1])) + 0.05, g = group(AG, a[0], y, a[1]); a[2] = y; box(g, 9, 0.06, 0.7, '#474d57', 0, 0, 0); for (let i = -4; i <= 4; i++) box(g, 0.45, 0.02, 0.07, '#ffffff', i, 0.045, 0, false); box(g, 3, 0.05, 1.2, '#8b929c', 0.6, 0, -1.2); box(g, 1.7, 0.4, 0.45, '#eef2f7', 0.6, 0.22, -1.75); cyl(g, 0.09, 0.09, 0.8, '#dfe5ec', 2, 0.4, -1.8); cyl(g, 0.17, 0.2, 0.2, '#4a7fae', 2, 0.88, -1.8); }
})();
/* ---------- Lufträume: Wände, oben auslaufend ---------- */
const VH = 34, volM = (col, a) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(col) }, a: { value: a } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying float h; void main(){ h = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform vec3 c; uniform float a; varying float h; void main(){ float k = clamp(h / ${VH}.0, 0.0, 1.0); gl_FragColor = vec4(c, a * pow(1.0 - k, 0.8)); }` });
const VOLS = {};
function wall(name, col, a, pts) { const P = [], I = []; pts.forEach((p, i) => { P.push(p[0], 0, p[1], p[0], VH, p[1]); if (i) { const k = i * 2 - 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.Mesh(g, volM(col, a)); m.renderOrder = 4; AG.add(m); (VOLS[name] = VOLS[name] || []).push(m); }
const along = (f, s) => { const o = []; for (let i = 0; i <= 60; i++) { const z = lerp(-BZ, BZ, i / 60); o.push([f(z), z]); } return s ? o.reverse() : o; };
wall('A', '#2f7fe6', 0.34, along(border)); wall('T', '#35b6d8', 0.34, along(limit)); wall('T', '#35b6d8', 0.16, along(coast));
for (const s of [-1, 1]) { wall('B', '#e58a2b', 0.24, [[-BX, s * BZ], [border(s * BZ), s * BZ]]); wall('A', '#2f7fe6', 0.22, [[border(s * BZ), s * BZ], [coast(s * BZ), s * BZ]]); wall('T', '#35b6d8', 0.24, [[coast(s * BZ), s * BZ], [limit(s * BZ), s * BZ]]); } wall('B', '#e58a2b', 0.24, [[-BX, -BZ], [-BX, BZ]]);
lineMesh([{ p: along(border).map(p => V(p[0], landH(p[0], p[1]) + 0.16, p[1])), c: '#ffffff', w: 4, dash: 1.6 }, { p: along(limit).map(p => V(p[0], 0.12, p[1])), c: '#e9fbff', w: 3.5, dash: 1.6 }], { g: AG, order: 5 });
// Massband 12 NM
const ruler = group(AG); { const z = 21, a = V(coast(z), 0.5, z), b = V(limit(z), 0.5, z); lineMesh([{ p: [a, b], c: '#ffe066', w: 5 }, { p: [V(a.x, 0.1, z), V(a.x, 1.8, z)], c: '#ffe066', w: 5 }, { p: [V(b.x, 0.1, z), V(b.x, 1.8, z)], c: '#ffe066', w: 5 }], { g: ruler, order: 9 }); }

/* ---------- Szenarien: Bahnen als Kurven, Zeit in Sekunden ---------- */
const curve = L => new T.CatmullRomCurve3(L.map(p => V(...p)), false, 'centripetal');
const seaIn = [[64, 8.6, -6], [40, 8.6, -4], [20, 8.6, -1], [0, 8.6, 0], [-20, 8.6, -1], [-40, 8.6, -4], [-64, 8.6, -8]];
const SC = {
  own: { n: 'Across the borders', T: 30, ac: [['a321', curve(seaIn), 0, 1]] },
  state: { n: 'State aircraft', T: 24, ac: [['f18', null, 0, 1]] },
  sched: { n: 'Scheduled or not', T: 26, ac: [['a321', null, 0, 1], ['c172', curve([[-62, 3.6, 13], [-45, 4.0, 14.5], [-30, 4.2, 15], [-14, 3.6, 14], [4, 3.0, 13], [16, 3.0, 11]]), 0, 1]] },
  icept: { n: 'Interception', T: 32, ac: [['a321', curve([[60, 9, -20], [36, 8.8, -17], [22, 8, -13], [12, 6.4, -4], [6, 4.4, 5], [1.5, 2.2, 9], [-4, 1.25, 9]]), 0, 1], ['f18', curve([[-2, 3, -21], [14, 7, -24], [26, 9.4, -20.5], [18.5, 8.4, -15.2], [9, 6.8, -6.5], [3, 5.0, 3], [-3, 4.4, 7], [-22, 7, 8]]), 0.10, 0.96]] },
  tokyo: { n: 'In flight', T: TK.end, ac: [['a321', null, 0, 1]] },
  rome: { n: 'Damage on the ground', T: 20, ac: [['a321', curve([[-60, 8, -9], [-30, 7.6, -11], [-3, 7, -12], [30, 7.6, -12], [62, 8.2, -10]]), 0, 1]] },
};
const cvIn = curve(seaIn.slice().reverse()), cvBack = curve([[-64, 8.6, -6], [-50, 8.6, -5], [-39, 8.6, -4], [-36.5, 8.6, 2], [-40, 8.6, 8], [-52, 8.6, 9], [-64, 8.6, 8]]);
const cvStop = curve([[-62, 6, 14], [-48, 6.6, 10], [-38, 7, 2], [-37, 7, -8], [-44, 6.8, -16], [-62, 6, -20]]), cvGo = curve([[-62, 6, 14], [-46, 6.8, 9], [-30, 7.4, 3], [-8, 7.4, -3], [14, 7.4, -8], [40, 7.6, -13], [64, 7.6, -16]]);
// Flug von A nach B über die Grenze: Parkposition, Startlauf, Reiseflug, Landung, Parkposition
const tkPos = t => { const a = APT.A, b = APT.B, L = [[0, [a[0] + 4.4, a[2] + 0.95, a[1]]], [TK.power, [a[0] + 4.2, a[2] + 0.95, a[1]]], [12.5, [a[0] - 3.4, a[2] + 1.0, a[1]]], [17, [a[0] - 15, 5.4, a[1] - 1]], [21, [-31, 7.6, 6]], [25.5, [-38, 5.4, 5.6]], [29.5, [b[0] + 4, b[2] + 1.0, b[1]]], [TK.stop, [b[0] - 3.6, b[2] + 0.95, b[1]]], [TK.end, [b[0] - 3.9, b[2] + 0.95, b[1]]]];
  if (!tkPos.c) { tkPos.c = L; } let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const A = L[Math.max(0, i - 1)], B = L[i], C = L[i + 1], D = L[Math.min(L.length - 1, i + 2)], u = clamp((t - B[0]) / (C[0] - B[0]), 0, 1), dt = C[0] - B[0], ma = k => (C[1][k] - A[1][k]) / Math.max(0.01, C[0] - A[0]) * dt, mb = k => (D[1][k] - B[1][k]) / Math.max(0.01, D[0] - B[0]) * dt, u2 = u * u, u3 = u2 * u;
  const q = [0, 1, 2].map(k => (2 * u3 - 3 * u2 + 1) * B[1][k] + (u3 - 2 * u2 + u) * (i === 0 ? 0 : ma(k)) + (3 * u2 - 2 * u3) * C[1][k] + (u3 - u2) * (i >= L.length - 2 ? 0 : mb(k))); if (t > 28 && q[1] < b[2] + 0.95) q[1] = b[2] + 0.95; return V(...q); };
const AP = {}, trails = group(AG);
function airAc(k) { if (!AP[k]) { const A = makeAc(k, true); AP[k] = A; const g = A.w = group(AG); g.add(A.g); A.g.scale.setScalar({ a321: 10, c172: 5.5, f18: 6.5 }[k] / A.len); } return AP[k]; }
function pathOf(sc, i) { const q = SC[sc].ac[i]; if (q[1]) return q[1]; if (sc === 'state') return S.perm ? cvGo : cvStop; if (sc === 'sched') return S.perm ? cvIn : cvBack; return null; }
let trKey = '', part = null, partB = null;
{ part = group(AG); box(part, 0.9, 0.12, 0.6, '#f4f6fa', 0, 0, 0); box(part, 0.9, 0.05, 0.61, '#d43a4c', 0, 0.06, 0); const dm = new T.MeshBasicMaterial({ color: '#ff4d5e', transparent: true, opacity: 0.8, depthWrite: false }); partB = new T.Mesh(new T.RingGeometry(0.8, 1.15, 40), dm); partB.rotation.x = -Math.PI / 2; AG.add(partB); }
const HIT = V(-3, landH(-3, -12) + 0.6, -12);
const regionAt = p => p.x < border(p.z) ? 'B' : p.x < coast(p.z) ? 'A' : p.x < limit(p.z) ? 'T' : 'H';
function posAt(sc, i, t) { const q = SC[sc].ac[i]; if (sc === 'tokyo') return tkPos(t); const c = pathOf(sc, i), u = clamp((t / SC[sc].T - q[2]) / (q[3] - q[2]), 0, 1); return c.getPointAt(u); }
function updAir() {
  const sc = SC[S.sc]; ruler.visible = S.sc === 'own'; for (const k in AP) AP[k].w.visible = false; AIRP.length = 0;
  const key = S.sc + S.perm; if (key !== trKey) { trKey = key; trails.children.slice().forEach(m => dropLine(m)); sc.ac.forEach((q, i) => { const p = []; for (let j = 0; j <= 160; j++) p.push(posAt(S.sc, i, sc.T * j / 160)); lineMesh([{ p, c: i ? '#ff8a3c' : '#12325f', w: 3, dash: 1.1 }], { g: trails, op: 0.75, order: 6 }); }); }
  sc.ac.forEach((q, i) => { const A = airAc(q[0]), p = posAt(S.sc, i, S.t), e = 0.12, a = posAt(S.sc, i, Math.max(0, S.t - e)), b = posAt(S.sc, i, Math.min(sc.T, S.t + e)); let f = b.sub(a); if (f.lengthSq() < 1e-5) f = A.f ? A.f.clone() : S.sc === 'tokyo' ? V(-1, 0, 0) : f.set(-1, 0, 0); if (S.sc === 'tokyo' && f.x > -0.001) f.set(-1, 0, 0); A.f = f.clone().normalize();
    // Schräglage aus der Kursänderung
    const a2 = posAt(S.sc, i, Math.max(0, S.t - 0.9)), b2 = posAt(S.sc, i, Math.min(sc.T, S.t + 0.9)), f1 = p.clone().sub(a2), f2 = b2.sub(p), tr = f1.lengthSq() < 1e-4 || f2.lengthSq() < 1e-4 ? 0 : clamp((f1.x * f2.z - f1.z * f2.x) / (f1.length() * f2.length()) * 1.4, -0.6, 0.6); A.w.visible = true; poseAlong(A.w, p, A.f, V(0, 1, 0)); A.w.rotateX(tr); AIRP.push(p); });
  const ro = S.sc === 'rome'; part.visible = partB.visible = ro; if (ro) { const t0 = 7.5, t1 = 12, u = clamp((S.t - t0) / (t1 - t0), 0, 1), s = posAt('rome', 0, t0); part.visible = S.t > t0; part.position.set(lerp(s.x, HIT.x, u), lerp(s.y - 0.6, HIT.y, u * u), lerp(s.z, HIT.z, u)); part.rotation.set(u * 9, u * 5, u * 7); partB.visible = S.t > t1; partB.position.set(HIT.x, HIT.y + 0.9, HIT.z); partB.scale.setScalar(1 + 0.25 * Math.sin(S.t * 5)); }
  const act = AIRP[0] ? regionAt(AIRP[0]) : ''; for (const k in VOLS) for (const m of VOLS[k]) { m.userData.b = m.userData.b || m.material.uniforms.a.value; m.material.uniforms.a.value = m.userData.b * (k === act ? 1.55 : 0.8); }
}
const AIRP = [], isAir = () => S.mode === 'air';
const airL = (h, c, p, o) => mkLabel(h, 'tag', () => p, Object.assign({ pr: 3, c, keep: 1, show: isAir }, o));
airL('State B', '#e58a2b', V(-50, 15, -BZ)); airL('State A<small>land territory</small>', '#2f7fe6', V(-11, 17, -BZ)); airL('Territorial sea<small>12 NM, belongs to State A</small>', '#35b6d8', V(20, 13, -BZ)); airL('High seas<small>no State owns the airspace</small>', '#7b8aa0', V(52, 9, -BZ));
mkLabel('12 NM = 22.2 km', 'tag', () => V(coast(21) + 11, 0.7, 21), { pr: 1, c: '#d9a400', keep: 1, show: () => isAir() && S.sc === 'own' });
const airLb = [0, 1].map(i => mkLabel('', 'ac', () => AIRP[i] ? AIRP[i].clone().add(V(0, 2.0, 0)) : null, { pr: 0, keep: 1, show: () => isAir() && AIRP.length > i }));
mkLabel('Damage on the ground', 'flag', () => HIT.clone().add(V(0, 1.6, 0)), { pr: 0, c: '#d43a4c', keep: 1, show: () => isAir() && S.sc === 'rome' && S.t > 12 });
function updAirText() {
  const n = { own: ['A321neo'], state: ['F/A-18C<small>State aircraft of B</small>'], sched: ['A321neo<small>scheduled service</small>', 'Cessna 172<small>private flight</small>'], icept: ['A321neo<small>off its route</small>', 'F/A-18C<small>interceptor of A</small>'], tokyo: ['A321neo<small>registered in A</small>'], rome: ['A321neo'] }[S.sc]; airLb.forEach((l, i) => { if (n[i]) setLabel(l, n[i]); });
}
// Ansage zum Zeitpunkt: [Farbe, klein, gross]
function airCall() {
  const p = AIRP[0]; if (!p) return null; const r = regionAt(p), t = S.t;
  if (S.sc === 'own') return { H: ['', 'High seas', 'Rules of the air: ICAO Annex 2'], T: ['blue', 'Territorial sea', 'Sovereign airspace of State A'], A: ['blue', 'Land territory', 'Sovereign airspace of State A'], B: ['amber', 'Border crossed', 'Sovereign airspace of State B'] }[r];
  if (S.sc === 'state') return S.perm ? r === 'B' ? ['green', 'Special authorisation', 'State A has said yes'] : r === 'H' ? ['', 'High seas', 'No permission needed'] : ['green', 'Special authorisation', 'Flying under the terms of State A'] : t < 9 ? ['amber', 'No authorisation', 'State A must agree first'] : ['red', 'Stay out', 'No entry for State aircraft without authorisation'];
  if (S.sc === 'sched') return S.perm ? ['green', 'Permission granted', r === 'B' ? 'The airline may enter State A' : 'Operating under the terms of State A'] : t < 9 ? ['amber', 'Scheduled service', 'No permission from State A yet'] : ['red', 'Refused', 'The airline turns back. The Cessna may fly on'];
  if (S.sc === 'icept') return t < 7 ? ['amber', 'Unidentified', 'Entering State A without permission'] : t < 17 ? ['red', 'Interception', 'Identify and guide. No weapons'] : t < 30 ? ['blue', 'Follow me', 'Landing at a designated airport'] : ['green', 'Landed', 'Lives on board were not put at risk'];
  if (S.sc === 'tokyo') { const k = tokyo(t); return t < TK.close ? ['', 'Boarding', 'Doors open: local law only'] : !k.flight && t < TK.power ? ['amber', 'Doors closed', 'The commander’s powers begin'] : k.flight ? ['green', 'In flight', 'Offences: State of registry has jurisdiction'] : k.powers ? ['amber', 'Landing run ended', 'The powers last until a door opens'] : ['', 'Doors open', 'The commander’s powers end']; }
  return t < 7.5 ? ['', 'In flight', 'From take-off power to the end of the landing run'] : t < 12 ? ['amber', 'A panel comes off', 'Falling towards State A'] : ['red', 'Operator liable', 'No proof of fault needed'];
}
