// Die E195-E2 (Dejans Modell aus e195-e2/index.html): im Schwerpunkt gelagert (AC_G dreht um den Schwerpunkt), Leitwerke und
// V-Stellung verstellbar, Marken für Schwerpunkt und Neutralpunkt, Flügelspitzen für die Spuren.
const AC_G = group(scene);            // Lage im Raum: Ursprung im Schwerpunkt, Drehung = Lagewinkel
const ACF = group(AC_G);              // Halter des Modells: so verschoben, dass der Schwerpunkt im Ursprung liegt
let E195 = null;
try {
  E195 = window.makeE195(T, renderer);
  E195.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  ACF.add(E195.ROOT);
} catch (e) { console.error('E195', e); fail('The aircraft model could not be built. Please reload the page.'); }
// Fahrwerk eingefahren, Klappen null (wie im Reiseflug)
if (E195) {
  for (const s of E195.surfs) s.piv.quaternion.identity();
  if (E195.gearN) E195.gearN.grp.rotation.z = 92 * DEG;
  for (const m of E195.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of E195.braces) b.visible = false;
}
const OX = E195 ? E195.OX : 20.75;
const stn = X => OX - X;              // Station (m ab Nase) → x im Modell
// Mittlere aerodynamische Flügeltiefe: Stelle der Spannweite, wo die Tiefe der MAC gleich ist, und ihre Vorderkante
const MACS = (() => { if (!E195) return { s: 7, xle: 17.3 }; let s = 0; for (; s < 17; s += 0.01) if (E195.W[1].pl(s).c <= AC.c) break; return { s, xle: E195.W[1].pl(s).xle }; })();
const xOfMac = pct => stn(MACS.xle + pct / 100 * AC.c);   // % MAC → x im Modell
const Y_AX = 3.5;                     // Höhe der Rumpfachse im Modell (Rumpf 1.85 bis 5.20 m; Schwerpunkt etwa dort)
const SPAN2 = 17.56;                  // halbe Spannweite
// Flügelspitze und andere Punkte im Halter (Schwerpunkt = Ursprung)
const cgX = () => xOfMac(S.cg);
function placeCg() { ACF.position.set(-cgX(), -Y_AX, 0); }

/* ---------- Leitwerke und V-Stellung verstellen ---------- */
// Teile sammeln: Seitenleitwerk ('vtp', Seitenruder), Höhenleitwerk ('htp', Höhenruder, Logolicht), Flügel mit allem daran (|z| > 2.6)
const PARTS = { fin: [], tail: [], wing: [] };
if (E195) {
  const box = new T.Box3(), ctr = V(0, 0, 0);
  E195.ROOT.updateMatrixWorld(true);
  const keep = (list, o, extra) => list.push(Object.assign({ o, p0: o.position.clone(), q0: o.quaternion.clone(), s0: o.scale.clone() }, extra || {}));
  for (const s of E195.surfs) { if (s.type === 'rud') keep(PARTS.fin, s.piv); else if (s.type === 'elev') keep(PARTS.tail, s.piv); }
  E195.ROOT.traverse(o => {
    if (!o.isMesh || !o.parent) return;
    const pid = o.userData.pid;
    if (E195.surfs.some(s => s.piv === o.parent)) return;           // Ruder: schon über ihr Gelenk erfasst
    if (pid === 'vtp' || pid === 'vor') { keep(PARTS.fin, o); return; }
    if (pid === 'htp' || pid === 'logo') { keep(PARTS.tail, o); return; }
  });
  // Flügel: alles, was seitlich weit draussen und nicht hinten am Leitwerk sitzt (Haut, Klappen, Triebwerke, Lichter)
  const wingObjs = new Set();
  for (const s of E195.surfs) if (!['rud', 'elev'].includes(s.type)) { box.setFromObject(s.piv); box.getCenter(ctr); if (Math.abs(ctr.z) > 2.6) wingObjs.add(s.piv); }
  for (const id of ['skin', 'eng', 'lights', 'nav']) for (const o of E195.G[id].children) {
    if (wingObjs.has(o) || !o.isObject3D) continue;
    box.setFromObject(o); if (box.isEmpty()) continue; box.getCenter(ctr);
    if (Math.abs(ctr.z) > 2.6 && ctr.x > stn(30) && box.max.y < 6) wingObjs.add(o);
  }
  for (const o of wingObjs) { box.setFromObject(o); box.getCenter(ctr); keep(PARTS.wing, o, { sd: Math.sign(ctr.z) }); }
}
const FIN_P = V(stn(34.85), E195 ? E195.VY0 : 4.8, 0), TAIL_P = V(stn(36.74), E195 ? E195.HY0 : 4.19, 0);
const DIH0 = E195 ? Math.atan(E195.WDH) / DEG : 5.75, ROOTZ = 1.55;
const _q = new T.Quaternion(), _ax = V(1, 0, 0), _p = V(0, 0, 0);
function scaleAbout(list, P, k) {
  for (const it of list) { it.o.visible = k > 0.02; it.o.scale.copy(it.s0).multiplyScalar(Math.max(k, 0.02)); it.o.position.copy(it.p0).sub(P).multiplyScalar(Math.max(k, 0.02)).add(P); }
}
function applyShape() {
  scaleAbout(PARTS.fin, FIN_P, Math.sqrt(S.fin / 100));
  scaleAbout(PARTS.tail, TAIL_P, Math.sqrt(S.tail / 100));
  const d = (S.dih - DIH0) * DEG;
  for (const it of PARTS.wing) {
    const piv = V(0, (E195 ? E195.WY0 : 2.27) + ROOTZ * (E195 ? E195.WDH : 0.1), it.sd * ROOTZ);
    _q.setFromAxisAngle(_ax, -it.sd * d);
    it.o.quaternion.copy(_q).multiply(it.q0);
    it.o.position.copy(it.p0).sub(piv).applyQuaternion(_q).add(piv);
  }
  placeCg(); placeNav();
}
// Positionslichter an den Flügelspitzen: rot links, grün rechts (wie die Spuren der Flügelspitzen)
const NAV = [];
{
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  for (const [sd, col] of [[1, '#22e06a'], [-1, '#ff3b4e']]) {
    const m = mesh(new T.SphereGeometry(0.13, 12, 8), new T.MeshBasicMaterial({ color: col }), AC_G);
    const h = new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.9 }));
    h.scale.set(1.15, 1.15, 1); m.add(h); NAV.push({ sd, m });
  }
}
function placeNav() { for (const n of NAV) tipPos(n.sd, n.m.position).add(V(0.05, 0, 0.12 * n.sd)); }
// Flügelspitze (sd = 1 rechts, −1 links) im Halter-Bezug (Schwerpunkt im Ursprung), mit der eingestellten V-Stellung
function tipPos(sd, out) {
  const p = E195 ? E195.W[1].pt(SPAN2 - 0.1, 0.5, 1) : V(stn(22.9), 4, SPAN2);
  out = out || V(0, 0, 0); out.set(p.x, p.y, sd * Math.abs(p.z));
  const piv = V(0, (E195 ? E195.WY0 : 2.27) + ROOTZ * (E195 ? E195.WDH : 0.1), sd * ROOTZ), d = (S.dih - DIH0) * DEG;
  out.sub(piv).applyAxisAngle(_ax, -sd * d).add(piv);
  return out.add(ACF.position);
}
// Höhenruder und Seitenruder sichtbar ausschlagen (Grad, + = Nase hoch bzw. Nase links)
function setRudders(deDeg, drDeg) {
  if (!E195) return;
  for (const s of E195.surfs) {
    if (s.type === 'elev') s.piv.quaternion.setFromAxisAngle(s.axis, s.sd * (-deDeg) * DEG);
    else if (s.type === 'rud') s.piv.quaternion.setFromAxisAngle(s.axis, drDeg * DEG);
    else if (s.type === 'ail') s.piv.quaternion.setFromAxisAngle(s.axis, s.sd * (S.ail || 0) * DEG);
  }
}

/* ---------- Marken: Schwerpunkt und Neutralpunkt auf Stäben über dem Rumpf ---------- */
const MARK = group(AC_G);
const markY = 3.6;                    // über der Rumpfachse (Dach 1.7 m darüber)
const cgBall = mesh(new T.SphereGeometry(0.55, 24, 16), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), MARK);
{ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#111'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); cgBall.material.map = new T.CanvasTexture(c); }
const cgRod = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 8), new T.MeshStandardMaterial({ color: 0x5a6b80, roughness: 0.5 }), MARK);
const npMat = new T.MeshStandardMaterial({ color: new T.Color(C.violet), emissive: new T.Color(C.violet), emissiveIntensity: 0.3, roughness: 0.4 });
const npMark = mesh(new T.ConeGeometry(0.5, 0.9, 4), npMat, MARK); npMark.rotation.x = Math.PI;
const npRod = mesh(new T.CylinderGeometry(0.05, 0.05, 1, 8), npMat, MARK);
const smLine = tubes(5); MARK.add(smLine);
function placeMarks() {
  const xn = xOfMac(neutralPt(S.tail)) - cgX();
  cgBall.position.set(0, markY, 0); cgRod.scale.y = markY; cgRod.position.set(0, markY / 2, 0);
  npMark.position.set(xn, markY + 0.25, 0); npRod.scale.y = markY; npRod.position.set(xn, markY / 2, 0);
  const y = markY + 1.15, sm = Math.abs(xn) > 0.05;
  tubeGeo(sm ? [{ p: [V(0, y - 0.35, 0), V(0, y, 0), V(xn, y, 0), V(xn, y - 0.35, 0)], c: xn < 0 ? C.green : C.red, a: 0.95 }] : [], smLine.geometry);
  smLine.visible = sm;
}

/* ---------- Lagerung (nur statisch): Stiel von unten und Drehachse ---------- */
const STING = group(scene);
const metal = new T.MeshStandardMaterial({ color: 0x8a96a8, metalness: 0.7, roughness: 0.35 });
// Stiel wie im Windkanal: schlank, oben dünn, nach unten in den Dunst; Ring als Lager unter dem Rumpf
const stingMat = new T.MeshStandardMaterial({ color: 0x4a5668, metalness: 0.55, roughness: 0.4 });
const stingRod = mesh(new T.CylinderGeometry(0.2, 0.55, 1, 20), stingMat, STING);
const collar = mesh(new T.CylinderGeometry(0.42, 0.42, 0.5, 24), metal, STING);
const axleMat = new T.MeshStandardMaterial({ color: new T.Color(C.amber), emissive: new T.Color(C.amber), emissiveIntensity: 0.35, transparent: true, opacity: 0.85 });
const axle = mesh(new T.CylinderGeometry(0.09, 0.09, 1, 10), axleMat, STING);
const hub = mesh(new T.SphereGeometry(0.42, 20, 14), metal, STING);
function placeSting(axis) {
  stingRod.scale.y = 70; stingRod.position.set(0, -35 - 0.2, 0); collar.position.set(0, -1.95, 0);
  hub.position.set(0, 0, 0);
  if (axis === 'pitch') { axle.rotation.set(Math.PI / 2, 0, 0); axle.scale.y = 7; }
  else if (axis === 'yaw') { axle.rotation.set(0, 0, 0); axle.scale.y = 9; axle.position.set(0, 1, 0); }
  else { axle.rotation.set(0, 0, Math.PI / 2); axle.scale.y = 50; }
  if (axis !== 'yaw') axle.position.set(axis === 'roll' ? -2 : 0, 0, 0);
}

/* ---------- Pfeile: zusätzlicher Auftrieb, Seitenkraft, Moment ---------- */
const ARR = group(scene);
const aMain = arrow(C.green, 0.2), aSecond = arrow(C.orange, 0.17), aThird = arrow(C.orange, 0.17), aWind = arrow('#5a8fd8', 0.2, 0.9);
ARR.add(aMain, aSecond, aThird, aWind);
const momArc = tubes(6); ARR.add(momArc);
const momHead = mesh(new T.ConeGeometry(0.45, 1.3, 16), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3 }), ARR);
// Bogen um die Achse (Einheitsvektor ax) mit Radius r, von Winkel a0, Länge da (rad); Farbe c; Spitze am Ende
function arcAround(center, ax, ref, r, a0, da, c) {
  const pts = [], n = 32, q = new T.Quaternion(), u = ref.clone().normalize();
  for (let k = 0; k <= n; k++) { q.setFromAxisAngle(ax, a0 + da * k / n); pts.push(u.clone().applyQuaternion(q).multiplyScalar(r).add(center)); }
  tubeGeo([{ p: pts, c, a: 0.95 }], momArc.geometry); momArc.visible = true;
  const e = pts[n], d = pts[n].clone().sub(pts[n - 1]).normalize();
  momHead.visible = true; momHead.material.color.set(c); momHead.material.emissive.set(c);
  momHead.position.copy(e); momHead.quaternion.setFromUnitVectors(V(0, 1, 0), d);
}
function hideArrows() { [aMain, aSecond, aThird, aWind].forEach(a => { a.visible = false; }); momArc.visible = false; momHead.visible = false; }
