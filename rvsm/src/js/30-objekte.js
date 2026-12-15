// Objekte: Himmel, Sonne, Wolkendecke, Flugflächen als Platten, eigenes Flugzeug (A321neo), Verkehr (777 und A321neo)
// mit Kondensstreifen und Punkt-Marken, Fehlerbalken, 2000-ft-Schutzraum, Spuren für den Offset und die Wirbelschleppe.
const WORLD = group(scene);
scene.fog = new T.Fog(0xbcd3ec, 40000, 170000);

/* ---------- Himmel ---------- */
const SKY = (() => {
  const g = new T.SphereGeometry(180000, 48, 24), n = g.attributes.position.count, col = new Float32Array(n * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false, depthWrite: false }));
  m.renderOrder = -10; scene.add(m);
  function paint(dark) {
    const zen = lin(dark ? '#03081a' : '#1b4f9c'), mid = lin(dark ? '#0b2450' : '#4f8fd6'), hor = lin(dark ? '#2b3f66' : '#cfe2f5'), low = lin(dark ? '#0d1a33' : '#9bb6d3');
    const p = g.attributes.position, c = new T.Color();
    for (let i = 0; i < n; i++) {
      const h = p.getY(i) / 180000;
      if (h >= 0) { const u = Math.pow(h, 0.45); c.copy(hor).lerp(mid, smooth(u, 0, 0.35)).lerp(zen, smooth(u, 0.35, 1)); } else c.copy(hor).lerp(low, smooth(-h, 0, 0.2));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.attributes.color.needsUpdate = true;
    scene.fog.color.copy(hor);
  }
  themeHooks.push(paint); paint(false);
  return m;
})();
const glowTex = (() => { const c = canvasTex(128, 128), g = c.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,250,235,.85)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); c.t.needsUpdate = true; return c.t; })();
const SUN = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff4d8, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
SUN.scale.setScalar(26000); scene.add(SUN);
keyL.position.set(-40, 60, 30); keyL.intensity = 1.1;
themeHooks.push(d => { SUN.material.opacity = d ? 0.35 : 1; });

/* ---------- Wolkendecke unter FL250 (zieht im Bild mit, damit Bewegung sichtbar bleibt) ---------- */
const CLOUD_T = (() => {
  const c = canvasTex(512, 512), g = c.g; let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  g.fillStyle = '#d9e3ee'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 512, y = rnd() * 512, r = 6 + rnd() * 34, a = 0.06 + rnd() * 0.12;
    for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, `rgba(255,255,255,${a + 0.2})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
    if (rnd() < 0.3) { g.fillStyle = `rgba(150,170,195,${a * 0.6})`; g.beginPath(); g.arc(x + 4, y + 5, r * 0.6, 0, TAU); g.fill(); }
  }
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(60, 60); c.t.needsUpdate = true; return c.t;
})();
const CLOUDS = mesh(new T.PlaneGeometry(340000, 340000), new T.MeshLambertMaterial({ map: CLOUD_T, color: 0xffffff, emissive: lin('#7d93ad'), emissiveIntensity: 0.35 }), WORLD, [0, Y(24000), 0], [-Math.PI / 2, 0, 0]);
themeHooks.push(d => { CLOUDS.material.color.set(d ? 0x56657e : 0xffffff); CLOUDS.material.emissiveIntensity = d ? 0.08 : 0.35; });

/* ---------- Flugflächen ---------- */
const FLS = []; for (let f = 250; f <= 510; f += 10) FLS.push(f);
const PL = { W: 20000, D: 6000, cx: 0 };          // Platten: Länge entlang der Luftstrasse (x), Breite (z), Mitte in x
const PLATES = {};
const PLATE_G = group(WORLD);
for (const f of FLS) {
  const g = group(PLATE_G, [0, Y(f * 100), 0]);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; g.add(m);
  const lg = new T.BufferGeometry().setFromPoints([V(-0.5, 0, -0.5), V(0.5, 0, -0.5), V(0.5, 0, 0.5), V(-0.5, 0, 0.5)]);
  const ln = new T.LineLoop(lg, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); g.add(ln);
  // Mittellinie der Luftstrasse
  const cl = new T.Line(new T.BufferGeometry().setFromPoints([V(-0.5, 0, 0), V(0.5, 0, 0)]), new T.LineDashedMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, dashSize: 0.01, gapSize: 0.008 }));
  cl.computeLineDistances(); g.add(cl);
  g.scale.set(PL.W, 1, PL.D);
  // Ost-Flächen links, West-Flächen etwas weiter rechts: so überdecken sich die Schilder bei 1000 ft Abstand nicht
  const lb = label(flTxt(f), '', COL.E, () => V(PL.cx - PL.W / 2 * (PLATES[f].k === 'W' ? 0.86 : 0.985), Y(f * 100), PL.D / 2), () => PLATES[f].lab, 4);
  lb.d.className = 'lbl fl';
  PLATES[f] = { g, m, ln, cl, lb, f, lab: false };
}
// Platte einfärben: k = 'E', 'W', 'own', 'blocked' oder null (ausgeblendet)
function setPlate(f, k, strong) {
  const p = PLATES[f]; if (!p) return;
  const show = !!k && S.plates; p.g.visible = show; p.lab = !!k; p.k = k;
  if (!k) return;
  const c = k === 'blocked' ? COL.bad : k === 'own' ? COL.own : COL[k] || COL.grey;
  p.m.material.color.set(c); p.ln.material.color.set(c);
  p.m.material.opacity = k === 'blocked' ? 0.16 : strong ? 0.14 : 0.07; p.ln.material.opacity = strong || k === 'blocked' ? 0.9 : 0.55;
  p.lb.d.style.setProperty('--c', c);
}
// Senkrechter Massstab am Westende: RVSM-Luftraum FL290–FL410
const RULER = group(WORLD);
{
  const m = mStd('#d6246e', { roughness: 0.5, emissive: '#d6246e', emissiveIntensity: 0.4 });
  const bar = mesh(new T.BoxGeometry(60, 1, 60), m, RULER); bar.position.y = (Y(29000) + Y(41000)) / 2; bar.scale.y = Y(41000) - Y(29000);
  for (const h of [29000, 41000]) mesh(new T.BoxGeometry(600, 40, 60), m, RULER, [150, Y(h), 0]);
}
const RLB = label('RVSM airspace', 'FL290 – FL410', COL.own, () => RULER.position.clone().add(V(0, Y(35000), 0)), () => RULER.visible, 2);

/* ---------- Flugzeuge ---------- */
function centre(o) { o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), c = b.getCenter(V()); o.position.sub(c); return b; }
let A321 = null;
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|beaconT|beaconB)$/.test(c.userData.kind)) { c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite) c.visible = false;
    else if (c.userData && c.userData.kind === 'beam') c.visible = false;
    if (c.isMesh) c.castShadow = c.receiveShadow = false;
  });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  for (const s of A321.surfs) s.piv.quaternion.identity();
  if (A321.gearN) A321.gearN.grp.rotation.z = 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of A321.braces) b.visible = false;
  centre(A321.ROOT);
} catch (e) { console.error('A321', e); fail('The aircraft model could not be built. Please reload the page.'); }
let B777 = null;
try { B777 = makeB777(); centre(B777.root); } catch (e) { console.error('B777', e); }
// Statikdruck-Abnahmen links und rechts am Bug des eigenen Flugzeugs, mit dem «RVSM critical area» darum
const STATIC = group(null);
function addStaticPorts(root) {
  root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(root), len = box.max.x - box.min.x, rc = new T.Raycaster(), hits = [];
  const meshes = []; root.traverse(o => { if (o.isMesh && o.visible) meshes.push(o); });
  for (const sd of [1, -1]) {
    // Station etwa 6,5 m hinter der Nase, Höhe knapp unter der Rumpfmitte (Rumpfradius ~2,1 m)
    const x = box.max.x - 0.145 * len;
    const fusY = (() => { rc.set(V(x, 20, 0), V(0, -1, 0)); const h = rc.intersectObjects(meshes, false); return h.length ? h[0].point.y - 2.25 : 0; })();
    rc.set(V(x, fusY - 0.4, sd * 20), V(0, 0, -sd));
    const h = rc.intersectObjects(meshes, false); if (!h.length) continue;
    const p = h[0].point, n = V(0, 0, sd);
    const disc = new T.Mesh(new T.CircleGeometry(0.11, 24), new T.MeshBasicMaterial({ color: 0x1a1f27 }));
    disc.position.copy(p).addScaledVector(n, 0.03); disc.lookAt(p.clone().addScaledVector(n, 2)); STATIC.add(disc);
    const ring = new T.Mesh(new T.RingGeometry(0.11, 0.16, 24), new T.MeshBasicMaterial({ color: 0xcfd6df })); ring.position.copy(disc.position); ring.quaternion.copy(disc.quaternion); STATIC.add(ring);
    const area = new T.LineLoop(new T.BufferGeometry().setFromPoints([V(-0.9, -0.45, 0), V(0.9, -0.45, 0), V(0.9, 0.45, 0), V(-0.9, 0.45, 0)]), new T.LineBasicMaterial({ color: 0xe0364b }));
    area.position.copy(disc.position).addScaledVector(n, 0.02); area.quaternion.copy(disc.quaternion); STATIC.add(area);
    hits.push(p.clone());
  }
  root.add(STATIC); STATIC.userData.pts = hits.map(q => root.worldToLocal(q.clone()));
  // die Teile lagen in Weltkoordinaten; in den Rahmen von root umrechnen
  const inv = new T.Matrix4().copy(root.matrixWorld).invert(); STATIC.children.forEach(c => { c.applyMatrix4(inv); });
}
const markTex = (() => { const c = canvasTex(64, 64), g = c.g; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 26, 0, TAU); g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); c.t.needsUpdate = true; return c.t; })();
const trailTex = (() => { const c = canvasTex(8, 256), g = c.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#000'); gr.addColorStop(0.55, '#777'); gr.addColorStop(0.97, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); c.t.needsUpdate = true; return c.t; })();
const TRAIL_L = 3200;
function makeTrail(span) {
  const g = new T.Group();
  for (const z of [-span * 0.18, span * 0.18]) {
    const m = new T.Mesh(new T.CylinderGeometry(16, 1.6, 1, 10, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, alphaMap: trailTex, transparent: true, opacity: 0.8, depthWrite: false, side: T.DoubleSide }));
    m.rotation.z = Math.PI / 2; m.scale.y = TRAIL_L; m.position.set(-TRAIL_L / 2 - 20, -1, z); g.add(m);
  }
  return g;
}
// Ein Flugzeug: Halter (Ort) → Kurs → Querlage → Modell; dazu Kondensstreifen und eine Marke, die aus der Ferne sichtbar bleibt
function makeSlot(type, own) {
  const g = group(WORLD), hd = group(g), bk = group(hd);
  let model = null, span = 36;
  if (type === 'b777' && B777) { model = B777.root.clone(); span = 64.8; }
  else if (A321) { model = own ? A321.ROOT : A321.ROOT.clone(); span = 35.8; }
  if (model) bk.add(model);
  const trail = makeTrail(span); hd.add(trail);
  const mk = new T.Sprite(new T.SpriteMaterial({ map: markTex, color: own ? COL.own : COL.E, sizeAttenuation: false, depthWrite: false, depthTest: false, transparent: true }));
  mk.scale.setScalar(0.016); mk.renderOrder = 5; g.add(mk);
  return { g, hd, bk, model, trail, mk, type, own: !!own, span, used: false };
}
const OWN = makeSlot('a321', true);
if (A321) { try { addStaticPorts(A321.ROOT); } catch (e) { console.warn('static', e); } }
const POOL = { a321: [], b777: [] };
function slot(type) { const L = POOL[type]; let s = L.find(q => !q.used); if (!s) { s = makeSlot(type, false); L.push(s); } s.used = true; s.g.visible = true; return s; }
function freeSlots() { for (const k in POOL) for (const s of POOL[k]) { s.used = false; s.g.visible = false; } }
// Flugzeug setzen: Ort (Bild), Kurs (° missweisend, 090 = +x), Querlage (°, + rechts)
function poseSlot(s, x, y, z, psi, ph, col) {
  s.g.position.set(x, y, z); s.hd.rotation.y = (90 - psi) * DEG; s.bk.rotation.x = (ph || 0) * DEG;
  if (col) s.mk.material.color.set(col);
}
// Modelle nur in der Nähe zeigen (aus der Ferne sind sie kleiner als ein Bildpunkt; dort zeigt die Marke den Ort)
const _cp = V();
function lodSlots() {
  _cp.copy(camera.position);
  const all = [OWN].concat(POOL.a321, POOL.b777);
  for (const s of all) {
    if (!s.g.visible) continue;
    const d = s.g.position.distanceTo(_cp), px = s.span / d / (2 * Math.tan(camera.fov * DEG / 2)) * stage.clientHeight;
    if (s.model) s.model.visible = px > 1.2;
    s.mk.visible = px < 26;
    s.trail.visible = S.trails !== false;
  }
}

/* ---------- Fehlerbalken, Abstand, Schutzraum ---------- */
function bar(col, r) { const m = mesh(new T.CylinderGeometry(r, r, 1, 10), mStd(col, { roughness: 0.4, emissive: col, emissiveIntensity: 0.45 }), WORLD); m.visible = false; return m; }
function setBar(m, x, y0, y1, z) { m.visible = Math.abs(y1 - y0) > 0.3; m.position.set(x, (y0 + y1) / 2, z); m.scale.y = Math.max(0.01, Math.abs(y1 - y0)); }
const TVE_OWN = bar(COL.ok, 1.2), TVE_777 = bar(COL.ok, 1.2), GAP = bar('#ffffff', 0.9);
const GAP_END = [mesh(new T.ConeGeometry(3.2, 9, 14), mStd('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), WORLD), mesh(new T.ConeGeometry(3.2, 9, 14), mStd('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), WORLD)];
GAP_END[1].rotation.x = Math.PI; GAP_END.forEach(m => m.visible = false);
// Schutzraum 2000 ft: rote Schicht über und unter dem eigenen Flugzeug (die Flächen ±1000 ft bleiben frei)
const BUFFER = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: lin(COL.bad), transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide }), WORLD);
BUFFER.visible = false;
const BLB = label('2000 ft from all traffic', 'FL above and below kept clear', COL.bad, () => V(BUFFER.position.x + PL.W * 0.25, BUFFER.position.y + BUFFER.scale.y / 2, PL.D / 2), () => BUFFER.visible, 2);

/* ---------- Spuren: Mittellinie und Offset, Flugweg, Wirbelschleppen ---------- */
// Spur als flaches, gestricheltes Band (Linien sind in WebGL nur 1 Pixel breit und von oben kaum zu sehen)
const dashTex = (() => { const c = canvasTex(64, 8), g = c.g; g.clearRect(0, 0, 64, 8); g.fillStyle = '#fff'; g.fillRect(0, 0, 40, 8); c.t.wrapS = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
function dashLine(col, op) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: col, map: dashTex.clone(), transparent: true, opacity: op || 0.9, depthWrite: false, side: T.DoubleSide })); m.material.map.needsUpdate = true; m.rotation.x = -Math.PI / 2; WORLD.add(m); m.visible = false; return m; }
// waagrechtes Band in x-Richtung von a nach b, Breite nach Abstand der Kamera
function setLine(l, a, b) { const L = b.x - a.x, w = S.view === 'top' ? 140 : 8; l.position.set((a.x + b.x) / 2, a.y - (S.view === 'top' ? 0 : 40), a.z); l.scale.set(L, w, 1); l.material.map.repeat.set(L / 900, 1); l.visible = true; }
const TRACK_C = dashLine(0xffffff, 0.8), TRACK_O = dashLine(lin(COL.amber), 1);
const PATH = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: lin(COL.own), transparent: true, opacity: 0.9 })); WORLD.add(PATH); PATH.visible = false; PATH.frustumCulled = false;
function setPath(run, t) {
  const pts = []; for (let i = 0; i < run.length && run[i].t <= t; i += 10) pts.push(V(run[i].x, Y(run[i].h), run[i].z));
  if (pts.length < 2) { PATH.visible = false; return; }
  PATH.geometry.dispose(); PATH.geometry = new T.BufferGeometry().setFromPoints(pts); PATH.visible = true;
}
// Wirbelschleppe: zwei Wirbelröhren hinter der 777, die mit dem Alter sinken (gerade Linie: Alter wächst linear nach hinten)
const swirlTex = (() => { const c = canvasTex(64, 256), g = c.g; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 16; i++) { const y = i * 16; const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.save(); g.translate(0, y); g.transform(1, 0.25, 0, 1, 0, 0); g.fillRect(0, 0, 64, 16); g.restore(); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
const WAKES = [-1, 1].map(sd => {
  const m = new T.Mesh(new T.CylinderGeometry(7, 7, 1, 16, 1, true), new T.MeshBasicMaterial({ color: lin(COL.wake), map: swirlTex, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }));
  m.material.map = swirlTex.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set(2, 1600);
  WORLD.add(m); m.visible = false; m.userData.sd = sd; return m;
});
function setWake(a, b, spin) {
  for (const m of WAKES) {
    const sd = m.userData.sd, p0 = V(a.x, a.y, a.z + sd * R.WAKE.half), p1 = V(b.x, b.y, b.z + sd * R.WAKE.half), d = p1.clone().sub(p0), L = d.length();
    m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, L, 1);
    m.material.map.offset.y = (spin * sd) % 1; m.visible = true;
  }
}
const WLB = label('Wake vortices', 'sinking about 2.4 m/s', COL.wake, () => WAKES[0].position.clone().add(V(-6000, 30, 0)), () => WAKES[0].visible && S.mode === 'cont', 2);
