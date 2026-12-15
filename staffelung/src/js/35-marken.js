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

// Gewitterzelle (Cumulonimbus): Turm aus weichen Ballen, blumenkohlartige Kuppen, Amboss nach Süden (vom eigenen Umweg weg), dunkle Basis,
// Blitze leuchten im Innern auf. Ballen mit eigenem Shader: beuliger Rand, oben hell, unten blaugrau.
const CELL = (() => {
  let sd = 21; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }, rr = (a, b) => a + (b - a) * rnd();
  const R0 = 6 * NM, yb = YD - 400, yt = Y(41000), P = [];   // [x, y, z, rx, ry, rz, shade]
  // Turm: Schichten mit Ballen auf der Hülle und einigen innen; Radius wird nach oben etwas schmaler, Kuppen sind beulig
  const lay = 9;
  for (let i = 0; i <= lay; i++) {
    const u = i / lay, y = yb + (yt - yb) * u, R = R0 * (1 - 0.22 * u) * (1 + 0.08 * Math.sin(u * 9));
    const n = Math.round(22 + 16 * (1 - u));
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU + rr(-0.15, 0.15), q = R * (k % 4 === 0 ? rr(0.2, 0.7) : rr(0.82, 1.02)), pr = rr(2300, 3600) * (1 - 0.2 * u);
      P.push([Math.cos(a) * q, y + rr(-500, 500), Math.sin(a) * q * 0.92, pr, pr * rr(0.85, 1), pr, 0.15 + 0.7 * u]);
    }
  }
  // Blumenkohl-Kuppen am oberen Rand des Turms und ein überschiessender Gipfel
  for (let k = 0; k < 26; k++) {
    const a = rr(0, TAU), q = Math.sqrt(rnd()) * R0 * 0.75, pr = rr(1800, 3000);
    P.push([Math.cos(a) * q, yt + rr(400, 2200) - q / R0 * 1500, Math.sin(a) * q * 0.9, pr, pr * 0.9, pr, 0.95]);
  }
  for (let k = 0; k < 7; k++) { const pr = rr(1400, 2200); P.push([rr(-2500, 2500), Y(44000) + rr(0, 1500), rr(-2500, 2500), pr, pr * 0.85, pr, 1]); }
  // Amboss unter der Tropopause: flach, nach Süden (+z) gezogen, Unterseite leicht gewölbt
  const ya = Y(42500);
  for (let k = 0; k < 120; k++) {
    const a = rr(0, TAU), r = Math.sqrt(rnd()), px = Math.cos(a) * r * 7 * NM, pz = Math.sin(a) * r * 6 * NM + r * 4 * NM, pr = rr(2400, 3800);
    P.push([px, ya + rr(-350, 450) - Math.max(0, r - 0.55) * 1300, pz, pr * 1.25, pr * 0.42, pr * 1.25, 0.88 + 0.12 * rnd()]);
  }
  const NOISE = `float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
  const U = { uSun: { value: SUN_DIR.clone() }, uDark: { value: 0 }, uFlash: { value: 0 }, uFP: { value: V() }, uT: { value: 0 } };
  const mat = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute float aShade; uniform float uT; varying vec3 vN; varying vec3 vW; varying float vSh;
#include <common>
#include <logdepthbuf_pars_vertex>
${NOISE}
void main(){ vec3 seed = instanceMatrix[3].xyz * 0.0007;
  float b = n3(position * 2.3 + seed + vec3(0.0, uT * 0.02, 0.0)) * 0.6 + n3(position * 5.1 + seed.zxy) * 0.4;
  vec4 w = modelMatrix * instanceMatrix * vec4(position * (0.84 + 0.34 * b), 1.0);
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vW = w.xyz; vSh = aShade;
  gl_Position = projectionMatrix * viewMatrix * w;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `uniform vec3 uSun; uniform float uDark; uniform float uFlash; uniform vec3 uFP; varying vec3 vN; varying vec3 vW; varying float vSh;
#include <common>
#include <logdepthbuf_pars_fragment>
${NOISE}
void main(){
#include <logdepthbuf_fragment>
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float ndl = dot(n, uSun), nv = abs(dot(n, v));
  float lit = 0.62 + 0.34 * max(ndl, 0.0) + 0.06 * ndl;
  vec3 base = mix(vec3(0.42, 0.47, 0.58), vec3(1.05, 1.04, 1.01), smoothstep(0.1, 0.9, vSh));
  vec3 c = lit * base;
  float rim = pow(1.0 - nv, 3.0); c += vec3(1.0, 0.95, 0.86) * rim * (0.1 + 0.4 * max(dot(-v, uSun), 0.0)) * (1.0 - uDark);
  c = mix(c, c * vec3(0.3, 0.34, 0.48), uDark);
  float fd = length(vW - uFP); c += vec3(0.75, 0.8, 1.0) * uFlash * exp(-fd * fd / 6.0e7) * (1.25 - 0.6 * vSh);
  float nz = n3(vW * 0.0009) * 0.6 + n3(vW * 0.0023) * 0.4;
  gl_FragColor = vec4(c, smoothstep(0.05, 0.7, nv * (0.7 + 0.6 * nz))); }` });
  const geo = new T.IcosahedronGeometry(1, 3), im = new T.InstancedMesh(geo, mat, P.length), o = new T.Object3D(), sh = new Float32Array(P.length);
  P.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.scale.set(p[3], p[4], p[5]); o.rotation.set(0, p[0] * 0.001 + p[2] * 0.0007, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); sh[i] = p[6]; });
  geo.setAttribute('aShade', new T.InstancedBufferAttribute(sh, 1));
  im.frustumCulled = false; im.renderOrder = 2;
  const g = group(WORLD); g.add(im);
  // Wetterradar: rote Fläche auf FL350, darum gelb und grün (Kreise)
  const R1 = 8 * NM;
  for (const [r, c, op] of [[1, '#16a34a', 0.18], [0.72, '#f2c21a', 0.25], [0.45, '#e0364b', 0.35]]) mesh(new T.CircleGeometry(R1 * r * 1.05, 64), new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }), g, [0, Y(35000) - 30, 0], [-Math.PI / 2, 0, 0]);
  g.visible = false;
  themeHooks.push(d => { U.uDark.value = d ? 1 : 0; });
  // Blitze: alle paar Sekunden leuchtet ein Teil der Wolke zwei-, dreimal kurz auf
  let next = 0, end = 0;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(now) {
    U.uT.value = now / 1000;
    if (!g.visible || still()) { U.uFlash.value = 0; return; }
    if (now > next) { const a = Math.random() * TAU, q = Math.random() * R0 * 0.7; U.uFP.value.set(Math.cos(a) * q, YD + Math.random() * (yt - YD), Math.sin(a) * q); end = now + 380; next = now + 1500 + Math.random() * 3500; }
    const u = now < end ? (end - now) / 380 : 0;
    U.uFlash.value = u > 0.7 ? 1 : u > 0.5 ? 0.1 : u > 0.3 ? 0.75 : u > 0.12 ? 0.05 : u > 0 ? 0.4 : 0;
  }
  return { g, tick };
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
