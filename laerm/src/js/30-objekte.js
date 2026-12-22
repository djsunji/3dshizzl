// Gegenstände: Dejans A321neo (Drehpunkt am Hauptfahrwerk; Fans, Klappen, Fahrwerk), Schatten und Lichter, der Flugweg mit Vorhang
// bis zum Boden, Marken für Schub, Klappen und Höhen, Messstellen der Dörfer mit Pegelsäule, Bezugspunkte der Zulassung.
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
} catch (e) { console.error('A321', e); body.add(makeJet(44.5, '#d6246e')); }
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

/* ---------- Zeichen im Bild: Höhen gestreckt um HX (Übersicht), nah am Flugzeug 1 : 1 ---------- */
const HX = { v: 2.5, to: 2.5 };
const OV = new T.Group(); scene.add(OV);
const W3 = (x, h, z) => V(x, h * HX.v, z);
const LAY = ['a', 'b'].map(k => {
  const rest = tubes(2), done = tubes(4.5); rest.renderOrder = 21; done.renderOrder = 22; OV.add(rest); OV.add(done);
  const cu = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(C[k]) }, uT: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
    vertexShader: 'attribute float aT; varying float vT; varying float vY; uniform float uT; void main(){ vT = aT; vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC; uniform float uT; varying float vT; varying float vY; void main(){ if (vT > uT) discard; float st = step(0.86, fract(vT / 10.0)); gl_FragColor = vec4(uC, (0.05 + 0.17 * vY) + st * 0.10); }' }));
  cu.material.uniforms.uC.value.convertLinearToSRGB().convertSRGBToLinear(); cu.frustumCulled = false; cu.renderOrder = 20; OV.add(cu);
  return { k, rest, done, cu, last: -1, name: label('ac', () => W3(0, 0, 0), () => false, 0) };
});
function buildPath(L, R) {
  const on = !!R; L.rest.visible = L.done.visible = L.cu.visible = on; L.last = -1; if (!on) return;
  const pts = [], P = [], A = [], UV = [], I = []; let q = null;
  for (const o of R.tr) { if (q && Math.hypot(o.x - q.x, o.z - q.z) < 90 && o !== R.tr[R.tr.length - 1]) continue; q = o; pts.push(V(o.x, Math.max(o.h, 1), o.z)); const i = P.length / 3; P.push(o.x, 0, o.z, o.x, Math.max(o.h, 1), o.z); A.push(o.t, o.t); UV.push(0, 0, 0, 1); if (i) I.push(i - 2, i, i - 1, i - 1, i, i + 1); }
  tubeGeo([{ p: pts, c: C[L.k], a: 0.45 }], L.rest.geometry);
  const g = L.cu.geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I);
}
// geflogener Teil: dunkler, wo noch Startschub steht
function drawDone(L, R, t) {
  if (!R || Math.abs(L.last - t) < 0.4) return; L.last = t;
  const LS2 = []; let cl = null, c0 = null, q = null;
  for (const o of R.tr) { if (o.t > t) break; if (q && Math.hypot(o.x - q.x, o.z - q.z) < 60) continue; q = o; const c = C[L.k], v = V(o.x, Math.max(o.h, 1), o.z); if (!cl || c !== c0) { cl = { p: cl ? [cl.p[cl.p.length - 1].clone(), v] : [v], c }; LS2.push(cl); c0 = c; } else cl.p.push(v); }
  const s = NA.at(R.tr, t); if (cl) cl.p.push(V(s.x, Math.max(s.h, 1), s.z));
  tubeGeo(LS2.filter(l => l.p.length > 1), L.done.geometry);
}
// Marken auf dem Weg
const markL = tubes(2); markL.renderOrder = 23; OV.add(markL);
const MARKS = [...Array(10)].map((_, i) => ({ o: label('v', () => W3(MARKS[i].p.x, MARKS[i].p.y, MARKS[i].p.z), () => MARKS[i].on && S.t >= MARKS[i].t - 1e-6 && S.view !== 'vill' && S.view !== 'cert', 2), p: V(), on: false, t: 0 }));

/* ---------- Messstellen und Pegelsäulen ---------- */
const colGrad = cnvT(4, 64, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#555'); g.addColorStop(0.9, '#e8e8e8'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false);
const colMat = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, alphaMap: colGrad, toneMapped: false });
const MIC = {}; const cyl = new T.CylinderGeometry(1, 1, 1, 20); cyl.translate(0, 0.5, 0);
for (const k in NA.VIL) {
  const v = NA.VIL[k], y = hAtGround(v.x, v.z), g = new T.Group(); g.position.set(v.x, y, v.z);
  const pm = mS(0xd9dde2, { metalness: 0.4 }), p = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, 8, 8), pm); p.position.y = 4; g.add(p);
  const b = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 1.1, 14), mS(0x30353b, { roughness: 1 })); b.position.y = 8.4; g.add(b); box(g, 1.2, 1.4, 0.6, pm, 0.6, 1, 0); world.add(g);
  const cols = ['a', 'b'].map((q, i) => { const m = new T.Mesh(cyl, colMat(C[q])); m.position.set(v.x + (i ? 90 : -90), y, v.z + 260); m.renderOrder = 24; OV.add(m); return m; });
  const ring = new T.Mesh(new T.RingGeometry(150, 172, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(v.x, y + 12, v.z); ring.renderOrder = 19; scene.add(ring);
  const mk0 = MIC[k] = { k, v, y, cols, ring, L: {}, lab: label('mic', () => V(v.x, y, v.z + 420), () => v.m === S.mode && S.view !== 'vill' && S.view !== 'cert', 1), top: 60 }; mk0.lab.d.setAttribute('data-ar-keep', '');
}
const colH = L => clamp((L - 42) * 7, 4, 400);
/* ---------- Bezugspunkte der Lärmzulassung ---------- */
const certL = tubes(3); certL.renderOrder = 23; scene.add(certL);
{ const L = []; for (const p of NA.CERT) { L.push({ p: [V(p.x, 0, p.z), V(p.x, 190, p.z)], c: C.navy }); const r = []; for (let i = 0; i < 28; i++) r.push(V(p.x + Math.cos(i / 28 * TAU) * 90, 8, p.z + Math.sin(i / 28 * TAU) * 90)); L.push({ p: r, c: C.navy, closed: true }); }
  L.push({ p: [V(2900, 8, 0), V(2900, 8, 450)], c: C.navy, dash: 7 }, { p: seg(V(0, 8, 0), V(6500, 8, 0), 130), c: C.navy, dash: 40, a: 0.8 }, { p: seg(V(-2000, 8, 0), V(0, 8, 0), 60), c: C.navy, dash: 18, a: 0.8 }); tubeGeo(L, certL.geometry); }
NA.CERT.forEach(p => { const o = label('dim', () => V(p.x, 230, p.z), () => S.cert, 0); setLabel(o, `${p.n} <small>${p.s}</small>`, C.navy); });
