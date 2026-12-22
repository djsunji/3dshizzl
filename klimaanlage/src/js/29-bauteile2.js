// Bauteile der Luftanlage: Ventil mit Klappe, Plattenwärmetauscher, Temperaturfarben, Gehäuse aus Glas, Anzeigetafeln im Bild.
/* Temperaturfarbe von −60 bis 500 °C */
const TCOL = [[-60, '#2b3fd6'], [-20, '#2f86f0'], [5, '#4cc3f2'], [22, '#7fdcc0'], [45, '#f0d24a'], [90, '#ff9a2e'], [160, '#ff5a2a'], [230, '#e8201c'], [500, '#a80f3c']].map(([t, c]) => [t, new T.Color(c)]);
function tempCol(t) { let i = 0; while (i < TCOL.length - 2 && t > TCOL[i + 1][0]) i++; const a = TCOL[i], b = TCOL[i + 1]; return new T.Color().copy(a[1]).lerp(b[1], clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); }
const hx = t => '#' + tempCol(t).getHexString();
const tint = (m, t, a) => { if (m.userData.tk === t + '|' + a) return; m.userData.tk = t + '|' + a; m.material.color.set(typeof t === 'number' ? hx(t) : t).convertSRGBToLinear(); m.material.opacity = a === undefined ? 0.24 : a; };
const glassP = (c, o) => new T.MeshPhysicalMaterial({ color: lin(c || '#dbe7f2'), roughness: 0.08, transparent: true, opacity: o === undefined ? 0.16 : o, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.5, clearcoat: 1 });
const steelM = mStd('#c3cad1', { metalness: 0.75, roughness: 0.34 }), darkM = mStd('#2b3138', { metalness: 0.4, roughness: 0.5 }), actM = mStd('#3d4753', { metalness: 0.35, roughness: 0.45 });
/* Klappenventil: Gehäuse, drehbare Scheibe, Welle, Antrieb und Lampe. set(0 … 1), fail(bool). dir: Richtung der Strömung */
const VALVES = [];
function valve(parent, p, dir, r, o) {
  o = o || {}; const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(1, 0, 0), V(...dir).normalize()); if (o.roll) g.rotateX(o.roll); parent.add(g);
  const w = r * 0.95, half = o.cut === false ? TAU : Math.PI * 1.25, bodyR = [[r * 1.0, -w], [r * 1.28, -w], [r * 1.28, -w * 0.72], [r * 1.12, -w * 0.62], [r * 1.12, w * 0.62], [r * 1.28, w * 0.72], [r * 1.28, w], [r * 1.0, w]];
  const b = rev(bodyR, o.mat || steelM, { seg: 40, len: half, a0: 0 }); b.rotation.set(0, 0, -Math.PI / 2); const hold = new T.Group(); hold.add(b); hold.rotation.x = o.face === undefined ? 0 : o.face; g.add(hold);
  const piv = new T.Group(); g.add(piv); const disc = new T.Mesh(new T.CylinderGeometry(r * 0.95, r * 0.95, r * 0.13, 36), mStd('#e9b233', { metalness: 0.3, roughness: 0.35 })); disc.rotation.z = Math.PI / 2; shadow(disc); piv.add(disc);
  rod(g, [0, -r * 1.15, 0], [0, r * 1.75, 0], r * 0.1, MATS.shaft, 12); const act = rbox(g, r * 1.5, r * 0.9, r * 1.1, o.actM || actM, [0, r * 2.1, 0], null, r * 0.2, r * 0.08); void act;
  const lm = new T.MeshStandardMaterial({ color: lin('#16a34a'), emissive: lin('#16a34a'), emissiveIntensity: 0.9 }), lamp = new T.Mesh(new T.SphereGeometry(r * 0.24, 16, 12), lm); lamp.position.set(0, r * 2.62, 0); g.add(lamp);
  const U = { g, u: 1, to: 1, set(u) { U.to = u; }, snap() { U.u = U.to; put(); }, bad: false, upd(dt) { if (Math.abs(U.u - U.to) < 1e-3 && U.k === U.bad) return; U.u += (U.to - U.u) * (1 - Math.exp(-dt / 0.3)); put(); } };
  const put = () => { piv.rotation.y = U.u * 88 * DEG; const c = U.bad ? '#e0364b' : U.u > 0.04 ? '#16a34a' : '#8b96a3'; if (U.c !== c) { U.c = c; lm.color.copy(lin(c)); lm.emissive.copy(lin(c)); } U.k = U.bad; }; put(); VALVES.push(U); return U;
}
/* Rückschlagventil: zwei halbe Klappen an einem Steg */
function checkValve(parent, p, dir, r) {
  const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(1, 0, 0), V(...dir).normalize()); parent.add(g); const b = rev([[r, -r * 0.6], [r * 1.25, -r * 0.6], [r * 1.25, r * 0.6], [r, r * 0.6]], steelM, { seg: 40, len: Math.PI * 1.25 }); b.rotation.z = -Math.PI / 2; g.add(b);
  rod(g, [0, 0, -r], [0, 0, r], r * 0.07, MATS.shaft, 10); const fl = [1, -1].map(s => { const h = new T.Group(), m = new T.Mesh(new T.CylinderGeometry(r * 0.94, r * 0.94, r * 0.08, 30, 1, false, 0, Math.PI), mStd('#d8762f', { metalness: 0.35, roughness: 0.4 })); m.rotation.set(0, 0, Math.PI / 2); const q = new T.Group(); q.add(m); q.rotation.x = s > 0 ? 0 : Math.PI; h.add(q); g.add(h); return { h, s }; });
  const U = { g, u: 1, to: 1, set(u) { U.to = u; }, snap() { U.u = U.to; put(); }, upd(dt) { if (Math.abs(U.u - U.to) < 1e-3) return; U.u += (U.to - U.u) * (1 - Math.exp(-dt / 0.2)); put(); } }; const put = () => fl.forEach(f => { f.h.rotation.z = -f.s * U.u * 78 * DEG; }); put(); VALVES.push(U); return U;
}
/* Plattenwärmetauscher im Kreuzstrom: Lagen über z gestapelt, abwechselnd waagrechte und senkrechte Lamellen; vorn offen */
function exchanger(parent, p, w, h, d, o) {
  o = o || {}; const g = group(parent, p), n = o.n || 12, t = d / n, finA = new T.BoxGeometry(w * 0.985, h / 90, t * 0.8), finB = new T.BoxGeometry(w / 90, h * 0.985, t * 0.8), nA = Math.round(h / 0.13), nB = Math.round(w / 0.13), O = new T.Object3D();
  const mA = mStd('#b9c6d2', { metalness: 0.8, roughness: 0.35 }), mB = mStd('#d2b59a', { metalness: 0.75, roughness: 0.38 }), LA = Math.ceil(n / 2), IA = new T.InstancedMesh(finA, mA, LA * nA), IB = new T.InstancedMesh(finB, mB, Math.floor(n / 2) * nB); let a = 0, b = 0;
  for (let k = 0; k < n; k++) { const z = -d / 2 + (k + 0.5) * t; if (k % 2 === 0) for (let i = 0; i < nA; i++) { O.position.set(0, -h / 2 + (i + 0.5) * h / nA, z); O.updateMatrix(); IA.setMatrixAt(a++, O.matrix); } else for (let i = 0; i < nB; i++) { O.position.set(-w / 2 + (i + 0.5) * w / nB, 0, z); O.updateMatrix(); IB.setMatrixAt(b++, O.matrix); } }
  const pl = new T.InstancedMesh(new T.BoxGeometry(w, h, t * 0.07), steelM, n); for (let k = 0; k < n; k++) { O.position.set(0, 0, -d / 2 + k * t); O.updateMatrix(); pl.setMatrixAt(k, O.matrix); } for (const q of [IA, IB, pl]) { q.receiveShadow = true; q.castShadow = true; g.add(q); }
  for (const [x, y, ww, hh] of [[-w / 2, -h / 2, 1, 0], [w / 2, -h / 2, 1, 0], [-w / 2, h / 2, 1, 0], [w / 2, h / 2, 1, 0]]) { void ww; void hh; rbox(g, 0.2, 0.2, d + 0.16, steelM, [x, y, 0], null, 0.04, 0.02); } for (const y of [-h / 2, h / 2]) for (const z of [-d / 2 - 0.02, d / 2 + 0.02]) rbox(g, w, 0.16, 0.12, steelM, [0, y, z], null, 0.03, 0.02); for (const x of [-w / 2, w / 2]) for (const z of [-d / 2 - 0.02, d / 2 + 0.02]) rbox(g, 0.16, h, 0.12, steelM, [x, 0, z], null, 0.03, 0.02);
  g.mA = mA; g.mB = mB; return g;
}
/* Glühen und Kühlen der Lamellen nach der Temperatur */
const heat = (m, t, k) => { m.emissive.copy(tempCol(t).convertSRGBToLinear()); m.emissiveIntensity = k === undefined ? 0.28 : k; };
/* Haube: Übergang von einem Rechteck (w × d) auf ein Rohr mit Radius r, entlang y (up = +1 nach oben) */
function hood(parent, p, w, d, r, h, up, mat) {
  const N = 48, M0 = 10, pos = [], idx = []; for (let j = 0; j <= M0; j++) { const u = smooth(j / M0, 0, 1); for (let i = 0; i < N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.min(w / 2 / Math.max(1e-4, Math.abs(c)), d / 2 / Math.max(1e-4, Math.abs(s))); pos.push(lerp(c * k, c * r, u), up * j / M0 * h, lerp(s * k, s * r, u)); } }
  for (let j = 0; j < M0; j++) for (let i = 0; i < N; i++) { const q = j * N + i, e = j * N + (i + 1) % N; idx.push(q, e, q + N, e, e + N, q + N); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat || glassP('#dbe7f2', 0.24)); m.position.set(...p); m.renderOrder = 3; parent.add(m); return m;
}
/* Tafel im Bild mit gross geschriebenem Wert */
function board(parent, p, w, h, rot) { const c = canvasTex(512, Math.round(512 * h / w)), m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: c.t, toneMapped: false, transparent: true })); m.position.set(...p); if (rot) m.rotation.set(...rot); parent.add(m); m.cv = c; m.draw = (key, fn) => { if (m.key === key) return; m.key = key; fn(c.g, c.c.width, c.c.height); c.t.needsUpdate = true; }; return m; }
const curve = pts => new T.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p), false, 'centripetal');
/* Rohr mit Strömung: Glasrohr, Pfeilspitzen; upd(Temperatur oder [T0, T1], v, Dichte) */
function line(parent, pts, r, o) {
  o = o || {}; const c = pts.getPointAt ? pts : way(pts, o.rad || r * 2.2), d = duct(parent, c, r, '#dbe7f2', { bands: o.bands, solid: o.solid }), L = c.getLength(), n = o.n || Math.max(6, Math.round(L / r * 1.5 * (o.dens || 1))), f = flow(parent, c, { n, size: o.size || r * 0.34, rad: r * 0.6, v: o.v || r * 5.5, seed: o.seed || Math.round(L * 97) + 3 });
  return { d, f, c, upd(t, v, dens) { const a = Array.isArray(t) ? t : [t, t]; tint(d, v > 0.001 ? (a[0] + a[1]) / 2 : '#9aa6b4', v > 0.001 ? 0.26 : 0.16); f.on = v > 0.001; f.v = v; f.dens = dens === undefined ? 1 : dens; f.set([[0, hx(a[0])], [1, hx(a[1])]]); } };
}
