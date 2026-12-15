// Das Flugzeug: der A321neo mit allen Systemen (aus a321neo, siehe a321neo/src/a321-auszug.js und kabine-anim.js), Haut durchsichtig.
// Dazu: Punkte, die in den Leitungen des Modells fliessen (Hydraulik, Treibstoff, Strom, Löschmittel), Lämpchen und Lüfter an den
// elektrischen Pumpen, PTU-Welle, Schaugläser, Drehscheiben an den Rädern, Bremsen mit Temperatur, Tankfüllung, Crossfeed-Ventil,
// Leck, Meldeschleifen, Flammen, Rauch, Bodenstrom.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y ab Boden nach oben, z nach rechts (sd = +1 rechts, −1 links).
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, ZE = E.ZE, YE = E.YE, XE = E.DIM.eng.x;
scene.add(ACF);
E.pose({ gear: 1, conf: 0 });
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });

/* ---------- Haut durchsichtig, Systeme je Teil ---------- */
let skinOp = 0.16;
function setSkin(op) {
  skinOp = op;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
}
setSkin(skinOp);
const SHOWN = { hyd: ['hyd', 'gear'], gear: ['gear', 'hyd'], elec: ['elec', 'apu'], fuel: ['fuel', 'apu'], fire: ['fire', 'apu'] };
const BASE_G = ['skin', 'surf', 'doorP', 'eng', 'gear'];
// der dunkle Kasten des Bugfahrwerksschachts würde Riegel und Klappen verdecken: durchsichtig
for (const o of E.sub('Fahrwerksschacht')) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.18; o.material.depthWrite = false; }
// eigene Gruppen der Seite: Hydraulikschacht, Elektrik, Feuer
const HBG = new T.Group(), ELG = new T.Group(), FIG = new T.Group(), EMG = new T.Group(); ACF.add(HBG, ELG, FIG, EMG);
function showSystems(mode) {
  for (const k in E.G) E.G[k].visible = BASE_G.includes(k) || SHOWN[mode].includes(k);
  // Kabine, Cockpit und Struktur stören nur; der Frachtraum gehört zum Feuer
  E.G.cabin.visible = false; E.G.interior.visible = false; E.G.cargo.visible = mode === 'fire'; E.G.struct.visible = false;
  // beim Fahrwerk nur das grüne System, das es bewegt
  if (mode === 'gear') { E.byId.hyd_b.g.visible = false; E.byId.hyd_y.g.visible = false; }
  // die RAT und der Notgenerator dort, wo sie zum Thema gehören
  if (E.rat) E.rat.g.visible = mode === 'hyd' || mode === 'elec';
  HBG.visible = mode === 'hyd'; ELG.visible = mode === 'elec'; FIG.visible = mode === 'fire'; EMG.visible = mode === 'hyd' || mode === 'elec';
}

// Frachtraum durchsichtig, damit Rauch, Löschmittel und Flasche im Innern zu sehen sind
{ const seen = new Map();
  E.G.cargo.each(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
    let m = seen.get(o.material); if (!m) { m = o.material.clone(); m.transparent = true; m.opacity = Math.min(m.opacity, 0.2); m.depthWrite = false; seen.set(o.material, m); }
    o.material = m; o.renderOrder = 2; }); }

/* ---------- Leitungen: Rohre des A321 nach Bauteil ---------- */
// API.tubes liefert zu jedem Rohr die Stützpunkte: daraus dieselbe Kurve wie im Modell, darauf laufen die Punkte.
function polyline(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L, len: L[L.length - 1] }; }
function along(pl, s, out) { const L = pl.L; s = clamp(s, 0, pl.len); let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < s) lo = m; else hi = m; } const u = (s - L[lo]) / Math.max(1e-6, L[hi] - L[lo]); return out.copy(pl.pts[lo]).lerp(pl.pts[hi], clamp(u, 0, 1)); }
function tubeOf(pts) {
  const cu = pts.length === 2 ? new T.LineCurve3(pts[0], pts[1]) : new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.12);
  const w = cu.getSpacedPoints(Math.max(8, Math.ceil(cu.getLength() * 4)));
  return { pl: polyline(w), rev: polyline(w.slice().reverse()), a: w[0], b: w[w.length - 1] };
}
const TUBES = {};
for (const t of E.tubes) (TUBES[t.id] = TUBES[t.id] || []).push(tubeOf(t.pts));
// Reihenfolge wie in a321neo/src/js/07-systems.js gebaut
const TB = { fuel: TUBES.kraftstoff || [], g: TUBES.hyd_g || [], b: TUBES.hyd_b || [], y: TUBES.hyd_y || [], el: TUBES.elektrik || [], fi: TUBES.brandschutz || [] };
if (TB.fuel.length < 7 || TB.el.length < 4 || TB.fi.length < 5 || TB.g.length < 10) console.warn('A321: Rohre anders als erwartet', TB.fuel.length, TB.el.length, TB.fi.length, TB.g.length);
// Speiseleitung des Notgenerators (hinten beim blauen System) in den Avionikraum: eigenes Rohr der Seite
const EMER_PTS = [P(24.5, 2.5, -0.55), P(23.2, 2.85, -1.2), P(18.0, 3.0, -1.42), P(8.0, 3.0, -1.4), P(7.1, 2.9, -0.95)];
const EMER_TUBE = tubeOf(EMER_PTS);

/* ---------- Punkte, die fliessen ---------- */
// Kanal: Rohre, Farbe, Anzahl; on und v werden jedes Bild gesetzt
const FLOW = { ch: [], items: [], im: null };
function channel(id, list, color, n, o) {
  list = list.filter(Boolean);
  const len = list.reduce((a, t) => a + t.pl.len, 0); if (!list.length) return null;
  const c = Object.assign({ id, list, col: new T.Color(color).convertSRGBToLinear(), n, on: 0, v: 1, back: false, size: 1 }, o || {});
  FLOW.ch.push(c);
  for (let i = 0; i < n; i++) { let r = Math.random() * len, k = 0; while (k < list.length - 1 && r > list[k].pl.len) { r -= list[k].pl.len; k++; } FLOW.items.push({ c, k, s: r }); }
  return c;
}
const CH = {};
const HYC = ['#22b573', '#2f7bf6', '#e0a800'];          // Grün, Blau, Gelb
function buildFlow() {
  CH.h0 = channel('h0', TB.g, HYC[0], 80); CH.h1 = channel('h1', TB.b, HYC[1], 60); CH.h2 = channel('h2', TB.y, HYC[2], 80);
  CH.feedL = channel('feedL', [TB.fuel[0]], '#f4c20d', 26); CH.feedR = channel('feedR', [TB.fuel[2]], '#f4c20d', 26);
  CH.xferL = channel('xferL', [TB.fuel[1]], '#ffb000', 8); CH.xferR = channel('xferR', [TB.fuel[3]], '#ffb000', 8);
  CH.xfeed = channel('xfeed', [TB.fuel[4]], '#ffb000', 16);
  CH.apuF = channel('apuF', [TB.fuel[5]], '#f4c20d', 30);
  // Strom: von den Generatoren der Triebwerke, von der APU und vom Bodenstromanschluss in den Avionikraum
  CH.idgL = channel('idgL', [TB.el[0]], '#b67cff', 34); CH.idgR = channel('idgR', [TB.el[1]], '#b67cff', 34);
  CH.apuG = channel('apuG', [TB.el[2]], '#b67cff', 60); CH.ext = channel('ext', [TB.el[3]], '#b67cff', 10);
  CH.emer = channel('emer', [EMER_TUBE], '#b67cff', 30);
  CH.agentL = channel('agentL', [TB.fi[0]], '#f4f8ff', 30, { size: 1.3 });
  CH.agentApu = channel('agentApu', [TB.fi[4]], '#f4f8ff', 12, { size: 1.3 });
  CH.agentCargo = channel('agentCargo', [TB.fi[3]], '#f4f8ff', 50, { size: 1.3 });
  const geo = new T.SphereGeometry(0.05, 8, 6), mat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const im = new T.InstancedMesh(geo, mat, FLOW.items.length); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false;
  im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(FLOW.items.length * 3), 3); scene.add(im); FLOW.im = im;
}
buildFlow();
const _m4 = new T.Matrix4(), _v = new T.Vector3(), _q = new T.Quaternion(), _sc = new T.Vector3(), _c = new T.Color();
function placeFlow(dt) {
  const im = FLOW.im;
  FLOW.items.forEach((p, i) => {
    const c = p.c, on = S.flow && c.on > 0.02;
    if (on) { p.s += dt * 2.6 * c.v; let L = c.list[p.k].pl.len; while (p.s > L) { p.s -= L; p.k = (p.k + 1) % c.list.length; L = c.list[p.k].pl.len; } }
    const t = c.list[p.k]; along(c.back ? t.rev : t.pl, p.s, _v);
    const sc = on ? c.size * (0.55 + 0.45 * Math.min(1, c.on)) : 0; _sc.set(sc, sc, sc);
    _m4.compose(_v, _q, _sc); im.setMatrixAt(i, _m4); im.setColorAt(i, c.col);
  });
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
}
function flowSet(id, on, v, back) { const c = CH[id]; if (!c) return; c.on = on ? (typeof on === 'number' ? on : 1) : 0; if (v !== undefined) c.v = v; if (back !== undefined) c.back = back; }
function flowOff() { for (const c of FLOW.ch) c.on = 0; }

/* ---------- Werkstoffe der Systeme: farbig wenn unter Druck oder unter Strom, sonst grau ---------- */
const SYSM = {};
for (const [k, ids] of [['h0', ['hyd_g']], ['h1', ['hyd_b']], ['h2', ['hyd_y']], ['el', ['elektrik']]]) SYSM[k] = E.matsOf(ids).map(m => ({ m, c: m.color.clone() }));
const GREY = new T.Color('#5d6673').convertSRGBToLinear();
function live(k, u) { u = clamp(u, 0, 1); for (const s of SYSM[k]) s.m.color.copy(GREY).lerp(s.c, 0.25 + 0.75 * u); }
const hydMat = i => mStd(HYC[i], { metalness: 0.5, roughness: 0.35 });

/* ---------- Hydraulikschacht: Lüfter und Lämpchen an den elektrischen Pumpen, Welle der PTU, Schaugläser ---------- */
// Behälter, Pumpen und PTU stehen schon im Modell (Behälter bei X 23,55; Elektropumpen bei X 23,9; PTU bei X 23,0).
const HB = { pumps: [], gauges: [] };
{
  const mk = (X, y, z, sys, name) => {
    const g = new T.Group(); g.position.copy(P(X, y, z)); HBG.add(g);
    const fan = new T.Group(); fan.position.set(-0.19, 0, 0); g.add(fan);
    for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.012, 0.17, 0.03), mStd('#e6ebf1', { roughness: 0.4 }), fan, [0, 0, 0], [k * Math.PI / 4, 0, 0]);
    const lamp = mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: 0x334455, toneMapped: false }), g, [0, 0.15, 0]);
    const o = { g, fan, lamp, sys, name }; HB.pumps.push(o); return o;
  };
  HB.epB = mk(23.9, 2.42, -0.85, 1, 'Blue electric pump'); HB.epY = mk(23.9, 2.42, 0.85, 2, 'Yellow electric pump');
  // PTU: Motor und Pumpe auf einer Welle, eine Seite im grünen, eine im gelben System
  const g = new T.Group(); g.position.copy(P(23.0, 2.7, -0.1)); HBG.add(g); HB.ptu = g;
  mesh(new T.CylinderGeometry(0.07, 0.07, 0.16, 16), hydMat(0), g, [0, 0, -0.17], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.07, 0.07, 0.16, 16), hydMat(2), g, [0, 0, 0.17], [Math.PI / 2, 0, 0]);
  HB.shaft = new T.Group(); g.add(HB.shaft);
  mesh(new T.CylinderGeometry(0.022, 0.022, 0.2, 10), M.chrome, HB.shaft, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 3; k++) mesh(new T.BoxGeometry(0.12, 0.015, 0.03), mStd('#f2a516', { roughness: 0.4 }), HB.shaft, [0, 0, 0], [0, 0, k * Math.PI / 3]);
  // Schaugläser vor den drei Behältern: Füllstand je System (fällt beim Leck)
  const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, depthWrite: false });
  [-0.75, -0.25, 0.75].forEach((z, i) => {
    const q = new T.Group(); q.position.copy(P(23.23, 2.56, z)); HBG.add(q);
    mesh(new T.CylinderGeometry(0.045, 0.045, 0.42, 16, 1, true), glass, q, [0, 0.21, 0]);
    mesh(new T.CylinderGeometry(0.05, 0.05, 0.02, 16), M.chrome, q, [0, 0.43, 0]);
    const f = new T.Group(); q.add(f); mesh(new T.CylinderGeometry(0.036, 0.036, 0.4, 14), hydMat(i), f, [0, 0.2, 0]);
    HB.gauges.push(f);
  });
}
// Notgenerator: vom blauen System angetrieben (hinten bei der blauen Pumpe), mit Speiseleitung in den Avionikraum
const EMGEN = {};
{
  const g = new T.Group(); g.position.copy(P(24.5, 2.5, -0.55)); EMG.add(g); EMGEN.g = g;
  mesh(new T.CylinderGeometry(0.11, 0.11, 0.3, 18), mStd('#7a5cc8', { metalness: 0.5, roughness: 0.4, emissive: '#b67cff', emissiveIntensity: 0 }), g, [0, 0, 0], [0, 0, Math.PI / 2]);
  mesh(new T.CylinderGeometry(0.075, 0.075, 0.14, 16), hydMat(1), g, [-0.22, 0, 0], [0, 0, Math.PI / 2]);
  EMGEN.body = g.children[0];
  EMGEN.line = pipe(EMER_PTS.map(p => p.toArray()), 0.02, mStd('#8f6fd6', { metalness: 0.3, roughness: 0.5 }), EMG);
}
function setLamp(l, on, col) { l.material.color.set(on ? col || '#3ee07a' : '#334455'); }
function placeHydBay(dt, s) {
  // s: Zustand aus hydRun (epB, epY, ptu, Q)
  [[HB.epB, s && s.epB], [HB.epY, s && s.epY]].forEach(([p, on]) => { if (on) p.fan.rotation.x += dt * 25; setLamp(p.lamp, !!on); });
  if (s && s.ptu) HB.shaft.rotation.z += dt * 30 * s.ptu;
  HB.gauges.forEach((f, i) => { f.scale.y = s ? clamp(s.Q[i], 0.001, 1) : 1; });
}
function placeEmerGen(on, simT) { EMGEN.body.material.emissiveIntensity = on ? 0.8 + 0.15 * Math.sin(simT * 5) : 0; }

/* ---------- Triebwerke: Fans drehen ---------- */
const FANA = [0, 0];
// Drehzahl je Seite (0..1): n1 Triebwerk 1 (links), n2 Triebwerk 2 (rechts)
function placeFans(dt, n1, n2) { FANA[0] += dt * 38 * n1; FANA[1] += dt * 38 * n2; for (const f of E.fans) f.set(FANA[f.left ? 0 : 1]); }

/* ---------- Räder: Drehscheiben, Bremsen mit Temperatur ---------- */
// E.wheels: Gelenkknoten des Beins, Radmitte und Bremse in Modellkoordinaten (dort zeigt x nach hinten: vorwärts rollen = +z-Drehung)
const WHEELS = [], BRAKES = [];
{
  const mark = mStd('#f1f3f5', { roughness: 0.4 }), red = mStd('#e0364b', { roughness: 0.4 });
  for (const w of E.wheels) {
    const sp = new T.Group(); sp.position.copy(w.pos); w.parent.add(sp);
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; for (const s of [-1, 1]) mesh(new T.BoxGeometry(w.r * 0.5, 0.05, 0.012), k ? mark : red, sp, [Math.cos(a) * w.r * 0.55, Math.sin(a) * w.r * 0.55, s * (w.w / 2 + 0.004)], [0, 0, a]); }
    WHEELS.push({ sp, main: w.main, sd: w.sd, r: w.r });
    if (w.brake) { const b = mesh(new T.CylinderGeometry(0.262, 0.262, 0.21, 24), mStd('#3a3f46', { metalness: 0.5, roughness: 0.45, emissive: '#ff4a12', emissiveIntensity: 0 }), w.parent, [w.brake.x, w.brake.y, w.brake.z], [Math.PI / 2, 0, 0]); BRAKES.push(b); }
  }
}
const R_MAIN = 0.635, R_NOSE = 0.381;
function placeWheels(dt, wMain, wNose) { for (const w of WHEELS) w.sp.rotation.z += dt * (w.main ? wMain / R_MAIN : wNose / R_NOSE); }
function placeBrakes(tC, p) { const u = clamp((tC - 120) / 480, 0, 1); for (const b of BRAKES) { b.material.emissiveIntensity = u * 1.6; b.material.color.set(p > 0.05 ? '#59606a' : '#3a3f46'); } }
// Fahrwerk: n Bugfahrwerk, m Hauptfahrwerk (0 = aus, 1 = ein), Klappen 0..1
function placeGear(n, m, door) { E.gearSep(n, m, door); }
// Riegel als kleine Haken mit Farbe: grün verriegelt, grau offen
const LOCKS = {};
{
  const mk = (pos) => { const m = mesh(new T.TorusGeometry(0.07, 0.022, 8, 18, Math.PI * 1.3), mStd('#8a94a3', { roughness: 0.4 }), ACF); m.position.copy(pos); m.rotation.y = Math.PI / 2; return m; };
  LOCKS.upN = mk(P(3.75, 2.78, 0)); LOCKS.upL = mk(P(21.97, 2.72, -0.75)); LOCKS.upR = mk(P(21.97, 2.72, 0.75));
}
function placeLocks(up, show) { for (const k in LOCKS) { LOCKS[k].visible = show; LOCKS[k].material.color.set(up ? '#16a34a' : '#8a94a3'); } }

/* ---------- Steuerflächen ---------- */
function placeSurf(ail, ele, rud, spd) { E.pose({ roll: ail, pitch: ele, yaw: rud, spoiler: spd }); }

/* ---------- Treibstoff: Füllstand in den Flügeltanks und im Mitteltank ---------- */
// Flügeltanks: Schnitt quer zur Spannweite je Seite (wegen der V-Stellung sammelt sich der Rest innen, aussen wird der Tank
// zuerst leer). Mitteltank: waagrechter Schnitt. Beide Flügeltanks sind im Modell ein Netz: je Seite ein eigener Werkstoff.
const TANKS = {};
{
  const wing = E.sub('Flügeltank, Kraftstoff')[0], ctr = E.sub('Mitteltank, Kraftstoff')[0];
  const fuelMat = planes => { const m = wing.material.clone(); m.clippingPlanes = planes; m.side = T.DoubleSide; m.color.set('#ffa600'); m.opacity = 0.88; if (m.emissive) { m.emissive.set('#e08600'); m.emissiveIntensity = 0.75; } return m; };
  const outline = o => { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 28), new T.LineBasicMaterial({ color: lin('#8f6200'), transparent: true, opacity: 0.8 })); o.parent.add(e); e.position.copy(o.position); e.quaternion.copy(o.quaternion); return e; };
  if (wing) {
    const bb = new T.Box3().setFromObject(wing), z0 = Math.min(Math.abs(bb.min.z), Math.abs(bb.max.z), 2.0), z1 = Math.max(Math.abs(bb.min.z), Math.abs(bb.max.z));
    const other = new T.Mesh(wing.geometry, wing.material); wing.parent.add(other);
    for (const [side, o] of [[-1, wing], [1, other]]) {
      const plane = new T.Plane(V(0, 0, -side), 0); o.material = fuelMat([new T.Plane(V(0, 0, side), 0), plane]);
      TANKS[side] = { mesh: o, plane, z0: 2.0, z1 };
    }
    outline(wing);
  }
  if (ctr) {
    const bb = new T.Box3().setFromObject(ctr), plane = new T.Plane(V(0, -1, 0), bb.max.y);
    ctr.material = fuelMat([plane]); TANKS.c = { mesh: ctr, plane, y0: bb.min.y, y1: bb.max.y }; outline(ctr);
  }
}
function placeTank(side, frac) {
  const t = TANKS[side]; if (!t) return;
  if (side === 'c') { t.plane.constant = frac <= 0.001 ? t.y0 - 0.2 : t.y0 + (t.y1 - t.y0) * clamp(frac, 0, 1) + (frac >= 0.999 ? 0.2 : 0); return; }
  // Volumen bis zur Stelle u (0 innen .. 1 aussen) bei Querschnitt ~ (1 - 0.7 u)²: numerisch umkehren
  const vol = u => u - 0.7 * u * u + 0.1633 * u * u * u, tot = vol(1); let lo = 0, hi = 1;
  for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (vol(m) / tot < frac) lo = m; else hi = m; }
  t.plane.constant = frac <= 0.001 ? t.z0 - 0.5 : frac >= 0.999 ? t.z1 + 0.5 : t.z0 + (t.z1 - t.z0) * lo;
}
// Lämpchen über den Pumpen in den Flügeltanks (zwei je Seite) und Crossfeed-Ventil in der Mitte
const FP = { L: [], R: [] };
{
  for (const sd of [-1, 1]) for (const o of [0, 0.3]) {
    const g = new T.Group(); g.position.copy(E.wm(E.W[sd], 2.6, 0.2)); g.position.x -= o; g.position.y += 0.02; ACF.add(g);
    const lamp = mesh(new T.SphereGeometry(0.045, 10, 8), new T.MeshBasicMaterial({ color: 0x334455, toneMapped: false }), g);
    FP[sd < 0 ? 'L' : 'R'].push({ g, lamp });
  }
}
const XV = {};
{
  XV.g = new T.Group(); XV.g.position.copy(P(17.95, 2.27, 0)); ACF.add(XV.g);
  mesh(new T.SphereGeometry(0.14, 18, 12), mStd('#c9a227', { metalness: 0.6, roughness: 0.35 }), XV.g);
  XV.h = new T.Group(); XV.g.add(XV.h); mesh(new T.BoxGeometry(0.035, 0.035, 0.3), mStd('#1f2937', { roughness: 0.5 }), XV.h, [0, 0.16, 0]);
}
function placeFuelParts(s) {
  const fuel = S.mode === 'fuel';
  FP.L.forEach(p => { p.g.visible = fuel; setLamp(p.lamp, s ? s.pumpsL : false); });
  FP.R.forEach(p => { p.g.visible = fuel; setLamp(p.lamp, s ? s.pumpsR : false); });
  XV.g.visible = fuel; XV.h.rotation.y = s && s.xf ? 0 : Math.PI / 2;
}
// Leck: Tropfen am linken Pylon, vom Fahrtwind nach hinten gerissen
const LEAK = { n: 90, items: [] };
{
  const im = new T.InstancedMesh(new T.SphereGeometry(0.035, 6, 5), new T.MeshBasicMaterial({ color: lin('#f6d35b'), transparent: true, opacity: 0.85, toneMapped: false }), LEAK.n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; scene.add(im); LEAK.im = im;
  for (let i = 0; i < LEAK.n; i++) LEAK.items.push({ u: Math.random(), sp: V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5) });
  LEAK.p0 = P(XE + 1.9, YE + 1.05, -ZE - 0.3); LEAK.p = LEAK.p0.clone();
}
// pos: Ort des Lecks (Standard: linker Pylon), col: Farbe (Treibstoff gelb, Hydraulik violett)
function placeLeak(dt, on, pos, col) {
  if (pos) LEAK.p.copy(pos); else LEAK.p.copy(LEAK.p0);
  LEAK.im.material.color.set(col || '#f6d35b');
  LEAK.items.forEach((p, i) => {
    if (on) { p.u += dt * 0.7; if (p.u > 1) p.u -= 1; }
    const u = p.u; _v.copy(LEAK.p).add(V(-u * u * 9, -u * 1.2, 0)).addScaledVector(p.sp, u * 0.6);
    const s = on ? 1 - u * 0.5 : 0; _sc.set(s, s, s); _m4.compose(_v, _q, _sc); LEAK.im.setMatrixAt(i, _m4);
  });
  LEAK.im.instanceMatrix.needsUpdate = true;
}

/* ---------- Feuer: Flammen, Löschmittel, Rauch ---------- */
// Meldeschleifen um Triebwerk 1 (Loop A vorne, Loop B hinten) und eigene Kugeln über den Löschflaschen des Modells
// (zwei im Pylon je Triebwerk, eine für die APU im Heck, eine für die Frachträume), damit sie einzeln die Farbe wechseln.
const LOOPS = {};
{
  const mk = (X, r) => { const m = mesh(new T.TorusGeometry(r, 0.018, 8, 48), mStd('#c0712f', { roughness: 0.4, emissive: '#c0712f', emissiveIntensity: 0.25 }), FIG); m.position.copy(P(X, YE, -ZE)); m.rotation.y = Math.PI / 2; return m; };
  LOOPS.A = mk(XE + 1.45, 0.62); LOOPS.B = mk(XE + 2.45, 0.5);
}
function placeLoops(a, b) { for (const [l, on] of [[LOOPS.A, a], [LOOPS.B, b]]) { l.material.color.set(on ? '#ff3b30' : '#c0712f'); l.material.emissive.set(on ? '#ff3b30' : '#c0712f'); l.material.emissiveIntensity = on ? 0.9 : 0.25; } }
const BOT = {};
{
  const mk = (pos, r) => { const m = mesh(new T.SphereGeometry(r, 18, 12), mStd('#d9482b', { metalness: 0.4, roughness: 0.35, emissive: '#d9482b', emissiveIntensity: 0.2 }), FIG); m.position.copy(pos); return { o: m }; };
  BOT.A = mk(P(XE + 2.7, YE + 0.86, -ZE), 0.15); BOT.B = mk(P(XE + 3.2, YE + 0.86, -ZE), 0.15);
  BOT.APU = mk(P(40.3, 4.02, -0.55), 0.14); BOT.C = mk(P(22.7, 3.0, 0.9), 0.18);
}
function placeBottles(a, b, apu, cargo) { for (const [x, used] of [[BOT.A, a], [BOT.B, b], [BOT.APU, apu], [BOT.C, cargo]]) { x.o.material.color.set(used ? '#7d8590' : '#d9482b'); x.o.material.emissive.set(used ? '#000000' : '#d9482b'); } }
function puffs(n, color, size, blend) {
  const im = new T.InstancedMesh(new T.SphereGeometry(size, 8, 6), new T.MeshBasicMaterial({ color: lin(color), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, blending: blend || T.NormalBlending }), n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; scene.add(im);
  const items = []; for (let i = 0; i < n; i++) items.push({ u: Math.random(), a: Math.random() * TAU, r: Math.random(), sp: 0.6 + Math.random() * 0.8 });
  return { im, items, n };
}
const FLAME = puffs(140, '#ff7a1a', 0.09, T.AdditiveBlending), AGENT = puffs(120, '#eef4ff', 0.1), SMOKE = puffs(160, '#6f747c', 0.12);
const fireLight = new T.PointLight(0xff6a1a, 0, 6); scene.add(fireLight);
// Ort des Feuers: Triebwerk 1 (Kern, zwischen den Schleifen) oder APU
const FIRE_AT = { eng: { c: P(XE + 1.95, YE, -ZE), r: 0.5, len: 1.2 }, apu: { c: P(41.9, 4.54, 0), r: 0.25, len: 0.8 } };
function placeFire(dt, where, f, agent, simT) {
  const F = FIRE_AT[where] || FIRE_AT.eng;
  FLAME.items.forEach((p, i) => {
    p.u += dt * p.sp * 1.4; if (p.u > 1) { p.u -= 1; p.a = Math.random() * TAU; p.r = Math.random(); }
    const on = f > 0.02 && p.r < f * 1.05, rr = F.r * (0.55 + 0.45 * p.r);
    _v.copy(F.c).add(V((p.u - 0.5) * F.len - p.u * 0.5, Math.sin(p.a) * rr + p.u * 0.25, Math.cos(p.a) * rr));
    const s = on ? (1 - p.u) * (0.6 + f) : 0; _sc.set(s, s * 1.4, s); _m4.compose(_v, _q, _sc); FLAME.im.setMatrixAt(i, _m4);
  });
  FLAME.im.instanceMatrix.needsUpdate = true;
  fireLight.position.copy(F.c); fireLight.intensity = f * (2.2 + 0.6 * Math.sin(simT * 17) + 0.4 * Math.sin(simT * 7.3));
  AGENT.items.forEach((p, i) => {
    p.u += dt * p.sp * 0.5; if (p.u > 1) p.u -= 1;
    const rr = F.r * (0.3 + 0.9 * p.r) * (0.5 + p.u);
    _v.copy(F.c).add(V((p.u - 0.5) * F.len * 1.6, Math.sin(p.a + p.u * 2) * rr, Math.cos(p.a + p.u * 2) * rr));
    const s = agent > 0.03 && p.r < agent * 1.3 ? 0.7 + p.u : 0; _sc.set(s, s, s); _m4.compose(_v, _q, _sc); AGENT.im.setMatrixAt(i, _m4);
  });
  AGENT.im.instanceMatrix.needsUpdate = true;
}
// Rauch im hinteren Frachtraum (X 24,6 bis 32, Frachtboden 2,02 m über Grund)
function placeSmoke(dt, amount) {
  SMOKE.items.forEach((p, i) => {
    p.u += dt * p.sp * 0.25; if (p.u > 1) { p.u -= 1; }
    _v.copy(P(25.4 + p.r * 6.0, 2.2 + p.u * 0.75, Math.sin(p.a) * 1.0 * (0.4 + 0.6 * p.u)));
    const s = amount > 0.02 && p.r * 0.9 < amount ? 0.6 + p.u * 1.2 : 0; _sc.set(s, s, s); _m4.compose(_v, _q, _sc); SMOKE.im.setMatrixAt(i, _m4);
  });
  SMOKE.im.instanceMatrix.needsUpdate = true;
}

// Landung: Sprühwasser hinter den Rädern (nasse Piste) und Reifenrauch (Aufsetzen, blockiertes Rad)
const SPRAY = puffs(420, '#f4f8fc', 0.15), TSMOKE = puffs(140, '#d9dce1', 0.15);
SPRAY.im.material.opacity = 0.5; TSMOKE.im.material.opacity = 0.38;
const _em = WHEELS.map(() => new T.Vector3());
function placeSpray(dt, v, wet, smoke) {
  WHEELS.forEach((w, i) => w.sp.getWorldPosition(_em[i]));
  const vv = clamp(v / 140, 0, 1);
  SPRAY.items.forEach((p, i) => {
    const k = i % WHEELS.length, e = _em[k], nose = !WHEELS[k].main;
    p.u += dt * (1.1 + vv * 2.2) * p.sp; if (p.u > 1) { p.u -= 1; p.r = Math.random(); p.a = Math.random() * TAU; }
    const u = p.u, L = 3 + vv * 12, side = Math.sign(e.z - (nose ? 0 : 0)) || 1, up = (0.5 + wet * 1.6) * Math.sin(Math.min(u * 1.8, 1) * Math.PI / 2) * (1 - u * 0.45);
    _v.set(e.x - u * L, 0.18 + up * (0.6 + 0.6 * vv), e.z + side * u * (0.7 + p.r * 1.8) + Math.sin(p.a) * 0.15);
    const on = wet > 0.05 && v > 4 && p.r < (nose ? 0.6 : 1) * (0.5 + 0.5 * wet);
    const sc = on ? (0.5 + u * 2.4) * (0.55 + vv * 0.8) * (0.7 + 0.5 * wet) : 0; _sc.set(sc, sc * 0.8, sc); _m4.compose(_v, _q, _sc); SPRAY.im.setMatrixAt(i, _m4);
  });
  SPRAY.im.instanceMatrix.needsUpdate = true;
  TSMOKE.items.forEach((p, i) => {
    const mains = WHEELS.map((w, j) => j).filter(j => WHEELS[j].main), e = _em[mains[i % mains.length]];
    p.u += dt * 0.9 * p.sp; if (p.u > 1) { p.u -= 1; p.r = Math.random(); }
    const u = p.u;
    _v.set(e.x - u * (2 + vv * 6), 0.25 + u * 1.1, e.z + Math.sin(p.a + u * 3) * (0.2 + u * 0.6));
    const sc = smoke > 0.02 && p.r < smoke ? 0.5 + u * 2.2 : 0; _sc.set(sc, sc, sc); _m4.compose(_v, _q, _sc); TSMOKE.im.setMatrixAt(i, _m4);
  });
  TSMOKE.im.instanceMatrix.needsUpdate = true;
}

/* ---------- Avionikraum: Schränke für die Busse und die Batterien, leuchten mit Strom ---------- */
// Eigene Kästen über den Geräteschränken des Modells (X 5,95 und 6,6, je links und rechts) und über den beiden Batterien.
const RACKS = [], BATS = [];
const RACK_N = ['AC BUS 1', 'AC ESS', 'DC ESS', 'AC BUS 2'], RACK_K = ['ac1', 'acEss', 'dcEss', 'ac2'];
[[5.95, -0.75], [6.6, -0.75], [6.6, 0.75], [5.95, 0.75]].forEach(([X, z]) => { const c = P(X, 2.52, z), o = mesh(new T.BoxGeometry(0.57, 0.97, 0.52), mStd('#4a3a66', { roughness: 0.55, emissive: '#b67cff', emissiveIntensity: 0 }), ELG); o.position.copy(c); RACKS.push({ o, c }); });
for (const z of [-0.16, 0.16]) { const o = mesh(new T.BoxGeometry(0.32, 0.26, 0.26), mStd('#3d2a5c', { roughness: 0.5, emissive: '#ffb020', emissiveIntensity: 0 }), ELG); o.position.copy(P(6.0, 2.0, z)); BATS.push(o); }
function placeRacks(b, simT) {
  RACKS.forEach((r, i) => { const on = !!(b && b[RACK_K[i]]); r.o.material.emissiveIntensity = on ? 0.95 + 0.12 * Math.sin(simT * 3 + i) : 0; r.o.material.color.set(on ? '#a37cf2' : '#2a2630'); });
  const dis = !!(b && b.dcEss === 'bat'); BATS.forEach(o => { o.material.emissiveIntensity = dis ? 0.5 + 0.25 * Math.sin(simT * 4) : 0; });
}

/* ---------- Bodenstromgerät (GPU) mit Kabel zum Anschluss unter dem Bug, vor dem Bugfahrwerk ---------- */
const GPU = new T.Group(); ACF.add(GPU);
{
  GPU.position.copy(P(1.6, 0.62, 4.4));
  mesh(new T.BoxGeometry(1.7, 0.9, 1.0), mStd('#e2b714', { roughness: 0.5 }), GPU);
  mesh(new T.BoxGeometry(1.72, 0.1, 1.02), mStd('#2b2f35', { roughness: 0.6 }), GPU, [0, -0.5, 0]);
  for (const x of [-0.55, 0.55]) for (const z of [-0.52, 0.52]) mesh(new T.CylinderGeometry(0.17, 0.17, 0.1, 16), M.black, GPU, [x, -0.48, z], [Math.PI / 2, 0, 0]);
  const plug = P(2.65, E.fBot(2.65) - 0.02, 0.12);
  const a = GPU.worldToLocal(plug.clone()), pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; const q = V(0.3, 0.45, -0.5).lerp(a, u); q.y -= Math.sin(u * Math.PI) * 0.9 * (1 - u * 0.4); pts.push(q); }
  GPU.cable = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.03, 8, false), mStd('#15181c', { roughness: 0.6 })); GPU.add(GPU.cable);
  GPU.plug = plug;
}

/* ---------- Himmel und Wolken, Boden und Piste ---------- */
const SKY = (function () {
  const g = new T.SphereGeometry(1400, 32, 16), col = new Float32Array(g.attributes.position.count * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, depthWrite: false, toneMapped: false })); m.renderOrder = -10; scene.add(m);
  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; const cg = cvs.getContext('2d');
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 1400; i++) { const x = rnd() * 512, y = rnd() * 512, r = 6 + rnd() * 30, gr = cg.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.33)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.beginPath(); cg.arc(x, y, r, 0, TAU); cg.fill(); }
  const tex = new T.CanvasTexture(cvs); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 14); tex.encoding = T.sRGBEncoding;
  const clouds = new T.Mesh(new T.CircleGeometry(1300, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, depthWrite: false })); clouds.rotation.x = -Math.PI / 2; clouds.position.y = -260; clouds.renderOrder = -9; scene.add(clouds);
  const base = new T.Mesh(new T.CircleGeometry(1300, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.y = -262; base.renderOrder = -9.5; scene.add(base);
  return { m: g, mesh: m, clouds, base, col, h: -1, tex };
})();
function placeSky(hft, show, ground) {
  SKY.mesh.visible = show; SKY.clouds.visible = SKY.base.visible = show && !ground;
  const k = Math.round(clamp(hft, 0, 45000) / 500) + (isDark() ? 1000 : 0); if (k === SKY.h) return; SKY.h = k;
  const u = clamp(hft / 40000, 0, 1), dark = isDark();
  const top = new T.Color(dark ? '#02040a' : '#1f5ebd').lerp(new T.Color(dark ? '#000003' : '#0b2a6e'), u), hor = new T.Color(dark ? '#16223a' : '#cde0f1').lerp(new T.Color(dark ? '#0d1730' : '#8fb4e3'), u);
  const p = SKY.m.attributes.position;
  for (let i = 0; i < p.count; i++) { const h = clamp(p.getY(i) / 1400, -1, 1), w = Math.pow(Math.max(0, h), 0.55); const c = hor.clone().lerp(top, w); if (h < 0) c.copy(hor).multiplyScalar(0.92); SKY.col.set([c.r, c.g, c.b].map(x => Math.pow(x, 2.2)), i * 3); }
  p.needsUpdate = true; SKY.m.attributes.color.needsUpdate = true;
  SKY.clouds.material.opacity = dark ? 0.22 : 0.7; SKY.base.material.color.set(dark ? '#141d2e' : '#b9cde4'); SKY.base.material.opacity = dark ? 0.85 : 0.55;
}
// Boden: Gras, darauf Piste 27 (Asphalt mit Mittellinie, Randlinien, Aufsetzzone) oder ein Vorfeld
const GROUND = (function () {
  const g = new T.Group(); scene.add(g);
  const grass = mesh(new T.CircleGeometry(900, 64), mStd('#6f8f55', { roughness: 0.95, metalness: 0 }), g, [0, 0.12, 0], [-Math.PI / 2, 0, 0]);
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#4b4f55'; x.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.06})`; x.fillRect(Math.random() * 256, Math.random() * 1024, 2, 2); }
  x.fillStyle = '#f2f2ee'; x.fillRect(8, 0, 6, 1024); x.fillRect(242, 0, 6, 1024);
  for (let y = 0; y < 1024; y += 128) x.fillRect(124, y + 10, 8, 70);
  x.fillStyle = 'rgba(20,20,20,.25)'; for (let i = 0; i < 9; i++) x.fillRect(60 + Math.random() * 130, Math.random() * 1024, 4 + Math.random() * 6, 90 + Math.random() * 200);
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1, 30); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
  const rwy = mesh(new T.PlaneGeometry(45, 1800), new T.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0 }), g, [0, 0.135, 0], [-Math.PI / 2, 0, Math.PI / 2]);
  const wet = mesh(new T.PlaneGeometry(45, 1800), new T.MeshPhysicalMaterial({ color: lin('#9fb6c8'), roughness: 0.05, metalness: 0, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false }), g, [0, 0.14, 0], [-Math.PI / 2, 0, Math.PI / 2]);
  const apron = mesh(new T.PlaneGeometry(120, 120), mStd('#8d9196', { roughness: 0.9, metalness: 0 }), g, [0, 0.135, 0], [-Math.PI / 2, 0, 0]);
  return { g, grass, rwy, tex, wet, apron };
})();
// Boden zeigen: kind 'rwy' (Piste, x = gerollte Strecke in m, wet 0..1) oder 'apron'
function placeGround(kind, x, wet) {
  GROUND.g.visible = !!kind; if (!kind) return;
  GROUND.rwy.visible = kind === 'rwy'; GROUND.apron.visible = kind === 'apron'; GROUND.wet.visible = kind === 'rwy' && wet > 0;
  GROUND.wet.material.opacity = 0.25 + 0.35 * wet;
  GROUND.tex.offset.y = (x || 0) / 60;
}
