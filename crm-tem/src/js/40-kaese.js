// Schweizer-Käse-Modell (James Reason, 1990): fünf Scheiben vor der Nase des A321neo. Jede Scheibe ist eine Schutzschicht,
// jedes Loch eine Schwäche. Die Scheiben gleiten hin und her; die Gefahr (roter Strahl) kommt von weit vorn und wird an der
// ersten Scheibe gestoppt, deren Loch nicht auf der Linie liegt. Zur Zeit CHEESE.T liegen die Schlüssellöcher aller Scheiben
// auf der Linie: Wenn keine Scheibe «gestopft» ist, erreicht die Gefahr das Flugzeug.
const CHEESE = { T: 40, Y: 3.9, layers: [], g: new T.Group() };
ACF.add(CHEESE.g);
// Lage im Rahmen des Flugzeugs: Gefahr von X −58 (vorn) bis zur Nase (X 0); Scheiben 6,4 m breit, 4,6 m hoch
const LAYERS = [
  { id: 'org', n: 'Organisation', sm: 'Latent conditions', hole: 'Tight schedules, on-time pressure', plug: 'Realistic rosters, safety culture', X: -48, A: 1.7, w: 0.42, ph: 0.4, c: '#f2c94c' },
  { id: 'sup', n: 'Supervision & training', sm: 'Latent conditions', hole: 'Go-arounds rarely trained', plug: 'Go-around training in the simulator', X: -39, A: 1.5, w: 0.57, ph: 1.9, c: '#f2c94c' },
  { id: 'pre', n: 'Preconditions', sm: 'Fatigue, weather, workload', hole: 'Tired crew, night, rushed briefing', plug: 'Rested crew, full approach briefing', X: -30, A: 1.8, w: 0.33, ph: 3.1, c: '#f2c94c' },
  { id: 'act', n: 'Crew actions', sm: 'Active failures', hole: 'Speed not checked at 1,000 ft', plug: 'PM monitors and calls out', X: -21, A: 1.6, w: 0.71, ph: 4.4, c: '#f2c94c' },
  { id: 'def', n: 'Last defences', sm: 'Gate, call-outs, go-around', hole: 'No “not stable” call, no go-around', plug: 'Stable at 1,000 ft or go around', X: -12, A: 1.4, w: 0.51, ph: 5.6, c: '#f2c94c' },
];
// Löcher je Scheibe (lokal: u quer = z, v hoch = y, r): das erste ist das Schlüsselloch auf der Höhe der Linie (v 0).
// Die übrigen Löcher (zufällig, aber fest) liegen nie auf der Linie: nur das Schlüsselloch lässt die Gefahr durch.
const KEYH = [[1.3, 0.5], [-1.1, 0.47], [0.9, 0.52], [-1.4, 0.48], [0.6, 0.5]];
const HOLES = KEYH.map(([u, r], i) => {
  const L = [[u, 0, r]]; let sd = 11 + i * 7919; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let n = 0; n < 400 && L.length < 9; n++) {
    const rr = 0.14 + rnd() * 0.36, x = (rnd() * 2 - 1) * (3.2 - rr - 0.25), y = (rnd() * 2 - 1) * (2.3 - rr - 0.25);
    if (Math.abs(y) < rr + 0.12) continue;
    if (L.some(([a, b, c]) => Math.hypot(a - x, b - y) < c + rr + 0.14)) continue;
    L.push([x, y, rr]);
  }
  return L;
});
const SW = 6.4, SH = 4.6, SD = 0.42;
function sliceGeo(holes) {
  const s = new T.Shape(), w = SW / 2, h = SH / 2, r = 0.5;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  for (const [u, v, rr] of holes) { const p = new T.Path(); p.absellipse(u, v, rr, rr, 0, TAU, true); s.holes.push(p); }
  const g = new T.ExtrudeGeometry(s, { depth: SD, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -SD / 2); g.computeVertexNormals(); return g;
}
// Käse: Textur mit feinen Poren und leichten Farbwolken, dazu als Relief
const CHEESE_TEX = (function () {
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
  c.fillStyle = '#f7d870'; c.fillRect(0, 0, N, N);
  let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 260; i++) { const x = rnd() * N, y = rnd() * N, r = 20 + rnd() * 60, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rnd() < 0.5 ? 'rgba(236,190,70,0.35)' : 'rgba(255,236,160,0.35)'); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 900; i++) { const x = rnd() * N, y = rnd() * N, r = 0.8 + rnd() * 2.2; c.fillStyle = 'rgba(196,150,40,0.22)'; c.beginPath(); c.ellipse(x, y, r * 1.4, r, rnd() * 3, 0, 6.3); c.fill(); }
  const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.3, 0.3); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
})();
const CHEESE_M = ['#ffffff', '#fff8ec', '#fff2dc', '#ffffff', '#fff8ec'].map(c => mStd(c, { roughness: 0.5, metalness: 0, map: CHEESE_TEX, bumpMap: CHEESE_TEX, bumpScale: 0.008, emissive: '#3a2a00', emissiveIntensity: 0.25 }));
const PLUG_M = mStd('#16a34a', { roughness: 0.4, emissive: '#16a34a', emissiveIntensity: 0.35 });
LAYERS.forEach((L, i) => {
  // Scheibe steht quer zur Flugrichtung: lokal z (Extrusion) = Flugzeug-x, lokal x = Flugzeug-z
  const piv = new T.Group(); piv.position.copy(P(L.X, CHEESE.Y, 0)); CHEESE.g.add(piv);
  const sl = new T.Group(); piv.add(sl);
  const m = mesh(sliceGeo(HOLES[i]), CHEESE_M[i], sl); m.rotation.y = -Math.PI / 2;
  // Pfropfen im Schlüsselloch: grün, wenn diese Abwehr wiederhergestellt ist
  const [hu, hv, hr] = HOLES[i][0];
  const plug = mesh(new T.CylinderGeometry(hr * 0.98, hr * 0.98, SD + 0.14, 32), PLUG_M, sl, [0, hv, hu], [0, 0, Math.PI / 2]); plug.visible = false;
  // Ring, der aufleuchtet, wenn die Gefahr hier hängen bleibt
  const stopM = new T.MeshBasicMaterial({ color: lin('#16a34a'), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: T.DoubleSide });
  const stop = new T.Mesh(new T.RingGeometry(0.25, 0.42, 40), stopM); stop.rotation.y = -Math.PI / 2; stop.position.x = SD / 2 + 0.08; stop.renderOrder = 6; piv.add(stop);
  CHEESE.layers.push(Object.assign({}, L, { piv, sl, plug, stop, stopM }));
});
// Versatz der Scheibe quer (z) zur Zeit t: zur Zeit T liegt das Schlüsselloch genau auf der Linie
function sliceOff(i, t) { const L = LAYERS[i]; return -HOLES[i][0][0] + L.A * Math.sin(L.w * (CHEESE.T - t)); }
// Lässt Scheibe i die Linie (z 0, Höhe 0) durch? Prüft alle Löcher; ein gestopftes Schlüsselloch zählt nicht
function passes(i, t) {
  const off = sliceOff(i, t);
  return HOLES[i].some(([u, v, r], k) => !(k === 0 && S.plugs[i]) && Math.hypot(u + off, v) < r * 0.92);
}
// erste Scheibe, die die Gefahr aufhält (0 … 4), oder 5: die Gefahr erreicht das Flugzeug
function cheeseStop(t) { for (let i = 0; i < 5; i++) if (!passes(i, t)) return i; return 5; }

// Die Gefahr: ein leuchtender Strahl mit laufenden Punkten, von vorn bis zur aufhaltenden Scheibe
const HAZ = (function () {
  const g = new T.Group(); CHEESE.g.add(g);
  const mat = new T.MeshBasicMaterial({ color: lin('#e0364b'), transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false });
  const beam = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1, 12, 1, true), mat); beam.rotation.z = Math.PI / 2; g.add(beam);
  const glow = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 1, 16, 1, true), new T.MeshBasicMaterial({ color: lin('#ff6b5a'), transparent: true, opacity: 0.16, toneMapped: false, depthWrite: false })); glow.rotation.z = Math.PI / 2; g.add(glow);
  const head = new T.Mesh(new T.ConeGeometry(0.32, 0.9, 20), new T.MeshBasicMaterial({ color: lin('#e0364b'), toneMapped: false })); g.add(head);
  const dots = []; for (let i = 0; i < 18; i++) { const d = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshBasicMaterial({ color: lin('#ffd2cc'), toneMapped: false })); g.add(d); dots.push(d); }
  // Quelle: ein dunkler Kegel «Hazard» weit vorn
  const src = mesh(new T.IcosahedronGeometry(0.75, 1), mStd('#e0364b', { roughness: 0.5, emissive: '#7a1020', emissiveIntensity: 0.6, flatShading: true }), g);
  // Aufschlag an der Nase
  const hitM = new T.MeshBasicMaterial({ color: lin('#ff3a33'), transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const hit = new T.Mesh(new T.SphereGeometry(1, 24, 16), hitM); g.add(hit);
  return { g, beam, glow, head, dots, src, hit, hitM, X0: -58 };
})();
// Nasenspitze: Stelle, an der die Gefahr das Flugzeug trifft
const NOSE_X = 0.3;
function placeCheese(t, time) {
  const stopI = cheeseStop(t), xs = P(HAZ.X0, CHEESE.Y, 0).x;
  CHEESE.layers.forEach((L, i) => {
    L.sl.position.z = sliceOff(i, t); L.plug.visible = !!S.plugs[i];
    L.stopM.opacity = i === stopI ? 0.55 + 0.35 * Math.sin(time * 6) : 0;
  });
  // Ende des Strahls: Vorderseite der aufhaltenden Scheibe oder die Nase
  const xe = stopI < 5 ? P(LAYERS[stopI].X, 0, 0).x + SD / 2 + 0.05 : P(NOSE_X, 0, 0).x;
  const y = CHEESE.Y, len = xs - xe;
  // Gefahr erst sichtbar, wenn die Zeit läuft (die ersten Sekunden baut sie sich auf)
  const grow = smooth(t, 0, 2.5), xh = xs - len * grow;
  HAZ.beam.scale.set(1, Math.max(0.01, xs - xh), 1); HAZ.beam.position.set((xs + xh) / 2, y, 0);
  HAZ.glow.scale.copy(HAZ.beam.scale); HAZ.glow.position.copy(HAZ.beam.position);
  HAZ.head.position.set(xh + 0.45, y, 0); HAZ.head.rotation.set(0, 0, Math.PI / 2);
  HAZ.src.position.set(xs + 0.6, y, 0); HAZ.src.rotation.y = time * 0.4;
  HAZ.dots.forEach((d, k) => { const u = ((time * 0.35 + k / HAZ.dots.length) % 1); d.position.set(xs - u * (xs - xh), y, 0); d.visible = d.position.x >= xh; });
  const crash = stopI === 5 && grow >= 1;
  HAZ.hit.position.copy(P(NOSE_X - 0.4, y, 0)); const ph = (time * 1.6) % 1; HAZ.hit.scale.setScalar(crash ? 0.4 + ph * 2.2 : 0.01); HAZ.hitM.opacity = crash ? 0.55 * (1 - ph) : 0;
  return stopI;
}
