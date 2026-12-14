// Zeichen im Bild: Symbole der Wegpunkte wie auf der Karte (VOR-Sechseck, Dreieck, Malteserkreuz für den FAF),
// der ILS-Strahl (Landekurs und Gleitweg als durchsichtiger Trichter) und ein Windpfeil an der Warteschleife.
// Die Symbole liegen waagrecht auf ihrer Höhe und werden wie das Flugzeug mit dem Abstand zur Kamera vergrössert.

/* ---------- Symbole der Wegpunkte ---------- */
const SYMG = new T.Group(); scene.add(SYMG);
let SYMS = []; // { o, L, px }
const symMat = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, depthWrite: false, transparent: true, opacity: 0.95 });
// Umriss als dünnes Band (Punkte im Uhrzeigersinn, geschlossen), w = Breite; in der x/z-Ebene, Norden = −z
function ringGeo(P, w) {
  const pos = [], idx = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n];
    let nx = -(c[1] - a[1]), nz = c[0] - a[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    pos.push(b[0] - nx * w / 2, 0, b[1] - nz * w / 2, b[0] + nx * w / 2, 0, b[1] + nz * w / 2);
    const j = (i + 1) % n; idx.push(2 * i, 2 * j, 2 * i + 1, 2 * i + 1, 2 * j, 2 * j + 1);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const polyN = (N, r, a0) => [...Array(N)].map((_, i) => { const a = (a0 || 0) + i / N * Math.PI * 2; return [Math.sin(a) * r, -Math.cos(a) * r]; });
function makeSym(kind, c) {
  const o = new T.Group(), m = symMat(c), bg = new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, depthWrite: false, transparent: true, opacity: 0.85 });
  const add = (g, mat, y) => { const k = new T.Mesh(g, mat); k.position.y = y || 0; k.renderOrder = 40; o.add(k); };
  if (kind === 'vor') { // Sechseck mit Punkt und Kompassrose
    add(new T.ShapeGeometry(new T.Shape(polyN(6, 1, Math.PI / 6).map(p => new T.Vector2(p[0], p[1])))).rotateX(Math.PI / 2), bg, -0.001);
    add(ringGeo(polyN(6, 1, Math.PI / 6), 0.16), m);
    add(ringGeo(polyN(48, 1.75), 0.07), m);
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, l = i % 9 === 0 ? 0.45 : 0.2, g = new T.PlaneGeometry(0.06, l).rotateX(-Math.PI / 2); g.translate(0, 0, -1.75 + l / 2); g.rotateY(-a); add(g, m); }
    add(new T.CircleGeometry(0.2, 16).rotateX(-Math.PI / 2), m);
  } else if (kind === 'faf') { // Malteserkreuz
    const s = new T.Shape(); const P = [];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const r = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; P.push(r(-0.18, 0.18), r(-0.7, 1.1), r(0.7, 1.1), r(0.18, 0.18)); }
    P.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
    add(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), m);
  } else { // Wegpunkt: Dreieck
    const P = polyN(3, 1.1);
    add(new T.ShapeGeometry(new T.Shape(P.map(p => new T.Vector2(p[0], -p[1])))).rotateX(-Math.PI / 2), bg, -0.001);
    add(ringGeo(P, 0.2), m);
  }
  return o;
}
function clearSyms() { for (const s of SYMS) { SYMG.remove(s.o); s.o.traverse(k => { if (k.geometry) k.geometry.dispose(); if (k.material) k.material.dispose(); }); } SYMS = []; }
function addSym(kind, x, n, h, c) { const o = makeSym(kind, c || C_PROC); o.position.copy(P3(x, n, h)); SYMG.add(o); SYMS.push({ o, L: 2, px: kind === 'vor' ? 34 : 22 }); }

/* ---------- ILS: Landekurs und Gleitweg als Trichter ---------- */
// Spitze am Gleitwegsender (300 m hinter der Schwelle), Landekurs ±2.5°, Gleitweg 3° ± 0.7°, bis 12 NM hinaus
const ilsG = new T.Group(); scene.add(ilsG);
{
  const GS0 = 0.3, ax = R14.x + R14.ux * GS0, an = R14.n + R14.un * GS0, e = R14.e, D = 10 * NM;
  const at = (d, side, el) => { const w = (d + GS0) * Math.tan(2.5 * DEG) * side, [x, n] = at14(d); return P3(x + Math.cos(R14.c) * w, n - Math.sin(R14.c) * w, e + (d + GS0) * Math.tan((3 + el) * DEG)); };
  const tip = P3(ax, an, e), C = [at(D, -1, -0.7), at(D, 1, -0.7), at(D, 1, 0.7), at(D, -1, 0.7)];
  const pos = [tip.x, tip.y, tip.z]; for (const p of C) pos.push(p.x, p.y, p.z);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#16a34a', transparent: true, opacity: 0.06, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 8; ilsG.add(m);
  const L = tubes(1.2); L.renderOrder = 9; ilsG.add(L);
  const line = (a, b) => ({ p: seg(a, b, 30), c: '#16a34a', a: 0.6 });
  tubeGeo([line(tip, C[0]), line(tip, C[1]), line(tip, C[2]), line(tip, C[3]), { p: [...C, C[0]], c: '#16a34a', a: 0.6 }], L.geometry);
  ilsG.visible = false;
}

/* ---------- Wind an der Warteschleife ---------- */
const windG = new T.Group(); scene.add(windG);
{
  const m = new T.MeshLambertMaterial({ color: '#2563eb', emissive: '#1d4ed8', emissiveIntensity: 0.35 });
  const shaft = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 2.2, 12), m); shaft.rotation.x = Math.PI / 2; shaft.position.z = -0.1;
  const head = new T.Mesh(new T.ConeGeometry(0.38, 0.9, 16), m); head.rotation.x = -Math.PI / 2; head.position.z = -1.6;
  windG.add(shaft, head); windG.visible = false;
  SC.push({ o: windG, L: 2.2, px: 46 });
}
// Pfeil zeigt dorthin, wohin der Wind weht; steht windaufwärts neben dem Funkfeuer
function placeWind() {
  windG.visible = RUN.sc === 'hold' && S.wkt > 0;
  if (!windG.visible) return;
  const F = HOLD.fix, b = S.wdir * DEG, d = 7.5;
  windG.position.copy(P3(F.x + Math.sin(b) * d, F.n + Math.cos(b) * d, RUN.h));
  windG.rotation.y = -(b + Math.PI); // Gruppe zeigt in −z (Norden); drehen in die Richtung, wohin der Wind weht
}
