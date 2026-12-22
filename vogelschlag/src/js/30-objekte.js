// Dejans A321neo (Drehpunkt am Hauptfahrwerk; Fans, Klappen, Fahrwerk) mit Schatten und Lichtern (aus laerm/src/js/30-objekte.js),
// der Flugweg mit Vorhang, Triebwerkspunkte, Flammen und Rauch bei Strömungsabriss im Verdichter.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let A321 = null; const FANS = [], ACL = [];
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0);
  body.add(A321.ROOT);
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), a: 0, w: 1, target: 1 });
} catch (e) { console.error('A321', e);  }
let cfgNow = '';
// Fahrwerk 0 … 1, Klappenstufe wie in 05-rechnen.js (0 … 5), Spoiler 0 … 1
function setCfg(g, c, spd) {
  const key = g.toFixed(2) + '/' + c.toFixed(2) + '/' + spd.toFixed(2); if (!A321 || key === cfgNow) return; cfgNow = key;
  const F = A321.FLAPS, f = c <= 4 ? c : 4 + (c - 4) * 2, i0 = Math.min(F.length - 1, Math.floor(f)), i1 = Math.min(F.length - 1, i0 + 1), u = f - i0, fl = lerp(F[i0][1], F[i1][1], u), sl = lerp(F[i0][2], F[i1][2], u);
  const e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of A321.surfs) { let a = 0;
    if (s.type === 'flap') a = s.sd * fl * DEG; else if (s.type === 'slat') a = -s.sd * sl * DEG; else if (s.type === 'gs') a = -s.sd * spd * 55 * DEG; else if (s.type === 'mfs') a = -s.sd * spd * 40 * DEG;
    s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (A321.gearN) A321.gearN.grp.rotation.z = (1 - e) * 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of A321.braces) b.visible = g > 0.55;
  const nd = Math.sin(Math.PI * clamp(g, 0, 1)); for (const d of A321.ngDoors || []) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * DEG);
}
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blobs = [0, 1].map(() => { const b = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.renderOrder = 8; scene.add(b); return b; });
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 3.2 : 1.5; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
}

/* ---------- Triebwerke ---------- */
// Einlauf und Düse im Rahmen des Flugzeugs (Drehpunkt am Hauptfahrwerk): 0 links (−z), 1 rechts (+z)
const DIM = A321 ? A321.DIM : { eng: { x: 16, y: 1.6, z: 5.75, r: 1.3 }, noseY: 3.4 };
const ENGP = [-1, 1].map(sd => V(21.97 - DIM.eng.x + 1.1, DIM.eng.y, sd * DIM.eng.z)), EXHP = [-1, 1].map(sd => V(21.97 - DIM.eng.x - 3.2, DIM.eng.y, sd * DIM.eng.z));
const softSpr = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgba(255,255,255,0.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());
const flameM = () => new T.SpriteMaterial({ map: softSpr, color: new T.Color(2.4, 0.95, 0.25), blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
const FLAME = [0, 1].map(i => [...Array(5)].map((_, k) => { const s = new T.Sprite(flameM()); s.position.copy(EXHP[i]).add(V(-0.5 - k * 0.9, 0, 0)); s.visible = false; craft.add(s); return s; }));
// on: Zeit seit dem Einschlag (s) oder −1; Knalle in unregelmässigen Abständen
const BANGS = [0.45, 0.95, 1.3, 1.95, 2.5];
function setFlame(i, tau, k) { let a = 0; if (tau > 0) for (const b of BANGS) a = Math.max(a, tau > b ? Math.exp(-(tau - b) * 7) : 0); FLAME[i].forEach((s, j) => { s.visible = a > 0.04 && k > 0; s.scale.setScalar((1.9 - j * 0.22) * (0.6 + 0.6 * a) * k); s.material.opacity = a * (1 - j * 0.13); }); return a; }

/* ---------- Flugweg: Linie und Vorhang ---------- */
const HX = { v: 1, to: 1 };                                 // Höhen in der Übersicht gestreckt
const OV = new T.Group(); scene.add(OV);
const pathRest = tubes(2), pathDone = tubes(4.5); pathRest.renderOrder = 21; pathDone.renderOrder = 22; OV.add(pathRest, pathDone);
const curt = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(C.own) }, uT: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  vertexShader: 'attribute float aT; varying float vT; varying float vY; void main(){ vT = aT; vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uT; varying float vT; varying float vY; void main(){ if (vT > uT) discard; gl_FragColor = vec4(uC, 0.05 + 0.17 * vY); }' })); curt.frustumCulled = false; curt.renderOrder = 20; OV.add(curt);
let pathLast = -1;
function buildPath(R) {
  const p = [], P = [], A = [], UV = [], I = []; let q = null; pathLast = -1;
  for (const o of R.tr) { if (q && Math.hypot(o.x - q.x, o.z - q.z) < 60 && o !== R.tr[R.tr.length - 1]) continue; q = o; p.push(V(o.x, Math.max(o.h, 1), o.z)); const i = P.length / 3; P.push(o.x, 0, o.z, o.x, Math.max(o.h, 1), o.z); A.push(o.t, o.t); UV.push(0, 0, 0, 1); if (i) I.push(i - 2, i, i - 1, i - 1, i, i + 1); }
  tubeGeo([{ p, c: C.own, a: 0.45 }], pathRest.geometry); const g = curt.geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I);
}
function drawDone(R, t) {
  curt.material.uniforms.uT.value = t; if (Math.abs(pathLast - t) < 0.4) return; pathLast = t; const p = []; let q = null;
  for (const o of R.tr) { if (o.t > t) break; if (q && Math.hypot(o.x - q.x, o.z - q.z) < 40) continue; q = o; p.push(V(o.x, Math.max(o.h, 1), o.z)); } const s = BS.at(R.tr, t); p.push(V(s.x, Math.max(s.h, 1) + 0.01, s.z)); tubeGeo(p.length > 1 ? [{ p, c: C.own }] : [], pathDone.geometry);
}
