// Flugzeuge: Dejans E195-E2 (Fans drehen, Klappen, Fahrwerk, Spoiler), Dejans Cessna 172 und ein schwerer Zweistrahler
// (Grossraumflugzeug, hier aus einfachen Formen gebaut). Zwei Plätze: A erzeugt die Wirbel (oder fliegt durch den
// Microburst), B folgt. Jeder Platz baut sein Modell erst, wenn es gebraucht wird.
// Drehpunkt jedes Modells: am Boden unter dem Hauptfahrwerk, Nase nach +x.

/* ---------- Schwerer Zweistrahler (Kategorie Heavy, RECAT B) ---------- */
function makeHeavy() {
  const o = new T.Group(), wht = mS(0xf4f6f9, { roughness: 0.38, metalness: 0.1 }), gry = mS(0xb9c2cc, { roughness: 0.45, metalness: 0.25 }),
    blu = mS(0x1d4fbf, { roughness: 0.4 }), drk = mS(0x232a33, { roughness: 0.5 }), eng = mS(0xd5dae0, { roughness: 0.35, metalness: 0.35 }), glass = mS(0x0d1622, { roughness: 0.15, metalness: 0.5 });
  const Y0 = 5.2, R = 3.1;
  // Rumpf als Drehkörper entlang x
  const prof = [[0.05, -38], [0.9, -37], [1.9, -33], [2.7, -27], [3.1, -21], [3.1, 22], [3.0, 25], [2.6, 28], [1.8, 30.6], [0.8, 31.8], [0.05, 32.2]];
  const fg = new T.LatheGeometry(prof.map(([r, x]) => new T.Vector2(r, x)), 40); fg.rotateZ(-Math.PI / 2);
  const fus = new T.Mesh(fg, wht); fus.position.y = Y0; fus.castShadow = true; o.add(fus);
  // Bauch grau, Cockpitfenster
  const belly = new T.Mesh(new T.CylinderGeometry(R * 0.985, R * 0.985, 40, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76), gry); belly.rotation.z = -Math.PI / 2; belly.position.set(0, Y0, 0); o.add(belly);
  const cw = new T.Mesh(new T.BoxGeometry(2.4, 0.7, 3.6), glass); cw.position.set(29.3, Y0 + 1.25, 0); cw.rotation.z = -0.42; o.add(cw);
  // Fensterreihen als feine dunkle Bänder
  for (const sd of [-1, 1]) { const wb = new T.Mesh(new T.BoxGeometry(46, 0.32, 0.05), drk); wb.position.set(-1, Y0 + 0.9, sd * (R - 0.02)); o.add(wb); }
  // Flügel: Pfeilung 31°, Spannweite 64,8 m, V-Form 6°
  function wing(sd, span, cr, ct, sweep, x0, y0, dih, th, mat) {
    const s = span, xl = x0 - s * Math.tan(sweep * DEG), sh = new T.Shape();
    sh.moveTo(x0, 0); sh.lineTo(xl, s); sh.lineTo(xl - ct, s); sh.lineTo(x0 - cr, 0); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, th / 2, 0);
    if (sd < 0) g.scale(1, 1, -1);
    const m = new T.Mesh(g, mat); m.material.side = T.DoubleSide; m.position.y = y0; m.rotation.x = -sd * dih * DEG; m.castShadow = true; o.add(m); return m;
  }
  for (const sd of [-1, 1]) {
    wing(sd, 32.4, 12.5, 2.6, 31, 7.5, Y0 - 1.9, 6, 0.55, gry);
    wing(sd, 10.6, 6.2, 2.4, 36, -28.6, Y0 + 0.9, 7, 0.32, gry);
    // Triebwerk mit Pylon unter dem Flügel
    const z = sd * 10.2, xe = 7.5 - 10.2 * Math.tan(31 * DEG) + 4.2;
    const nac = new T.Mesh(new T.CylinderGeometry(1.75, 1.55, 7.2, 28), eng); nac.rotation.z = Math.PI / 2; nac.position.set(xe, Y0 - 3.35, z); nac.castShadow = true; o.add(nac);
    const inl = new T.Mesh(new T.CylinderGeometry(1.45, 1.45, 0.2, 28), drk); inl.rotation.z = Math.PI / 2; inl.position.set(xe + 3.6, Y0 - 3.35, z); o.add(inl);
    const py = new T.Mesh(new T.BoxGeometry(5.5, 1.6, 0.5), gry); py.position.set(xe - 0.8, Y0 - 2.1, z); o.add(py);
    // Einlauflippe, Spinner, Schubdüse mit Konus, blaues Band am Triebwerk
    const lip = new T.Mesh(new T.TorusGeometry(1.6, 0.16, 10, 36), mS(0xe9edf2, { roughness: 0.25, metalness: 0.6 })); lip.rotation.y = Math.PI / 2; lip.position.set(xe + 3.6, Y0 - 3.35, z); o.add(lip);
    const sp = new T.Mesh(new T.ConeGeometry(0.5, 1.1, 20), drk); sp.rotation.z = -Math.PI / 2; sp.position.set(xe + 3.55, Y0 - 3.35, z); o.add(sp);
    const noz = new T.Mesh(new T.CylinderGeometry(1.2, 1.4, 1.6, 24, 1, true), mS(0x8b939d, { roughness: 0.4, metalness: 0.7, side: T.DoubleSide })); noz.rotation.z = Math.PI / 2; noz.position.set(xe - 4.3, Y0 - 3.35, z); o.add(noz);
    const plug = new T.Mesh(new T.ConeGeometry(0.75, 2.2, 20), mS(0x5b626b, { roughness: 0.5, metalness: 0.6 })); plug.rotation.z = Math.PI / 2; plug.position.set(xe - 5.4, Y0 - 3.35, z); o.add(plug);
    const band = new T.Mesh(new T.CylinderGeometry(1.72, 1.69, 1.0, 28, 1, true), blu); band.rotation.z = Math.PI / 2; band.position.set(xe + 1.4, Y0 - 3.35, z); o.add(band);
    // Klappenschienen-Verkleidungen unter der Hinterkante
    for (const s of [5.5, 13, 19.5, 25.5]) { const xt = -5 - s * 9.57 / 32.4, y = Y0 - 1.9 + s * 0.1045 - 0.45;
      const ft = new T.Mesh(new T.CapsuleGeometry(0.3, 3.6, 4, 10), gry); ft.rotation.z = Math.PI / 2 - 0.06; ft.scale.set(1, 1, 0.7); ft.position.set(xt + 0.9, y, sd * s); o.add(ft); }
    // Cockpit-Seitenfenster
    const sw = new T.Mesh(new T.BoxGeometry(2.2, 0.55, 0.06), glass); sw.position.set(28.6, Y0 + 1.25, sd * 2.35); sw.rotation.y = -sd * 0.5; o.add(sw);
  }
  // Türen (dunkle Umrisse) und blaue Bauchlinie in den ATPLReady-Farben
  for (const sd of [-1, 1]) for (const x of [24.5, 10.5, -15, -27]) { const d = new T.Mesh(new T.BoxGeometry(1.1, 1.9, 0.05), mS(0xd5dbe2, { roughness: 0.4 })); d.position.set(x, Y0 + 0.35, sd * (x > 26 || x < -25 ? 2.95 : 3.08)); o.add(d); }
  { const st = new T.Mesh(new T.CylinderGeometry(R * 1.002, R * 1.002, 48, 32, 1, true, Math.PI * 0.555, Math.PI * 0.07), blu); st.rotation.z = -Math.PI / 2; st.position.set(-2, Y0, 0); o.add(st);
    const st2 = st.clone(); st2.geometry = new T.CylinderGeometry(R * 1.002, R * 1.002, 48, 32, 1, true, Math.PI * 1.375, Math.PI * 0.07); o.add(st2); }
  // Seitenleitwerk
  { const sh = new T.Shape(); sh.moveTo(-27.5, 0); sh.lineTo(-34.5, 11.2); sh.lineTo(-38.3, 11.2); sh.lineTo(-37.6, 0); sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); g.translate(0, 0, -0.25); const f = new T.Mesh(g, blu); f.position.y = Y0 + 1.6; f.castShadow = true; o.add(f); }
  // Fahrwerk (eingefahren unsichtbar)
  const gear = new T.Group(); o.add(gear);
  for (const sd of [-1, 1]) {
    const leg = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 3.4, 8), gry); leg.position.set(0, 2.1, sd * 5.4); gear.add(leg);
    for (const dx of [-1.6, 0, 1.6]) for (const dz of [-0.7, 0.7]) { const w = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 0.5, 14), drk); w.rotation.x = Math.PI / 2; w.position.set(dx, 0.62, sd * 5.4 + dz); gear.add(w); }
  }
  { const leg = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 2.6, 8), gry); leg.position.set(25.5, 1.9, 0); gear.add(leg);
    for (const dz of [-0.4, 0.4]) { const w = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.35, 12), drk); w.rotation.x = Math.PI / 2; w.position.set(25.5, 0.5, dz); gear.add(w); } }
  o.userData.gear = gear;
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
    if (m.kind === 'c172' && m.c.propSpin) m.c.propSpin.rotation.x += dt * 2400 / 60 * TAU * 0.37; }
}
