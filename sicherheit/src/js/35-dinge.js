// Gegenstände der Szenen: Cockpittür, Marken über Köpfen, Fund, sicherster Platz, Druckpfeile, Suchbereiche, Treppen; anderer Verkehr,
// Flugflächen und Spuren im Luftraum; Ring, Sammelplatz und Pfeil am Flugplatz.
ACF.updateMatrixWorld(true);
/* ---------- Cockpittür: die des Bausatzes ausblenden, eigene mit Angel und Leuchte ---------- */
const FD = (() => {
  let kit = null; const b = new T.Box3(), s = V(0, 0, 0);
  E.byId.cockpit.g.traverse(o => { if (kit || !o.isMesh) return; b.setFromObject(o); b.getSize(s); if (s.x < 0.09 && Math.abs(s.y - 1.95) < 0.03 && Math.abs(s.z - 0.8) < 0.03) kit = { o, c: b.getCenter(V(0, 0, 0)) }; });
  const c = kit ? kit.c : P(4.25, FLY + 0.98, 0); if (kit) kit.o.visible = false; else console.error('Cockpittür im Bausatz nicht gefunden');
  const g = group(ACF, [c.x, c.y, -0.4]), pan = mStd('#9aa7b5', { roughness: 0.45, metalness: 0.25, emissive: '#e0364b', emissiveIntensity: 0 });
  mesh(new T.BoxGeometry(0.05, 1.95, 0.8), pan, g, [0, 0, 0.4]); for (const y of [0.42, -0.42]) mesh(new T.BoxGeometry(0.062, 0.62, 0.6), mStd('#7d8b99', { roughness: 0.5, metalness: 0.25 }), g, [0, y, 0.4]);
  mesh(new T.SphereGeometry(0.022, 14, 10), mStd('#10151c', { roughness: 0.1 }), g, [-0.03, 0.62, 0.4]); mesh(new T.BoxGeometry(0.11, 0.03, 0.14), mStd('#d5dae0', { metalness: 0.9, roughness: 0.25 }), g, [0, 0, 0.68]);
  const lm = new T.MeshBasicMaterial({ color: 0xff0000 }), l = mesh(new T.BoxGeometry(0.05, 0.05, 0.5), lm, ACF, [c.x - 0.06, c.y + 1.07, 0]);
  return { g, c, lm, pan, X: OX - c.x, set(u, lock) { g.rotation.y = u * 1.45; lm.color.setRGB(...(lock ? [2.6, 0.12, 0.16] : [0.15, 2.2, 0.4])); pan.emissiveIntensity = 0; } };
})();

/* ---------- Marken über den Köpfen ---------- */
const MK = [];
function mkTex(col) { return canvasTex(128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 52, 44, 0, TAU); g.fill(); g.beginPath(); g.moveTo(40, 84); g.lineTo(64, 126); g.lineTo(88, 84); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(64, 52, 35, 0, TAU); g.fill(); g.beginPath(); g.moveTo(48, 82); g.lineTo(64, 112); g.lineTo(80, 82); g.fill(); }).t; }
const MKT = { amber: mkTex(C.amber), blue: mkTex(C.blue), red: mkTex(C.red), green: mkTex(C.green) };
for (let i = 0; i < 6; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: MKT.red, depthTest: false, transparent: true })); s.scale.set(0.42, 0.42, 1); s.center.set(0.5, 0); s.renderOrder = 40; s.visible = false; ACF.add(s); MK.push(s); }
let mkN = 0; const mark = (x, y, z, c) => { const s = MK[mkN++]; if (!s) return; s.visible = true; s.position.set(x, y, z); s.material.map = MKT[c]; };

/* ---------- Fund: eine herrenlose Tasche; Decken und Kissen darum ---------- */
const BAG = (() => { const g = group(ACF), m = mStd('#2f3a49', { roughness: 0.85 }), st = mStd('#c98a2b', { roughness: 0.8 });
  const b = mesh(new T.CapsuleGeometry(0.13, 0.26, 6, 16), m, g, [0, 0.13, 0], [0, 0, Math.PI / 2]); b.scale.set(1, 1, 1.05); for (const x of [-0.1, 0.1]) mesh(new T.TorusGeometry(0.135, 0.012, 8, 28), st, g, [x, 0.13, 0], [0, Math.PI / 2, 0]); mesh(new T.TorusGeometry(0.1, 0.012, 8, 20, Math.PI), st, g, [0, 0.25, 0]);
  g.traverse(o => { o.castShadow = true; }); return g; })();
const PILE = (() => { const g = group(ACF), cols = ['#8fa5bd', '#b9c6d3', '#6f86a3', '#cfd8e0']; let k = 0; for (const [r, y, n] of [[0.36, 0.09, 7], [0.32, 0.25, 6], [0.27, 0.39, 5]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + y * 3, m = mesh(new T.SphereGeometry(0.17, 16, 10), mStd(cols[k++ % 4], { roughness: 0.95 }), g, [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, 0.12]); m.scale.set(0.62, 0.52, 1.12); m.castShadow = true; } g.visible = false; return g; })();
const LRX = 35.75, LRZ = 1.22;                                          // bei Tür 4R
const LRM = mesh(new T.RingGeometry(0.42, 0.52, 40), new T.MeshBasicMaterial({ color: lin(C.green), side: T.DoubleSide, transparent: true, opacity: 0.95 }), ACF, [OX - LRX, FLY + 0.03, LRZ], [-Math.PI / 2, 0, 0]);

/* ---------- Druck: Pfeile von innen auf die Haut ---------- */
const PRS = (() => {
  const c1 = new T.CylinderGeometry(0.045, 0.045, 0.68, 10), c2 = new T.ConeGeometry(0.13, 0.32, 14); c1.translate(0, 0.34, 0); c2.translate(0, 0.84, 0); const geo = merge([c1, c2]), mat = mStd('#ffffff', { roughness: 0.4 });
  const L = []; for (let X = 7.4; X < 36; X += 2.85) for (const a of [0, 25, 65, 115, 165, 205]) L.push([X, a]);
  const im = new T.InstancedMesh(geo, mat, L.length), m = new T.Matrix4(), q = new T.Quaternion(), ax = V(1, 0, 0), col = new T.Color(); im.frustumCulled = false; im.visible = false; ACF.add(im); let key = '';
  return { im, set(d, lv) { const k = d.toFixed(2) + lv; if (k === key) return; key = k; const len = 0.12 + 0.24 * Math.max(0, d); col.copy(lin({ high: C.red, mid: C.amber, low: C.green }[lv]));
    L.forEach(([X, a], i) => { q.setFromAxisAngle(ax, a * DEG); const y = Math.cos(a * DEG), z = Math.sin(a * DEG); m.compose(V(OX - X, E.CY + y * 2.02, z * 2.02), q, V(1.1 + d * 0.13, len, 1.1 + d * 0.13)); im.setMatrixAt(i, m); im.setColorAt(i, col); }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } };
})();

/* ---------- Suchbereiche ---------- */
const ARE = SEC.AREAS.map(a => { const [X0, X1, y0, y1, w] = a.b, g = group(ACF, [OX - (X0 + X1) / 2, (y0 + y1) / 2, 0]); const m = new T.MeshBasicMaterial({ color: lin(C.amber), transparent: true, opacity: 0.2, depthWrite: false }), bx = new T.BoxGeometry(X1 - X0 - 0.06, y1 - y0, 2 * w);
  const lm = new T.LineBasicMaterial({ color: lin(C.amber) }), ln = new T.LineSegments(new T.EdgesGeometry(bx), lm); if (a.ext) { g.scale.set(1, 1.25, 1.9); } else { const q = new T.Mesh(bx, m); q.renderOrder = 8; g.add(q); } g.add(ln); g.visible = false; return { a, g, m, lm }; });

/* ---------- Treppen an den Türen 1L und 4L ---------- */
const STAIR = ['1L', '4L'].map(id => { const e = SEC.EXITS.find(x => x.id === id), g = group(ACF, [e.x, 0, 0]), al = mStd('#d9dde1', { roughness: 0.5, metalness: 0.3 }), bl = mStd('#2a5ca8', { roughness: 0.4 }), dk = mStd('#1b1e22'), h = e.y - 0.06, L = [];
  const z0 = -3.1, z1 = -8.6, n = 17; for (let i = 0; i < n; i++) { const b = new T.BoxGeometry(1.4, 0.05, 0.34); b.translate(0, h * (1 - (i + 1) / (n + 1)), lerp(z0, z1, (i + 0.5) / n)); L.push(b); } { const b = new T.BoxGeometry(1.7, 0.08, 1.15); b.translate(0, h, -2.55); L.push(b); }
  mesh(merge(L), al, g).castShadow = true; const ln = Math.hypot(h, z1 - z0), an = Math.atan2(h, z0 - z1);
  for (const x of [-0.78, 0.78]) { mesh(new T.BoxGeometry(0.07, 0.34, ln), bl, g, [x, h / 2 - 0.06, (z0 + z1) / 2], [-an, 0, 0]).castShadow = true; mesh(new T.BoxGeometry(0.05, 0.05, ln), al, g, [x, h / 2 + 0.98, (z0 + z1) / 2], [-an, 0, 0]); for (let i = 0; i <= 5; i++) { const u = i / 5; mesh(new T.CylinderGeometry(0.02, 0.02, 1.0, 6), al, g, [x, h * (1 - u) + 0.48, lerp(z0, z1, u)]); } }
  mesh(new T.BoxGeometry(1.9, 0.5, 5.2), bl, g, [0, 0.62, -5.0]); for (const z of [-3.4, -6.7]) for (const x of [-0.9, 0.9]) mesh(new T.CylinderGeometry(0.36, 0.36, 0.26, 18), dk, g, [x, 0.36, z], [0, 0, Math.PI / 2]); g.visible = false; return { id, e, g, z0, z1, h }; });

/* ---------- Andere Flugzeuge: Boeing 787-9 und Airbus A350-900 aus ihren Ordnern, erst gebaut, wenn sie gebraucht werden ---------- */
const FLEET = { b789: { fn: 'makeB7879', n: 'Boeing 787-9' }, a359: { fn: 'makeA359', n: 'Airbus A350-900' } };
const shadT = canvasTex(256, 256, g => { g.filter = 'blur(5px)'; g.fillStyle = 'rgba(0,0,0,.62)'; g.beginPath(); g.ellipse(128, 128, 118, 13, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(150, 128); g.lineTo(96, 10); g.lineTo(82, 10); g.lineTo(104, 128); g.lineTo(82, 246); g.lineTo(96, 246); g.fill(); g.beginPath(); g.moveTo(40, 128); g.lineTo(16, 88); g.lineTo(16, 168); g.fill(); }).t;
function fleet(k) {
  const f = FLEET[k]; if (f.g || f.bad) return f; f.g = group(scene); f.g.visible = false;
  try { f.M = window[f.fn](T, renderer, {}); const r = f.M.ROOT, b = new T.Box3().setFromObject(r); r.position.x = -(b.min.x + b.max.x) / 2; f.bk = group(f.g); f.bk.add(r); f.len = b.max.x - b.min.x; if (f.M.poseGear) { f.M.poseGear(1); r.updateMatrixWorld(true); f.y0 = new T.Box3().setFromObject(r).min.y; } else f.y0 = b.min.y;
    f.sh = mesh(new T.PlaneGeometry(f.len, f.len), new T.MeshBasicMaterial({ map: shadT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 }), f.g, [0, 0, 0], [-Math.PI / 2, 0, 0]); }
  catch (e) { console.error(k, e); f.bad = true; } return f;
}
function poseFleet(k, gear) { const f = fleet(k); if (f.bad || f.gear === gear) return f; f.gear = gear; if (f.M.poseGear) f.M.poseGear(gear); f.sh.visible = !!gear; return f; }

/* ---------- Luftraum: Flugflächen, zugewiesener Weg, Spuren, Höhenabstand ---------- */
const AIR = group(scene), ZOOM = 4;                                     // Flugzeuge im Luftraum vierfach vergrössert
const gridT = canvasTex(256, 256, g => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); }).t; gridT.wrapS = gridT.wrapT = T.RepeatWrapping; gridT.repeat.set(13, 6);
const LVL = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ map: gridT, color: lin('#cfe3ff'), transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide }), g = group(AIR), q = mesh(new T.PlaneGeometry(2600, 1200), m, g, null, [-Math.PI / 2, 0, 0]); q.renderOrder = 5;
  const e = new T.LineLoop(new T.BufferGeometry().setFromPoints([V(-1300, 0, -600), V(1300, 0, -600), V(1300, 0, 600), V(-1300, 0, 600)]), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })); g.add(e); return { g, m, e }; });
const TRK = (() => { const L = []; for (let x = -1500; x < 9000; x += 70) { const b = new T.BoxGeometry(44, 1.5, 9); b.translate(x, 0, 0); L.push(b); } return mesh(merge(L), new T.MeshBasicMaterial({ color: lin(C.mag) }), AIR); })();
function ribbon(col) { const n = 40, p = new Float32Array((n + 1) * 6), c = new Float32Array((n + 1) * 8), I = []; for (let i = 0; i <= n; i++) { for (let j = 0; j < 2; j++) c.set([col[0], col[1], col[2], 0.75 * (1 - i / n)], i * 8 + j * 4); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; AIR.add(m);
  return (fn, t) => { for (let i = 0; i <= n; i++) { const q = fn(t - 1.4 - i * 0.28), w = 5 + i * 0.35, a = q.hdg * DEG; for (let j = 0; j < 2; j++) { const s = j ? w : -w; p.set([q.x - Math.sin(a) * s, q.ft * SEC.FT - 4, q.z + Math.cos(a) * s], i * 6 + j * 3); } } g.attributes.position.needsUpdate = true; }; }
const RIB = [ribbon([1, 1, 1]), ribbon([1, 1, 1]), ribbon([1, 1, 1])];
const VSEP = [0, 1].map(() => { const g = group(AIR), m = new T.MeshBasicMaterial({ color: 0xffffff }); g.bar = mesh(new T.CylinderGeometry(2.6, 2.6, 1, 10), m, g); g.m = m; g.visible = false; return g; });

/* ---------- Flugplatz: 100-m-Ring, Sammelplatz ---------- */
const RING = mesh(new T.RingGeometry(SEC.PR + 98.6, SEC.PR + 101.4, 128), new T.MeshBasicMaterial({ color: lin(C.green), transparent: true, opacity: 0.95, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -30 }), LAND, [0, 0.2, 0], [-Math.PI / 2, 0, 0]);
const RINGF = mesh(new T.CircleGeometry(SEC.PR + 98.6, 96), new T.MeshBasicMaterial({ color: lin(C.green), transparent: true, opacity: 0.13, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -24 }), LAND, [0, 0.16, 0], [-Math.PI / 2, 0, 0]);
const ASM = mesh(new T.CircleGeometry(17, 48), new T.MeshBasicMaterial({ map: canvasTex(256, 256, g => { g.strokeStyle = C.green; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 118, 0, TAU); g.stroke(); g.fillStyle = 'rgba(22,163,74,.25)'; g.fill(); }).t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -30 }), LAND, [0, 0.2, 0], [-Math.PI / 2, 0, 0]);
const WARR = flatArrow(C.blue, 0.13); LAND.add(WARR); WARR.children.forEach(m => { m.material.depthTest = true; });
