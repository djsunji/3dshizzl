// Marken für die Staffelung: flache Bänder (Abstand zwischen zwei Flugzeugen, Tracks, Radiale), ein Tor beim verlangten Minimum,
// der Radar-«Puck» (Zylinder mit Radius des Minimums und ±1000 ft), Funkstationen mit dem 15-NM-Ring, eine Gewitterzelle und der
// geflogene Weg. Breiten von Bändern und Linien wachsen mit dem Abstand der Kamera, damit sie aus der Ferne sichtbar bleiben.

/* ---------- Bänder ---------- */
const dashTex = (() => { const c = canvasTex(64, 8), g = c.g; g.clearRect(0, 0, 64, 8); g.fillStyle = '#fff'; g.fillRect(0, 0, 40, 8); c.t.wrapS = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
// Band mit weichen Rändern, hellem Saum und Pfeilen, die in Flugrichtung wandern (offset in der Bildschleife)
const flowTex = (() => {
  const W = 128, H = 64, c = canvasTex(W, H), g = c.g, img = g.createImageData(W, H), d = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = Math.abs((y + 0.5) / H - 0.5) * 2, u = x / W;
    const body = 0.42 * (1 - smooth(v, 0.78, 1)), rim = 0.55 * Math.exp(-Math.pow((v - 0.8) / 0.09, 2));
    const chev = (u + v * 0.22) % 1, arr = v < 0.62 ? 0.5 * smooth(chev, 0.5, 0.56) * (1 - smooth(chev, 0.64, 0.7)) : 0;
    const a = clamp(body + rim + arr, 0, 1), i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0); c.t.wrapS = T.RepeatWrapping; c.t.needsUpdate = true; return c.t;
})();
const FLOW = [];
// Band in der Waagrechten: Mitte, Richtung und Länge setzt setBand; dash = gestrichelt, sonst mit Pfeilen
function band(col, op, dash) {
  const g = group(WORLD), m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: dash ? op : Math.min(1, op * 1.6), depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }));
  m.material.map = (dash ? dashTex : flowTex).clone(); m.material.map.needsUpdate = true; if (!dash) FLOW.push(m.material.map);
  m.rotation.x = -Math.PI / 2; g.add(m); g.visible = false; g.userData = { m, dash }; return g;
}
// Breite eines Bandes, das aus dem aktuellen Blick etwa px Bildpunkte breit sein soll
function pxW(p, px) { const d = camera.position.distanceTo(p); return Math.max(0.5, d * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(200, stage.clientHeight) * px); }
const _ba = V(), _bb = V();
function setBand(b, a, c, px, col) {
  _ba.copy(a); _bb.copy(c); const dx = _bb.x - _ba.x, dz = _bb.z - _ba.z, L = Math.hypot(dx, dz);
  if (L < 1) { b.visible = false; return; }
  b.position.set((_ba.x + _bb.x) / 2, (_ba.y + _bb.y) / 2, (_ba.z + _bb.z) / 2); b.rotation.y = -Math.atan2(dz, dx);
  // Breite nach dem Punkt des Bandes, der der Kamera am nächsten ist
  const cp = camera.position, u = clamp(((cp.x - _ba.x) * dx + (cp.z - _ba.z) * dz) / (L * L), 0, 1);
  const w = pxW(V(_ba.x + dx * u, b.position.y, _ba.z + dz * u), px || 6); b.scale.set(L, 1, w); b.visible = true;
  b.userData.m.material.map.repeat.set(L / Math.max(w * (b.userData.dash ? 6 : 4), b.userData.dash ? 400 : 20), 1);
  if (col) b.userData.m.material.color.copy(lin(col));
}

/* ---------- Tor beim Minimum: senkrechte, halbdurchsichtige Wand quer zur Strecke ---------- */
const gateTex = (() => { const c = canvasTex(64, 64), g = c.g, gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); c.t.needsUpdate = true; return c.t; })();
function gate(col) {
  const g = group(WORLD), m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: lin(col), map: gateTex, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g);
  const fr = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1, 1)), new T.LineBasicMaterial({ color: lin(col), transparent: true, opacity: 0.9, toneMapped: false, fog: false })); g.add(fr);
  g.visible = false; g.userData = { m, fr }; return g;
}
// Tor bei p, quer zur Richtung psi (Kurs in Grad), Breite w und Höhe h in Metern
function setGate(gt, p, psi, w, h, col) {
  gt.position.copy(p); gt.rotation.set(0, -psi * DEG, 0); gt.scale.set(w, h, 1); gt.visible = true;
  if (col) { gt.userData.m.material.color.copy(lin(col)); gt.userData.fr.material.color.copy(lin(col)); }
}

/* ---------- Radar-Puck: Radius = Minimum, Höhe ±1000 ft ---------- */
const PUCK = (() => {
  const g = group(WORLD);
  const side = mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true), new T.MeshBasicMaterial({ color: lin(COL.ok), map: gateTex, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g);
  const disc = mesh(new T.CircleGeometry(1, 96), new T.MeshBasicMaterial({ color: lin(COL.ok), transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const rims = [1, -1].map(sd => { const r = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, i) => V(Math.cos(i / 128 * TAU), sd * 0.5, Math.sin(i / 128 * TAU)))), new T.LineBasicMaterial({ color: lin(COL.ok), toneMapped: false, fog: false })); g.add(r); return r; });
  g.visible = false;
  return { g, side, disc, rims, set(p, rNm, col) { g.position.copy(p); g.scale.set(rNm * NM, 2000 * FT, rNm * NM); g.visible = true; for (const m of [side.material, disc.material, rims[0].material, rims[1].material]) m.color.copy(lin(col)); } };
})();

/* ---------- Funkstation (VOR, NDB) oder Fix: Zeichen auf der Wolkendecke, Lichtsäule bis FL350, Ring 15 NM ---------- */
const STATION = (() => {
  const g = group(WORLD);
  const sym = { vor: canvasTex(256, 256), ndb: canvasTex(256, 256), dr: canvasTex(256, 256) };
  // Zeichen wie auf der Karte: VOR Sechseck mit Punkt, NDB Punktkreis, Fix Dreieck
  for (const k in sym) {
    const { g: c, t } = sym[k]; c.translate(128, 128); c.strokeStyle = '#0b2350'; c.fillStyle = '#0b2350'; c.lineWidth = 14; c.lineJoin = 'round';
    c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.fillStyle = '#0b2350';
    if (k === 'vor') { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.lineTo(Math.cos(a) * 86, Math.sin(a) * 86); } c.closePath(); c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); }
    else if (k === 'ndb') { for (let r = 30; r <= 100; r += 23) for (let i = 0; i < r / 4; i++) { const a = i / (r / 4) * TAU; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 5, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); }
    else { c.beginPath(); c.moveTo(0, -84); c.lineTo(76, 54); c.lineTo(-76, 54); c.closePath(); c.stroke(); }
    t.needsUpdate = true;
  }
  const plate = mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ map: sym.vor.t, transparent: true, depthWrite: false, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const beam = mesh(new T.CylinderGeometry(1, 1, 1, 16, 1, true), new T.MeshBasicMaterial({ color: lin('#9cc8ff'), map: gateTex, transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g);
  // Ring 15 NM auf FL350 und eine Scheibe darin
  const ring = mesh(new T.RingGeometry(0.985, 1, 160), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.95, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  const inner = mesh(new T.CircleGeometry(1, 160), new T.MeshBasicMaterial({ color: lin(COL.amber), transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  g.visible = false;
  return {
    g, ring, inner, kind: 'vor',
    set(kind, x, z, rNm, est) {
      g.visible = true; this.kind = kind; plate.material.map = sym[kind].t;
      const w = pxW(V(x, YD, z), 34); plate.position.set(x, YD + 60, z); plate.scale.setScalar(w);
      beam.position.set(x, (YD + Y(35000)) / 2, z); beam.scale.set(w * 0.08, Y(35000) - YD, w * 0.08);
      for (const m of [ring, inner]) { m.position.set(x, Y(35000) - 15, z); m.scale.setScalar(rNm * NM); }
      ring.geometry.dispose(); const th = Math.min(0.06, pxW(V(x, 0, z), 3) / (rNm * NM)); ring.geometry = new T.RingGeometry(1 - th, 1, 160);
      ring.material.color.copy(lin(est ? COL.ok : '#ffffff')); inner.material.color.copy(lin(est ? COL.ok : COL.amber));
    },
  };
})();

/* ---------- Gewitterzelle: Turm aus Kugeln von der Wolkendecke bis gegen FL450, oben der Amboss ---------- */
const CELL = (() => {
  let sd = 21; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const B = [], R0 = 8 * NM, top = Y(45000);
  for (let i = 0; i < 520; i++) {
    const u = rnd(), h = YD + (top - YD) * Math.pow(u, 0.8), anv = smooth(h, top - 2500, top);
    const rad = R0 * (0.7 + 0.2 * Math.sin(u * 7)) * (1 + anv * 0.3), a = rnd() * TAU, q = Math.sqrt(rnd()) * rad;
    B.push({ x: Math.cos(a) * q, y: h - anv * 600, z: Math.sin(a) * q * 0.9, r: 2200 + rnd() * 2600 + anv * 800 });
  }
  const mat = new T.MeshLambertMaterial({ color: 0xffffff, emissive: lin('#6a7b94'), emissiveIntensity: 0.4 });
  const im = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mat, B.length), m4 = new T.Matrix4(), q = new T.Quaternion();
  B.forEach((b, i) => { m4.compose(V(b.x, b.y, b.z), q, V(b.r, b.r * 0.8, b.r)); im.setMatrixAt(i, m4); });
  im.frustumCulled = false;
  const g = group(WORLD); g.add(im);
  // Wetterradar: rote Fläche auf FL350, darum gelb und grün (Kreise)
  for (const [r, c, o] of [[1, '#16a34a', 0.18], [0.72, '#f2c21a', 0.25], [0.45, '#e0364b', 0.35]]) mesh(new T.CircleGeometry(R0 * r * 1.05, 64), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, Y(35000) - 30, 0], [-Math.PI / 2, 0, 0]);
  g.visible = false;
  themeHooks.push(d => { mat.color.set(d ? 0x4a5873 : 0xffffff); mat.emissive.copy(lin(d ? '#121a2a' : '#6a7b94')); });
  return { g };
})();

/* ---------- Geflogener Weg: Band entlang einer Folge von Punkten ---------- */
function trail2(col) {
  const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }));
  m.frustumCulled = false; WORLD.add(m); m.visible = false; return m;
}
// pts: [{x, y, z}], Breite nach Kamera
function setTrail(m, pts, px) {
  if (pts.length < 2) { m.visible = false; return; }
  let dm = 1e12; for (const q of pts) dm = Math.min(dm, camera.position.distanceToSquared(V(q.x, q.y, q.z)));
  const w = Math.max(10, Math.sqrt(dm) * 2 * Math.tan(camera.fov * DEG / 2) / Math.max(200, stage.clientHeight) * (px || 3)) / 2, pos = [], idx = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w, nz = dx / L * w;
    pos.push(p.x + nx, p.y, p.z + nz, p.x - nx, p.y, p.z - nz);
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  });
  m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.geometry.setIndex(idx); m.visible = true;
}

/* ---------- Die Marken der Seite ---------- */
const GAPB = band(COL.ok, 0.55), REQB = band('#ffffff', 0.9, true), REQG = gate(COL.ok), WINB = band(COL.bad, 0.4);
const TRK = []; for (let i = 0; i < 6; i++) TRK.push(band('#ffffff', 0.7, true));
const RAD = [band('#ffffff', 0.85, true), band('#ffffff', 0.85, true)];
const PATHS = [trail2(COL.own), trail2('#ffffff')];
function hideMarks() {
  for (const o of [GAPB, REQB, REQG, WINB, PUCK.g, STATION.g, CELL.g].concat(TRK, RAD, PATHS)) o.visible = false;
}
// Beschriftungen der Marken (Texte setzt der Ablauf)
const GLB = label('', '', COL.ok, () => GAPB.position.clone().add(V(0, 40, 0)), () => GAPB.visible, 2);
const QLB = label('', '', '#ffffff', () => REQG.position.clone().add(V(0, REQG.scale.y / 2, 0)), () => REQG.visible, 3);
const WLB = label('', '', COL.bad, () => WINB.position.clone().add(V(0, 40, 0)), () => WINB.visible, 3);
const PLB = label('', '', COL.ok, () => PUCK.g.position.clone().add(V(0, 0, -PUCK.g.scale.x)), () => PUCK.g.visible, 2);
const SLB = label('', '', '#9cc8ff', () => STATION.ring.position.clone().add(V(0, 0, STATION.ring.scale.x)), () => STATION.g.visible, 3);
const CLB = label('Thunderstorm', 'tops FL450', COL.bad, () => V(0, Y(43000), 0), () => CELL.g.visible, 3);
const TLB = TRK.map((b, i) => label('', '', '#ffffff', () => b.userData.lp || b.position, () => b.visible && !!b.userData.lt, 4));
