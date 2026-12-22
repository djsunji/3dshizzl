// Gegenstände im Bild: Dejans Cessna 172 (cessna-172/src) mit Schatten und Bahn, Windsäcke am Flugplatz und am Strand (hängen und drehen
// nach dem gerechneten Wind), Segelboote vor der Küste, Rauch über einem Hof.
const headRot = t => (90 - t) * DEG;
const OWN = group(scene); OWN.rotation.order = 'YXZ'; OWN.visible = false; let PROP = null, OWNL = 0.0083;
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
  const geo = new T.PlaneGeometry(0.0142, 0.0142); geo.rotateX(-Math.PI / 2); const m = mesh(geo, new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, color: '#0b1a12' }), scene); m.renderOrder = 2; m.raycast = () => {};
  return { update(hdg) { const p = OWN.position, a = p.y - hAt(p.x, p.z), t = Math.max(0, a) / Math.max(0.25, SUN.y), x = p.x - SUN.x * t, z = p.z - SUN.z * t, o = 0.45 * (1 - sstep(0.03, 0.4, a)) * (1 - LIGHT.night); m.visible = OWN.visible && o > 0.01; if (!m.visible) return; m.position.set(x, hAt(x, z) + 0.0035, z); m.rotation.y = headRot(hdg); m.scale.setScalar(OWN.scale.x); m.material.opacity = o; } };
})();
function spinFans(dt) { if (PROP) PROP.rotation.x += dt * 40; }

/* ---------- Bahn: Farbe nach der Stärke der Turbulenz an jeder Stelle ---------- */
const PATHL = tubes(3.4), PATHG = tubes(1.6); PATHL.renderOrder = 6; PATHG.renderOrder = 3; scene.add(PATHL, PATHG);
rdHooks.push(R => {
  const P = [], cs = [], g = [], c = new T.Color();
  for (let i = 0; i < R.X.length; i += 3) { P.push(V(R.X[i], R.YD[i] + (R.GRD[i] ? 0.002 : 0), R.Z[i])); c.set(sevOf(sevAt(R, i))[2]); cs.push([c.r, c.g, c.b]); if (i % 30 === 0) g.push(V(R.X[i], hAt(R.X[i], R.Z[i]) + 0.012, R.Z[i])); }
  tubeGeo([{ p: P, cs, a: 0.95 }], PATHL.geometry); tubeGeo(R.kind === 'app' || g.length < 2 ? [] : [{ p: g, c: '#ffffff', a: 0.5, dash: Math.round(g.length * 1.5) }], PATHG.geometry);
});

/* ---------- Windsäcke: 0 kt hängt, ab etwa 15 kt waagrecht ---------- */
const SOCKS = [];
function windsock(x, z, k) {
  const G = group(scene, [x, hAt(x, z), z]), white = mStd('#e9edf0', { roughness: 0.6 }), n = 5, seg0 = 0.0036 * k / n, J = []; dim(white, '#e9edf0', '#667085');
  mesh(new T.CylinderGeometry(0.00012 * k, 0.00018 * k, 0.0075 * k, 8), white, G, [0, 0.00375 * k, 0]);
  const H = group(G, [0, 0.0074 * k, 0]); mesh(new T.TorusGeometry(0.00062 * k, 0.00006 * k, 6, 18), white, H, [0, 0, 0], [0, Math.PI / 2, 0]); let p = H;
  for (let i = 0; i < n; i++) { const j = group(p, [i ? seg0 : 0, 0, 0]), r0 = 0.0006 * k * (1 - 0.1 * i), r1 = 0.0006 * k * (1 - 0.1 * (i + 1)), geo = new T.CylinderGeometry(r1, r0, seg0 * 1.04, 14, 1, true); geo.rotateZ(-Math.PI / 2); geo.translate(seg0 / 2, 0, 0); const m = mStd(i % 2 ? '#f4f4f2' : '#f05a1c', { side: T.DoubleSide, roughness: 0.75 }); dim(m, i % 2 ? '#f4f4f2' : '#f05a1c', i % 2 ? '#7c8596' : '#7d3a22'); mesh(geo, m, j); J.push(j); p = j; }
  G.traverse(o => { o.raycast = () => {}; }); SOCKS.push({ G, H, J, x, z, a: 0, l: 0 }); return G;
}
windsock(-1.02, 0.085, 1.5); windsock(1.05, 0.085, 1.5); windsock(coastX(-1.2) - 0.14, -1.2, 2.2);
function sockStep(t, dt) {
  for (const s of SOCKS) {
    const w = windAt(s.x, s.G.position.y + 0.012, s.z), sp = Math.hypot(w.u, w.v), gst = 1 + 0.14 * wobble(t, s.x, 0.5) * mixing(S.h) * 1.4, to = Math.atan2(-w.v, w.u), k = Math.min(1, dt * 1.6);
    let d = to - s.a; d = Math.atan2(Math.sin(d), Math.cos(d)); s.a += d * k; s.l += (clamp(sp * gst / 15, 0, 1) - s.l) * k; s.H.rotation.y = s.a + 0.06 * wobble(t, 3 + s.x, 0.7);
    const hang = (1 - s.l) * 80 * DEG; s.J.forEach((j, i) => { j.rotation.z = -(i ? hang * 0.09 : hang * 0.64) + 0.05 * Math.sin(t * 5 + i * 1.3) * s.l; });
  }
}
/* ---------- Segelboote: Schoten nach dem Wind ---------- */
const BOATS = (() => {
  const L = [], hull = mStd('#f3f5f7', { roughness: 0.4 }), sail = mStd('#ffffff', { side: T.DoubleSide, roughness: 0.8 }); dim(hull, '#f3f5f7', '#4c566a'); dim(sail, '#ffffff', '#5a6478');
  const tri = (a, b, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return g; };
  for (const [x, z] of [[10.4, -3.4], [10.9, -2.2], [11.6, -4.6], [10.7, -6.2], [12.4, -1.2]]) { const G = group(scene, [x, Y0, z]); G.scale.setScalar(2.4); const s = new T.Shape(); s.moveTo(0.006, 0); s.quadraticCurveTo(0.002, 0.0019, -0.005, 0.0014); s.lineTo(-0.005, -0.0014); s.quadraticCurveTo(0.002, -0.0019, 0.006, 0); const h = new T.ExtrudeGeometry(s, { depth: 0.0012, bevelEnabled: false }); h.rotateX(-Math.PI / 2); mesh(h, hull, G); const m = group(G, [0.0008, 0.0012, 0]); mesh(tri([0, 0.0008, 0], [0, 0.014, 0], [-0.0055, 0.0011, 0.0008]), sail, m); mesh(tri([0.0004, 0.0125, 0], [0.0049, 0.0006, 0], [0.0004, 0.0008, 0.0011]), sail, G, [0.0008, 0.0012, 0]); G.traverse(o => { o.raycast = () => {}; }); L.push({ G, m, x, z, a: 0, s: L.length }); }
  return { L, step(t) { for (const b of L) { const w = windAt(b.x, Y0 + 0.01, b.z), sp = Math.hypot(w.u, w.v), to = Math.atan2(-w.v, w.u), crs = to + (b.s % 2 ? 1 : -1) * 1.75; b.G.rotation.set(0, crs, 0); b.m.rotation.y = (b.s % 2 ? 1 : -1) * 0.5; b.G.rotateX((b.s % 2 ? -1 : 1) * clamp(sp / 60, 0, 0.3)); const q = Math.sin(t * 0.02 * (0.4 + sp / 12) + b.s) * 0.35; b.G.position.set(b.x + Math.cos(crs) * q, Y0 + 0.0002 * Math.sin(t * 1.4 + b.s), b.z - Math.sin(crs) * q); } } };
})();
