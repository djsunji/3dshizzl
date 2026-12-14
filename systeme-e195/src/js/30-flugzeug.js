// Das Flugzeug: Dejans E195-E2 mit allen Systemen (aus e195-e2, siehe e195-systeme-auszug.js), Haut durchsichtig.
// Dazu: Punkte, die in Leitungen fliessen (Hydraulik, Treibstoff, Strom, Löschmittel), elektrische Pumpen und PTU,
// Drehscheiben an den Rädern, Bremsen mit Temperatur, Tankfüllung, Crossfeed-Ventil, Leck, Flammen, Rauch, Bodenstrom.
// E195-Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y nach oben, z nach rechts (sd = +1 rechts, −1 links).
let E;
try { E = window.makeE195Systeme(T, renderer); } catch (e) { console.error('E195', e); fail('The aircraft could not be built.'); throw e; }
const P = E.P, ACF = E.ROOT, ZE = E.ZE, YE = E.YE, XL = E.XL;
scene.add(ACF);
for (const s of E.surfs) s.piv.quaternion.identity();
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
// Die RAT gehört im Systembild zur Elektrik; hier soll sie auch im Hydraulik-Teil zu sehen sein
if (E.rat) ACF.attach(E.rat.piv);
E.G.struct.traverse(o => { if (o.isLineSegments) o.visible = false; });

/* ---------- Haut durchsichtig, Systeme je Teil ---------- */
let skinOp = 0.16;
function setSkin(op) {
  skinOp = op;
  for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; }
  for (const m of E.decalMats) m.opacity = op;
  E.lineMat.opacity = 0.9 * Math.min(1, op * 2.5);
}
setSkin(skinOp);
const SHOWN = {
  hyd: ['hyd', 'gear', 'fc'], gear: ['gear', 'hyd'], elec: ['elec', 'apu'], fuel: ['fuel', 'apu'], fire: ['fire', 'apu'],
};
const BASE_G = ['skin', 'surf', 'doorP', 'eng'];
function showSystems(mode) {
  for (const k in E.G) E.G[k].visible = BASE_G.includes(k) || SHOWN[mode].includes(k);
  // im Hydraulik-Teil nur die Stellzylinder der Flugsteuerung, ohne die Leitungen des Fly-by-Wire
  E.G.fc.traverse(o => { if (o.isMesh) o.visible = o.userData.pid === 'pcu'; });
  // Gepäckfächer, Küchen und Sitze stören nur
  E.G.cabin.visible = false; E.G.interior.visible = false; E.G.cargo.visible = mode === 'fire'; E.G.struct.visible = false;
  // die RAT nur dort, wo sie zum Thema gehört
  if (E.rat) E.rat.piv.visible = mode === 'hyd' || mode === 'elec';
  HBG.visible = mode === 'hyd';
}

/* ---------- Leitungen: Röhren der E195 nach Kennung ---------- */
// Jede Röhre aus pipe() hat ihren Pfad noch in geometry.parameters.path: darauf laufen die Punkte.
function polyline(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L, len: L[L.length - 1] }; }
function along(pl, s, out) { const L = pl.L; s = clamp(s, 0, pl.len); let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] < s) lo = m; else hi = m; } const u = (s - L[lo]) / Math.max(1e-6, L[hi] - L[lo]); return out.copy(pl.pts[lo]).lerp(pl.pts[hi], clamp(u, 0, 1)); }
const TUBES = [];
ACF.updateMatrixWorld(true);
for (const g of ['hyd', 'fuel', 'elec', 'fire', 'pneu']) E.G[g].traverse(o => {
  if (!o.isMesh || !o.geometry || o.geometry.type !== 'TubeGeometry') return;
  const path = o.geometry.parameters.path, pts = path.getSpacedPoints(Math.max(24, Math.ceil(path.getLength() * 4)));
  const w = pts.map(p => p.clone().applyMatrix4(o.matrixWorld));
  TUBES.push({ g, pid: o.userData.pid, mesh: o, pl: polyline(w), rev: polyline(w.slice().reverse()), a: w[0], b: w[w.length - 1] });
});
const tubes = (pid, f) => TUBES.filter(t => t.pid === pid && (!f || f(t)));
const sideOf = t => Math.sign((t.a.z + t.b.z) / 2 || t.a.z) || 1;

/* ---------- Punkte, die fliessen ---------- */
// Kanal: Röhren, Farbe, Anzahl; on() und speed() werden jedes Bild gefragt
const FLOW = { ch: [], items: [], im: null };
function channel(id, list, color, n, o) {
  const len = list.reduce((a, t) => a + t.pl.len, 0); if (!list.length) return null;
  const c = Object.assign({ id, list, col: new T.Color(color).convertSRGBToLinear(), n, on: 0, v: 1, back: false, size: 1 }, o || {});
  FLOW.ch.push(c);
  for (let i = 0; i < n; i++) { let r = Math.random() * len, k = 0; while (k < list.length - 1 && r > list[k].pl.len) { r -= list[k].pl.len; k++; } FLOW.items.push({ c, k, s: r }); }
  return c;
}
const CH = {};
function buildFlow() {
  const hyd = { 1: '#22b573', 2: '#2f7bf6', 3: '#f08c00' };
  for (const i of [1, 2, 3]) CH['h' + i] = channel('h' + i, tubes('hyd' + i), hyd[i], 70);
  CH.feedL = channel('feedL', tubes('feed', t => sideOf(t) < 0), '#f4c20d', 26);
  CH.feedR = channel('feedR', tubes('feed', t => sideOf(t) > 0), '#f4c20d', 26);
  CH.xfeed = channel('xfeed', tubes('xfeed'), '#ffb000', 22);
  CH.apuF = channel('apuF', tubes('apufuel'), '#f4c20d', 30);
  const el = tubes('elec');
  // Strom: Leitungen zu den IDG (nach innen), Hauptleitungen im Rumpf, Leitungen im Flügel
  CH.idgL = channel('idgL', el.filter(t => t.b.z < -4 && Math.abs(t.a.z) < 1.5), '#b67cff', 22, { back: true });
  CH.idgR = channel('idgR', el.filter(t => t.b.z > 4 && Math.abs(t.a.z) < 1.5), '#b67cff', 22, { back: true });
  CH.bus = channel('bus', el.filter(t => Math.abs(t.b.z) < 1.5 && t.pl.len > 20), '#b67cff', 70);
  CH.ess = channel('ess', el.filter(t => t.pl.len < 5), '#b67cff', 10);
  const fl = tubes('fireline');
  CH.agentL = channel('agentL', fl.filter(t => t.a.x < -13 && Math.abs(t.b.z) > 4 && sideOf(t) < 0), '#f4f8ff', 50, { size: 1.3 });
  CH.agentApu = channel('agentApu', fl.filter(t => t.pl.len < 2), '#f4f8ff', 14, { size: 1.3 });
  CH.agentCargo = channel('agentCargo', fl.filter(t => Math.abs(t.b.z) < 0.5 && t.pl.len > 3 && t.b.x < t.a.x - 3), '#f4f8ff', 60, { size: 1.3 });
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

/* ---------- Werkstoffe der Systeme: hell wenn unter Druck oder unter Strom ---------- */
const SYSM = {};
for (const [k, m] of [['h1', E.S_.h1], ['h2', E.S_.h2], ['h3', E.S_.h3], ['el', E.S_.el], ['fuelL', E.S_.fuelL], ['fi', E.S_.fi]]) SYSM[k] = { m, c: m.color.clone(), e: m.emissive.clone() };
const GREY = new T.Color('#5d6673').convertSRGBToLinear();
function live(k, u) { const s = SYSM[k]; u = clamp(u, 0, 1); s.m.color.copy(GREY).lerp(s.c, 0.25 + 0.75 * u); s.m.emissive.copy(s.e).multiplyScalar(u); s.m.emissiveIntensity = 0.12 + 0.4 * u; }

/* ---------- Hydraulikschacht: elektrische Pumpen (ACMP) und PTU ---------- */
const HB = { pumps: [], fans: [] };
// eigene Gruppe: nur im Hydraulik-Teil sichtbar
const HBG = new T.Group(); ACF.add(HBG);
{
  const motor = mStd('#3a4350', { metalness: 0.6, roughness: 0.4 }), cols = { 1: E.S_.h1, 2: E.S_.h2, 3: E.S_.h3 };
  const mk = (X, z, sys, name) => {
    const g = new T.Group(); g.position.copy(P(X, 2.12, z)); HBG.add(g);
    mesh(new T.CylinderGeometry(0.1, 0.1, 0.26, 18), motor, g, [0, 0, 0], [0, 0, Math.PI / 2]);
    mesh(new T.CylinderGeometry(0.085, 0.085, 0.16, 16), cols[sys], g, [0.2, 0, 0], [0, 0, Math.PI / 2]);
    const fan = new T.Group(); fan.position.set(-0.14, 0, 0); g.add(fan);
    for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.012, 0.16, 0.03), mStd('#e6ebf1', { roughness: 0.4 }), fan, [0, 0, 0], [k * Math.PI / 4, 0, 0]);
    const lamp = mesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshBasicMaterial({ color: 0x334455, toneMapped: false }), g, [0, 0.12, 0]);
    const o = { g, fan, lamp, sys, name }; HB.pumps.push(o); return o;
  };
  HB.acmp1 = mk(23.62, -0.62, 1, 'ACMP 1'); HB.acmp2 = mk(23.62, 0.62, 2, 'ACMP 2'); HB.acmp3a = mk(23.62, -0.2, 3, 'ACMP 3A'); HB.acmp3b = mk(23.62, 0.2, 3, 'ACMP 3B');
  for (const p of HB.pumps) p.g.position.y = 2.06;
  // PTU: Motor in System 1, Pumpe in System 2, eine Welle dazwischen
  const g = new T.Group(); g.position.copy(P(21.75, 2.18, 0)); HBG.add(g); HB.ptu = g;
  mesh(new T.CylinderGeometry(0.09, 0.09, 0.22, 18), E.S_.h1, g, [0, 0, -0.2], [Math.PI / 2, 0, 0]);
  mesh(new T.CylinderGeometry(0.09, 0.09, 0.22, 18), E.S_.h2, g, [0, 0, 0.2], [Math.PI / 2, 0, 0]);
  HB.shaft = new T.Group(); g.add(HB.shaft);
  mesh(new T.CylinderGeometry(0.025, 0.025, 0.2, 10), M.chrome, HB.shaft, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 3; k++) mesh(new T.BoxGeometry(0.11, 0.015, 0.03), mStd('#f2a516', { roughness: 0.4 }), HB.shaft, [0, 0, 0], [0, 0, k * Math.PI / 3]);
  // Pipes zum Schacht
  pipe([P(21.75, 2.18, -0.3).toArray(), P(21.95, 2.22, -0.45).toArray(), P(22.15, 2.28, -0.55).toArray()], 0.022, E.S_.h1, HBG);
  pipe([P(21.75, 2.18, 0.3).toArray(), P(21.95, 2.22, 0.45).toArray(), P(22.15, 2.28, 0.55).toArray()], 0.022, E.S_.h2, HBG);
  for (const p of [HB.acmp1, HB.acmp2]) { const z = p === HB.acmp1 ? -0.62 : 0.62; pipe([P(23.45, 2.08, z).toArray(), P(23.3, 2.2, z).toArray(), P(23.2, 2.3, z).toArray()], 0.02, p === HB.acmp1 ? E.S_.h1 : E.S_.h2, HBG); }
}
// Schaugläser auf den drei Behältern: Füllstand je System (fällt beim Leck)
HB.gauges = [];
{
  const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0, depthWrite: false });
  [[-0.6, E.S_.h1], [0.6, E.S_.h2], [0, E.S_.h3]].forEach(([z, m]) => {
    const g = new T.Group(); g.position.copy(P(22.6, 2.46, z)); HBG.add(g);
    mesh(new T.CylinderGeometry(0.045, 0.045, 0.34, 16, 1, true), glass, g, [0, 0.17, 0]);
    mesh(new T.CylinderGeometry(0.05, 0.05, 0.02, 16), M.chrome, g, [0, 0.35, 0]);
    const f = new T.Group(); g.add(f); mesh(new T.CylinderGeometry(0.036, 0.036, 0.32, 14), m, f, [0, 0.16, 0]);
    HB.gauges.push(f);
  });
}
function setLamp(l, on, col) { l.material.color.set(on ? col || '#3ee07a' : '#334455'); }
let hbSpin = 0;
function placeHydBay(dt, s) {
  // s: { acmp:[1,2,3a,3b], ptu }
  hbSpin += dt;
  [HB.acmp1, HB.acmp2, HB.acmp3a, HB.acmp3b].forEach((p, i) => { const on = s ? s.acmp[i] : false; if (on) p.fan.rotation.x += dt * 25; setLamp(p.lamp, on); });
  if (s && s.ptu) HB.shaft.rotation.z += dt * 30;
  HB.gauges.forEach((f, i) => { const q = s ? clamp(s.Q[i], 0.001, 1) : 1; f.scale.y = q; });
}

/* ---------- Triebwerke: Fans drehen ---------- */
const FANS = [];
E.G.eng.children.forEach(grp => {
  if (!grp.isGroup) return;
  const fan = new T.Group(); grp.add(fan);
  grp.children.slice().forEach(o => { if (o.isMesh && (o.geometry.type === 'BoxGeometry' || o.geometry.type === 'CircleGeometry')) fan.attach(o); });
  if (fan.children.length) FANS.push({ fan, sd: Math.sign(grp.position.z) });
});
// sp: Drehzahl je Seite (0..1); sd −1 = Triebwerk 1 (links), +1 = Triebwerk 2 (rechts)
function placeFans(dt, n1, n2) { for (const f of FANS) f.fan.rotation.x -= dt * 38 * (f.sd < 0 ? n1 : n2); }

/* ---------- Räder: Drehscheiben, Bremsen mit Temperatur ---------- */
const WHEELS = [];
{
  const mark = mStd('#f1f3f5', { roughness: 0.4 }), red = mStd('#e0364b', { roughness: 0.4 });
  const add = (grp, o, main) => {
    const sp = new T.Group(); sp.position.copy(o.position); grp.add(sp);
    const r = main ? 0.56 : 0.38, w = main ? 0.41 : 0.25;
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; for (const s of [-1, 1]) mesh(new T.BoxGeometry(r * 0.55, 0.05, 0.012), k ? mark : red, sp, [Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, s * (w / 2 + 0.006)], [0, 0, a]); }
    WHEELS.push({ sp, main, sd: Math.sign(grp.position.z) || 0 });
  };
  for (const m of E.gearM) m.grp.children.forEach(o => { if (o.isMesh && o.geometry.type === 'LatheGeometry' && o.userData.pid === 'gearM') add(m.grp, o, true); });
  if (E.gearN) E.gearN.grp.children.forEach(o => { if (o.isMesh && o.geometry.type === 'LatheGeometry') add(E.gearN.grp, o, false); });
}
const BRAKES = [];
for (const m of E.gearM) m.grp.children.forEach(o => { if (o.isMesh && o.userData.pid === 'brake') { o.material = mStd('#3a3f46', { metalness: 0.5, roughness: 0.45, emissive: '#ff4a12', emissiveIntensity: 0 }); BRAKES.push(o); } });
let wheelRot = 0;
function placeWheels(dt, wMain, wNose) { for (const w of WHEELS) w.sp.rotation.z -= dt * (w.main ? wMain / 0.56 : wNose / 0.38); }
function placeBrakes(tC, p) { const u = clamp((tC - 120) / 480, 0, 1); for (const b of BRAKES) { b.material.emissiveIntensity = u * 1.6; b.material.color.set(p > 0.05 ? '#59606a' : '#3a3f46'); } }
// Fahrwerk: n Bugfahrwerk, m Hauptfahrwerk (0 = aus, 1 = ein), Türen 0..1
function placeGear(n, m, door) {
  if (E.gearN) E.gearN.grp.rotation.z = n * 92 * DEG;
  for (const g of E.gearM) { g.grp.rotation.x = g.sd * m * 88 * DEG; g.grp.position.set(g.pv.x, g.pv.y - m * 0.3, g.pv.z - g.sd * m * 0.6); }
  for (const b of E.braces) b.visible = m < 0.45;
  for (const d of E.ngDoors) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * door * 85 * DEG);
}
// Riegel als kleine Haken mit Farbe: grün verriegelt, grau offen
const LOCKS = {};
{
  const mk = (pos) => { const m = mesh(new T.TorusGeometry(0.07, 0.022, 8, 18, Math.PI * 1.3), mStd('#8a94a3', { roughness: 0.4 }), ACF); m.position.copy(pos); m.rotation.y = Math.PI / 2; return m; };
  LOCKS.upN = mk(P(3.2, 2.62, 0)); LOCKS.upL = mk(P(19.9, 2.25, -1.25)); LOCKS.upR = mk(P(19.9, 2.25, 1.25));
}
function placeLocks(up, show) { for (const k in LOCKS) { LOCKS[k].visible = show; LOCKS[k].material.color.set(up ? '#16a34a' : '#8a94a3'); } }

/* ---------- Steuerflächen ---------- */
function placeSurf(ail, ele, rud, spd) {
  for (const s of E.surfs) {
    let a = 0;
    if (s.type === 'ail') a = s.sd * (s.sd > 0 ? -ail : ail) * 25 * DEG;
    else if (s.type === 'elev') a = s.sd * (-ele) * 25 * DEG;
    else if (s.type === 'rud') a = rud * 30 * DEG;
    else if (s.type === 'gs') a = -s.sd * spd * 55 * DEG;
    else if (s.type === 'mfs') { const roll = s.sd > 0 ? Math.max(0, ail) : Math.max(0, -ail); a = -s.sd * Math.min(55, spd * 40 + roll * 30) * DEG; }
    else continue;
    s.piv.quaternion.setFromAxisAngle(s.axis, a);
  }
}

/* ---------- Treibstoff: Füllstand in den Flügeltanks ---------- */
// Eine waagrechte Schnittebene je Tank schneidet den Tankkörper ab: wegen der V-Stellung sammelt sich der Rest innen.
const TANKS = {};
E.G.fuel.traverse(o => {
  if (!o.isMesh || (o.userData.pid !== 'tankL' && o.userData.pid !== 'tankR')) return;
  // Schnitt quer zur Spannweite: wegen der V-Stellung liegt der Rest innen, aussen wird der Tank zuerst leer
  const side = o.userData.pid === 'tankL' ? -1 : 1, plane = new T.Plane(V(0, 0, -side), 0);
  const m = o.material.clone(); m.clippingPlanes = [plane]; m.opacity = 0.78; m.side = T.DoubleSide;
  m.color.set('#ffa600'); m.opacity = 0.88; if (m.emissive) { m.emissive.set('#e08600'); m.emissiveIntensity = 0.75; } o.material = m;
  const ghost = new T.Mesh(o.geometry, new T.MeshBasicMaterial({ color: lin('#f4c20d'), transparent: true, opacity: 0.035, depthWrite: false, side: T.DoubleSide }));
  o.parent.add(ghost); ghost.position.copy(o.position); ghost.quaternion.copy(o.quaternion);
  // Umriss des ganzen Tanks: so sieht man, wie viel leer ist
  const edge = new T.LineSegments(new T.EdgesGeometry(o.geometry, 28), new T.LineBasicMaterial({ color: lin('#8f6200'), transparent: true, opacity: 0.8 }));
  ghost.add(edge);
  const bb = new T.Box3().setFromObject(o);
  // Füllhöhe zu Anteil: Punkte im Tank zählen (einmal beim Start)
  // Füllstand zu Spannweite: Querschnitt nimmt nach aussen ab, darum nach Fläche gewichtet (Sehne ~ linear kleiner)
  const z0 = Math.min(Math.abs(bb.min.z), Math.abs(bb.max.z)), z1 = Math.max(Math.abs(bb.min.z), Math.abs(bb.max.z));
  TANKS[side] = { mesh: o, plane, ghost, z0, z1 };
});
function placeTank(side, frac) {
  const t = TANKS[side]; if (!t) return;
  // Volumen bis zur Stelle u (0 innen .. 1 aussen) bei Querschnitt ~ (1 - 0.7 u)²: numerisch umkehren
  const vol = u => u - 0.7 * u * u + 0.1633 * u * u * u, tot = vol(1); let lo = 0, hi = 1;
  for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (vol(m) / tot < frac) lo = m; else hi = m; }
  const z = frac <= 0.001 ? t.z0 - 0.5 : frac >= 0.999 ? t.z1 + 0.5 : t.z0 + (t.z1 - t.z0) * lo;
  t.plane.constant = z;
}
// Pumpen in den Sammelbehältern (zwei je Seite) und Crossfeed-Ventil in der Mitte
const FP = { L: [], R: [] };
{
  for (const sd of [-1, 1]) for (const o of [-0.35, 0.35]) {
    const p = E.wm(E.W[sd], 2.4 + o, 0.5); const g = new T.Group(); g.position.copy(p); g.position.y -= 0.02; ACF.add(g);
    mesh(new T.CylinderGeometry(0.07, 0.07, 0.16, 16), mStd('#6b5a1e', { metalness: 0.5, roughness: 0.4 }), g);
    const lamp = mesh(new T.SphereGeometry(0.035, 10, 8), new T.MeshBasicMaterial({ color: 0x334455, toneMapped: false }), g, [0, 0.11, 0]);
    FP[sd < 0 ? 'L' : 'R'].push({ g, lamp });
  }
}
const XV = {};
{
  const t = tubes('xfeed')[0]; const mid = t ? along(t.pl, t.pl.len / 2, new T.Vector3()) : P(20, 2.5, 0);
  XV.g = new T.Group(); XV.g.position.copy(mid); ACF.add(XV.g);
  mesh(new T.SphereGeometry(0.09, 18, 12), mStd('#c9a227', { metalness: 0.6, roughness: 0.35 }), XV.g);
  XV.h = new T.Group(); XV.g.add(XV.h); mesh(new T.BoxGeometry(0.03, 0.03, 0.24), mStd('#1f2937', { roughness: 0.5 }), XV.h, [0, 0.11, 0]);
}
function placeFuelParts(s) {
  FP.L.forEach(p => setLamp(p.lamp, s && s.pumpsL && s.eng1 !== undefined ? s.pumpsL : false));
  FP.R.forEach(p => setLamp(p.lamp, s ? s.pumpsR : false));
  XV.h.rotation.y = s && s.xf ? Math.PI / 2 : 0;
}
// Leck: Tropfen am linken Pylon, vom Fahrtwind nach hinten gerissen
const LEAK = { n: 90, items: [] };
{
  const im = new T.InstancedMesh(new T.SphereGeometry(0.035, 6, 5), new T.MeshBasicMaterial({ color: lin('#f6d35b'), transparent: true, opacity: 0.85, toneMapped: false }), LEAK.n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; scene.add(im); LEAK.im = im;
  for (let i = 0; i < LEAK.n; i++) LEAK.items.push({ u: Math.random(), sp: V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5) });
  LEAK.p0 = P(16.6, 2.2, -ZE); LEAK.p = LEAK.p0.clone();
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
// Meldeschleifen (Loop A vorne, Loop B hinten) am Triebwerk 1 bekommen eigene Farben
const LOOPS = { A: null, B: null };
E.G.fire.traverse(o => {
  if (!o.isMesh || o.userData.pid !== 'loop' || o.geometry.type !== 'TorusGeometry') return;
  const p = o.getWorldPosition(new T.Vector3());
  if (p.z < -4) { o.material = E.S_.fi.clone(); const X = E.OX - p.x; if (X < XL + 3.2) LOOPS.A = o; else LOOPS.B = o; }
});
function placeLoops(a, b) { for (const [l, on] of [[LOOPS.A, a], [LOOPS.B, b]]) if (l) { l.material.color.set(on ? '#ff3b30' : '#c0712f'); l.material.emissive.set(on ? '#ff3b30' : '#c0712f'); l.material.emissiveIntensity = on ? 0.9 : 0.25; } }
const BOTTLES = [];
E.G.fire.traverse(o => { if (o.isMesh && (o.userData.pid === 'firebot' || o.userData.pid === 'apufire')) { o.material = E.S_.fi.clone(); BOTTLES.push({ o, pid: o.userData.pid, z: o.getWorldPosition(new T.Vector3()).z }); } });
const BOT = { A: BOTTLES.find(b => b.pid === 'firebot' && b.z < 0), B: BOTTLES.find(b => b.pid === 'firebot' && b.z > 0), APU: BOTTLES.find(b => b.pid === 'apufire') };
function placeBottles(a, b, apu) { for (const [x, used] of [[BOT.A, a], [BOT.B, b], [BOT.APU, apu]]) if (x) { x.o.material.color.set(used ? '#7d8590' : '#d9482b'); x.o.material.emissive.set(used ? '#000000' : '#d9482b'); } }
function puffs(n, color, size, blend) {
  const im = new T.InstancedMesh(new T.SphereGeometry(size, 8, 6), new T.MeshBasicMaterial({ color: lin(color), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, blending: blend || T.NormalBlending }), n);
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.frustumCulled = false; scene.add(im);
  const items = []; for (let i = 0; i < n; i++) items.push({ u: Math.random(), a: Math.random() * TAU, r: Math.random(), sp: 0.6 + Math.random() * 0.8 });
  return { im, items, n };
}
const FLAME = puffs(140, '#ff7a1a', 0.09, T.AdditiveBlending), AGENT = puffs(120, '#eef4ff', 0.1), SMOKE = puffs(160, '#6f747c', 0.12);
const fireLight = new T.PointLight(0xff6a1a, 0, 6); scene.add(fireLight);
// Ort des Feuers: Triebwerk 1 (Kern, zwischen den Schleifen) oder APU
const FIRE_AT = { eng: { c: P(XL + 3.2, YE, -ZE), r: 0.5, len: 1.2 }, apu: { c: P(39.0, 4.3, 0), r: 0.25, len: 0.8 } };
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
// Rauch im hinteren Frachtraum (zwischen Flügelkasten und hinterem Druckschott, unter dem Kabinenboden)
function placeSmoke(dt, amount) {
  SMOKE.items.forEach((p, i) => {
    p.u += dt * p.sp * 0.25; if (p.u > 1) { p.u -= 1; }
    _v.copy(P(27.2 + p.r * 5.2, 2.25 + p.u * 0.6, Math.sin(p.a) * 0.85 * (0.4 + 0.6 * p.u)));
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
  const vv = clamp(v / 130, 0, 1);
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

/* ---------- Elektronikschacht: Schränke für die Busse, leuchten mit Strom ---------- */
const RACKS = [], BATS = [];
E.G.elec.traverse(o => {
  if (!o.isMesh) return;
  if (o.userData.pid === 'ebay') { const b = new T.Box3().setFromObject(o), sz = b.getSize(new T.Vector3()); if (sz.x < 0.6) { o.material = mStd('#4a3a66', { roughness: 0.55, emissive: '#b67cff', emissiveIntensity: 0 }); RACKS.push({ o, x: b.getCenter(new T.Vector3()).x, c: b.getCenter(new T.Vector3()) }); } else { o.material = o.material.clone(); o.material.opacity = 0.1; } }
  if (o.userData.pid === 'bat') { o.material = mStd('#3d2a5c', { roughness: 0.5, emissive: '#ffb020', emissiveIntensity: 0 }); BATS.push(o); }
});
RACKS.sort((a, b) => b.x - a.x); // von vorne nach hinten
const RACK_N = ['AC BUS 1', 'AC ESS', 'DC ESS', 'AC BUS 2'], RACK_K = ['ac1', 'acEss', 'dcEss', 'ac2'];
function placeRacks(b, simT) {
  RACKS.forEach((r, i) => { const on = !!(b && b[RACK_K[i]]); r.o.material.emissiveIntensity = on ? 0.95 + 0.12 * Math.sin(simT * 3 + i) : 0; r.o.material.color.set(on ? '#a37cf2' : '#2a2630'); });
  const dis = !!(b && b.dcEss === 'bat'); BATS.forEach(o => { o.material.emissiveIntensity = dis ? 0.5 + 0.25 * Math.sin(simT * 4) : 0; });
}

/* ---------- Bodenstromgerät (GPU) mit Kabel zur Steckdose vorne rechts ---------- */
const GPU = new T.Group(); ACF.add(GPU);
{
  GPU.position.copy(P(2.6, 0.62, 4.2));
  mesh(new T.BoxGeometry(1.7, 0.9, 1.0), mStd('#e2b714', { roughness: 0.5 }), GPU);
  mesh(new T.BoxGeometry(1.72, 0.1, 1.02), mStd('#2b2f35', { roughness: 0.6 }), GPU, [0, -0.5, 0]);
  for (const x of [-0.55, 0.55]) for (const z of [-0.52, 0.52]) mesh(new T.CylinderGeometry(0.17, 0.17, 0.1, 16), M.black, GPU, [x, -0.48, z], [Math.PI / 2, 0, 0]);
  const plug = E.surfFrame(3.6, E.tAtY(3.6, 2.55, 1), 0.02).p;
  const a = GPU.worldToLocal(plug.clone()), pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; const q = V(0.3, 0.45, -0.5).lerp(a, u); q.y -= Math.sin(u * Math.PI) * 0.9 * (1 - u * 0.4); pts.push(q); }
  GPU.cable = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, 0.03, 8, false), mStd('#15181c', { roughness: 0.6 })); GPU.add(GPU.cable);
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
