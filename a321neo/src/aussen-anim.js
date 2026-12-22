/* ====================== AUSSENMODELL: Lage, Bewegung und Schnittstelle für die anderen Seiten ======================
   Rahmen wie bei der E195-Seite, damit die Seiten gleich rechnen können: Nase nach +x, y nach oben mit 0 = Radunterkante,
   rechter Flügel +z; Weltpunkt x = OX − Station (m ab der Radomspitze). Rumpfmitte 3,82 m über dem Boden. */
const OX = 21.0, CY = -GY;
const ROOT = new T.Group(); root.rotation.y = PI; root.position.set(OX, CY, 0); ROOT.add(root);
/* Triebwerke: innere Baugruppen (Verdichter, Brennkammer, Turbinen, Anbaugeräte) bleiben weg, von aussen sieht man nur Gondel, Fan und Düse */
ENG.forEach(E => E.comps.forEach(ec => { if (ec.inner && ec.g.parent) ec.g.parent.remove(ec.g); }));
if (opts.shadow !== false) root.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) { o.castShadow = true; } });
livMats(LIVS[LIVI]);
/* ausgeblendete Baugruppen (Struktur) bleiben aus; Kennung pid an den Flügel- und Leitwerksteilen wie bei der E195-Seite */
comps.forEach(c => { if (c.vis === false) c.g.visible = false; });
{ const PID = { fluegel: 'fluegel', sharklet: 'fluegel', vorfluegel: 'slat', klappen: 'flap', querruder: 'ail', spoiler: 'gs', hoehenleitwerk: 'htp', hoehenruder: 'elev', seitenleitwerk: 'vtp', seitenruder: 'rud' };
  Object.keys(PID).forEach(id => { if (byId[id]) byId[id].g.userData.pid = PID[id]; }); }
const CONF = [[0, 0, '0'], [18, 0, '1'], [18, 10, '1+F'], [22, 14, '2'], [22, 21, '3'], [27, 25, 'FULL']];
const A = { gear: 1, slat: 0, flap: 0, sb: 0, gs: 0, roll: 0, pitch: 0, yaw: 0, ths: 0, ang1: 0, door: 0 };
let GEARSEP = null;                                                    // Seiten mit getrenntem Bug- und Hauptfahrwerk setzen hier ihre eigene Stellung (kabine-anim.js)
function applyAnim() {
  ANIM.slats.forEach(p => { const k = A.slat / 27, ch = W.ch(Math.abs(p.A.z)); setPivot(p, A.slat * D2R * p.side, V(-0.05 * ch * k, -0.028 * ch * k, 0)); });
  ANIM.flaps.forEach(p => { const k = A.flap / 25; setPivot(p, -A.flap * D2R * p.side, V(0.8 * p.cf * k, -0.1 * p.cf * k, 0)); });
  ANIM.tabs.forEach(p => { const e = Math.max(0, A.flap - 10) / 15 * 10; setPivot(p, -e * D2R * p.side); });
  const droop = 5 * Math.min(1, A.flap / 10);
  ANIM.ail.forEach(p => { const down = (p.side > 0 ? A.roll : -A.roll) * 25 + droop; setPivot(p, -down * D2R * p.side); });
  ANIM.spoil.forEach(p => {
    const up = p.side < 0 ? Math.max(0, A.roll) : Math.max(0, -A.roll); let a = 0;
    if (p.n >= 2) a = Math.max(a, up * 35); if (p.n >= 2 && p.n <= 4) a = Math.max(a, A.sb * 40); a = Math.max(a, A.gs * 50);
    setPivot(p, a * D2R * p.side);
  });
  ANIM.ths.forEach(p => setPivot(p, A.ths * D2R));
  ANIM.elev.forEach(p => { const up = A.pitch > 0 ? A.pitch * 30 : A.pitch * 17; setPivot(p, up * D2R * p.side); });
  ANIM.rud.forEach(p => setPivot(p, A.yaw * 25 * D2R));
  if (GEARSEP) GEARSEP(); else poseGear(A.gear);
  ENG.forEach(E => { E.comps.forEach(ec => { if (ec.spool === 1) ec.rot.rotation.x = -A.ang1; }); E.SPIN.forEach(o => { if (o.spool === 1) o.g.rotation.x = -A.ang1; }); });
}
applyAnim();
/* pose({ gear: 0 … 1 (1 = ausgefahren), conf: 0 … 5 (auch gebrochen, wird zwischen den Stufen gemischt) oder flap/slat in Grad,
          spoiler: 0 … 1 (Bodenspoiler), speedbrake: 0 … 1, roll/pitch/yaw: −1 … 1, ths: Grad, fan: Winkel des Fans in rad }) */
function pose(o) {
  if (o.gear != null) A.gear = clamp(o.gear, 0, 1);
  if (o.conf != null) { const c = clamp(o.conf, 0, CONF.length - 1), i0 = Math.floor(c), i1 = Math.min(CONF.length - 1, i0 + 1), u = c - i0; A.slat = lerp(CONF[i0][0], CONF[i1][0], u); A.flap = lerp(CONF[i0][1], CONF[i1][1], u); }
  if (o.flap != null) A.flap = o.flap; if (o.slat != null) A.slat = o.slat;
  if (o.spoiler != null) A.gs = clamp(o.spoiler, 0, 1); if (o.speedbrake != null) A.sb = clamp(o.speedbrake, 0, 1);
  if (o.roll != null) A.roll = clamp(o.roll, -1, 1); if (o.pitch != null) A.pitch = clamp(o.pitch, -1, 1); if (o.yaw != null) A.yaw = clamp(o.yaw, -1, 1);
  if (o.ths != null) A.ths = o.ths; if (o.fan != null) { A.ang1 = o.fan; fanStop(); }
  applyAnim();
}
/* ---- Schnittstelle wie beim früheren Aussenmodell der E195-E2, damit die Seiten ihre Stellbefehle behalten können:
   surfs[i].piv.quaternion.setFromAxisAngle(surfs[i].axis, Winkel) mit den Vorzeichen der E195-Seite (Klappe sd·Grad, Vorflügel −sd·Grad,
   Spoiler −sd·Grad, Höhenruder −sd·Grad für Hinterkante hoch, Seitenruder Grad), gearN.grp.rotation.z und gearM[i].grp.rotation.x
   für das Fahrwerk (0 = ausgefahren, 92° bzw. 88° = eingefahren), FLAPS[Stufe] = [Name, Klappen in Grad, Vorflügel in Grad] ---- */
const FLAPS = [['0', 0, 0], ['1', 0, 18], ['1+F', 10, 18], ['2', 14, 22], ['3', 21, 22], ['3', 21, 22], ['FULL', 25, 27]];
const surfs = [], _ax = new T.Vector3(0, 0, 1);
const surfDef = { flap: (d, sd) => { A.flap = Math.max(0, d * sd); }, slat: (d, sd) => { A.slat = Math.max(0, -d * sd); }, gs: (d, sd) => { A.gs = clamp(-d * sd / 55, 0, 1); }, mfs: (d, sd) => { A.sb = clamp(-d * sd / 40, 0, 1); },
  elev: (d, sd) => { A.pitch = clamp(-d * sd / 25, -1, 1); }, rud: d => { A.yaw = clamp(d / 25, -1, 1); }, ail: (d, sd) => { if (sd > 0) A.roll = clamp(d / 25, -1, 1); } };
Object.keys(surfDef).forEach(type => [1, -1].forEach(sd => { if (type === 'rud' && sd < 0) return;
  const set = a => { surfDef[type](a / D2R, sd); applyAnim(); };
  surfs.push({ type, sd, axis: _ax, piv: { quaternion: { setFromAxisAngle: (ax, a) => set(a), identity: () => set(0) } } }); }));
const gearSet = g => { g = clamp(g, 0, 1); if (Math.abs(g - A.gear) > 1e-5) { A.gear = g; applyAnim(); } };
const gearN = { grp: { rotation: { get z() { return (1 - A.gear) * 92 * D2R; }, set z(v) { gearSet(1 - Math.abs(v) / (92 * D2R)); } } } };
const gearM = [1, -1].map(sd => ({ sd, pv: { x: 0, y: 0, z: 0 }, grp: { position: { set() {} }, rotation: { get x() { return sd * (1 - A.gear) * 88 * D2R; }, set x(v) { gearSet(1 - Math.abs(v) / (88 * D2R)); } } } }));
const allMats = []; root.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (allMats.indexOf(m) < 0) allMats.push(m); }); });
const G = { skin: root, glow: new T.Group() }; ROOT.add(G.glow);
/* Fans: Drehkörper je Triebwerk (Drehung um die x-Achse des Triebwerks) */
const fanSet = (E, a) => { E.comps.forEach(ec => { if (ec.spool === 1) ec.rot.rotation.x = -a; }); E.SPIN.forEach(o => { if (o.spool === 1) o.g.rotation.x = -a; }); };
/* Selbstdrehung: im Flug drehen die Fans von allein (Winkel aus der Uhr, bei jedem Bild neu). Aus mit opts.spin === false,
   in der Kabinen-Fassung (geparkt, aufgeschnitten) und sobald eine Seite die Fans selbst stellt (fans[].set oder pose({ fan })). */
ENG.forEach(E => { E.comps.forEach(ec => { if (ec.spool === 1) ec.rot.userData.fan = 1; }); E.SPIN.forEach(o => { if (o.spool === 1) o.g.userData.fan = 1; }); });   // Kopien (clone) finden ihre Fans daran
let fanSeenT = -1e9, fanA = 0, fanT = 0;
let fanAuto = !(typeof KABINE !== 'undefined' && KABINE) && opts.spin !== false;
const fanStop = () => { fanAuto = false; };
const fans = ENG.map(E => ({ left: E.side > 0, set: a => { fanStop(); fanSet(E, a); } }));
(() => {
  if (!fanAuto) return;
  let hook = null;
  ENG.forEach(E => { E.comps.forEach(ec => { if (!hook && ec.spool === 1) ec.rot.traverse(o => { if (!hook && o.isMesh) hook = o; }); }); E.SPIN.forEach(o => { if (!hook && o.spool === 1) o.g.traverse(m => { if (!hook && m.isMesh) hook = m; }); }); });
  if (!hook) return;
  const before = hook.onBeforeRender;
  const wp = new T.Vector3(), ws = new T.Vector3();
  hook.onBeforeRender = function (rr, sc, cam) {
    if (fanAuto) {
      // Schritt je Bild höchstens 0,16 rad (18 Schaufeln: Abstand 0,35 rad), sonst scheint der Fan stillzustehen oder rückwärts zu drehen
      const now = performance.now(); if (now - fanT > 4) { fanA += Math.min(0.16, Math.max(0, now - fanT) / 1000 * 9); fanT = now; }
      ENG.forEach(E => fanSet(E, E.side > 0 ? fanA : fanA * 0.97 + 1));
      // Wie gross ist der Fan im Bild? Nur wenn er gross genug zu sehen ist, braucht die Seite weitere Bilder (fanSeen)
      if (cam && cam.isPerspectiveCamera) { this.getWorldPosition(wp); this.getWorldScale(ws); const d = Math.max(1e-6, wp.distanceTo(cam.position)), px = 1.0 * ws.x / (d * Math.tan(cam.fov * Math.PI / 360)) * (rr.domElement.clientHeight || 600) / 2; fanSeenT = px > 4 ? now : fanSeenT; }
    }
    return before.apply(this, arguments);
  };
})();
/* Flügel für die Seiten, die auf dem Flügel zeichnen: Wg[sd] (sd +1 rechts, −1 links) mit pl(s) = { xle: Station der Vorderkante, c: Sehne }
   bei der Spannweitenstation s (m ab Rumpfmitte) und pt(s, f, up) = Punkt der Ober- oder Unterseite beim Sehnenanteil f, im Rahmen von ROOT */
const Wg = {}; [1, -1].forEach(sd => { Wg[sd] = { pl: s => ({ xle: W.le(s), c: W.ch(s) }), pt: (s, f, up) => { const q = foilPt(W, s, f, up ? 1 : -1); return new T.Vector3(OX - q[0], CY + q[1], sd * s); } }; });
const Hg = {}; [1, -1].forEach(sd => { Hg[sd] = { pl: s => ({ xle: HT.le(s), c: HT.ch(s) }), pt: (s, f, up) => { const q = foilPt(HT, s, f, up ? 1 : -1); return new T.Vector3(OX - q[0], CY + q[1], sd * s); } }; });
/* Für die Vereisungs-Seite: Mitte zwischen Ober- und Unterseite, Vorflügel-Netze je Seite (sd wie oben), die Cockpitscheiben mit pid
   'cockpitfenster' und die Sonden der linken und rechten Bugseite als eigene Netze (pid 'adp' Staurohre, 'tat', 'iced' Eiswarngerät).
   probes: Fusspunkte der linken Sonden und Mitte der linken Frontscheibe im Rahmen von ROOT. */
const PP = (x, y, z) => new T.Vector3(OX - x, CY + y, -z);
const wm = (SS, s, f) => SS.pt(s, f, 1).lerp(SS.pt(s, f, 0), 0.5);
const slatMeshes = { 1: [], '-1': [] };
ANIM.slats.forEach(p => p.inner.traverse(o => { if (o.isMesh) slatMeshes[p.side > 0 ? -1 : 1].push(o); }));
root.traverse(o => { if (o.isMesh && o.userData.sub === 'Cockpit windows' && o.material.side === T.FrontSide && o.material.transparent) o.userData.pid = 'cockpitfenster'; });
const Mx = { chrome: new T.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.9, roughness: 0.3 }) };
const probes = {};
{ const prbA = (q, h) => { const t = tOf(q[0], q[1], q[2]), b = fv3(q[0], t, 0), n = fnorm(q[0], t); return { b, n, e: b.clone().addScaledVector(n, h) }; };
  const pg = new T.Group(); root.add(pg);
  const put = (pid, key, q, h, geo) => { const p = prbA(q, h), me = new T.Mesh(geo(p), Mx.chrome); me.userData.pid = pid; pg.add(me); if (q[2] > 0 && !probes[key]) probes[key] = PP(p.b.x, p.b.y, p.b.z); };
  [[2.50, -1.74, 1], [2.50, -1.74, -1], [2.92, -1.66, 1]].forEach(q => put('adp', 'pitot', q, 0.085, p => merge([rod(p.b, p.e, 0.012, 8), cyl(0.012, 0.012, 0.17, 'x', p.e.x - 0.06, p.e.y, p.e.z, 10)])));
  [[2.14, -1.71, 1], [2.14, -1.71, -1]].forEach(q => put('tat', 'tat', q, 0.06, p => merge([rod(p.b, p.e, 0.013, 8), cyl(0.014, 0.014, 0.06, 'x', p.e.x - 0.012, p.e.y, p.e.z, 10)])));
  [[2.78, -1.20, 1], [2.78, -1.20, -1]].forEach(q => put('iced', 'ice', q, 0.07, p => rod(p.b, p.e, 0.016, 10)));
  { const p = prbA([3.15, -1.13, 1], 0); probes.aoa = PP(p.b.x, p.b.y, p.b.z); }
  const w0 = CWIN[0].map(q => cwPt(q, 1)), c0 = w0.reduce((a, q) => a.add(q), V(0, 0, 0)).multiplyScalar(1 / w0.length); probes.ws = PP(c0.x, c0.y, c0.z); }
/* Für die Stabilitäts-Seite: shape({ fin, tail, dih }) skaliert Seiten- und Höhenleitwerk um ihre Wurzel (1 = wie gebaut, 0 = weg)
   und ändert die V-Stellung um dih Grad gegenüber dem Bau (Flügel mit Triebwerken drehen um die Flügelwurzel). Beim ersten Aufruf
   wandern die Flügelteile je Seite in einen eigenen Halter; die Klappen- und Rudergelenke bleiben dabei erhalten. */
const SHP = { ready: false, side: { 1: new T.Group(), '-1': new T.Group() }, fin: V(38.6, 1.55, 0), htp: V(39.6, 0.98, 0), rz: 1.9 };
function shape(o) {
  if (!SHP.ready) { SHP.ready = true; root.add(SHP.side[1], SHP.side[-1]); root.updateMatrixWorld(true);
    const bx = new T.Box3(), inv = new T.Matrix4().copy(root.matrixWorld).invert();
    ['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler', 'gondel', 'triebwerk', 'anbau', 'pylone'].forEach(id => { const c = byId[id]; if (!c) return;
      c.g.children.slice().forEach(ch => { bx.setFromObject(ch); if (bx.isEmpty()) return; bx.applyMatrix4(inv); const sd = bx.min.z > 0.4 ? 1 : bx.max.z < -0.4 ? -1 : 0; if (sd) SHP.side[sd].add(ch); }); }); }
  const sc = (ids, P0, k) => ids.forEach(id => { const g = byId[id] && byId[id].g; if (!g) return; const kk = Math.max(k, 0.02); g.visible = k > 0.02; g.scale.setScalar(kk); g.position.copy(P0).multiplyScalar(1 - kk); });
  if (o.fin != null) sc(['seitenleitwerk', 'seitenruder'], SHP.fin, o.fin);
  if (o.tail != null) sc(['hoehenleitwerk', 'hoehenruder'], SHP.htp, o.tail);
  if (o.dih != null) [1, -1].forEach(sd => { const g = SHP.side[sd], piv = V(0, W.yr(SHP.rz), sd * SHP.rz), q = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), sd * o.dih * D2R);
    g.quaternion.copy(q); g.position.copy(piv).sub(piv.clone().applyQuaternion(q)); });
}
/* Punkt des Modells (Station x ab der Radomspitze, Höhe über der Rumpfmitte, z nach links) im Rahmen von ROOT */
const P = (x, y, z) => new T.Vector3(OX - x, CY + y, -z);
const API = {
  ROOT, root, OX, CY, LEN, P, pose, state: A, CONF, comps, byId, ANIM, ENG, fans,
  fanSeen: () => fanAuto && performance.now() - fanSeenT < 400, surfs, gearN, gearM, braces: [], ngDoors: [], FLAPS, G, allMats, M: Mx, st: {}, wm, slatMeshes, probes, shape,
  W: Wg, H: Hg, WY0: CY + W.yr(0), WDH: W.yr(1) - W.yr(0), XL: XE - 0.80, YE: CY + YE, ZE,
  /* Masse für die Seiten: Spannweite, Höhe, Triebwerksachse (Station der Fan-Ebene, Höhe über Boden, Abstand von der Mitte), Hauptfahrwerk, Flügel */
  DIM: { len: LEN, span: 35.80, height: 11.76, fus: 4.14, noseY: CY + NTIP, eng: { x: XE, y: CY + YE, z: ZE, r: 1.30 }, mlg: { x: 21.97, z: 3.37 }, nlg: { x: 5.07 }, wing: W, mac: { c: 4.30, xle: 19.53 }, fin: { x: SHP.fin.x, y: CY + SHP.fin.y }, htp: { x: SHP.htp.x, y: CY + SHP.htp.y }, rootZ: SHP.rz }
};
