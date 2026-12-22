// Gegenstände im Bild: Dejans Cessna 172 (cessna-172/src) mit Instrumenten, geflogener Weg und Vergleichswege, gekoppelter Ort,
// Masten, Auffanglinien und der Luftraum TMA Bern 1 (nach der ICAO-Karte nachgezeichnet).
const OWN = group(scene); OWN.rotation.order = 'YXZ'; let PROP = null, OWNL = 0.0083, C2 = null, GEARH = 0.0013; const EYE = V(0, 0, 0);
(function makeOwn() {
  try {
    C2 = makeC172(T); const r = C2.root; r.rotation.z = 0;
    // Die Cessna-Farben sind für sRGB-Ausgabe nach linear gerechnet; diese Bühne gibt linear aus: zurückrechnen
    r.traverse(o => { if (o.userData && o.userData.part) o.userData = {}; for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) { if (m._lin) continue; m._lin = 1; if (m.envMapIntensity !== undefined) m.envMapIntensity *= 0.35; if (m.color) m.color.convertLinearToSRGB().multiplyScalar(0.9); if (m.emissive) m.emissive.convertLinearToSRGB(); } });
    const pr = r.getObjectByName('propeller'); PROP = pr ? pr.children[0] : null;
    r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); OWNL = b.max.x - b.min.x; GEARH = (b.max.y - b.min.y) / 2; OWN.add(r);
    EYE.set(-0.00103, 0.00058, -0.00027).sub(c);
  } catch (e) { console.error('C172', e); mesh(new T.CylinderGeometry(0.0005, 0.0005, 0.008, 12), mStd('#f2f4f7'), OWN, [0, 0, 0], [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.0015, 0.0002, 0.011), mStd('#f2f4f7'), OWN, [0.001, 0.0005, 0]); }
})();

// Laufender Motor: statt stehender Blätter eine durchsichtige Scheibe
let DISC = null;
if (PROP) { const c = canvasTex(256, 256), g = c.g, q = g.createRadialGradient(128, 128, 10, 128, 128, 126); q.addColorStop(0, 'rgba(60,66,76,.2)'); q.addColorStop(0.75, 'rgba(70,76,86,.09)'); q.addColorStop(0.9, 'rgba(235,238,242,.13)'); q.addColorStop(0.98, 'rgba(235,238,242,.08)'); q.addColorStop(1, 'rgba(235,238,242,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  OWN.updateMatrixWorld(true); const b = new T.Box3().setFromObject(PROP), m = b.getCenter(V(0, 0, 0)), r = Math.max(b.max.y - b.min.y, b.max.z - b.min.z) / 2; DISC = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ map: c.t, transparent: true, depthWrite: false, side: T.DoubleSide })); DISC.rotation.y = Math.PI / 2; DISC.position.copy(m); DISC.renderOrder = 12; OWN.add(DISC); PROP.visible = false; }

const headRot = t => (90 - (t - CONV)) * DEG, indHdg = a => mag(a.hdg - a.err), dgTxt = a => r3(indHdg(a)) + '°', cpTxt = a => r3(mag(a.hdg)) + '°';
let surfK = '';
function moveParts(dt) {
  if (DISC) DISC.rotation.z += dt * 3; if (!C2) return; const a = S.ac, j = Math.min(FL.bank.length - 1, a.i + 2), db = clamp(((FL.bank[j] || 0) - (FL.bank[a.i] || 0)) / 8, -1, 1), k = db.toFixed(1); if (k === surfK) return; surfK = k;
  C2.setSurfaces({ flap: 0, roll: db, pitch: 0.05, yaw: db * 0.4, trim: 0.1, doors: 0, brake: false });
}
/* ---------- Instrumente im Brett: Fahrt, Horizont, Höhe, Vario, Kurs, Wendezeiger, auf Leinwand gezeichnet ---------- */
const DIALS = (() => {
  if (!C2) return { draw() {} }; const L = {}, R0 = 0.044; let n = 0;
  if (C2.PANEL) {                                      // Brett: grau, mit Fassungen, Funkstapel und Motorinstrumenten
    const P = C2.PANEL, c = P.cv, g = c.getContext('2d'), W = c.width, H = c.height, X = z => (z / P.w + 0.5) * W, Q = y => (0.5 - (y - P.y) / P.h) * H, k = W / P.w, rr = (x, y, w, h, r, f, s) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = 3; g.stroke(); } };
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#343a42'); q.addColorStop(0.35, '#4b525b'); q.addColorStop(1, '#3d434b'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (const n of ['asi', 'ai', 'alt', 'tc', 'dg', 'vsi']) { const p = C2.GP[n]; g.beginPath(); g.arc(X(p.z), Q(p.y), 0.052 * k, 0, TAU); g.fillStyle = '#16191d'; g.fill(); g.strokeStyle = '#6a727c'; g.lineWidth = 3; g.stroke(); }
    for (let i = 0; i < 4; i++) { const y = Q(0.2) + i * 62; rr(X(0.0), y, 0.17 * k, 54, 7, '#15181c', '#646c76'); rr(X(0.012), y + 11, 0.146 * k, 30, 4, '#20352c'); g.fillStyle = '#ffb54a'; g.font = '700 24px Inter,sans-serif'; g.textBaseline = 'middle'; g.fillText(['126.350  127.325', '7000  ALT', 'NAV  OFF', 'GPS  OFF'][i], X(0.02), y + 27); }
    for (const z of [0.25, 0.33]) for (const y of [0.165, 0.08]) { g.beginPath(); g.arc(X(z), Q(y), 0.033 * k, 0, TAU); g.fillStyle = '#14171b'; g.fill(); g.strokeStyle = '#6a727c'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#3fbf6b'; g.lineWidth = 6; g.beginPath(); g.arc(X(z), Q(y), 0.025 * k, -2.4, -0.8); g.stroke(); g.strokeStyle = '#f2f4f7'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(z), Q(y)); g.lineTo(X(z) - 0.022 * k, Q(y) + 0.008 * k); g.stroke(); }
    P.tex.encoding = T.LinearEncoding; P.tex.needsUpdate = true;
  }
  for (const k of ['asi', 'ai', 'alt', 'tc', 'dg', 'vsi']) { const p = C2.GP[k], c = canvasTex(256, 256), m = new T.Mesh(new T.CircleGeometry(R0, 40), new T.MeshBasicMaterial({ map: c.t })); m.position.set(-0.497, p.y, p.z); m.rotation.y = -Math.PI / 2; C2.root.add(m); L[k] = c; }
  const face = g => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0d11'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = '#eef2f6'; }, at = (g, a, r0, r1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1); g.stroke(); }, txt = (g, s, a, r, z) => { g.font = `700 ${z}px Inter,sans-serif`; g.fillText(s, Math.sin(a) * r, -Math.cos(a) * r); }, needle = (g, a, l, w) => { g.fillStyle = '#fff'; g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w, 18); g.lineTo(0, -l); g.lineTo(w, 18); g.closePath(); g.fill(); g.restore(); g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); };
  return { draw() {
    if (++n % 3) return; const a = S.ac; let g;
    g = L.asi.g; face(g); { const A = v => (v - 40) / 125 * 5.2 + 0.35, arc = (u, v, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, A(u) - Math.PI / 2, A(v) - Math.PI / 2); g.stroke(); }; arc(48, 129, 112, 9, '#2fbf5b'); arc(129, 163, 112, 9, '#f2c14a'); arc(40, 85, 100, 6, '#ffffff'); g.strokeStyle = '#eef2f6'; for (let v = 40; v <= 160; v += 10) { at(g, A(v), 90, 118, v % 20 ? 3 : 5); if (v % 20 === 0) txt(g, v, A(v), 70, 23); } g.font = '600 17px Inter,sans-serif'; g.fillText('KNOTS', 0, 38); needle(g, A(Math.max(33, a.ias)), 96, 6); }
    g = L.alt.g; face(g); for (let i = 0; i < 50; i++) at(g, i / 50 * TAU, i % 5 ? 108 : 98, 120, i % 5 ? 2 : 5); for (let i = 0; i < 10; i++) txt(g, i, i / 10 * TAU, 80, 27); g.font = '600 17px Inter,sans-serif'; g.fillText('ALT', 0, -36); needle(g, a.ft / 10000 * TAU, 58, 10); needle(g, a.ft / 1000 * TAU, 100, 6);
    g = L.vsi.g; face(g); { const A = v => -Math.PI / 2 + clamp(v, -2000, 2000) / 2000 * 2.9; for (let v = -2000; v <= 2000; v += 500) { at(g, A(v), 96, 118, 4); if (v % 1000 === 0 || Math.abs(v) === 500) txt(g, Math.abs(v / 100), A(v), 74, 22); } g.font = '600 15px Inter,sans-serif'; g.fillText('UP', -40, -34); g.fillText('DN', -40, 36); needle(g, A(a.vs), 98, 6); }
    g = L.ai.g; face(g); g.save(); g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.clip(); g.rotate(-a.bank * DEG); g.translate(0, a.pitch * 3.4); g.fillStyle = '#3c8fd6'; g.fillRect(-300, -400, 600, 400); g.fillStyle = '#8a5a34'; g.fillRect(-300, 0, 600, 400); g.fillStyle = '#fff'; g.fillRect(-300, -2, 600, 4); for (const d of [-20, -10, 10, 20]) g.fillRect(-26, -d * 3.4 - 1.5, 52, 3); g.restore(); g.fillStyle = '#ffb21e'; g.fillRect(-70, -3, 42, 7); g.fillRect(28, -3, 42, 7); g.fillRect(-4, -4, 8, 8);
    g = L.dg.g; face(g); g.save(); g.rotate(-indHdg(a) * DEG); for (let i = 0; i < 36; i++) { at(g, i * TAU / 36, i % 3 ? 106 : 98, 118, 3); if (i % 3 === 0) { g.save(); g.rotate(i * TAU / 36); g.font = '700 23px Inter,sans-serif'; g.fillText({ 0: 'N', 9: 'E', 18: 'S', 27: 'W' }[i] || i, 0, -80); g.restore(); } } g.restore(); g.fillStyle = '#ffb21e'; g.beginPath(); g.moveTo(0, -56); g.lineTo(-13, 30); g.lineTo(13, 30); g.closePath(); g.fill();
    g = L.tc.g; face(g); for (const q of [-1.2, 0, 1.2]) { at(g, Math.PI / 2 + q * 0.3, 98, 118, 6); at(g, -Math.PI / 2 + q * 0.3, 98, 118, 6); } g.save(); g.rotate(clamp(a.bank, -40, 40) * DEG * 0.9); g.fillRect(-88, -4, 176, 8); g.fillRect(-4, -28, 8, 30); g.restore(); g.fillStyle = '#e8eef4'; g.fillRect(-46, 58, 92, 22); g.fillStyle = '#0a0d11'; g.beginPath(); g.arc(0, 69, 9, 0, TAU); g.fill();
    for (const k in L) L[k].t.needsUpdate = true;
  } };
})();


/* ---------- Wege: geflogen (voll), noch vor uns (blass), Vergleich der Korrekturen ---------- */
const MAG = '#ff2d95', COLF = { none: '#ff4a57', direct: '#2fe07f', double: '#ffb21e', half: '#5cb8ff' }, NAMF = { none: 'No correction', direct: 'Straight to destination', double: 'Back to the line', half: 'Double at halfway' };
const DONE = tubes(3.6), NEXT = tubes(1.8), DROP = tubes(1.4), CMPL = tubes(3); DONE.renderOrder = 7; NEXT.renderOrder = 6; DROP.renderOrder = 4; CMPL.renderOrder = 6; scene.add(DONE, NEXT, DROP, CMPL);
const line3 = (R, a, b, st) => { const p = []; for (let i = a; i < b; i += Math.abs(R.bank[i]) > 3 ? 2 : st) p.push(V(R.x[i], Y(R.ft[i]), R.z[i])); if (b >= 0 && b < R.x.length) p.push(V(R.x[b], Y(R.ft[b]), R.z[b])); return p; };
let pathK = '';
function drawPath() {
  const n = FL.x.length - 1, i = Math.min(S.ac.i, n), q = S.mode === 'man' ? 5 : 8, k = [FL_KEY, S.mode, Math.floor(i / q), n > i ? 1 : 0, S.mode === 'man' ? n >> 3 : 0].join(); if (k === pathK) return; pathK = k; const a = line3(FL, 0, i, 12), b = S.mode === 'man' ? [] : line3(FL, i, n, 12);
  tubeGeo(a.length > 1 ? [{ p: a, c: MAG }] : [], DONE.geometry); tubeGeo(b.length > 1 ? [{ p: b, c: '#ffd3e8', a: 0.75 }] : [], NEXT.geometry);
}
let cmpK = null; const CMP = {};
function drawCmp() {
  const k = S.cmp ? 'on' : ''; if (k === cmpK) return; cmpK = k; if (!k) { tubeGeo([], CMPL.geometry); return; }
  tubeGeo(Object.keys(COLF).map(f => { const R = CMP[f] = CMP[f] || fly('leg', { W: WREAL, ft: 5500, fix: f }); return { p: line3(R, 0, R.x.length - 1, 12), c: COLF[f] }; }), CMPL.geometry);
}
let dropK = ''; function drawDrop() { const a = S.ac; DROP.visible = !inCab(S.view) && S.pos; const k = a.x.toFixed(2) + a.z.toFixed(2); if (!DROP.visible || k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, hAt(a.x, a.z), a.z), 12), c: '#ffffff', a: 0.85 }], DROP.geometry); }
/* ---------- Auffanglinien und kreuzende Linien: am Boden nachgezogen ---------- */
const LINEL = tubes(5); LINEL.renderOrder = 5; scene.add(LINEL); let lineK = null; const LCOL = { a12: '#ffd21e', a1: '#ffd21e', a6: '#ffd21e', tal: '#39e6ff' };
function smooth(P) { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(2, Math.ceil(dist(b, c) / 0.15)); for (let k = 0; k < n; k++) { const t = k / n, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push({ x: f('x'), z: f('z') }); } } o.push(P[P.length - 1]); return o; }
function drawLines() { if (S.lines === lineK) return; lineK = S.lines; tubeGeo(S.lines.split(' ').filter(Boolean).map(k => ({ p: smooth(LINES[k]).map(p => V(p.x, hAt(p.x, p.z) + 0.03, p.z)), c: LCOL[k], a: 0.85 })), LINEL.geometry); }
/* ---------- Luftraum TMA Bern 1: Boden bei 3,500 ft, darüber durchscheinend bis FL100 ---------- */
const TMAG = group(scene);
{ const sh = new T.Shape(TMA.p.map(p => new T.Vector2(p.x, -p.z))), g = new T.ExtrudeGeometry(sh, { depth: Y(TMA.hi - TMA.lo), bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  const m = mesh(g, new T.MeshBasicMaterial({ color: '#2f7be0', transparent: true, opacity: 0.17, depthWrite: false, side: T.DoubleSide }), TMAG, [0, Y(TMA.lo), 0]); m.renderOrder = 8; const e = tubes(2.4); e.renderOrder = 9; TMAG.add(e);
  const r = y => ({ p: TMA.p.flatMap((p, i) => { const q = TMA.p[(i + 1) % TMA.p.length]; return seg(V(p.x, y, p.z), V(q.x, y, q.z), 6).slice(0, 6); }), c: '#7db8ff', closed: true }); tubeGeo([r(Y(TMA.lo)), r(Y(TMA.hi)), ...TMA.p.filter((p, i) => i % 2 === 0).map(p => ({ p: [V(p.x, Y(TMA.lo), p.z), V(p.x, Y(TMA.hi), p.z)], c: '#7db8ff', a: 0.7 }))], e.geometry); }
/* ---------- Masten: Gibloux und Bantiger (Turm 196 m), Sottens; Spitze auf der Höhe der ICAO-Karte ---------- */
const MASTG = group(scene);
for (const k of ['gibloux', 'bantiger', 'sottens']) { const p = PL[k], y0 = hAt(p.x, p.z) - 0.01, y1 = Y(MAST[k]), h = y1 - y0, n = 9, r = k === 'bantiger' ? 0.007 : 0.0035;
  for (let i = 0; i < n; i++) mesh(new T.CylinderGeometry(r * (1 - 0.75 * (i + 1) / n), r * (1 - 0.75 * i / n), h / n, 10), mStd(i % 2 ? '#e8453c' : '#f4f4f1', { roughness: 0.7 }), MASTG, [p.x, y0 + h * (i + 0.5) / n, p.z]); if (k === 'bantiger') mesh(new T.CylinderGeometry(0.012, 0.012, 0.008, 20), mStd('#c9ced4'), MASTG, [p.x, y0 + h * 0.42, p.z]); }
/* ---------- Ringe und Kreis am Boden: Kontrollpunkte, gekoppelter Ort, Kreis der möglichen Orte ---------- */
function drawRings() {
  const R = terrU.uRing.value, L = [], px = v => Math.hypot(camera.position.x - v.x, camera.position.y, camera.position.z - v.z) * PX.k;
  if (S.cps) CPS.forEach((c, i) => L.push([c.x, c.z, S.spot && PL[S.spot] === c ? 1.1 : clamp(px(c) * 11, 0.7, 2.6), S.ac.s > c.s && S.pos && S.mode !== 'man' ? 1 : 0.2]));
  if (S.spot && !S.cps && S.view === 'spot') { const p = PL[S.spot]; L.push([p.x, p.z, S.chart > 0.5 ? 1.5 : S.spot === 'laupen' || S.spot === 'moudon' ? 0.9 : MAST[S.spot] ? 0.35 : 1.1, MAST[S.spot] ? 2 : 1]); }
  R.forEach((v, i) => L[i] ? v.set(...L[i]) : v.set(0, 0, 0, 0)); const c = terrU.uCirc.value; if (S.ring && S.mode === 'lost') { const p = lostRing(); c.set(p.x, p.z, p.r); } else c.set(0, 0, 0);
}
// Kreis: Mitte = gekoppelter Ort, Halbmesser 10 % des Wegs seit dem Start (letzter sicherer Ort)
const lostRing = () => { const t = Math.min(S.t, (evOf(FL, 'line') || {}).t || S.t), p = pt(drS(t), 0); return { ...p, r: Math.max(0.3, drS(t) * 0.1 * NM), nm: drS(t) * 0.1 }; };
