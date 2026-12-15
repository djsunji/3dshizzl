// Das Flugzeug: der A321neo mit Kabine, Cockpit und Systemen (aus a321neo/src, siehe a321neo/src/a321-auszug.js und kabine-anim.js).
// Das Cockpit bleibt das des A321 (sechs Bildschirme, FCU im Blendschutz, zwei MCDUs, Sidesticks). Die Seite zeichnet ihre Anzeigen
// auf dessen Bildschirme, führt die FCU-Fenster und Leuchtbalken und macht Tasten und Knöpfe anklickbar.
// Neu dazu: Luftdatensonden hervorgehoben, ADIRUs und Bildschirmrechner im Avionikraum und Datenwege als laufende Punkte.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y über Boden, z nach rechts.
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT;
// Drehpunkt (Schwerpunkt) des Flugzeugs: ACP dreht und steht im Ursprung, ACF liegt darin versetzt
const CG = P(20.6, 3.6, 0);
const ACP = new T.Group(); scene.add(ACP); ACP.add(ACF); ACF.position.copy(CG).multiplyScalar(-1);
// Punkt im Flugzeug → Bild (solange ACP nicht gedreht ist)
const PW = (X, y, z) => P(X, y, z).sub(CG);
const toW = v => ACF.localToWorld(v.clone());
// Fahrwerk und Klappen eingefahren
E.pose({ gear: 0, conf: 0 });
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 0, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 1, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk');
function cockpitOpen(on) { for (const o of CKBULK) o.visible = !on; }
// Haut
let skinOp = 1;
function setSkin(op) {
  if (Math.abs(op - skinOp) < 1e-3) return; skinOp = op;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
}

// Blick durch die Haut auf Sonden und Rechner: Spanten und Stringer weg, damit die Datenwege frei liegen
// und der Schacht des Bugfahrwerks, der sonst vor den Rechnern steht
const WELL = E.sub('Fahrwerksschacht');
let xrayOn = false;
function xray(on) { if (on === xrayOn) return; xrayOn = on; E.G.struct.visible = !on; for (const o of WELL) o.visible = !on; if (E.byId.bugfahrwerk) E.byId.bugfahrwerk.g.visible = !on; }

/* ---------- Bildschirme: die Leinwände der Seite liegen auf den Bildschirmen des A321 ---------- */
// Die Bildschirme des A321 sind quadratisch, die Anzeigen der Seite 1040 × 800: das Bild steht mittig, oben und unten bleibt es schwarz (pad).
const AK = E.ck;
function duScr(d, w, h, pad) {
  const c = document.createElement('canvas'); c.width = w; c.height = h + 2 * pad; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  d.t.image = c; d.t.anisotropy = 8; d.t.needsUpdate = true;
  return { c, g, t: d.t, pad, begin() { g.setTransform(1, 0, 0, 1, 0, pad); return g; }, end() { d.t.needsUpdate = true; } };
}
const SCR = { pfdL: duScr(AK.DU.pfd[0], 1040, 800, 120), ndL: duScr(AK.DU.nd[0], 1040, 800, 120), mfdR: duScr(AK.DU.ewd, 1040, 800, 120), pfdR: duScr(AK.DU.pfd[1], 1040, 800, 120),
  sd: duScr(AK.DU.sd, 1040, 800, 120), mcduL: duScr(AK.DU.mcdu, 480, 400, 0) };
// rechtes ND zeigt dasselbe Bild wie das linke
AK.DU.nd[1].t.image = SCR.ndL.c; AK.DU.nd[1].t.needsUpdate = true;
SCR.ndL.end = () => { AK.DU.nd[0].t.needsUpdate = true; AK.DU.nd[1].t.needsUpdate = true; };

/* ---------- Cockpit des A321: Ankerpunkte für Kamera und Beschriftung, Leuchten, Hebel ---------- */
const CK = { disp: {}, mcdu: [], mcduG: [] };
ACP.updateMatrixWorld(true);
// Anker in der Mitte eines Netzes, +z entlang seiner Flächennormalen (die Netze selbst liegen mit eingerechneter Lage im Cockpit)
function anchorOf(m) {
  const g = m.geometry; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3());
  const n = new T.Vector3().fromBufferAttribute(g.attributes.normal, 0);
  m.updateMatrixWorld(true); c.applyMatrix4(m.matrixWorld); n.transformDirection(m.matrixWorld);
  const inv = new T.Matrix4().copy(ACF.matrixWorld).invert(); c.applyMatrix4(inv); n.transformDirection(inv);
  const a = new T.Object3D(); a.position.copy(c); a.quaternion.setFromUnitVectors(V(0, 0, 1), n); ACF.add(a); return a;
}
const DUOBJ = new Map();
for (const [id, key] of [['pfdL', 'pfdL'], ['ndL', 'ndL'], ['mfdR', 'ewd'], ['pfdR', 'pfdR'], ['sd', 'sd'], ['ndR', 'ndR']]) { const m = AK.du[key]; CK.disp[id] = anchorOf(m); DUOBJ.set(m, id); }
AK.du.mcdu.forEach(m => { const a = anchorOf(m); CK.mcdu.push(a); CK.mcduG.push(a); DUOBJ.set(m, 'mcdu'); });
CK.mcduG.sort((a, b) => a.position.z - b.position.z); CK.mcdu.sort((a, b) => a.position.z - b.position.z);
// FCU: Anker in der Mitte der Bedieneinheit
CK.gpm = new T.Object3D(); ACF.add(CK.gpm); AK.gsfMatrix(0, 72, 0).decompose(CK.gpm.position, CK.gpm.quaternion, CK.gpm.scale);
// Hauptwarnleuchten (rot) und Hauptvorsichtsleuchten (gelb): leuchtende Fläche vor den Tasten des A321
CK.mw = []; CK.mc = [];
for (const sd of [-1, 1]) for (const [y, col, L] of [[42, '#ff2a2a', CK.mw], [84, '#ffb000', CK.mc]]) {
  const m = new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const q = new T.Mesh(new T.PlaneGeometry(0.03, 0.024), m); AK.gsfMatrix(sd * 640, y, 0.0072).decompose(q.position, q.quaternion, q.scale); q.raycast = () => {}; ACF.add(q); L.push(m);
}
const fcuLit = (k, on) => (AK.lit[k] || []).forEach(m => AK.setLit(m, on ? 1 : 0));
// FCU-Fenster und Leuchtbalken nach dem Zustand p; verwaltete Werte zeigen Striche und einen Punkt
let fcuKey = '';
function fcuLive(p) {
  const mgV = /^V(PTH|ALT|ASEL)$/.test(p.vert), s = { spd: p.fmsSpd ? null : Math.round(p.sel.spd), hdg: p.lat === 'LNAV' || p.lat === 'LOC' ? null : p.sel.hdg, alt: p.sel.alt, altMan: !mgV, vs: p.vert === 'VS' ? p.sel.vs : null };
  const appr = p.lat === 'LOC' || /GS/.test(p.vertArm || '') || p.latArm === 'LOC' || p.vert === 'GS';
  const k = [s.spd, s.hdg, s.alt, s.altMan, s.vs, p.ap, p.atOn, p.fd, appr].join('|'); if (k === fcuKey) return; fcuKey = k;
  AK.drawFCU(s); fcuLit('ap1', p.ap); fcuLit('ap2', 0); fcuLit('athr', p.atOn); fcuLit('fd', p.fd); fcuLit('appr', appr); fcuLit('fcuLoc', 0);
}
// Lebendige Teile im Cockpit: Schubhebel, Klappenhebel, Warnlampen
function ckLive(p, t) {
  const C = AK.COCKPIT;
  C.thr.forEach(g => { g.rotation.z = -0.30 + (p.thr || 0) * 0.65; });
  if (C.flap) C.flap.rotation.z = 0.28 - [0, 1, 1, 2, 3, 4][p.flaps || 0] * 0.14;
  const down = !!(p.gear || p.onGnd);
  (AK.mov.gearLever || []).forEach(g => { g.position.y = down ? -0.045 : 0.045; }); fcuLit('gearDown', down); fcuLit('gearUnlk', 0);
  const blink = (Math.floor(t * 2.5) % 2) === 0;
  const warn = p.shaker || (!p.ap && p.apOff > 0 && S.t - p.apOff < 6);
  const caut = S.fail !== 'none' && S.t >= S.failT;
  CK.mw.forEach(m => { m.opacity = warn && blink ? 0.92 : 0; });
  CK.mc.forEach(m => { m.opacity = caut ? 0.9 : 0; });
  fcuLive(p);
}

/* ---------- Sonden und Rechner ---------- */
// Luftdatensonden am Bug des A321 (Lage wie im Modell): drei Staurohre, statische Anschlüsse und Anstellwinkelgeber je Seite, zwei
// Temperaturfühler. ads = welcher ADIRU die Daten bekommt (1 Kapitän, 2 Copilot, 3 Reserve).
const PROBES = [];
{
  const put = (kind, lab, sub, X, y, sd, ads, h) => { const f = E.surfFrame(X, E.tAtY(X, y, sd), 0); PROBES.push({ kind, lab, sub, sd, ads, k: kind === 'pitot' ? 0 : 1, p: f.p.clone().addScaledVector(f.n, h || 0.12), base: f.p.clone(), n: f.n.clone() }); };
  put('pitot', 'Pitot 1', 'total pressure · captain', 2.50, 2.08, -1, 1);
  put('pitot', 'Pitot 2', 'total pressure · first officer', 2.50, 2.08, 1, 2);
  put('pitot', 'Pitot 3', 'standby', 2.92, 2.16, -1, 3);
  put('static', 'Static ports 1', 'static pressure', 1.84, 3.22, -1, 1, 0.05);
  put('static', 'Static ports 2', 'static pressure', 1.84, 3.22, 1, 2, 0.05);
  put('aoa', 'AoA 1', 'angle of attack', 3.15, 2.69, -1, 1, 0.06);
  put('aoa', 'AoA 2', 'angle of attack', 3.15, 2.69, 1, 2, 0.06);
}
const TATP = (function () { const f = E.surfFrame(2.14, E.tAtY(2.14, 2.11, -1), 0); return { p: f.p.clone().addScaledVector(f.n, 0.08), base: f.p.clone() }; })();
// Leuchtringe um die Sonden (zeigen, wo sie sitzen; rot bei Fehler)
const PRING = PROBES.map(q => { const m = new T.Mesh(new T.TorusGeometry(q.kind === 'pitot' ? 0.09 : 0.075, 0.012, 8, 28), new T.MeshBasicMaterial({ color: lin('#ff8a1d'), toneMapped: false, transparent: true, opacity: 0.9 })); m.position.copy(q.p); m.lookAt(q.p.clone().add(q.n)); ACF.add(m); return m; });
// Avionikraum unter dem Cockpit: drei ADIRUs (Luftdaten und Trägheitsreferenz in einem Gerät) und zwei Bildschirmrechner (DMC).
// Die Kennungen iru1…3 und mau1/2 bleiben, damit Datenwege und Störungen gleich rechnen wie bisher.
const AVI = new T.Group(); ACF.add(AVI);
const BOX = {};
{
  const mk = (id, X, y, z, w, h, d, c, lab, sub) => { const m = mesh(new T.BoxGeometry(d, h, w), mStd(c, { roughness: 0.45, metalness: 0.35 }), AVI); m.position.copy(P(X, y, z)); edges(m, 20); BOX[id] = { m, p: P(X, y + h / 2 + 0.05, z), lab, sub, c }; return m; };
  mk('iru1', 5.85, 2.48, -0.45, 0.24, 0.26, 0.4, '#6d3fb0', 'ADIRU 1', 'air data + laser gyros');
  mk('iru2', 5.85, 2.48, 0.45, 0.24, 0.26, 0.4, '#6d3fb0', 'ADIRU 2', 'air data + laser gyros');
  mk('iru3', 5.85, 2.9, -0.45, 0.24, 0.26, 0.4, '#8a63c4', 'ADIRU 3', 'standby');
  mk('mau1', 7.0, 2.48, -0.45, 0.24, 0.26, 0.4, '#2f5d9a', 'DMC 1', 'display computer');
  mk('mau2', 7.0, 2.48, 0.45, 0.24, 0.26, 0.4, '#2f5d9a', 'DMC 2', 'display computer');
}
// Datenwege: Sonde → Luftdatenmodul (macht aus dem Druck Zahlen) → ADIRU; ADIRU → Bildschirmrechner; Bildschirmrechner → Bildschirme
function polyline(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L, len: L[L.length - 1] }; }
function along(pl, s, out) { const L = pl.L; s = clamp(s, 0, pl.len); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return out.copy(pl.pts[i - 1]).lerp(pl.pts[i], clamp(u, 0, 1)); }
function smoothPts(pts, n) { const c = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.3); return c.getPoints(n || pts.length * 10); }
const PATHS = [];
{
  for (const q of PROBES) {
    const z = q.sd * 0.45, yb = q.ads === 3 ? 2.9 : 2.48;
    PATHS.push({ k: 'air', src: q.ads, kind: q.kind, pl: polyline(smoothPts([q.p.clone(), q.base.clone(), P(3.3, 2.6, q.sd * 0.5), P(4.6, yb + 0.25, z), BOX['iru' + q.ads].p.clone()], 50)) });
  }
  PATHS.push({ k: 'tat', src: 0, pl: polyline(smoothPts([TATP.p.clone(), TATP.base.clone(), P(3.4, 2.4, -0.4), P(4.8, 2.7, -0.45), BOX.iru1.p.clone()], 40)) });
  for (const [i, s] of [['iru1', -1], ['iru2', 1]]) PATHS.push({ k: 'irs', src: i, pl: polyline(smoothPts([BOX[i].p.clone(), P(6.42, 2.86, s * 0.45), BOX[s < 0 ? 'mau1' : 'mau2'].p.clone()], 30)) });
  for (const [m, s] of [['mau1', -1], ['mau2', 1]]) PATHS.push({ k: 'out', src: m, pl: polyline(smoothPts([BOX[m].p.clone(), P(6.6, 3.15, s * 0.62), P(4.6, 3.2, s * 0.7), P(3.2, 3.5, s * 0.6), CK.disp[s < 0 ? 'pfdL' : 'pfdR'].position.clone()], 50)) });
}
const FLOW = { n: 420, items: [] };
{
  const im = new T.InstancedMesh(new T.SphereGeometry(0.018, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), FLOW.n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; ACF.add(im);
  im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(FLOW.n * 3), 3); FLOW.im = im;
  for (let i = 0; i < FLOW.n; i++) FLOW.items.push({ p: PATHS[i % PATHS.length], s: Math.random() * 3 });
}
const _m4 = new T.Matrix4(), _v = new T.Vector3(), _c = new T.Color(), _q = new T.Quaternion(), _sc = new T.Vector3();
const FCOL = { air: lin('#ff8a1d'), tat: lin('#ff5a3c'), irs: lin('#9b6bff'), out: lin('#3ee07a'), dead: lin('#55606f') };
// show: Punkte zeigen; bad: Störung auf Seite 1 ('pitot', 'static', 'ads' oder 'none')
function placeFlow(dt, show, bad) {
  const im = FLOW.im;
  for (let i = 0; i < FLOW.n; i++) {
    const it = FLOW.items[i], pl = it.p.pl;
    it.s += dt * (it.p.k === 'out' ? 0.9 : 0.6); if (it.s > pl.len) it.s -= pl.len;
    along(pl, it.s, _v);
    const dead = bad && bad !== 'none' && it.p.k === 'air' && it.p.src === 1 && (bad === 'ads' || bad === it.p.kind);
    _c.copy(dead ? FCOL.dead : FCOL[it.p.k]);
    const s = show ? (dead && it.p.k === 'air' ? 0.6 : 1) : 0; _sc.set(s, s, s);
    _m4.compose(_v, _q, _sc); im.setMatrixAt(i, _m4); im.setColorAt(i, _c);
  }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
}
function setAvionics(on) { AVI.visible = on; FLOW.im.visible = on; PRING.forEach(r => r.visible = on); }
function probeColors(fail) {
  PRING.forEach((r, i) => { const q = PROBES[i], bad = q.ads === 1 && (fail === 'ads' || fail === q.kind); r.material.color.copy(lin(bad ? '#ff3b47' : '#ff8a1d')); });
}
setAvionics(false);
