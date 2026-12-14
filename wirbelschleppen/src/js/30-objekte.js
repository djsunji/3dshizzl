// Flugzeuge: Dejans E195-E2 (Fans drehen, Klappen, Fahrwerk, Spoiler), Dejans Cessna 172 und ein schwerer Zweistrahler
// (Grossraumflugzeug, hier aus einfachen Formen gebaut). Zwei Plätze: A erzeugt die Wirbel (oder fliegt durch den
// Microburst), B folgt. Jeder Platz baut sein Modell erst, wenn es gebraucht wird.
// Drehpunkt jedes Modells: am Boden unter dem Hauptfahrwerk, Nase nach +x.

/* ---------- Boeing 777-300ER (Kategorie Heavy, RECAT B) ---------- */
// Das Flugzeug kommt aus dem EDTO-Modell (makeB777, beim Bauen übernommen, Ursprung dort etwa im Schwerpunkt, Nase bei
// x = 34). Hier kommt es auf den Drehpunkt unter dem Hauptfahrwerk und bekommt ein Fahrwerk: zwei Hauptfahrwerke mit je
// sechs Rädern (Spur 11 m), Bugfahrwerk 31 m weiter vorn. Rumpfmitte 6,45 m über dem Boden (GE90 knapp 0,8 m frei).
function makeHeavy() {
  const B = makeB777(), o = new T.Group(), Y = 6.45;
  B.root.position.set(3, Y, 0); o.add(B.root);
  // Farben wie gemeint: die Bühne gibt sRGB aus, also Farben nach linear und Bilder als sRGB (wie die E195-E2 mit srgb)
  const done = new Set();
  B.root.traverse(c => { if (c.isSprite) { c.visible = false; return; } if (!c.isMesh) return; c.castShadow = true;
    const m = c.material; if (done.has(m)) return; done.add(m); m.color.convertSRGBToLinear();
    if (m.map) { m.map.encoding = T.sRGBEncoding; m.map.needsUpdate = true; } if (m.isMeshStandardMaterial) m.envMapIntensity = 0.5; });
  const gry = mS(0xb9c2cc, { roughness: 0.45, metalness: 0.4 }), tyre = mS(0x1f242b, { roughness: 0.8 });
  const gear = new T.Group(); o.add(gear);
  const leg = (x, z, y0, y1, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, y1 - y0, 12), gry); m.position.set(x, (y0 + y1) / 2, z); gear.add(m); };
  const wheel = (x, z, r, w) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, w, 20), tyre); m.rotation.x = Math.PI / 2; m.position.set(x, r, z); gear.add(m);
    const hub = new T.Mesh(new T.CylinderGeometry(r * 0.5, r * 0.5, w + 0.04, 14), gry); hub.rotation.x = Math.PI / 2; hub.position.copy(m.position); gear.add(hub); };
  for (const sd of [-1, 1]) {
    const z = sd * 5.5;
    leg(0, z, 1.0, 5.3, 0.26);
    const bog = new T.Mesh(new T.BoxGeometry(3.6, 0.3, 0.3), gry); bog.position.set(0, 0.72, z); gear.add(bog);
    for (const dx of [-1.47, 0, 1.47]) for (const dz of [-0.72, 0.72]) wheel(dx, z + dz, 0.66, 0.5);
    const br = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 3.4, 8), gry); br.position.set(0, 3.6, z - sd * 1.4); br.rotation.x = sd * 0.5; gear.add(br);
  }
  leg(31.2, 0, 0.6, 3.6, 0.17);
  for (const dz of [-0.38, 0.38]) wheel(31.2, dz, 0.6, 0.36);
  o.userData.gear = gear; o.userData.B = B;
  return o;
}

/* ---------- Dejans E195-E2 ---------- */
let E195 = null;
const PITCH0 = -0.56 * DEG;
function prepE195(E) {
  E.ROOT.traverse(c => {
    if (c.isSprite) c.visible = false;
    else if (c.userData && c.userData.kind === 'beam') c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (E.G && E.G.glow) E.G.glow.visible = true;
  E.ROOT.position.set(-(20.75 - 20.26), -0.15, 0);           // Hauptfahrwerk in den Ursprung
  // Fans: Schaufeln jedes Triebwerks in einen eigenen Drehkörper
  const byParent = new Map(); E.fans = [];
  E.ROOT.traverse(m => { if (m.isMesh && m.material === E.M.fan && m.geometry.type === 'BoxGeometry') { const p = m.parent; if (!byParent.has(p)) byParent.set(p, []); byParent.get(p).push(m); } });
  for (const [p, bl] of byParent) { const piv = new T.Group(); piv.position.set(-0.74, 0, 0); p.add(piv); for (const b of bl) { b.position.x += 0.74; piv.add(b); } E.fans.push(piv); }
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
try { E195 = prepE195(window.makeE195(T, renderer)); }
catch (e) { console.error('E195', e); E195 = null; }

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
  // E195-E2: Platz A nimmt das Modell, das auch die Flugzeuge am Gate liefert; B baut ein zweites
  let E = sl === SA ? E195 : e195B;
  if (!E && sl !== SA) { try { E = e195B = prepE195(window.makeE195(T, renderer)); } catch (e) { console.error('E195 B', e); } }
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
  else if (m.kind === 'heavy') m.root.userData.gear.visible = (p.gear === undefined ? 1 : p.gear) > 0.4;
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
    if (m.kind === 'e195') for (const f of m.E.fans) f.rotation.x += dt * 38;
    if (m.kind === 'heavy') m.root.userData.B.spin(dt);
    if (m.kind === 'c172' && m.c.propSpin) m.c.propSpin.rotation.x += dt * 2400 / 60 * TAU * 0.37; }
}
