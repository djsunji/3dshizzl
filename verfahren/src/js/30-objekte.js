// Gegenstände im Bild: unsere A321neo, Wegpunkte und Funkfeuer, die Schutzbereiche mit Hindernisfreiheit (Wannen unter dem
// Weg), die Hindernisfläche beim Abflug, Sektoren der Warteschleife und die Mindestsektorhöhen (MSA).
// Kleine Dinge werden mit dem Abstand zur Kamera vergrössert, damit man sie sieht.
const SC = []; // { o, L: Länge in km, px: Grösse auf dem Bildschirm }
const mm = (c, o) => new T.MeshLambertMaterial(Object.assign({ color: c }, o));
function part(g, geo, mat, x, y, z, rx, ry, rz) { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m; }
// Grundriss (x nach vorn, z nach rechts, in Metern) als dünne Platte
function plate(pts, th, mat) {
  const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
  const geo = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, th / 2, 0);
  return new T.Mesh(geo, mat);
}
const cylX = (r1, r2, L, seg) => { const g = new T.CylinderGeometry(r1, r2, L, seg || 14); g.rotateZ(-Math.PI / 2); return g; };

/* ---------- Flugzeuge ---------- */
function makeJet(tail) {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.001); o.add(g);
  const wht = mm('#f3f5f8'), gry = mm('#aab4c0'), tl = mm(tail), drk = mm('#3a4656');
  part(g, cylX(2.0, 2.0, 30, 16), wht, 0, 0, 0);
  const nose = part(g, new T.SphereGeometry(2.0, 16, 10), wht, 15, 0, 0); nose.scale.set(1.9, 1, 1);
  part(g, cylX(2.0, 0.5, 8, 14), wht, -19, 0.5, 0);
  const wg = plate([[3, 0], [-6, 17], [-8.5, 17], [-6, 2.5], [-6, -2.5], [-8.5, -17], [-6, -17], [3, 0]], 0.5, gry); wg.position.set(0, -1.1, 0); g.add(wg);
  const hs = plate([[-17, 0], [-21.5, 6.2], [-23, 6.2], [-22, 0], [-23, -6.2], [-21.5, -6.2], [-17, 0]], 0.3, gry); hs.position.set(0, 0.8, 0); g.add(hs);
  const fin = new T.Mesh(new T.ExtrudeGeometry(new T.Shape([[-15.5, 1.5], [-21, 8.5], [-23.5, 8.5], [-22.5, 1.5]].map(p => new T.Vector2(p[0], p[1]))), { depth: 0.4, bevelEnabled: false }), tl); fin.position.z = -0.2; g.add(fin);
  for (const z of [-5.8, 5.8]) part(g, cylX(0.95, 0.8, 4, 12), drk, 0.5, -2.1, z);
  return o;
}
// unsere A321neo: Dejans Modell (aus a321neo/src); Fahrwerk und Klappen je nach Lage
const K195 = 1.5 / 44.51;
let A321 = null;
function makeOwn() {
  const o = new T.Group(), g = new T.Group(); g.scale.setScalar(0.0415 / 1.5); o.add(g);
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    A321.ROOT.scale.setScalar(K195);
    A321.ROOT.position.set(-(A321.OX - 22.0) * K195, -A321.CY * K195, 0);
    g.add(A321.ROOT);
  } catch (e) { console.error('A321', e); const j = makeJet('#d6246e'); o.add(j); }
  return o;
}
let cfgNow = '';
// Fahrwerk (0 eingefahren … 1 ausgefahren) und Klappenstufe (Index in A321.FLAPS)
function setCfg(g, f) {
  const key = g.toFixed(2) + '/' + f; if (!A321 || key === cfgNow) return; cfgNow = key;
  const R = Math.PI / 180, fl = A321.FLAPS[f] || A321.FLAPS[0], e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of A321.surfs) { let a = 0; if (s.type === 'flap') a = s.sd * fl[1] * R; else if (s.type === 'slat') a = -s.sd * fl[2] * R; s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (A321.gearN) A321.gearN.grp.rotation.z = (1 - e) * 92 * R;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * R; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of A321.braces) b.visible = g > 0.55;
  const nd = Math.sin(Math.PI * clamp(g, 0, 1)); for (const d of A321.ngDoors || []) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * R);
}
const ownM = makeOwn(); ownM.rotation.order = "YZX"; scene.add(ownM); SC.push({ o: ownM, L: 0.0415, px: 58 });

/* ---------- Farben ---------- */
const C_OWN = '#d6246e', C_PROC = '#2453c7', C_OK = '#16a34a', C_BAD = '#e0364b', C_WARN = '#d18a00';
const AC = { arr: '#2f7de1', ini: '#2f7de1', int: '#16a34a', fin: '#e08a00', ma: '#7c3aed', hold: '#0e9aa7', dep: '#e0364b', msa: '#5b6b80', oas: '#e08a00' };

/* ---------- Schutzbereiche als Wannen unter dem Weg ---------- */
// Querschnitt: aussen (Rand der Nebenzone) auf der Mindesthöhe A, innen (Hauptzone) A − MOC. Gelände darf nicht durchstossen.
// aK: 0 Hauptzone, 1 Nebenzone (heller)
const AREA_VS = 'attribute float aK; varying float vK; void main(){ vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const AREA_FS = 'uniform vec3 uC; uniform float uA; varying float vK; void main(){ gl_FragColor = vec4(uC, uA * mix(1.0, 0.5, vK)); }';
function areaMesh(col, a) {
  const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(col) }, uA: { value: a || 0.2 } }, vertexShader: AREA_VS, fragmentShader: AREA_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}
// P: Mittellinie [[x, n] …]; hp(u), ht(u): halbe Breite Hauptzone und ganzer Bereich (km); A(u, s): Höhe oben (km); moc(u) (km).
// Gibt die Geometrie und die Randlinien (für tubeGeo) zurück.
function trayGeo(geo, P, hp, ht, A, moc, step) {
  const pos = [], k = [], idx = [], edges = [[], [], [], []];
  let n = 0;
  alongLine(P, (x, y, ux, un, u, s) => {
    const a = A(u, s), m = moc(u), p = hp(u), t = ht(u);
    for (const [o, h, kk, e] of [[-t, a, 1, 0], [-p, a - m, 0, 1], [p, a - m, 0, 2], [t, a, 1, 3]]) {
      const X = x + un * o, N = y - ux * o; pos.push(X, Y(h), -N); k.push(kk); edges[e].push(new T.Vector3(X, Y(h), -N));
    }
    n++;
  }, step || 0.5);
  for (let i = 0; i < n - 1; i++) for (let q = 0; q < 3; q++) { const a = i * 4 + q, b = a + 1, c = a + 4, d = a + 5; idx.push(a, c, b, b, c, d); }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aK', new T.Float32BufferAttribute(k, 1)); geo.setIndex(idx); geo.computeBoundingSphere();
  return edges;
}
// Kapsel um die Strecke a–b mit Radius r (Grundriss der Warteschleife), Punkte im Uhrzeigersinn, gleich viele für jeden Radius
function capsule(a, b, r, N) {
  const dir = Math.atan2(b[0] - a[0], b[1] - a[1]), P = [];
  for (let i = 0; i <= N; i++) { const t = dir + Math.PI / 2 - i / N * Math.PI; P.push([b[0] + Math.sin(t) * r, b[1] + Math.cos(t) * r]); }
  for (let i = 0; i <= N; i++) { const t = dir - Math.PI / 2 - i / N * Math.PI; P.push([a[0] + Math.sin(t) * r, a[1] + Math.cos(t) * r]); }
  return P;
}
// Warteschleife: Boden der Fläche (A − MOC) in der Kapsel r1, Pufferzone bis r2 steigt auf A
function holdAreaGeo(geo, a, b, r1, r2, A, moc) {
  const I = capsule(a, b, r1, 24), O = capsule(a, b, r2, 24), pos = [], k = [], idx = [];
  const cx = (a[0] + b[0]) / 2, cn = (a[1] + b[1]) / 2;
  pos.push(cx, Y(A - moc), -cn); k.push(0);
  for (const p of I) { pos.push(p[0], Y(A - moc), -p[1]); k.push(0); }
  for (const p of O) { pos.push(p[0], Y(A), -p[1]); k.push(1); }
  const m = I.length;
  for (let i = 0; i < m; i++) { const j = (i + 1) % m; idx.push(0, 1 + i, 1 + j); const a1 = 1 + i, b1 = 1 + j, a2 = 1 + m + i, b2 = 1 + m + j; idx.push(a1, a2, b1, b1, a2, b2); }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aK', new T.Float32BufferAttribute(k, 1)); geo.setIndex(idx); geo.computeBoundingSphere();
  const ring = (R, h) => R.map(p => new T.Vector3(p[0], Y(h), -p[1]));
  return [ring(I, A - moc), ring(O, A)];
}

/* ---------- alle Flächen einer Lage ---------- */
const areaG = new T.Group(); scene.add(areaG);
const areaLines = tubes(1.4); areaLines.renderOrder = 9; scene.add(areaLines);
const mocLines = tubes(2.2); mocLines.renderOrder = 10; scene.add(mocLines);
let AREAS = []; // { key, mesh, col, label, at (Gelände), mid (Ort der Beschriftung), A, moc }
function clearAreas() { for (const a of AREAS) { areaG.remove(a.mesh); a.mesh.geometry.dispose(); a.mesh.material.dispose(); } AREAS = []; }
function addArea(o) { const m = areaMesh(o.col, o.alpha || 0.2); areaG.add(m); o.mesh = m; AREAS.push(o); return m; }

/* ---------- Sektoren der Einflugverfahren um das Funkfeuer ---------- */
const SECC = { parallel: '#2f6fe4', offset: '#e08a00', direct: '#16a34a' };
const secG = new T.Group(); scene.add(secG);
const secLines = tubes(1.8); secLines.renderOrder = 11; scene.add(secLines);
const secMesh = {};
for (const k of ['parallel', 'offset', 'direct']) { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: SECC[k], transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, vertexColors: true })); m.renderOrder = 7; m.frustumCulled = false; secG.add(m); secMesh[k] = m; }
// Fächer um das Funkfeuer (Peilung vom Funkfeuer zum Flugzeug) von b0 bis b1 (rad), Radius R, Höhe h
function fanGeo(geo, fx, fn, b0, b1, R, h) {
  // Farbe weiss mit Alpha: am Funkfeuer kräftig, zum Rand hin blasser (nur wo das Material vertexColors nutzt)
  const pos = [fx, Y(h), -fn], col = [1, 1, 1, 1], idx = [], N = Math.max(4, Math.round(Math.abs(b1 - b0) / (4 * DEG)));
  for (let i = 0; i <= N; i++) { const b = b0 + (b1 - b0) * i / N; pos.push(fx + Math.sin(b) * R, Y(h), -(fn + Math.cos(b) * R)); col.push(1, 1, 1, 0.25); if (i) idx.push(0, i, i + 1); }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 4)); geo.setIndex(idx); geo.computeBoundingSphere();
}

/* ---------- Mindestsektorhöhen (MSA) um den Flugplatz ---------- */
const msaG = new T.Group(); scene.add(msaG);
const msaLines = tubes(1.6); msaLines.renderOrder = 9; msaG.add(msaLines);

/* ---------- Weg des Flugzeugs, Verfahrenslinien, Lote ---------- */
const procL = tubes(2.4); procL.renderOrder = 12; scene.add(procL); // veröffentlichtes Verfahren
const pathAll = tubes(1.4); pathAll.renderOrder = 11; scene.add(pathAll); // ganzer Weg, schwach und gestrichelt
const pathDone = tubes(2.8); pathDone.renderOrder = 13; scene.add(pathDone); // schon geflogen
const pinL = tubes(1.2); pinL.renderOrder = 11; scene.add(pinL); // Lote von den Wegpunkten zum Boden
const dropL = tubes(1.3); dropL.renderOrder = 11; scene.add(dropL); // Lot vom Flugzeug

/* ---------- Punkte: Wegpunkte, massgebendes Gelände ---------- */
const MAXD = 40, dotPos = new Float32Array(MAXD * 3), dotCol = new Float32Array(MAXD * 3);
const dotGeo = new T.BufferGeometry(); dotGeo.setAttribute('position', new T.BufferAttribute(dotPos, 3)); dotGeo.setAttribute('color', new T.BufferAttribute(dotCol, 3));
const dots = new T.Points(dotGeo, dotMat(12)); dots.frustumCulled = false; dots.renderOrder = 30; scene.add(dots);
let nDots = 0;
function putDot(p, c) { if (nDots >= MAXD) return; dotPos.set([p.x, p.y, p.z], nDots * 3); _col.set(c); dotCol.set([_col.r, _col.g, _col.b], nDots * 3); nDots++; }
