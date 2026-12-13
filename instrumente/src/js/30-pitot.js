// Pitot-statisches System in Dejans Cessna 172: echtes Pitotrohr unter dem linken Flügel, statische Öffnung links am Rumpf,
// Leitungen wie im Flugzeug zum Brett. Fahrtmesser, Höhenmesser und Variometer sind aufgeschnitten: Dosen, Gestänge und
// Zahnräder bewegen sich mit. Die Haut ist durchsichtig, damit man die Leitungen sieht. Masse in Metern (Rumpfsystem der Cessna:
// x nach vorn, y nach oben, z nach rechts).
const GP = group(scene);                 // ganzes Bild dieses Teils
const AC = group(GP);                    // Flugzeug (neigt sich im Steig- und Sinkflug)
const C1 = makeC172(T);
const CR = C1.root; CR.rotation.z = 0; CR.position.x = 1.0; AC.add(CR);
const acW = v => () => CR.localToWorld(v.clone());

/* ---------- Haut durchsichtig, Teile für die Kopien vorbereiten ---------- */
CR.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; });
const GHOST_IDS = ['fuselage', 'doors', 'firewall', 'cowl', 'wings', 'flaps', 'ailerons', 'struts', 'stabilizer', 'elevator', 'trim-tab', 'fin', 'rudder', 'wheel-fairings'];
const _gh = new Map(), _m0 = new WeakMap();
function ghostMat(m, op) {
  const k = m.uuid + ':' + op;
  if (!_gh.has(k)) { const g = m.clone(); g.transparent = true; g.opacity = op; g.depthWrite = false; g.side = T.DoubleSide; g.envMapIntensity = 0.6; _gh.set(k, g); }
  return _gh.get(k);
}
// op 0: Haut wie gebaut; sonst durchsichtig mit dieser Deckkraft
function setGhost(root, op, extra) {
  const ids = GHOST_IDS.concat(extra || []);
  ids.forEach(id => {
    const g = root.getObjectByName(id); if (!g) return;
    g.traverse(o => {
      if (!o.isMesh) return;
      if (!_m0.has(o)) _m0.set(o, o.material);
      const m0 = _m0.get(o);
      if (m0.transparent && !m0.map) return;              // Scheiben bleiben Scheiben
      o.material = op ? (Array.isArray(m0) ? m0.map(x => ghostMat(x, op)) : ghostMat(m0, op)) : m0;
    });
  });
}
const C172_CLEAN = CR.clone(true);                         // saubere Kopie für Kreisel und Kompass
setGhost(CR, 0.2);
CR.getObjectByName('seats').visible = false;
const PANEL_G = CR.getObjectByName('panel');
const GLARE = PANEL_G.children[2];                           // Blendschutz über dem Brett: durchsichtig, sonst verdeckt er die Instrumente
_m0.set(GLARE, GLARE.material); GLARE.material = ghostMat(GLARE.material, 0.18);
const PROP = CR.getObjectByName('propeller').children[0];

/* ---------- Instrumentenbrett (Leinwand der Cessna) ---------- */
{
  const P = C1.PANEL, g = P.cv.getContext('2d'), W = P.cv.width, H = P.cv.height;
  const zu = z => (z + P.w / 2) / P.w * W, yv = y => (P.y + P.h / 2 - y) / P.h * H;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#34383e'); gr.addColorStop(1, '#25282d'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.05)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  // Vertiefung um die sechs Instrumente, Schrauben
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.roundRect ? g.roundRect(zu(-0.39), yv(0.2), zu(-0.05) - zu(-0.39), yv(-0.02) - yv(0.2), 18) : g.rect(zu(-0.39), yv(0.2), zu(-0.05) - zu(-0.39), yv(-0.02) - yv(0.2)); g.fill();
  // Funkgeräte in der Mitte
  const box = (z0, z1, y0, y1, txt, txt2) => {
    g.fillStyle = '#121417'; g.fillRect(zu(z0), yv(y1), zu(z1) - zu(z0), yv(y0) - yv(y1));
    g.strokeStyle = '#3c4148'; g.lineWidth = 3; g.strokeRect(zu(z0), yv(y1), zu(z1) - zu(z0), yv(y0) - yv(y1));
    g.fillStyle = '#0a0f0b'; g.fillRect(zu(z0) + 16, yv(y1) + 10, (zu(z1) - zu(z0)) * 0.55, yv(y0) - yv(y1) - 20);
    g.fillStyle = '#7dffa8'; g.font = '600 26px ' + FONT; g.textBaseline = 'middle'; g.fillText(txt, zu(z0) + 26, (yv(y0) + yv(y1)) / 2);
    if (txt2) { g.fillStyle = '#9aa3ad'; g.font = '600 16px ' + FONT; g.fillText(txt2, zu(z0) + (zu(z1) - zu(z0)) * 0.62, (yv(y0) + yv(y1)) / 2); }
    for (let k = 0; k < 2; k++) { g.fillStyle = '#4b5159'; g.beginPath(); g.arc(zu(z1) - 30 - k * 44, (yv(y0) + yv(y1)) / 2, 14, 0, TAU); g.fill(); }
  };
  box(-0.02, 0.2, 0.15, 0.2, '118.30  121.50', 'COM 1'); box(-0.02, 0.2, 0.09, 0.14, '114.85  117.70', 'NAV 1');
  box(-0.02, 0.2, 0.03, 0.08, '7000   ALT', 'XPDR'); box(-0.02, 0.2, -0.03, 0.02, 'AUDIO  COM1 COM2', '');
  // kleine Motorinstrumente rechts
  [[0.29, 0.15, 'RPM'], [0.4, 0.15, 'FUEL'], [0.29, 0.05, 'OIL'], [0.4, 0.05, 'VAC']].forEach(([z, y, t]) => {
    g.fillStyle = '#0e1013'; g.beginPath(); g.arc(zu(z), yv(y), 54, 0, TAU); g.fill(); g.strokeStyle = '#5b626b'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#e9edf1'; g.lineWidth = 3; for (let k = 0; k <= 8; k++) { const a = (-130 + k * 32.5) * DEG; g.beginPath(); g.moveTo(zu(z) + Math.sin(a) * 36, yv(y) - Math.cos(a) * 36); g.lineTo(zu(z) + Math.sin(a) * 46, yv(y) - Math.cos(a) * 46); g.stroke(); }
    g.strokeStyle = '#2fbf5a'; g.lineWidth = 6; g.beginPath(); g.arc(zu(z), yv(y), 44, -0.6 - Math.PI / 2 + 1.2, 0.6 - Math.PI / 2 + 1.2); g.stroke();
    g.fillStyle = '#e9edf1'; g.font = '700 16px ' + FONT; g.textAlign = 'center'; g.fillText(t, zu(z), yv(y) + 24); g.textAlign = 'left';
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.moveTo(zu(z), yv(y)); g.lineTo(zu(z) + 30, yv(y) - 20); g.stroke();
  });
  // Schilder
  g.fillStyle = '#c9ced4'; g.font = '700 15px ' + FONT; g.textAlign = 'center';
  g.fillText('ALT STATIC AIR', zu(-0.2), yv(-0.068)); g.fillText('PULL ON', zu(-0.2), yv(-0.083));
  g.fillText('MASTER', zu(-0.44), yv(-0.07)); g.textAlign = 'left';
  P.tex.needsUpdate = true;
}

/* ---------- Instrumente: Gehäuse, Lünette, Glas, Zifferblatt (Einheit = Radius) ---------- */
const XF = C1.PANEL.x - 0.004, XB = -0.355, XM = -0.326;   // Zifferblatt, Gehäuserückseite, Sammelleitung dahinter
const IS = 0.04 * C1.PANEL.w / 1.04;                           // Radius eines Instruments in Metern
const caseMat = mStd('#1b1d21', { metalness: 0.35, roughness: 0.55, side: T.DoubleSide });
const bezelMat = mStd('#121315', { metalness: 0.2, roughness: 0.42 });
const screwMat = mStd('#3a3f46', { metalness: 0.9, roughness: 0.35 });
function lathe(pts, seg) { return new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg || 48); }
// Membrandose: zwei gewellte Scheiben, Achse z
function capsuleGeo(r, th) {
  const P = [], n = 40;
  for (let i = 0; i <= n; i++) { const u = i / n, w = th / 2 * (0.25 + 0.75 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 6)))) + (u < 0.93 ? Math.cos(u * 26) * 0.018 : 0); P.push(new T.Vector2(Math.max(0.001, r * u), w)); }
  for (let i = n; i >= 0; i--) { const u = i / n, w = th / 2 * (0.25 + 0.75 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 6)))) + (u < 0.93 ? Math.cos(u * 26) * 0.018 : 0); P.push(new T.Vector2(Math.max(0.001, r * u), -w)); }
  const g = new T.LatheGeometry(P, 56); g.rotateX(Math.PI / 2); return g;
}
// Zahnrad (flach, Achse z): Radius, Zähne, Dicke, Bogen (2π = ganz)
function gearGeo(r, n, th, arc) {
  const s = new T.Shape(), a0 = arc ? -arc / 2 : 0, A = arc || TAU, m = n * 2, td = r * 0.12;
  if (arc) s.moveTo(0, 0);
  for (let i = 0; i <= m; i++) { const a = a0 + A * i / m, rr = i % 2 ? r : r - td; const p = [Math.cos(a) * rr, Math.sin(a) * rr]; if (i === 0 && !arc) s.moveTo(...p); else s.lineTo(...p); }
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -th / 2); return g;
}
// Spiralfeder (Unruhfeder) in der Ebene x-y
function hairspring(r0, r1, turns) {
  const P = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * turns * TAU, r = r0 + (r1 - r0) * u; P.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
  return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 200, 0.008, 5, false), M.brass);
}
const faceMat = f => new T.MeshBasicMaterial({ map: f.t, toneMapped: false });
const INST = {};
function instrument(k, open) {
  const P = C1.GP[k], g = group(CR); g.position.set(XF, P.y, P.z); g.rotation.y = -Math.PI / 2; g.scale.setScalar(IS);
  const L = (XB - XF) / IS;                                     // Länge des Gehäuses in Einheiten
  const cut = open ? 0.95 : 0;
  const cyl = new T.CylinderGeometry(1, 1, L - 0.25, 48, 1, true, Math.PI + cut, TAU - 2 * cut); cyl.rotateX(Math.PI / 2);
  mesh(cyl, caseMat, g, [0, 0, -0.25 - (L - 0.25) / 2]);
  const back = new T.CircleGeometry(1, 48, Math.PI / 2 + cut, TAU - 2 * cut); mesh(back, caseMat, g, [0, 0, -L]);
  mesh(new T.TorusGeometry(1, 0.035, 8, 64), screwMat, g, [0, 0, -L]);
  if (open) { // Schnittkanten hell
    for (const s of [1, -1]) { const a = Math.PI / 2 + s * cut; mesh(new T.BoxGeometry(0.05, 0.05, L - 0.25), mStd('#b8452f', { roughness: 0.6 }), g, [Math.cos(a), Math.sin(a), -0.25 - (L - 0.25) / 2]); }
  }
  // Lünette mit Schrauben, Glas, Zifferblatt
  mesh(lathe([[0.97, 0.02], [1.16, 0.02], [1.2, 0.08], [1.16, 0.2], [1.0, 0.22], [0.94, 0.16]], 64).rotateX(Math.PI / 2), bezelMat, g, [0, 0, 0]);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const s = mesh(new T.CylinderGeometry(0.075, 0.075, 0.05, 16), screwMat, g, [Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.02], [Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(0.11, 0.02, 0.02), M.black, s, [0, -0.03, 0]); }
  const f = canvasTex(512, 512);
  const face = mesh(new T.CircleGeometry(0.97, 64), faceMat(f), g, [0, 0, 0.0]);
  mesh(new T.CircleGeometry(0.97, 48), M.glass, g, [0, 0, 0.16]).renderOrder = 4;
  // Achse der Zeiger bis nach hinten
  mesh(new T.CylinderGeometry(0.03, 0.03, 1.5, 8), M.steel, g, [0, 0, -0.75], [Math.PI / 2, 0, 0]);
  return INST[k] = { g, f, face, L };
}
// Werk: Dose(n), Hebel, Zahnsegment, Ritzel, Spiralfeder
function movement(I, nCap, capMat) {
  const g = I.g, z0 = -I.L + 0.55;
  I.caps = []; for (let i = 0; i < nCap; i++) I.caps.push(mesh(capsuleGeo(0.62, 0.34), capMat, g, [0, -0.05, z0 + i * 0.42]));
  mesh(new T.CylinderGeometry(0.05, 0.05, 0.4, 10), M.brass, g, [0, -0.05, z0 - 0.3], [Math.PI / 2, 0, 0]);       // Halter der Dose
  I.push = mesh(new T.CylinderGeometry(0.03, 0.03, 0.4, 8), M.steel, g, [0, 0.12, 0], [Math.PI / 2, 0, 0]);        // Stössel von der Dose zum Hebel
  I.rock = group(g, [0, 0.5, -1.25]);                                                                               // Wippe mit Zahnsegment
  mesh(new T.CylinderGeometry(0.04, 0.04, 1.2, 10), M.steel, I.rock, null, [0, 0, Math.PI / 2]);
  mesh(new T.BoxGeometry(0.06, 0.5, 0.05), M.steel, I.rock, [0.25, -0.2, 0]);
  const sect = mesh(gearGeo(0.42, 14, 0.05, 1.1), M.brass, I.rock, [0, 0, 0.35]); sect.rotation.z = -Math.PI / 2;
  mesh(new T.BoxGeometry(0.05, 0.35, 0.05), M.brass, I.rock, [0, -0.15, 0.35]);
  I.pin = mesh(gearGeo(0.09, 10, 0.1), M.brass, g, [0, 0, -0.9]);                                                   // Ritzel auf der Zeigerachse
  // Zeiger im Werk: zeigt von oben (Schnitt) dieselbe Anzeige wie das Zifferblatt
  const nd = group(I.pin, [0, 0, -0.13]);
  mesh(new T.BoxGeometry(0.1, 0.78, 0.04), mStd('#ffffff', { emissive: '#9aa3ad', roughness: 0.4 }), nd, [0, 0.33, 0]);
  mesh(new T.ConeGeometry(0.06, 0.16, 12), mStd('#ff5a1f', { emissive: '#ff5a1f', roughness: 0.4 }), nd, [0, 0.79, 0]);
  mesh(new T.CylinderGeometry(0.07, 0.07, 0.05, 16), M.black, nd, null, [Math.PI / 2, 0, 0]);
  // Skala hinter dem Zeiger (Scheibe mit Strichen), damit man den Ausschlag sieht
  const dial = canvasTex(256, 256); { const d = dial.g; d.fillStyle = 'rgba(20,22,26,.92)'; d.beginPath(); d.arc(128, 128, 126, 0, TAU); d.fill(); d.strokeStyle = '#d8dde3'; d.lineWidth = 3; for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, r0 = k % 3 ? 108 : 96; d.beginPath(); d.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); d.lineTo(128 + Math.sin(a) * 122, 128 - Math.cos(a) * 122); d.stroke(); } dial.t.needsUpdate = true; }
  mesh(new T.CircleGeometry(0.88, 48), new T.MeshBasicMaterial({ map: dial.t, transparent: true, toneMapped: false, side: T.DoubleSide }), g, [0, 0, -0.76]);
  const hs = hairspring(0.05, 0.3, 5); hs.position.set(0, 0, -0.55); g.add(hs);
  // Grundplatten
  for (const z of [-0.7, -1.45]) { const p = mesh(new T.CylinderGeometry(0.82, 0.82, 0.04, 40, 1, false), M.alu, g, [0, 0, z], [Math.PI / 2, 0, 0]); p.scale.set(1, 1, 0.6); p.position.y = -0.3; }
  for (const x of [-0.6, 0.6]) mesh(new T.CylinderGeometry(0.035, 0.035, 0.75, 8), M.steel, g, [x, -0.3, -1.075], [Math.PI / 2, 0, 0]);
}
const capPitot = mStd('#d7a45a', { metalness: 1, roughness: 0.3 }), capStat = mStd('#c9b27a', { metalness: 1, roughness: 0.3 });
['asi', 'alt', 'vsi'].forEach(k => instrument(k, true));
['ai', 'dg', 'tc'].forEach(k => instrument(k, false));
movement(INST.asi, 1, capPitot); movement(INST.alt, 2, capStat); movement(INST.vsi, 1, capStat);
// Knöpfe am Brett: Höhenmesser-Einstellknopf, Kurskreisel, Horizont
const knobAt = (k, x, y) => { const s = mesh(new T.CylinderGeometry(0.17, 0.17, 0.22, 24), M.black, INST[k].g, [x, y, 0.2], [Math.PI / 2, 0, 0]); for (let i = 0; i < 24; i++) mesh(new T.BoxGeometry(0.02, 0.2, 0.03), M.dark, s, [Math.cos(i / 24 * TAU) * 0.17, 0, Math.sin(i / 24 * TAU) * 0.17]); };
knobAt('alt', -0.92, -0.92); knobAt('dg', -0.92, -0.92); knobAt('dg', 0.92, -0.92); knobAt('ai', 0, -1.02);
// Anschlüsse hinten: P (Pitot) und S (statisch)
const nipple = (k, x, y, mat) => mesh(new T.CylinderGeometry(0.11, 0.11, 0.35, 12), mat, INST[k].g, [x, y, -INST[k].L - 0.15], [Math.PI / 2, 0, 0]);
// Drossel (kalibriertes Leck) des Variometers hinten am Gehäuse
const METER = group(INST.vsi.g, [0.55, -0.6, -INST.vsi.L - 0.35]);
mesh(new T.CylinderGeometry(0.2, 0.2, 0.6, 20), M.brass, METER, null, [Math.PI / 2, 0, 0]);
mesh(new T.CylinderGeometry(0.23, 0.23, 0.08, 6), M.brass, METER, [0, 0, -0.25], [Math.PI / 2, 0, 0]);

/* ---------- Pitotrohr unter dem linken Flügel ---------- */
const PT0 = C1.wingPt(-2.8, 0.32, false, 1), PT1 = PT0.clone().add(V(0.035, -0.1, 0)), PTIP = PT1.clone().add(V(0.21, 0, 0)), DRAIN = PT1.clone().add(V(0.05, -0.011, 0));
{
  const mast = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([PT0, PT0.clone().add(V(0.012, -0.05, 0)), PT1.clone().add(V(-0.005, 0.012, 0)), PT1.clone().add(V(0.03, 0, 0))]), 24, 0.007, 10), M.chrome, CR);
  mast.scale.set(1, 1, 1);
  const head = lathe([[0, 0], [0.0095, 0], [0.0105, 0.02], [0.0105, 0.15], [0.0085, 0.2], [0.004, 0.205], [0.0038, 0.19]], 32); head.rotateZ(-Math.PI / 2);
  mesh(head, M.chrome, CR, [PT1.x, PT1.y, PT1.z]);
  mesh(new T.CircleGeometry(0.0038, 16), M.black, CR, [PTIP.x - 0.004, PTIP.y, PTIP.z], [0, Math.PI / 2, 0]);
  mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.004, 10), M.black, CR, [DRAIN.x, DRAIN.y + 0.0004, DRAIN.z]);
  // Heizdraht-Anschluss
  mesh(new T.CylinderGeometry(0.004, 0.004, 0.03, 8), M.copper, CR, [PT0.x - 0.02, PT0.y - 0.012, PT0.z]);
}
function iceCluster(n, r, spread) {
  const g = new T.Group();
  for (let i = 0; i < n; i++) { const m = mesh(new T.IcosahedronGeometry(r * (0.6 + Math.random() * 0.6), 1), M.ice, g, [(Math.random() - 0.3) * spread, (Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread]); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); }
  return g;
}
const iceTip = iceCluster(14, 0.007, 0.018); iceTip.position.copy(PTIP).add(V(0.004, 0, 0)); CR.add(iceTip);
const iceDrain = iceCluster(5, 0.004, 0.008); iceDrain.position.copy(DRAIN).add(V(0, -0.003, 0)); CR.add(iceDrain);
/* ---------- Statische Öffnung links vorn am Rumpf ---------- */
const SP = V(-0.2, -0.02, -C1.fusHalf(-0.2, -0.02) - 0.002);
{
  const plate = lathe([[0, 0.003], [0.016, 0.003], [0.022, 0.0], [0, 0]], 32); plate.rotateX(-Math.PI / 2);
  mesh(plate, M.chrome, CR, [SP.x, SP.y, SP.z]);
  for (const [dx, dy] of [[0, 0], [0.006, 0.0035], [-0.006, 0.0035], [0.006, -0.0035], [-0.006, -0.0035], [0, 0.007], [0, -0.007]]) mesh(new T.CircleGeometry(0.0016, 10), M.black, CR, [SP.x + dx, SP.y + dy, SP.z - 0.0031], [0, Math.PI, 0]);
}
const iceStatic = mesh(new T.CylinderGeometry(0.026, 0.03, 0.006, 24), M.ice, CR, [SP.x, SP.y, SP.z - 0.004], [Math.PI / 2, 0, 0]);
/* ---------- Notventil (alternative statische Quelle) unter dem Brett ---------- */
const ALT_V = V(-0.42, -0.1, -0.2);
{
  mesh(new T.BoxGeometry(0.04, 0.03, 0.03), M.dark, CR, [ALT_V.x, ALT_V.y, ALT_V.z]);
}
const altKnob = group(CR, [C1.PANEL.x - 0.004, ALT_V.y, ALT_V.z]);
mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.05, 8), M.chrome, altKnob, [0.025, 0, 0], [0, 0, Math.PI / 2]);
mesh(lathe([[0, 0], [0.012, 0], [0.013, 0.006], [0.011, 0.016], [0, 0.017]], 24).rotateZ(Math.PI / 2), M.red, altKnob, [0, 0, 0]);

/* ---------- Leitungen ---------- */
const pipeMat = { pitot: mStd(C.pitot, { roughness: 0.35, metalness: 0.2 }), stat: mStd(C.stat, { roughness: 0.35, metalness: 0.2 }) };
const PIPES = {};
function line(k, pts, mat, r) {
  const P = C1.rline(pts, 0.02, 5), geo = C1.sweep(P, r || 0.0042, 10), m = mesh(geo, mat, CR);
  m.userData.curve = new T.CatmullRomCurve3(P, false, 'centripetal'); PIPES[k] = m; return m;
}
const G6 = C1.GP, back = (k, dy, dz) => V(XB + 0.012, G6[k].y + (dy || 0), G6[k].z + (dz || 0));
line('pitot', [PT0.clone().add(V(-0.01, 0.01, 0)), C1.Wp(-2.8, 0.3), C1.Wp(-0.75, 0.3), C1.Wp(-0.44, 0.13, 0.3), C1.postF(0.585, -1, 0.045), C1.postF(0.24, -1, 0.045), C1.wall(-0.40, 0.2, -1, 0.045), V(XM + 0.01, 0.2, -0.40), V(XM + 0.01, G6.asi.y + 0.012, G6.asi.z), back('asi', 0.012)], pipeMat.pitot, 0.0048);
const HY = 0.09;
line('trunk', [SP.clone().add(V(0, 0, 0.004)), V(-0.24, -0.02, -0.47), V(-0.3, 0.04, -0.44), V(XM, HY, -0.42), V(XM, HY, -0.37)], pipeMat.stat);
line('header', [V(XM, HY, -0.37), V(XM, HY, G6.vsi.z + 0.03)], pipeMat.stat);
line('asiCase', [V(XM, HY, G6.asi.z), V(XM, G6.asi.y - 0.015, G6.asi.z), back('asi', -0.015)], pipeMat.stat);
line('altCase', [V(XM, HY, G6.alt.z), V(XM, G6.alt.y - 0.015, G6.alt.z), back('alt', -0.015)], pipeMat.stat);
line('vsiCap', [V(XM, HY, G6.vsi.z), V(XM, G6.vsi.y, G6.vsi.z), back('vsi', 0)], pipeMat.stat);
const MW = INST.vsi.g.localToWorld ? null : null;
const meterEnd = V(XB + 0.026, G6.vsi.y - 0.6 * IS, G6.vsi.z + 0.55 * IS);
line('vsiCase', [V(XM, HY, G6.vsi.z + 0.03), V(XM, meterEnd.y, G6.vsi.z + 0.03), V(XM, meterEnd.y, meterEnd.z), meterEnd], pipeMat.stat);
line('alt', [V(ALT_V.x + 0.02, ALT_V.y, ALT_V.z), V(XM, ALT_V.y, ALT_V.z), V(XM, HY, ALT_V.z)], pipeMat.stat);
nipple('asi', 0, 0.3, M.brass); nipple('asi', 0, -0.4, M.brass); nipple('alt', 0, -0.4, M.brass); nipple('vsi', 0, 0, M.brass);

/* ---------- Zifferblätter ---------- */
const FC = '#f2f2ee';
const NUMF = s => `700 ${s}px "Arial Narrow", "Roboto Condensed", ${FONT}`;
function faceBase(g) {
  g.clearRect(0, 0, 512, 512);
  const rg = g.createRadialGradient(256, 236, 40, 256, 256, 256); rg.addColorStop(0, '#1b1d20'); rg.addColorStop(1, '#08090a');
  g.fillStyle = rg; g.beginPath(); g.arc(256, 256, 256, 0, TAU); g.fill();
}
function arcBand(g, a0, a1, r0, r1, col) { g.fillStyle = col; g.beginPath(); g.arc(256, 256, r1, a0 - Math.PI / 2, a1 - Math.PI / 2); g.arc(256, 256, r0, a1 - Math.PI / 2, a0 - Math.PI / 2, true); g.closePath(); g.fill(); }
function dTick(g, a, r0, r1, w) { g.lineWidth = w; g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1); g.stroke(); }
function num(g, a, r, s, size) { g.font = NUMF(size || 46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(256 + Math.sin(a) * r, 256 - Math.cos(a) * r); g.scale(0.86, 1); g.fillText(s, 0, 2); g.restore(); }
function txt(g, s, x, y, size, w) { g.font = `${w || 700} ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
// Zeiger mit Schatten
function hand(g, a, len, w, col, tail, tip) {
  g.save(); g.translate(256, 256); g.rotate(a);
  for (const sh of [1, 0]) {
    g.save(); if (sh) { g.translate(5, 6); g.fillStyle = 'rgba(0,0,0,.55)'; } else g.fillStyle = col;
    g.beginPath(); g.moveTo(-w / 2, tail || 30); g.lineTo(-w / 2, -len + (tip || w * 1.6)); g.lineTo(0, -len); g.lineTo(w / 2, -len + (tip || w * 1.6)); g.lineTo(w / 2, tail || 30); g.closePath(); g.fill(); g.restore();
  }
  g.restore();
}
function hub(g) { g.fillStyle = '#1a1c1f'; g.beginPath(); g.arc(256, 256, 22, 0, TAU); g.fill(); g.fillStyle = '#3a3e44'; g.beginPath(); g.arc(256, 256, 10, 0, TAU); g.fill(); }
function shine(g) { const lg = g.createLinearGradient(0, 0, 512, 512); lg.addColorStop(0, 'rgba(255,255,255,.07)'); lg.addColorStop(0.45, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.beginPath(); g.arc(256, 256, 252, 0, TAU); g.fill(); }
// Fahrtmesser: Bögen wie bei der C172 (weiss 40–85, grün 48–129, gelb 129–163, rot 163 kt)
const asiA = kt => kt < 40 ? -2.7 + Math.max(0, kt) / 40 * 0.2 : (-150 + (Math.min(kt, 200) - 40) / 160 * 310) * DEG;
function drawASI(f, kt) {
  const g = f.g; faceBase(g);
  arcBand(g, asiA(40), asiA(85), 222, 238, '#f2f2ee'); arcBand(g, asiA(48), asiA(129), 200, 220, '#25a35a'); arcBand(g, asiA(129), asiA(163), 200, 220, '#f2c230');
  g.strokeStyle = '#e0301e'; dTick(g, asiA(163), 196, 242, 9);
  g.strokeStyle = FC; g.fillStyle = FC;
  for (let v = 40; v <= 200; v += 5) dTick(g, asiA(v), v % 10 ? 228 : v % 20 ? 214 : 202, 246, v % 10 ? 3 : 6);
  for (let v = 40; v <= 200; v += 20) num(g, asiA(v), 160, String(v), 50);
  txt(g, 'AIRSPEED', 256, 318, 26); txt(g, 'KNOTS', 256, 348, 26);
  shine(g); hand(g, asiA(kt), 236, 20, '#ffffff', 44); hub(g); f.t.needsUpdate = true;
}
// Höhenmesser: drei Zeiger, Kollsman-Fenster in hPa, Schraffur unter 10 000 ft
function drawALT(f, ft) {
  const g = f.g; faceBase(g);
  // Kollsman-Fenster
  g.fillStyle = '#000'; g.fillRect(340, 226, 112, 60); g.fillStyle = '#e9e9e4'; g.font = NUMF(30); g.textAlign = 'center';
  for (const [d, y] of [[-1, 236], [0, 258], [1, 280]]) { g.globalAlpha = d ? 0.45 : 1; g.fillText(String(1013 + d), 396, y); } g.globalAlpha = 1;
  g.strokeStyle = '#f2f2ee'; g.lineWidth = 2; g.beginPath(); g.moveTo(340, 258); g.lineTo(350, 258); g.stroke();
  // Schraffur
  if (ft < 10000) { g.save(); g.beginPath(); g.rect(208, 120, 96, 44); g.clip(); g.fillStyle = '#f2f2ee'; g.fillRect(208, 120, 96, 44); g.fillStyle = '#000'; for (let x = 180; x < 320; x += 18) { g.beginPath(); g.moveTo(x, 164); g.lineTo(x + 18, 120); g.lineTo(x + 27, 120); g.lineTo(x + 9, 164); g.fill(); } g.restore(); }
  g.strokeStyle = FC; g.fillStyle = FC;
  for (let i = 0; i < 50; i++) dTick(g, i / 50 * TAU, i % 5 ? 228 : 208, 246, i % 5 ? 3 : 6);
  for (let i = 0; i < 10; i++) num(g, i / 10 * TAU, 178, String(i), 56);
  txt(g, 'ALT', 256, 196, 24); txt(g, '100 FEET', 256, 340, 22); txt(g, 'CALIBRATED TO', 256, 372, 14, 600); txt(g, '20,000 FEET', 256, 390, 14, 600);
  shine(g);
  // 10 000 ft: dünn mit Dreieck aussen
  g.save(); g.translate(256, 256); g.rotate(ft / 100000 * TAU); g.fillStyle = '#ffffff'; g.fillRect(-2.5, -236, 5, 236); g.beginPath(); g.moveTo(-14, -226); g.lineTo(14, -226); g.lineTo(0, -250); g.fill(); g.restore();
  hand(g, ft / 10000 * TAU, 140, 30, '#ffffff', 26, 40);
  hand(g, ft / 1000 * TAU, 232, 16, '#ffffff', 46); hub(g); f.t.needsUpdate = true;
}
const vsiA = fpm => (-90 + clamp(fpm, -2050, 2050) / 2000 * 170) * DEG;
function drawVSI(f, fpm) {
  const g = f.g; faceBase(g);
  g.strokeStyle = FC; g.fillStyle = FC;
  for (let v = -2000; v <= 2000; v += 100) dTick(g, vsiA(v), v % 500 ? 228 : 206, 246, v % 500 ? 3 : 6);
  for (const v of [0, 5, 10, 15, 20]) { num(g, vsiA(v * 100), 176, String(v), 52); if (v) num(g, vsiA(-v * 100), 176, String(v), 52); }
  txt(g, 'UP', 200, 186, 26); txt(g, 'DOWN', 210, 330, 26);
  g.beginPath(); g.moveTo(232, 168); g.lineTo(244, 186); g.lineTo(220, 186); g.fill(); g.beginPath(); g.moveTo(250, 348); g.lineTo(262, 330); g.lineTo(238, 330); g.fill();
  txt(g, 'VERTICAL SPEED', 330, 238, 17); txt(g, '100 FEET', 330, 262, 17, 600); txt(g, 'PER MINUTE', 330, 282, 17, 600);
  shine(g); hand(g, vsiA(fpm), 236, 20, '#ffffff', 44); hub(g); f.t.needsUpdate = true;
}
function drawAI(f, pitch, bank) {
  const g = f.g; g.clearRect(0, 0, 512, 512); g.save(); g.beginPath(); g.arc(256, 256, 256, 0, TAU); g.clip();
  g.translate(256, 256); g.rotate(-bank * DEG); const py = pitch * 6;
  g.fillStyle = '#2d73c4'; g.fillRect(-400, -400 + py, 800, 400); g.fillStyle = '#7a4f2a'; g.fillRect(-400, py, 800, 400);
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(-400, py); g.lineTo(400, py); g.stroke();
  g.lineWidth = 3; for (const p of [-10, -5, 5, 10]) { const w = Math.abs(p) === 10 ? 60 : 30; g.beginPath(); g.moveTo(-w, py - p * 6); g.lineTo(w, py - p * 6); g.stroke(); }
  // Querneigungsskala
  g.lineWidth = 6; for (const b of [-60, -30, -20, -10, 10, 20, 30, 60]) dTick(g, b * DEG, 0, 0, 0);
  g.translate(-256, -256); g.strokeStyle = '#fff';
  for (const b of [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60]) dTick(g, b * DEG, Math.abs(b) % 30 ? 214 : 196, 236, 5);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(256, 226 - 196); g.lineTo(242, 200 - 196 + 26); g.lineTo(270, 200 - 196 + 26); g.fill();
  g.restore();
  g.fillStyle = '#f39a1e'; g.fillRect(136, 252, 86, 10); g.fillRect(290, 252, 86, 10); g.beginPath(); g.arc(256, 257, 9, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(256, 40); g.lineTo(244, 18); g.lineTo(268, 18); g.fill();
  shine(g); f.t.needsUpdate = true;
}
function drawDG(f, h) {
  const g = f.g; faceBase(g); g.save(); g.translate(256, 256); g.rotate(-h * DEG); g.strokeStyle = FC; g.fillStyle = FC;
  for (let i = 0; i < 72; i++) { const a = i * 5 * DEG; g.lineWidth = i % 2 ? 3 : 5; g.beginPath(); g.moveTo(Math.sin(a) * 226, -Math.cos(a) * 226); g.lineTo(Math.sin(a) * (i % 2 ? 210 : 196), -Math.cos(a) * (i % 2 ? 210 : 196)); g.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i * 30 * DEG, s = ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'][i]; g.save(); g.rotate(a); g.font = NUMF(/[NESW]/.test(s) ? 58 : 46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, -160); g.restore(); }
  g.restore();
  g.fillStyle = '#f39a1e'; g.beginPath(); g.moveTo(256, 34); g.lineTo(244, 8); g.lineTo(268, 8); g.fill();
  g.strokeStyle = '#f39a1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(256, 190); g.lineTo(256, 330); g.moveTo(206, 262); g.lineTo(306, 262); g.moveTo(232, 320); g.lineTo(280, 320); g.stroke();
  shine(g); f.t.needsUpdate = true;
}
function drawTC(f, rate, slip) {
  const g = f.g; faceBase(g); g.fillStyle = FC; g.strokeStyle = FC;
  for (const s of [-1, 1]) { dTick(g, s * 90 * DEG, 190, 236, 8); dTick(g, s * 110 * DEG, 190, 236, 8); }
  txt(g, 'L', 70, 300, 42); txt(g, 'R', 442, 300, 42); txt(g, 'TURN COORDINATOR', 256, 150, 18); txt(g, '2 MIN', 256, 420, 22); txt(g, 'NO PITCH', 256, 446, 14, 600); txt(g, 'INFORMATION', 256, 464, 14, 600);
  g.fillStyle = '#d9d4c3'; g.fillRect(150, 340, 212, 40); g.fillStyle = '#000'; g.fillRect(238, 340, 4, 40); g.fillRect(272, 340, 4, 40);
  g.fillStyle = '#111'; g.beginPath(); g.arc(256 + (slip || 0) * 30, 360, 16, 0, TAU); g.fill();
  g.save(); g.translate(256, 262); g.rotate(rate / 3 * 20 * DEG); g.fillStyle = '#fff'; g.fillRect(-180, -8, 360, 16); g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.fillRect(-6, -60, 12, 50); g.restore();
  shine(g); f.t.needsUpdate = true;
}
drawDG(INST.dg.f, 0); drawTC(INST.tc.f, 0, 0);

/* ---------- Luft in den Leitungen ---------- */
const flowGeo = new T.SphereGeometry(0.0034, 8, 6);
const FLOW = [];
function flowLine(curve, col, n) {
  const m = new T.InstancedMesh(flowGeo, new T.MeshBasicMaterial({ color: lin(col), toneMapped: false }), n); m.frustumCulled = false; CR.add(m);
  const o = { curve, m, n, u: 0, v: 0, on: false }; FLOW.push(o); return o;
}
const FL = {};
for (const k of Object.keys(PIPES)) { const len = PIPES[k].userData.curve.getLength(); FL[k] = flowLine(PIPES[k].userData.curve, k === 'pitot' ? '#ffd9bf' : '#d6e8ff', Math.max(3, Math.round(len / 0.09))); FL[k].len = len; }
const drainCurve = new T.CatmullRomCurve3([DRAIN.clone(), DRAIN.clone().add(V(-0.01, -0.04, 0)), DRAIN.clone().add(V(-0.08, -0.09, 0))]);
FL.drain = flowLine(drainCurve, '#ffd9bf', 5); FL.drain.len = 0.12;
const _mx = new T.Matrix4(), _p = new T.Vector3();
function updFlow(dt) {
  for (const o of FLOW) {
    o.m.visible = S.flow && o.on && Math.abs(o.v) > 0.004;
    if (!o.m.visible) continue;
    o.u = (o.u + o.v * dt * 0.9 / o.len + 10) % 1;
    for (let i = 0; i < o.n; i++) { o.curve.getPointAt(((i / o.n + o.u) % 1 + 1) % 1, _p); _mx.makeTranslation(_p.x, _p.y, _p.z); o.m.setMatrixAt(i, _mx); }
    o.m.instanceMatrix.needsUpdate = true;
  }
}

/* ---------- Fahrtwind ---------- */
const NS = 70;
const STREAK = new T.InstancedMesh(new T.CylinderGeometry(0.006, 0.006, 1, 5).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: lin('#9fb6d6'), transparent: true, opacity: 0.45, depthWrite: false }), NS);
STREAK.frustumCulled = false; GP.add(STREAK);
const STR = [...Array(NS)].map(() => { const a = Math.random() * TAU, r = 0.9 + Math.random() * 5; return { x: Math.random() * 20 - 12, y: Math.sin(a) * r * 0.6, z: Math.cos(a) * r, l: 0.5 + Math.random() * 0.9 }; });
const _sc = new T.Vector3(), _qq = new T.Quaternion();
function updStreaks(dt, kt) {
  for (const s of STR) { s.x -= dt * kt * 0.05; if (s.x < -12) s.x += 20; _sc.set(s.l, 1, 1); _p.set(s.x, s.y, s.z); _mx.compose(_p, _qq, _sc); STREAK.setMatrixAt(STR.indexOf(s), _mx); }
  STREAK.instanceMatrix.needsUpdate = true;
}

/* ---------- Beschriftungen ---------- */
const inPS = () => S.mode === 'pitot', notPanel = () => inPS() && S.view !== 'panel';
const instW = (k, x, y, z) => () => INST[k].g.localToWorld(V(x, y, z));
label('Pitot tube', 'Total pressure: static + dynamic', C.pitot, acW(PTIP.clone().add(V(-0.05, -0.03, 0))), notPanel, 1);
label('Drain hole', 'Lets water out', C.pitot, acW(DRAIN.clone().add(V(-0.01, -0.012, 0))), () => notPanel() && /pitot|all/.test(S.view), 4);
label('Static port', 'Static pressure only', C.stat, acW(SP.clone().add(V(0, -0.03, -0.01))), notPanel, 1);
label('Airspeed indicator', 'Capsule: pitot · Case: static', C.pitot, instW('asi', 0, 1.25, -1.5), () => inPS() && S.view !== 'all', 2);
label('Altimeter', 'Sealed capsules · Case: static', '#8b97a3', instW('alt', 0, 1.25, -1.5), () => inPS() && S.view !== 'all', 2);
label('Vertical speed indicator', 'Capsule: static · Case: through a leak', C.stat, instW('vsi', 0, -1.25, -1.5), () => inPS() && S.view !== 'all', 2);
label('Capsule', 'Expands with the pressure inside', '#c9a34a', instW('asi', 0.7, 0.1, -INST.asi.L + 0.6), () => inPS() && S.view === 'asi', 2);
label('Capsules', 'Sealed, almost empty of air', '#c9a34a', instW('alt', 0.7, 0.1, -INST.alt.L + 0.8), () => inPS() && S.view === 'alt', 2);
label('Metering unit', 'Calibrated leak into the case', '#c9a34a', () => METER.localToWorld(V(0, -0.3, 0)), () => inPS() && /vsi|inst/.test(S.view), 6);
label('Gears', 'Turn the needle', '#c9a34a', instW('asi', 0, 0.7, -1.0), () => inPS() && S.view === 'asi', 5);
label('Instruments', 'Behind the panel', '#8b97a3', acW(V(-0.4, 0.3, -0.22)), () => inPS() && S.view === 'all', 3);
const lbAlt = label('Alternate static', 'Opens to the cabin', C.green, acW(ALT_V.clone().add(V(-0.08, -0.03, 0))), () => inPS() && S.fault === 'alt', 3);

/* ---------- Lauf ---------- */
let PSR = null;
const psAt = t => { const R = PSR.R, k = clamp(t / PS.DT, 0, R.length - 1), i = Math.floor(k), j = Math.min(i + 1, R.length - 1), u = k - i, a = R[i], b = R[j], o = {};
  for (const n in a) o[n] = typeof a[n] === 'number' ? a[n] + (b[n] - a[n]) * u : a[n]; return o; };
function psRecompute() { PSR = psRun(S.fault); }
let psLast = null;
function psPlace(dt) {
  const r = psAt(S.t); psLast = r;
  const on = S.t >= PS.tF, f = S.fault;
  AC.rotation.z = clamp(r.vs / 1500, -1, 1) * (r.vs > 0 ? 6 : 3) * DEG;
  if (S.play) PROP.rotation.x += dt * 38;
  const grow = smooth(S.t, PS.tF - 1.5, PS.tF + 1.5) * 0.99 + 0.01;
  iceTip.visible = /pitot/.test(f) && S.t > PS.tF - 1.5; iceTip.scale.setScalar(grow);
  iceDrain.visible = f === 'pitotAll' && S.t > PS.tF - 1.5; iceDrain.scale.setScalar(grow);
  iceStatic.visible = (f === 'static' || f === 'alt') && S.t > PS.tF - 1.5; iceStatic.scale.set(grow, 1, grow);
  const altOn = f === 'alt' && on; altKnob.position.x = C1.PANEL.x - 0.004 - (altOn ? 0.03 : 0);
  PIPES.alt.visible = f === 'alt';
  // Dosen, Wippe, Ritzel
  const mv = (I, e, needle) => {
    const n = I.caps.length; I.caps.forEach((c, i) => { c.scale.z = clamp(0.55 + e * (n > 1 ? 0.9 : 1.35), 0.4, 2.2); c.position.z = -I.L + 0.55 + i * 0.42 * c.scale.z; });
    const top = I.caps[n - 1].position.z + 0.17 * I.caps[n - 1].scale.z; I.push.position.z = top + 0.2;
    I.rock.rotation.x = clamp(e - 0.5, -1, 1) * 0.5; I.pin.rotation.z = -needle;
  };
  // Ausschlag deutlich sichtbar (im Bild überhöht): Fahrtmesser 40–200 kt, Höhenmesser 3,800–5,200 ft, Variometer ±2,000 ft/min
  mv(INST.asi, clamp((r.ias - 40) / 160, 0, 1.1), asiA(r.ias)); mv(INST.alt, clamp((r.hInd - 3800) / 1400, -0.1, 1.1), r.hInd / 1000 * TAU); mv(INST.vsi, clamp(0.5 - r.vsInd / 4000, -0.05, 1.05), vsiA(r.vsInd));
  // Luft fliesst, wo der Druck sich ändert (zum Instrument hin, wenn er steigt)
  const k = 0.35;
  FL.pitot.on = true; FL.pitot.v = clamp(r.dPt * k, -0.5, 0.5);
  const stat = r.dPs * k, staticBlocked = (f === 'static' || f === 'alt') && on;
  FL.trunk.on = !staticBlocked; FL.trunk.v = clamp(stat, -0.5, 0.5);
  FL.header.on = FL.asiCase.on = FL.altCase.on = FL.vsiCap.on = true; FL.header.v = FL.asiCase.v = FL.altCase.v = FL.vsiCap.v = clamp(stat * 1.4, -0.5, 0.5);
  FL.vsiCase.on = true; FL.vsiCase.v = clamp(r.dPc * k * 1.4, -0.5, 0.5);
  FL.alt.on = f === 'alt' && on; FL.alt.v = -clamp(stat * 1.5, -0.5, 0.5);
  FL.drain.on = f === 'pitotDrain' && on; FL.drain.v = clamp(-r.dPt * 0.5, 0, 0.6) + (FL.drain.on ? 0.15 : 0);
  if (FL.pitot.v === 0 && f === 'pitotDrain' && on) FL.pitot.v = -0.02;
  updFlow(dt); updStreaks(dt, r.kt);
}
let psFaceT = -1;
function psFaces() {
  if (psFaceT === S.t || !psLast) return; psFaceT = S.t;
  drawASI(INST.asi.f, psLast.ias); drawALT(INST.alt.f, psLast.hInd); drawVSI(INST.vsi.f, psLast.vsInd); drawAI(INST.ai.f, AC.rotation.z / DEG, 0);
}
