// Flugzeuge: Dejans A321neo (Fans drehen, Klappen, Fahrwerk, Spoiler), Dejans Cessna 172 und Dejans Boeing 777-9
// (mit ATPLReady-Bemalung). Zwei Plätze: A erzeugt die Wirbel (oder fliegt durch den
// Microburst), B folgt. Jeder Platz baut sein Modell erst, wenn es gebraucht wird.
// Drehpunkt jedes Modells: am Boden unter dem Hauptfahrwerk, Nase nach +x.

/* ---------- Boeing 777-9 (Kategorie Heavy, RECAT B) ---------- */
// Dejans 777-9 aus b777-9/ mit ATPLReady-Bemalung und GE9X (beim Bauen ausgeschnitten, window.makeB7779; Farben für die
// sRGB-Bühne rechnet der Auszug selbst um). B.ROOT: Nase nach +x, Radomspitze bei x = 0, Rumpfmitte bei y = 0. Das echte
// Fahrwerk fährt ein und aus (poseGear); Hauptfahrwerk 38,22 m hinter der Nase, Räder ausgefahren 5,68 m unter der Rumpfmitte.
// Hier kommt der Drehpunkt unter das Hauptfahrwerk. Die Fans drehen von selbst (Auszug), solange das Flugzeug zu sehen ist.
function makeHeavy() {
  const B = window.makeB7779(T, renderer), o = new T.Group();
  B.ROOT.position.set(38.22, 5.318 + 0.00955 * 38.22, 0); o.add(B.ROOT);
  B.ROOT.traverse(c => { if (c.isSprite) { c.visible = false; return; } if (c.isMesh) c.castShadow = true; });
  let gk = -1;
  o.userData.gear = k => { k = k > 0.4 ? 1 : 0; if (k !== gk && B.poseGear) { gk = k; B.poseGear(k); } };
  o.userData.gear(1);
  o.userData.B = B;
  return o;
}

/* ---------- Dejans A321neo ---------- */
let A321 = null;
const PITCH0 = -0.56 * DEG;
function prepE195(E) {
  E.ROOT.traverse(c => {
    if (c.isSprite) c.visible = false;
    else if (c.userData && c.userData.kind === 'beam') c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (E.G && E.G.glow) E.G.glow.visible = true;
  E.ROOT.position.set(-(E.OX - 21.97), 0, 0);           // Hauptfahrwerk in den Ursprung
  // Fans: Schaufeln jedes Triebwerks in einen eigenen Drehkörper
  E.fanA = 0;                                                // Fans dreht das Aussenmodell selbst: E.fans[i].set(Winkel)
  E.cfgNow = '';
  return E;
}
// Fahrwerk 0 … 1, Klappen (Index in E.FLAPS mit Bruchteil), Spoiler 0 … 1
function setCfgE(E, g, f, spd) {
  const key = g.toFixed(2) + '/' + f.toFixed(2) + '/' + spd.toFixed(2); if (key === E.cfgNow) return; E.cfgNow = key;
  const F = E.FLAPS, i0 = Math.floor(f), i1 = Math.min(F.length - 1, i0 + 1), u = f - i0, fl = [0, lerp(F[i0][1], F[i1][1], u), lerp(F[i0][2], F[i1][2], u)];
  const e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of E.surfs) { let a = 0;
    if (s.type === 'flap') a = s.sd * fl[1] * DEG; else if (s.type === 'slat') a = -s.sd * fl[2] * DEG;
    else if (s.type === 'gs') a = -s.sd * spd * 55 * DEG; else if (s.type === 'mfs') a = -s.sd * spd * 40 * DEG;
    s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (E.gearN) E.gearN.grp.rotation.z = (1 - e) * 92 * DEG;
  for (const m of E.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of E.braces) b.visible = g > 0.55;
  const nd = Math.sin(Math.PI * clamp(g, 0, 1)); for (const d of E.ngDoors || []) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * DEG);
}
try { A321 = prepE195(window.makeA321(T, renderer)); }
catch (e) { console.error('A321', e); A321 = null; }

/* ---------- Plätze A und B ---------- */
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
function makeSlot(cls, col) {
  const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
  const body = new T.Group(); craft.add(body);
  const blob = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8, toneMapped: false }));
  blob.rotation.x = -Math.PI / 2; blob.renderOrder = 6; scene.add(blob);
  const sl = { craft, body, blob, type: null, models: {}, col, on: false, p: null };
  sl.lab = label('ac' + (cls ? ' ' + cls : ''), () => V(craft.position.x, craft.position.y + (sl.type ? AC[sl.type].b * 0.22 + 4 : 10), craft.position.z), () => sl.on, 1);
  return sl;
}
const SA = makeSlot('', C.lead), SB = makeSlot('own', C.foll);
let e195B = null;
function buildModel(type, sl) {
  if (type === 'heavy') return { root: makeHeavy(), kind: 'heavy' };
  if (type === 'c172') {
    const c = makeC172(T), r = c.root; r.rotation.set(0, 0, 0); r.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(r), g = new T.Group(); r.position.set(-(bb.min.x + bb.max.x) / 2 + 0.6, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.add(r);
    r.traverse(m => { if (m.isMesh) m.castShadow = true; });
    return { root: g, kind: 'c172', c };
  }
  // A321neo: Platz A nimmt das Modell, das auch die Flugzeuge am Gate liefert; B baut ein zweites
  let E = sl === SA ? A321 : e195B;
  if (!E && sl !== SA) { try { E = e195B = prepE195(window.makeA321(T, renderer)); } catch (e) { console.error('A321 B', e); } }
  if (!E) return { root: makeJet(41.5, sl.col), kind: 'jet' };
  const g = new T.Group(); g.add(E.ROOT); return { root: g, kind: 'e195', E };
}
function setType(sl, type) {
  if (sl.type === type) return;
  for (const k in sl.models) sl.models[k].root.visible = false;
  if (!sl.models[type]) { const m = sl.models[type] = buildModel(type, sl); addLights(m); sl.body.add(m.root); }
  sl.models[type].root.visible = true; sl.type = type;
  const b = AC[type].b; sl.blob.scale.set(b * 0.9, b * 0.8, 1);
  dirty = true;
}
// Lage: p = { x, h, z, yaw (rad, + nach rechts), th (Längsneigung °), bank (° , + rechts hängend), gear (0…1), flap (0…1), spd }
function poseSlot(sl, p, show) {
  sl.on = !!(show && p); sl.craft.visible = sl.on; sl.blob.visible = sl.on; sl.p = p;
  if (!sl.on) return;
  sl.craft.position.set(p.x, p.h, p.z || 0);
  sl.craft.rotation.set((p.bank || 0) * DEG, -(p.yaw || 0), (p.th || 0) * DEG);
  const m = sl.models[sl.type];
  if (m.kind === 'e195') { setCfgE(m.E, p.gear === undefined ? 1 : p.gear, (p.flap === undefined ? 1 : p.flap) * (m.E.FLAPS.length - 1), p.spd || 0); }
  else if (m.kind === 'heavy') m.root.userData.gear(p.gear === undefined ? 1 : p.gear);
  sl.blob.position.set(p.x - 2, 0.12, p.z || 0);                // Piste und Anflug liegen auf 0
  sl.blob.material.opacity = clamp(1 - p.h / 60, 0, 1);
  sl.blob.visible = sl.blob.material.opacity > 0.02;
}
/* ---------- Lichter: Positionslichter rot/grün an den Spitzen, weiss am Heck, Beacon rot, Blitzlichter weiss ---------- */
// Lage aus den Ecken des Modells: Flügelspitzen dort, wo |z| am grössten ist, Heck beim kleinsten x, Beacon oben auf dem Rumpf
function addLights(m) {
  const r = m.root; r.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(r.matrixWorld).invert(), mm = new T.Matrix4(), v = new T.Vector3(), P = [];
  r.traverse(o => { if (!o.isMesh || !o.visible || o.isInstancedMesh) return; let vis = true; for (let q = o; q && q !== r; q = q.parent) if (!q.visible) vis = false; if (!vis) return;
    mm.multiplyMatrices(inv, o.matrixWorld); const a = o.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 4000));
    for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i).applyMatrix4(mm); P.push(v.x, v.y, v.z); } });
  let zm = 0, xmin = 1e9, xmax = -1e9; for (let i = 0; i < P.length; i += 3) { zm = Math.max(zm, Math.abs(P[i + 2])); xmin = Math.min(xmin, P[i]); xmax = Math.max(xmax, P[i]); }
  const tip = sd => { let x = 0, y = 0, n = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 2] * sd > zm * 0.985) { x += P[i]; y += P[i + 1]; n++; } return [x / n, y / n, sd * zm]; };
  let tl = [1e9, 0, 0], by = -1e9, bx = 0; const xw = tip(1)[0];
  for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = Math.abs(P[i + 2]);
    if (z < 0.6 && x < tl[0]) tl = [x, y, 0];
    if (z < 0.4 && Math.abs(x - xw) < (xmax - xmin) * 0.1 && y > by) { by = y; bx = x; } }
  const L = tip(-1), Rr = tip(1), sz = Math.max(1.2, zm * 0.06);
  const nav = pts([[L[0], L[1], L[2] - 0.15, 0xff3020], [Rr[0], Rr[1], Rr[2] + 0.15, 0x30ff60], [tl[0] - 0.2, tl[1], 0, 0xffffff]], glowMat(sz * 3.2, 6, 48));
  const strobe = pts([[L[0] - 0.3, L[1], L[2] - 0.1, 0xffffff], [Rr[0] - 0.3, Rr[1], Rr[2] + 0.1, 0xffffff], [tl[0] - 0.3, tl[1], 0, 0xffffff]], glowMat(sz * 6, 9, 90));
  const beacon = pts([[bx, by + 0.12, 0, 0xff2a2a]], glowMat(sz * 4.5, 7, 60));
  for (const o of [nav, strobe, beacon]) { o.renderOrder = 40; r.add(o); }
  m.lights = { strobe, beacon };
}
// Fans und Propeller drehen
function spinSlots(dt) {
  const ms = performance.now() % 1200;
  for (const sl of [SA, SB]) { if (!sl.on) continue; const m = sl.models[sl.type];
    if (m.lights) { m.lights.strobe.visible = ms < 60 || (ms > 150 && ms < 200); m.lights.beacon.visible = (ms + (sl === SB ? 500 : 0)) % 1200 > 950; }
    if (m.kind === 'e195') { m.E.fanA += dt * 38; for (const f of m.E.fans) f.set(m.E.fanA); }
    if (m.kind === 'c172' && m.c.propSpin) m.c.propSpin.rotation.x += dt * 2400 / 60 * TAU * 0.37; }
}
