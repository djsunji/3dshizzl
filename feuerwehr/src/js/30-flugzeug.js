// Flugzeuge: der A321neo mit Kabine (a321neo/src/a321-auszug.js), Türen und Rutschen, die Flotte für die Kategorien
// (gemeinsam/flugzeug-auszug.js, erst gebaut, wenn gewählt); dazu die Menschen (Fluggäste, Feuerwehr) und der Einweiser.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, OX = E.OX, FLY = E.FLY;
ACF.rotation.order = 'YZX'; scene.add(ACF);
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 0, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
for (const id of ['kabine', 'cockpit', 'struktur']) if (E.byId[id]) E.byId[id].g.traverse(o => { if (o.isMesh) o.castShadow = false; });

/* ---------- Türen: heben ab, schwenken hinaus und nach vorn ---------- */
const DOORS = E.ANIM.doors.map((d, i) => ({ g: d.g, w: d.w, id: (Math.floor(i / 2) + 1) + (d.side > 0 ? 'L' : 'R'), s: d.side, u: 0 }));
const DOOR = {}; DOORS.forEach(d => { DOOR[d.id] = d; });
function setDoor(id, u) { const d = DOOR[id]; if (Math.abs(d.u - u) < 1e-4 && d.set) return; d.set = 1; d.u = u; const o = smooth(u, 0, 0.45), f = smooth(u, 0.35, 1); d.g.position.set(-f * (d.w + 0.12), 0.04 * o, d.s * 0.26 * o); }

/* ---------- Rutschen und Rutschenflösse ---------- */
const MS = { bed: mStd('#c3c6ca', { roughness: 0.7, side: T.DoubleSide }), tube: mStd('#d9dbde', { roughness: 0.55, side: T.DoubleSide }), lane: mStd('#20242a', { roughness: 0.8, side: T.DoubleSide }) };
const NS = 22, NC = 10, SLIDES = {};
function mkSlide(e) {
  const g = group(scene), rib = n => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array((NS + 1) * n * 3), 3)); const I = []; for (let i = 0; i < NS; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } q.setIndex(I); return q; };
  const bed = new T.Mesh(rib(5), MS.bed), tubes = [0, 1, 2, 3].map(() => new T.Mesh(rib(NC + 1), MS.tube)), pad = new T.Mesh(rib(2), MS.lane);
  for (const m of [bed, ...tubes, pad]) { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; g.add(m); }
  g.visible = false; return { e, g, bed, tubes, pad, key: '', S0: V(0, 0, 0), out: V(0, 0, 1), up: V(0, 1, 0), lat: V(1, 0, 0), Lh: 5, h: 3, w: 1.1, y1: 0.2 };
}
NF.EXITS.forEach(e => { SLIDES[e.id] = mkSlide(e); });
const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _v = V(0, 0, 0), _w = V(0, 0, 0);
// Punkt der Rutsche: s 0 (Tür) … 1 (Ende), lat quer, up über der Bahn
function slidePt(s, u, lat, up, o) { const k = Math.pow(1 - u, s.pw); return (o || V(0, 0, 0)).copy(s.S0).addScaledVector(s.out, 0.12 + u * s.Lh).addScaledVector(s.lat, lat || 0).addScaledVector(s.up, s.y1 - s.h + 0 + (s.h - s.y1) * k + (up || 0)); }
// f 0 … 1: Aufblasen; w halbe Breite der Bahn; y: Höhe des Bodens bzw. Wassers unter der Tür in Weltkoordinaten
function setSlide(id, f, L, w, floorY, color) {
  const s = SLIDES[id], e = s.e; s.g.visible = f > 0.01; if (!s.g.visible) { s.key = ''; return; }
  ACF.updateMatrixWorld(); s.S0.set(e.x, e.y - 0.02, e.sd * 1.9).applyMatrix4(ACF.matrixWorld);
  s.out.set(0, 0, e.sd).transformDirection(ACF.matrixWorld); s.out.y = 0; s.out.normalize(); s.lat.set(1, 0, 0).transformDirection(ACF.matrixWorld); s.lat.y = 0; s.lat.normalize();
  s.h = Math.max(0.05, s.S0.y - floorY); s.y1 = Math.min(0.32, s.h); s.pw = s.h < 1.2 ? 1.9 : 1.12; s.Lh = Math.sqrt(Math.max(4, L * L - s.h * s.h)); s.w = w;
  const key = [id, f.toFixed(2), w, s.S0.x.toFixed(2), s.S0.y.toFixed(2), s.S0.z.toFixed(2), s.h.toFixed(2)].join(); if (key === s.key) return; s.key = key;
  const r = 0.21 * (0.25 + 0.75 * f), len = 0.12 + 0.88 * smooth(f, 0, 0.75), sag = (1 - f) * 1.4, p = V(0, 0, 0);
  const put = (m, n, fn) => { const a = m.geometry.attributes.position; for (let i = 0; i <= NS; i++) { const u = i / NS * len; for (let j = 0; j < n; j++) { fn(u, j, i); p.y = Math.max(floorY + 0.02, p.y - sag * Math.sin(u * Math.PI) * 0.6); a.setXYZ(i * n + j, p.x, p.y, p.z); } } a.needsUpdate = true; m.geometry.computeVertexNormals(); };
  put(s.bed, 5, (u, j) => slidePt(s, u, (j / 4 * 2 - 1) * w, -0.02 - 0.05 * Math.sin(j / 4 * Math.PI), p));
  put(s.pad, 2, (u, j) => slidePt(s, u, (j ? 1 : -1) * 0.035, 0.0, p));
  s.tubes.forEach((m, k) => { const sd = k % 2 ? 1 : -1, low = k > 1; put(m, NC + 1, (u, j) => { const a = j / NC * TAU; slidePt(s, u, sd * (w + (low ? -0.12 : 0.05)) + Math.cos(a) * r, (low ? -0.24 : 0.1) + Math.sin(a) * r, p); }); });
  MS.tube.color.copy(lin(color || '#d9dbde'));
}
function hideSlides() { for (const k in SLIDES) { SLIDES[k].g.visible = false; SLIDES[k].key = ''; } }

/* ---------- Menschen: ein Skelett aus Teilen, alle als Instanzen ---------- */
const NP = NF.NPAX + 9, HIP = 0.88;
const HM = (function () {
  const cap = (r, l, y, sx, sz) => { const g = new T.CapsuleGeometry(r, l, TOUCH ? 2 : 3, TOUCH ? 7 : 9); g.scale(sx || 1, 1, sz || 1); g.translate(0, y, 0); return g; };
  const G = {
    torso: merge([cap(0.135, 0.34, 0.3, 0.85, 1.3), cap(0.12, 0.08, 0.02, 1, 1.25)]), vest: merge([cap(0.15, 0.2, 0.34, 1.15, 1.32), (() => { const g = new T.TorusGeometry(0.105, 0.05, 8, 16); g.rotateX(Math.PI / 2); g.translate(0.02, 0.57, 0); return g; })()]),
    head: merge([cap(0.1, 0.05, 0.75, 0.95, 0.84), cap(0.045, 0.06, 0.6)]), hair: (() => { const g = new T.SphereGeometry(0.112, 14, 8, 0, TAU, 0, Math.PI * 0.56); g.rotateZ(0.42); g.translate(-0.014, 0.79, 0); return g; })(),
    arm: merge([cap(0.045, 0.22, -0.13), (() => { const g = cap(0.038, 0.2, -0.13); g.rotateZ(0.35); g.translate(0, -0.27, 0); return g; })()]), hand: (() => { const g = new T.SphereGeometry(0.045, 8, 6); g.translate(0.095, -0.53, 0); return g; })(),
    helm: merge([(() => { const g = new T.SphereGeometry(0.15, 16, 9, 0, TAU, 0, Math.PI * 0.52); g.scale(1.12, 1.05, 0.95); g.translate(-0.005, 0.79, 0); return g; })(), (() => { const g = new T.CylinderGeometry(0.175, 0.185, 0.025, 18); g.translate(-0.01, 0.785, 0); return g; })()]),
    tank: (() => { const g = new T.CapsuleGeometry(0.085, 0.3, 3, 10); g.translate(-0.21, 0.32, 0); return g; })(), str: merge([0.13, 0.4].map(y => { const g = new T.CylinderGeometry(0.158, 0.158, 0.05, 14, 1, true); g.scale(0.96, 1, 1.32); g.translate(0, y, 0); return g; })),
    thigh: cap(0.075, 0.3, -0.2), shin: cap(0.055, 0.3, -0.2), shoe: (() => { const g = new T.BoxGeometry(0.25, 0.08, 0.095); g.translate(0.055, -0.42, 0); return g; })(),
  };
  const n2 = { arm: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, IM = {};
  for (const k in G) { const m = new T.InstancedMesh(G[k], mStd('#ffffff', { roughness: k === 'vest' ? 0.45 : 0.8 }), NP * (n2[k] ? 2 : 1)); m.frustumCulled = false; m.castShadow = k === 'torso' || k === 'head' || k === 'thigh' || k === 'shin'; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.renderOrder = 1; scene.add(m); IM[k] = m; }
  const SH = ['#4c6f9c', '#9b4a55', '#c9c4b6', '#4d7a60', '#d0a24a', '#6b5f8f', '#2f3b4c', '#b7683f', '#7fa3b8', '#e4e2dc'], SK = ['#e0b896', '#d2a27c', '#b98a68', '#8d5b3e', '#6d4630', '#efcdb0'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#8a6a42', '#b9b3aa', '#3a2a1e'], TR = ['#2b3340', '#3d4048', '#55606e', '#6e5f4b', '#20262f'];
  const P2 = []; for (let i = 0; i < NP; i++) { const crew = i >= NF.NPAX, c = { crew }; const col = (k, hex) => { const q = lin(hex); if (n2[k]) { IM[k].setColorAt(2 * i, q); IM[k].setColorAt(2 * i + 1, q); } else IM[k].setColorAt(i, q); };
    const pick = L => L[Math.floor(rnd() * L.length)], sk = pick(SK), sh = crew ? '#c9a868' : pick(SH), tr = crew ? '#b89a5f' : pick(TR);
    if (crew) { col('helm', '#e8d21a'); col('tank', '#3b4046'); col('str', '#e9ffb0'); }
    col('torso', sh); col('arm', sh); col('head', sk); col('hand', sk); col('hair', pick(HA)); col('thigh', tr); col('shin', tr); col('shoe', '#191b1f'); col('vest', '#f5c400'); c.sz = crew ? 1.04 : 0.92 + rnd() * 0.12; P2.push(c); }
  const B = new T.Matrix4(), L = new T.Matrix4(), M = new T.Matrix4(), qy = new T.Quaternion(), qz = new T.Quaternion(), ax = V(0, 1, 0), az = V(0, 0, 1), one = V(1, 1, 1), Z = new T.Matrix4().makeScale(0, 0, 0), sc = V(1, 1, 1), pp = V(0, 0, 0);
  const setK = (k, i, m) => IM[k].setMatrixAt(i, m);
  // p Hüfte (Welt oder mit Rahmen F), yaw um y (0 = +x), lean nach vorn, o: { th:[l,r], kn:[l,r], ar:[l,r], vest 0…1 } Winkel in rad nach vorn
  function set(i, p, yaw, lean, o, F) {
    qy.setFromAxisAngle(ax, yaw); qz.setFromAxisAngle(az, -lean); B.compose(p, qy.multiply(qz), sc.setScalar(P2[i].sz)); if (F) B.premultiply(F);
    setK('torso', i, B); setK('head', i, B); if (P2[i].crew) { setK('hair', i, Z); setK('helm', i, B); setK('tank', i, B); setK('str', i, B); } else { setK('hair', i, B); setK('helm', i, Z); setK('tank', i, Z); setK('str', i, Z); }
    if (o.vest > 0) { M.copy(B); L.makeScale(0.7 + 0.42 * o.vest, 1, 0.75 + 0.3 * o.vest); M.multiply(L); setK('vest', i, M); } else setK('vest', i, Z);
    for (let s = 0; s < 2; s++) { const z = s ? 1 : -1, j = 2 * i + s;
      qz.setFromAxisAngle(az, o.ar[s]); L.compose(pp.set(0, 0.5, z * 0.205), qz, one); M.multiplyMatrices(B, L); setK('arm', j, M); setK('hand', j, M);
      qz.setFromAxisAngle(az, o.th[s] + lean); L.compose(pp.set(0, 0, z * 0.09), qz, one); M.multiplyMatrices(B, L); setK('thigh', j, M);
      qz.setFromAxisAngle(az, -o.kn[s]); L.compose(pp.set(0, -0.42, 0), qz, one); M.multiply(L); setK('shin', j, M); setK('shoe', j, M); }
  }
  function hide(i) { for (const k in IM) if (n2[k]) { setK(k, 2 * i, Z); setK(k, 2 * i + 1, Z); } else setK(k, i, Z); }
  const POSE = { pilot: { th: [1.4, 1.4], kn: [1.1, 1.1], ar: [1.0, 1.0], vest: 0 }, sit: { th: [1.45, 1.45], kn: [1.4, 1.4], ar: [0.45, 0.45], vest: 0 }, brace: { th: [1.45, 1.45], kn: [1.55, 1.55], ar: [2.3, 2.3], vest: 0 }, stand: { th: [0, 0], kn: [0, 0], ar: [0.05, 0.05], vest: 0 }, slide: { th: [1.5, 1.42], kn: [0.12, 0.2], ar: [1.25, 1.25], vest: 0 }, raft: { th: [1.5, 1.45], kn: [0.9, 1.0], ar: [0.8, 0.8], vest: 0 } };
  const wk = { th: [0, 0], kn: [0, 0], ar: [0, 0], vest: 0 };
  const walk = (ph, a) => { const s = Math.sin(ph) * a; wk.th[0] = s; wk.th[1] = -s; wk.kn[0] = Math.max(0, -Math.cos(ph)) * a * 1.5; wk.kn[1] = Math.max(0, Math.cos(ph)) * a * 1.5; wk.ar[0] = -s * 0.9; wk.ar[1] = s * 0.9; return wk; };
  const done = () => { for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; };
  return { IM, set, hide, POSE, walk, done };
})();

/* ---------- Flotte für die Kategorien: Länge und Rumpfbreite in Metern, erst gebaut, wenn gewählt ---------- */
const FLEET = {
  c172: { n: 'Cessna 172', L: 8.28, W: 1.0, heavy: false }, dh8d: { n: 'Dash 8-400', L: 32.8, W: 2.7, heavy: true, fn: 'makeDH8D' }, a321: { n: 'A321neo', L: 44.5, W: 3.95, heavy: true },
  b789: { n: 'Boeing 787-9', L: 62.8, W: 5.8, heavy: true, fn: 'makeB7879' }, b748: { n: 'Boeing 747-8', L: 76.3, W: 6.5, heavy: true, fn: 'makeB7478' }, a388: { n: 'Airbus A380', L: 72.7, W: 7.14, heavy: true, fn: 'makeA380' },
};
// stellt das gewählte Flugzeug auf das Vorfeld, Nase nach +x, Mitte bei PAD
function fleet(id) {
  const f = FLEET[id];
  if (f && id !== 'a321' && !f.root) {
    const g = group(scene);
    if (f.fn) { const m = window[f.fn](T, renderer, { low: true, spin: false }); if (m.poseGear) m.poseGear(1); g.add(m.ROOT); }
    else { const r = makeC172(T).root; g.add(r); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; if (o.isSprite) o.visible = false; });
    g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g); f.root = g; f.box = b; g.position.set(PAD.x - (b.min.x + b.max.x) / 2, -b.min.y, PAD.z - (b.min.z + b.max.z) / 2);
  }
  for (const k in FLEET) if (FLEET[k].root) FLEET[k].root.visible = k === id && S.mode === 'cat';
}

/* ---------- Einweiser der Feuerwehr: grosse Gelenkfigur mit zwei Armen, Blick nach −x (zum Flugzeug) ---------- */
const MAR = (function () {
  const g = group(scene), J = mStd('#c9a868', { roughness: 0.85 }), D = mStd('#23272d', { roughness: 0.7 }), Y = mStd('#e8d21a', { roughness: 0.35 }), R = mStd('#eaffb4', { roughness: 0.4, emissive: '#6f8020', emissiveIntensity: 0.35 }), SK = mStd('#d2a27c', { roughness: 0.7 }), O = mStd('#ff5a14', { roughness: 0.4, emissive: '#ff5a14', emissiveIntensity: 0.4 });
  const cap = (r, l, m, p, pos) => mesh(new T.CapsuleGeometry(r, l, 5, 14), m, p, pos), ring = (r, y, p, sx) => { const m = mesh(new T.CylinderGeometry(r, r, 0.06, 18, 1, true), R, p, [0, y, 0]); m.material.side = T.DoubleSide; if (sx) m.scale.x = sx; return m; };
  for (const z of [-0.12, 0.12]) { cap(0.095, 0.62, J, g, [0, 0.52, z]); mesh(new T.BoxGeometry(0.32, 0.13, 0.14), D, g, [-0.06, 0.065, z]); const r = ring(0.108, 0.34, g); r.position.z = z; }
  const to = cap(0.19, 0.42, J, g, [0, 1.2, 0]); to.scale.set(0.8, 1, 1.18); for (const y of [1.08, 1.34]) { const r = ring(0.2, y, g, 0.8); r.scale.z = 1.18; }
  cap(0.06, 0.06, SK, g, [0, 1.6, 0]); const h = mesh(new T.SphereGeometry(0.115, 20, 16), SK, g, [-0.01, 1.73, 0]); h.scale.y = 1.15;
  for (const z of [-0.042, 0.042]) mesh(new T.SphereGeometry(0.014, 8, 6), D, g, [-0.118, 1.735, z]); mesh(new T.ConeGeometry(0.018, 0.045, 8), SK, g, [-0.128, 1.705, 0], [0, 0, 0.25]);
  const hm = mesh(new T.SphereGeometry(0.16, 24, 12, 0, TAU, 0, Math.PI * 0.5), Y, g, [0.0, 1.76, 0]); hm.scale.set(1.12, 1.05, 1); mesh(new T.CylinderGeometry(0.185, 0.195, 0.025, 24), Y, g, [0, 1.76, 0]); mesh(new T.CapsuleGeometry(0.095, 0.34, 4, 14), D, g, [0.25, 1.26, 0]);
  const arm = sd => { const s = group(g, [0, 1.44, sd * 0.25]); cap(0.068, 0.2, J, s, [0, -0.14, 0]); const e = group(s, [0, -0.3, 0]); cap(0.058, 0.18, J, e, [0, -0.13, 0]); ring(0.066, -0.17, e); const w = group(e, [0, -0.29, 0]); mesh(new T.SphereGeometry(0.062, 14, 10), D, w, [0, -0.04, 0]).scale.set(0.7, 1.25, 1); const st = mesh(new T.CylinderGeometry(0.024, 0.024, 0.42, 12), O, w, [0, -0.28, 0]); return { s, e, w, st }; };
  // Arme: Richtung von Ober- und Unterarm in Weltachsen der Figur: x (−1 = zum Flugzeug), y, z (eigene linke Hand: +z, wenn der Blick nach −x geht)
  const A = { '1': arm(1), '-1': arm(-1) }, dn = V(0, -1, 0), q = new T.Quaternion(), qi = new T.Quaternion(), d = V(0, 0, 0);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.visible = false;
  return { g, A, pose(sd, u, f) { const a = A[sd]; d.set(...u).normalize(); a.s.quaternion.setFromUnitVectors(dn, d); q.copy(a.s.quaternion); d.set(...f).normalize(); qi.copy(q).invert(); d.applyQuaternion(qi); a.e.quaternion.setFromUnitVectors(dn, d); }, wand(on) { A[1].st.visible = A[-1].st.visible = on; } };
})();
