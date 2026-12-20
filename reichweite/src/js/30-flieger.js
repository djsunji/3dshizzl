// Flugzeuge: Dejans A321neo (aus a321neo/src) und Dash 8-400 (aus dash8-400/src) mit ATPLReady-Bemalung, je einmal gebaut
// und bis zu viermal geklont (gleiche Geometrie). Jedes Flugzeug fliegt in einer Bahn; Grösse im Bild nach Bildschirm,
// mindestens so lang wie PXL Pixel (nah an der Kamera echte Grösse). Fahrwerk und Klappen der A321neo-Kopien: die Vorlage
// wird gestellt (pose) und die Lage aller beweglichen Teile in die Kopie übertragen. Dazu Fans, Lichter und ein Schatten am
// Boden (Umriss von der Sonne her einmal gezeichnet). Je Bahn: Spur (geflogen, durchgezogen) und Plan (gestrichelt).
let A321 = null, DASH = null;
const MODELS = { a321: null, dash: null };
(function build() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    A321.ROOT.position.set(-(A321.OX - 21.5), -A321.CY, 0);
    const g = new T.Group(); g.add(A321.ROOT);
    // bewegliche Teile: alle Knoten, deren Lage sich zwischen den Stellungen ändert
    const list = []; A321.ROOT.traverse(o => list.push(o));
    const snap = () => list.map(o => [o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
    A321.pose({ gear: 1, conf: 2 }); const s1 = snap(); const foot = -new T.Box3().setFromObject(g).min.y;
    A321.pose({ gear: 0.5, conf: 4 }); const s2 = snap();
    A321.pose({ gear: 0, conf: 0 }); const s0 = snap();
    const dif = (a, b) => !a[0].equals(b[0]) || !a[1].equals(b[1]) || !a[2].equals(b[2]);
    const idx = []; list.forEach((o, i) => { if (dif(s0[i], s1[i]) || dif(s0[i], s2[i])) idx.push(i); });
    // Lichter (im Rahmen von g, Meter): Positionslichter und Blitzer an den Flügelspitzen, Blitzer am Heck, Beacons oben und unten
    const R0 = A321.ROOT.position, Pp = (x, y, z) => A321.P(x, y, z).add(R0), tip = sd => A321.W[sd].pt(16.95, 0.06, false).add(R0);
    const lights = [
      { p: tip(-1), c: '#ff2a1a', k: 'nav', s: 1.4 }, { p: tip(1), c: '#19ff5a', k: 'nav', s: 1.4 }, { p: Pp(44.2, 0.9, 0), c: '#ffffff', k: 'nav', s: 1.1 },
      { p: tip(-1), c: '#ffffff', k: 'strobe', s: 7 }, { p: tip(1), c: '#ffffff', k: 'strobe', s: 7 }, { p: Pp(44.2, 0.9, 0), c: '#ffffff', k: 'strobe', s: 5 },
      { p: Pp(18.5, 2.22, 0), c: '#ff3020', k: 'bcn', s: 3.2, ph: 0 }, { p: Pp(23, -2.2, 0), c: '#ff3020', k: 'bcn', s: 3.2, ph: 0.5 },
    ];
    MODELS.a321 = { g, L: 44.5, foot, pose: { list, idx }, lights };
  } catch (e) { console.error('A321', e); }
  try {
    DASH = window.makeDash8(T, renderer, { srgb: false });
    // Propeller drehen im Flug: Scheibe statt Blätter
    (DASH.ANIM.props || []).forEach(p => { p.blades.forEach(b => { b.visible = false; }); p.disc.visible = true; p.disc.material.opacity = 0.32; if (p.tipRing) { p.tipRing.visible = true; p.tipRing.material.opacity = 0.5; } });
    // Fahrwerk einfahren: alle Teile mit «gear»/«wheel» im Namen der Bauteile ausblenden (vorher Klon mit Fahrwerk für den Start)
    const gearRoot = DASH.root.clone(true);
    (DASH.comps || []).forEach(c => { const n = ((c.id || '') + ' ' + (c.name || '')).toLowerCase(); if (/gear|wheel|tyre|tire|fahrwerk/.test(n)) c.g.visible = false; });
    const box = new T.Box3().setFromObject(DASH.root), c = box.getCenter(V(0, 0, 0));
    const inner = new T.Group(); inner.add(DASH.root); inner.rotation.y = Math.PI;               // Dash: x nach hinten, z nach links → drehen
    const g = new T.Group(); g.add(inner); inner.position.set(c.x - 1.2, -c.y, 0);
    MODELS.dash = { g, L: box.max.x - box.min.x };
    const innerG = new T.Group(); innerG.add(gearRoot); innerG.rotation.y = Math.PI; innerG.position.copy(inner.position);
    const gG = new T.Group(); gG.add(innerG); MODELS.dashG = { g: gG, L: MODELS.dash.L, foot: -new T.Box3().setFromObject(gG).min.y };
    MODELS.dash.foot = MODELS.dashG.foot;
  } catch (e) { console.error('Dash8', e); }
  // Schatten: Umriss von der Sonne her auf den Boden (schräge Projektion), weich gezeichnet
  for (const k of ['a321', 'dash']) if (MODELS[k]) try { MODELS[k].shadow = shadowTex(MODELS[k === 'dash' ? 'dashG' : k].g); } catch (e) { console.warn('shadow', e); }
})();
function shadowTex(g) {
  const N = 256, H = 26, rt = new T.WebGLRenderTarget(N, N), sc = new T.Scene(), cam = new T.OrthographicCamera(-H, H, H, -H, 1, 400);
  cam.position.set(0, 200, 0); cam.up.set(1, 0, 0); cam.lookAt(0, 0, 0);
  const sx = -SUN.x / SUN.y, sz = -SUN.z / SUN.y, hold = new T.Group(); hold.matrixAutoUpdate = false;
  hold.matrix.set(1, sx, 0, 0, 0, 1, 0, 0, 0, sz, 1, 0, 0, 0, 0, 1);
  const par = g.parent; hold.add(g); sc.add(hold);
  sc.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
  const prev = renderer.getRenderTarget(), cc = renderer.getClearColor(new T.Color()), ca = renderer.getClearAlpha();
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(sc, cam);
  const px = new Uint8Array(N * N * 4); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px);
  renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca); rt.dispose(); hold.remove(g); if (par) par.add(g);
  // weich: zweimal Kastenfilter (Radius 2) in beide Richtungen
  let a = new Float32Array(N * N); for (let i = 0; i < N * N; i++) a[i] = px[i * 4] / 255;
  const blur = (src, dx, dy) => { const o = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0, n = 0; for (let k = -2; k <= 2; k++) { const x = i + k * dx, y = j + k * dy; if (x >= 0 && x < N && y >= 0 && y < N) { s += src[y * N + x]; n++; } } o[j * N + i] = s / n; } return o; };
  for (let r = 0; r < 2; r++) a = blur(blur(a, 1, 0), 0, 1);
  const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const v = Math.round(a[i] * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return { t, H };
}
// Fläche für den Schatten (Meter): u entlang z, v entlang x wie im Bild von oben
function shadowGeo(H) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-H, 0, -H, -H, 0, H, H, 0, H, H, 0, -H], 3));
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g;
}
const glowTex = (() => {
  const { c, g, t } = canvasTex(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); t.needsUpdate = true; return t;
})();
function fallbackPlane() {
  const g = new T.Group(), m = mStd('#f2f4f7');
  mesh(new T.CylinderGeometry(2, 2, 40, 12), m, g, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(6, 0.6, 34), m, g, [1, -0.8, 0]);
  return { g, L: 40 };
}
// Ein Flugzeug für die Bahn i: äusserer Halter (Lage, Kurs, Neigung), innen der Klon in NM, skaliert nach Bildschirm
const PLANES = [];
const SHADOWS = group(WORLD);
function planeFor(i, ac) {
  let p = PLANES[i]; if (!p) { p = { out: group(scene), inn: null, ac: null }; p.out.rotation.order = 'YXZ'; PLANES[i] = p; }
  if (p.ac !== ac) {
    if (p.inn) p.out.remove(p.inn);
    if (p.innG) { p.out.remove(p.innG); p.innG = null; }
    if (p.sh) { SHADOWS.remove(p.sh); p.sh = null; }
    const src = MODELS[ac] || fallbackPlane(), k = group(null), cg = src.g.clone(true);
    k.add(cg); k.scale.setScalar(KM); k.userData.L = src.L * KM;
    p.inn = k; p.out.add(k); p.ac = ac; p.foot = (src.foot || 0) * KM; p.poseKey = ''; p.ghost = false;
    // Kopie der beweglichen Teile (gleiche Reihenfolge wie in der Vorlage), Fans
    p.cl = null; p.fans = [];
    if (src.pose) { p.cl = []; cg.children[0].traverse(o => p.cl.push(o)); }
    cg.traverse(o => { if (o.userData && o.userData.fan) p.fans.push(o); });
    const sg = MODELS[ac + 'G'];
    if (sg) { const kg = group(null); kg.add(sg.g.clone(true)); kg.scale.setScalar(KM); kg.userData.L = k.userData.L; kg.visible = false; p.innG = kg; p.out.add(kg); }
    // Lichter
    p.lights = [];
    (src.lights || []).forEach(L => {
      const m = new T.SpriteMaterial({ map: glowTex, color: new T.Color(L.c), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
      const s = new T.Sprite(m); s.position.copy(L.p); s.scale.setScalar(L.s); s.renderOrder = 7; cg.add(s); p.lights.push({ s, m, k: L.k, ph: (L.ph || 0) + i * 0.37 });
    });
    // Schatten
    if (src.shadow) {
      p.sh = new T.Mesh(shadowGeo(src.shadow.H), new T.MeshBasicMaterial({ color: '#0b1220', transparent: true, opacity: 0, alphaMap: src.shadow.t, depthWrite: false }));
      p.sh.renderOrder = -2; p.sh.visible = false; SHADOWS.add(p.sh);
    }
  }
  p.out.visible = true; return p;
}
// Fahrwerk (0 eingefahren … 1 draussen) und Klappen (Stufe 0 … 5) einer Kopie: Vorlage stellen, bewegliche Teile übertragen
function setPose(p, gear, conf) {
  const src = MODELS[p.ac];
  if (!src || !src.pose || !p.cl || !A321) { setGear(p, gear > 0.5); return; }
  const key = gear.toFixed(3) + '/' + conf.toFixed(2); if (p.poseKey === key) return; p.poseKey = key;
  A321.pose({ gear, conf });
  const L = src.pose.list, cl = p.cl;
  for (const i of src.pose.idx) { const a = L[i], b = cl[i]; if (!b) continue; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); }
}
// Fahrwerk draussen (Start) oder eingefahren (Dash 8: Kopie mit Fahrwerk)
function setGear(p, down) { if (!p.innG) return; p.gearOn = down; p.innG.visible = down; p.inn.visible = !down; }
// Unter dem Gelände: rot durchscheinend (sonst verschwände das Flugzeug im Berg)
const GHOST = new T.MeshBasicMaterial({ color: '#ff4d5e', transparent: true, opacity: 0.55, depthTest: false, depthWrite: false });
function setGhost(p, on) {
  if (!!p.ghost === on) return; p.ghost = on;
  [p.inn, p.innG].forEach(k => k && k.traverse(o => {
    if (!o.isMesh) return;
    if (on) { o.userData.m0 = o.material; o.material = GHOST; o.userData.r0 = o.renderOrder; o.renderOrder = 20; }
    else if (o.userData.m0) { o.material = o.userData.m0; o.renderOrder = o.userData.r0 || 0; }
  }));
}
// Fans drehen (höchstens 0,16 rad je Bild, sonst scheinen sie stillzustehen), Lichter blinken
let fanA = 0;
function spinFans(dt) {
  fanA += Math.min(0.16, dt * 9);
  for (const p of PLANES) if (p && p.out.visible) p.fans.forEach((o, k) => { o.rotation.x = -(fanA + k * 0.9); });
}
function blink(now) {
  const t = now / 1000, dk = isDark();
  for (const p of PLANES) if (p && p.out.visible) p.lights.forEach(L => {
    let a = 0;
    if (L.k === 'nav') a = 1;
    else if (L.k === 'strobe') { const u = (t + L.ph) % 1.2; a = u < 0.05 || (u > 0.16 && u < 0.21) ? 1 : 0; }
    else { const u = (t * 0.95 + L.ph) % 1; a = u < 0.14 ? 1 - u / 0.14 * 0.6 : 0; }
    L.m.opacity = a * (dk ? 1 : L.k === 'nav' ? 0.55 : 0.9);
  });
}
// Mindestgrösse im Bild (Pixel): im Steigflug nur in weiten Bildern; ist die Kamera nah bei einem Flugzeug, echte Grösse für alle
const nearPlane = () => { let d = 1e9; for (const p of PLANES) if (p && p.out.visible) d = Math.min(d, camera.position.distanceTo(p.out.position)); return d; };
const pxl = () => (SC && SC.kind === 'climb' ? 56 * smooth(nearPlane(), 0.35, 1.4) : 118);
function scalePlanes() {
  for (const p of PLANES) if (p && p.out.visible && p.inn) {
    const base = p.out.position.y - (p.lift || 0);
    const d = camera.position.distanceTo(p.out.position), L = p.inn.userData.L;
    p.out.scale.setScalar(Math.max(1, d * PX.k * pxl() / L));
    // Auf der Piste: Räder auf dem Boden (Abstand wächst mit der Grösse im Bild)
    p.lift = (p.foot || 0) * p.out.scale.x * (p.liftK || 0); p.out.position.y = base + p.lift;
    // Schatten am Boden: von der Sonne her versetzt, verblasst mit der Höhe
    if (p.sh) {
      const g = p.gy, on = SC && SC.kind === 'climb' && g != null && !p.ghost;
      const h = on ? p.out.position.y - g : 0, op = on ? 0.5 * (1 - smooth(h / KM, 30, 420)) * (isDark() ? 0.35 : 1) : 0;
      p.sh.visible = op > 0.01;
      if (p.sh.visible) { p.sh.position.set(p.out.position.x - SUN.x / SUN.y * h, g + 0.25 * KM, p.out.position.z - SUN.z / SUN.y * h); p.sh.scale.setScalar(p.out.scale.x * KM); p.sh.material.opacity = op; }
    }
  }
}

/* ---------- Spuren, Pläne, Ziele ---------- */
const TRAILS = group(scene);
const trailMesh = tubes(3.2), planMesh = tubes(2.2), poleMesh = tubes(2);
TRAILS.add(planMesh); TRAILS.add(trailMesh); TRAILS.add(poleMesh);
// Spur im Berg (Steigflug): rot gestrichelt durch das Gelände hindurch sichtbar
const trailX = tubes(2.6, { depthTest: false }); trailX.renderOrder = 21; TRAILS.add(trailX);
// Ziel-Punkte (Kugeln am Ende der Bahn)
const ENDS = [0, 1, 2, 3].map(i => { const m = mesh(new T.SphereGeometry(1, 16, 12), new T.MeshBasicMaterial({ color: LANE_C[i] }), TRAILS); m.visible = false; return m; });
// Schilder an den Flugzeugen und an den Zielen
// Schild aus, wenn das Flugzeug gross im Bild ist (Nahaufnahme): dann sieht man es selbst
const planePx = i => { const p = PLANES[i]; return p && p.inn ? p.inn.userData.L * p.out.scale.x / Math.max(1e-6, camera.position.distanceTo(p.out.position) * PX.k) : 0; };
const PLBL = [0, 1, 2, 3].map(i => label('', '', LANE_C[i], () => PLANES[i].out.position.clone().add(V(0, planeLift(i), 0)), () => !!(SC && SC.lanes[i] && PLANES[i] && PLANES[i].out.visible) && planePx(i) < 150 && !(SC.kind === 'climb' && nearPlane() < 0.3), 2));
const ELBL = [0, 1, 2, 3].map(i => label('', '', LANE_C[i], () => ENDS[i].position.clone().add(V(0, ENDS[i].scale.x * 1.6, 0)), () => !!(SC && SC.lanes[i] && ENDS[i].visible && laneDone(i)), 3));
PLBL.forEach(o => o.d.classList.add('pl')); ELBL.forEach(o => o.d.classList.add('end'));
// Schild über dem Flugzeug: Höhe nach Bildgrösse
function planeLift(i) { const p = PLANES[i]; return p && p.inn ? p.inn.userData.L * p.out.scale.x * 0.35 : 0; }
