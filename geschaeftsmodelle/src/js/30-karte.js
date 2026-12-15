// Die Karte Europas als Tischplatte: Land aus den Küstenlinien des Navigationsglobus (window.LAND), Flughäfen als Punkte,
// Strecken als Bögen, kleine Flugzeuge im Takt des Flugplans. Dazu die Staaten als weiche Flecken für die Freiheiten der Luft.
const MAPG = new T.Group(); scene.add(MAPG);

/* ---------- Landmaske ---------- */
function decodeLand(s) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', TB = new Uint8Array(128);
  for (let i = 0; i < 64; i++) TB[A.charCodeAt(i)] = i;
  let i = 0, x = 0, y = 0; const rings = [];
  const num = () => { let r = 0, sh = 0, b; do { b = TB[s.charCodeAt(i++) & 127]; r |= (b & 31) << sh; sh += 5; } while (b & 32 && i < s.length); return r; };
  const zz = () => { const v = num(); return v & 1 ? -((v + 1) >> 1) : v >> 1; };
  while (i < s.length) { const n = num(), r = []; for (let k = 0; k < n; k++) { x += zz(); y += zz(); r.push([x / 50, y / 50]); } if (r.length > 2) rings.push(r); }
  return rings;
}
let RINGS = []; try { if (typeof window.LAND === 'string') RINGS = decodeLand(window.LAND); } catch (e) { RINGS = []; }
// nur die Ringe, die die Karte berühren
// Längen stetig machen (Sprung über 180° auflösen), dann nur die Ringe, die die Karte berühren (auch um 360° verschoben)
RINGS = RINGS.map(r => { const o = [r[0].slice()]; for (let i = 1; i < r.length; i++) { let lo = r[i][0]; const pl = o[i - 1][0]; while (lo - pl > 180) lo -= 360; while (lo - pl < -180) lo += 360; o.push([lo, r[i][1]]); } return o; });
{ const out = []; for (const r of RINGS) for (const off of [-360, 0, 360]) { if (r.some(p => p[0] + off > MAP.lon0 - 8 && p[0] + off < MAP.lon1 + 8 && p[1] > MAP.lat0 - 8 && p[1] < MAP.lat1 + 8)) out.push(off ? r.map(p => [p[0] + off, p[1]]) : r); } RINGS = out; }

/* ---------- Kartenbild ---------- */
const PLATE = { w: 2048, h: Math.round(2048 * MH / MW) };
const mapTex = canvasTex(PLATE.w, PLATE.h);
const px = lon => (mx(lon) - (MCX - MW / 2)) / MW * PLATE.w, pz = lat => (mz(lat) - (MCZ - MH / 2)) / MH * PLATE.h;
function landPath(g) { g.beginPath(); for (const r of RINGS) { r.forEach((p, i) => { const X = px(p[0]), Y = pz(p[1]); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); } }
function paintMap() {
  const g = mapTex.g, W = PLATE.w, H = PLATE.h;
  const sg = g.createRadialGradient(W * 0.55, H * 0.45, W * 0.1, W * 0.5, H * 0.5, W * 0.8); sg.addColorStop(0, TH.sea); sg.addColorStop(1, TH.sea2);
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  // Küstensaum im Meer
  g.save(); g.strokeStyle = TH.coast; g.globalAlpha = TH.halo; g.lineWidth = 14; g.lineJoin = 'round'; landPath(g); g.stroke(); g.restore();
  // Land mit sanftem Schatten nach Südosten
  g.save(); g.shadowColor = 'rgba(10,30,60,.35)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.fillStyle = TH.land; landPath(g); g.fill('nonzero'); g.restore();
  g.save(); landPath(g); g.clip('nonzero'); const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, TH.land); lg.addColorStop(1, TH.land2); g.fillStyle = lg; g.globalAlpha = 0.7; g.fillRect(0, 0, W, H); g.restore();
  g.strokeStyle = TH.coast; g.globalAlpha = 0.75; g.lineWidth = 1.6; landPath(g); g.stroke(); g.globalAlpha = 1;
  // Gradnetz alle 10°
  g.strokeStyle = TH.grid; g.lineWidth = 1.2;
  for (let lo = -10; lo <= 30; lo += 10) { g.beginPath(); g.moveTo(px(lo), 0); g.lineTo(px(lo), H); g.stroke(); }
  for (let la = 30; la <= 60; la += 10) { g.beginPath(); g.moveTo(0, pz(la)); g.lineTo(W, pz(la)); g.stroke(); }
  mapTex.t.needsUpdate = true; dirty = true;
}
// Platte: Oberseite mit dem Bild, dunkle Kante
const plate = new T.Mesh(new T.BoxGeometry(MW, 0.5, MH), [mStd('#3a4a60'), mStd('#3a4a60'), new T.MeshStandardMaterial({ map: mapTex.t, roughness: 0.85, metalness: 0 }), mStd('#2a3546'), mStd('#3a4a60'), mStd('#3a4a60')]);
plate.position.set(MCX, -0.25, MCZ); plate.receiveShadow = true; MAPG.add(plate);
themeHooks.push(d => { paintMap(); plate.material.forEach((m, i) => { if (i !== 2) m.color.copy(lin(d ? '#121c30' : '#46586f')); }); });

/* ---------- Geometrie-Hilfen ---------- */
function mergeGeos(list) {
  let nv = 0, ni = 0; list.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = list.some(g => g.attributes.color) ? new Float32Array(nv * 3) : null, idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const P = g.attributes.position, N = g.attributes.normal, Cc = g.attributes.color;
    pos.set(P.array, ov * 3); if (N) nor.set(N.array, ov * 3); if (col && Cc) col.set(Cc.array, ov * 3);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi++] = g.index.array[i] + ov; else for (let i = 0; i < P.count; i++) idx[oi++] = i + ov;
    ov += P.count;
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (col) out.setAttribute('color', new T.BufferAttribute(col, 3)); out.setIndex(new T.BufferAttribute(idx, 1));
  return out;
}
const tinted = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3), cc = lin(c); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo; };
const at = (geo, x, y, z, rx, ry, rz) => { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); geo.translate(x, y, z); return geo; };

/* ---------- Kleine Flugzeuge (Symbol, stark vergrössert): Nase nach +z ---------- */
function planeGeo(kind) {
  const L = kind === 'wide' ? 0.62 : kind === 'prop' ? 0.34 : 0.44, r = L * (kind === 'wide' ? 0.07 : 0.06), span = L * (kind === 'prop' ? 1.05 : 0.95), parts = [];
  const body = new T.CapsuleGeometry ? new T.CapsuleGeometry(r, L - 2 * r, 4, 10) : new T.CylinderGeometry(r, r, L, 10);
  parts.push(tinted(at(body, 0, 0, 0, Math.PI / 2), '#ffffff'));
  const wing = new T.BufferGeometry(), sw = kind === 'prop' ? 0.02 : 0.2, ch = L * 0.2;
  // Flügel als flaches Dreieck-Trapez mit Pfeilung
  const wv = [0, 0, ch * 0.5, span / 2, 0, ch * 0.5 - span / 2 * sw - ch * 0.55, span / 2, 0, -span / 2 * sw - ch * 0.5 + ch * 0.5 - ch * 0.15, 0, 0, -ch * 0.5];
  const wingTri = sd => { const g = new T.BufferGeometry(); const v = [0, 0, ch * 0.55, sd * span / 2, 0, -span / 2 * sw + ch * 0.05, sd * span / 2, 0, -span / 2 * sw - ch * 0.2, 0, 0, -ch * 0.55]; g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(sd > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
  void wv; void wing;
  const thick = g => { const a = g.clone(); a.translate(0, 0.004, 0); const b = g.clone(); b.translate(0, -0.004, 0); const idx = b.index.array.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } b.setIndex(Array.from(idx)); b.computeVertexNormals(); return [a, b]; };
  [1, -1].forEach(sd => thick(wingTri(sd)).forEach(g => parts.push(tinted(at(g, 0, kind === 'prop' ? r * 0.8 : -r * 0.3, kind === 'prop' ? L * 0.08 : 0), '#ffffff'))));
  // Höhenleitwerk und Seitenleitwerk
  [1, -1].forEach(sd => { const g = new T.BoxGeometry(span * 0.36 / 2, 0.006, L * 0.1); parts.push(tinted(at(g, sd * span * 0.09, kind === 'prop' ? r * 1.9 : r * 0.2, -L * 0.42), '#ffffff')); });
  const fin = new T.BoxGeometry(0.008, L * 0.17, L * 0.13); fin.translate(0, r + L * 0.07, -L * 0.42); parts.push(tinted(fin, '#ffffff'));
  // Triebwerke (Gondeln dunkel)
  const nac = kind === 'prop' ? [0.22, -0.22] : kind === 'wide' ? [0.3, -0.3] : [0.26, -0.26];
  nac.forEach(f => { const g = new T.CylinderGeometry(r * 0.55, r * 0.5, L * 0.16, 8); at(g, f * span, kind === 'prop' ? r * 0.5 : -r * 1.1, L * 0.08, Math.PI / 2); parts.push(tinted(g, '#2a3140')); });
  return mergeGeos(parts.map(g => { if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); } return g; }));
}
const PGEO = { jet: planeGeo('jet'), prop: planeGeo('prop'), wide: planeGeo('wide') };
const geoOf = type => type === 'prop' ? PGEO.prop : type === 'wide' ? PGEO.wide : PGEO.jet;
// Farbiger Lack: Vertex-Farben (weiss) mal Materialfarbe; die Gondeln bleiben dunkel
const planeMats = {};
function planeMat(c) { if (!planeMats[c]) planeMats[c] = new T.MeshStandardMaterial({ color: lin(c), vertexColors: true, roughness: 0.4, metalness: 0.2, transparent: true }); return planeMats[c]; }

/* ---------- Netz des Modells ---------- */
const NETG = new T.Group(); MAPG.add(NETG);
let NET = null, ACS = [], AP_OBJ = {}, ROUTE_MESH = null, PICK_MESH = null, HUB_RINGS = [];
const routeMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false });
const pickMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false });
const apMat = mStd('#ffffff', { roughness: 0.4 }), apDark = mStd('#1d2533', { roughness: 0.6 });
function clearGroup(g) { while (g.children.length) { const o = g.children.pop(); o.traverse(c => { if (c.geometry && !Object.values(PGEO).includes(c.geometry)) c.geometry.dispose(); }); } }
// Punkte des Bogens, auf der Karte abgeschnitten (Langstrecke verlässt die Platte)
function arcPts(a, b, n) {
  const P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, ll = gcLL(a, b, u); if (!onMap(ll[0], ll[1])) { if (P.length) break; else continue; } P.push(arcPt(a, b, u)); }
  return P;
}
function tubeOf(P, r, c) { if (P.length < 2) return null; const g = new T.TubeGeometry(new T.CatmullRomCurve3(P), Math.max(8, P.length * 2), r, 5, false); return c ? tinted(g, c) : g; }
const apLabels = [];
function buildNet(m) {
  clearGroup(NETG); ACS = []; AP_OBJ = {}; HUB_RINGS = [];
  apLabels.forEach(o => { o.d.remove(); LB.splice(LB.indexOf(o), 1); }); apLabels.length = 0;
  NET = networkOf(m);
  // Strecken
  const tubes = NET.routes.map(r => tubeOf(arcPts(r.a, r.b, 40), r.type === 'wide' ? 0.032 : 0.024, r.col)).filter(Boolean);
  ROUTE_MESH = new T.Mesh(mergeGeos(tubes), routeMat); ROUTE_MESH.renderOrder = 2; NETG.add(ROUTE_MESH);
  // Flughäfen: Sockel und Kopf; Drehkreuze gross mit Ring
  for (const id of NET.aps) {
    const a = AP[id]; if (!onMap(a[0], a[1])) continue;
    const hub = NET.hubs.includes(id), p = apV(id), g = new T.Group(); g.position.copy(p); NETG.add(g);
    const h = hub ? 0.5 : 0.16, rr = hub ? 0.13 : 0.07;
    const st = new T.Mesh(new T.CylinderGeometry(rr * 0.35, rr * 0.45, h, 10), apDark); st.position.y = h / 2; st.castShadow = true; g.add(st);
    const hd = new T.Mesh(new T.SphereGeometry(rr, 16, 10), hub ? mStd(hubCol(id), { emissive: lin(hubCol(id)), emissiveIntensity: 0.35 }) : apMat); hd.position.y = h + rr * 0.6; hd.castShadow = true; g.add(hd);
    const base = new T.Mesh(new T.CylinderGeometry(rr * 1.4, rr * 1.4, 0.02, 20), apDark); base.position.y = 0.01; g.add(base);
    if (hub) { const ring = new T.Mesh(new T.RingGeometry(0.62, 0.69, 48), new T.MeshBasicMaterial({ color: lin(hubCol(id)), transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring); HUB_RINGS.push({ id, ring }); }
    AP_OBJ[id] = { g, hub, top: V(p.x, h + rr * 1.6, p.z) };
    const o = label('ap' + (hub ? ' hub' : ''), id, hub ? hubCol(id) : '#8c9cab', () => AP_OBJ[id] ? AP_OBJ[id].top : V(0, 0, 0), () => S.scene === 'map' && S.mode === 'net' && (hub || S.codes || pickHas(id)), hub ? 1 : pickHas(id) ? 2 : 8);
    o.d.title = a[2]; apLabels.push(o);
  }
  // Flugzeuge
  for (const f of NET.F) { const me = new T.Mesh(geoOf(f.type), planeMat(f.col)); me.castShadow = true; me.userData.f = f; NETG.add(me); ACS.push(me); }
  buildPick(); dirty = true;
}
function hubCol(id) { if (S.model === 'ally') { const a = ALLY.find(x => x.hub === id); if (a) return a.c; } return MODELS[S.model].c; }

/* ---------- Ein Markt (O&D) hervorgehoben: mit Umsteigen am Drehkreuz oder direkt ---------- */
const pickPath = () => (S.pick && NET ? pathOf(NET, ...S.pick.split('-')) : null) || [];
const pickHas = id => pickPath().includes(id);
function buildPick() {
  if (PICK_MESH) { NETG.remove(PICK_MESH); PICK_MESH.geometry.dispose(); PICK_MESH = null; }
  const P = pickPath(); routeMat.opacity = P.length ? 0.14 : 0.62;
  if (P.length < 2) return;
  const tubes = []; for (let i = 0; i < P.length - 1; i++) { const tb = tubeOf(arcPts(P[i], P[i + 1], 48), 0.045, S.model === 'ally' ? routeCol(NET, P[i], P[i + 1]) : '#ffffff'); if (tb) tubes.push(tb); }
  if (!tubes.length) return;
  PICK_MESH = new T.Mesh(mergeGeos(tubes), pickMat); PICK_MESH.renderOrder = 3; NETG.add(PICK_MESH);
}

/* ---------- Flugzeuge zur Zeit t setzen ---------- */
const _p = V(0, 0, 0), _q = V(0, 0, 0), PS = 1.55;
function placeFleet(t) {
  const ground = {};
  for (const me of ACS) {
    const f = me.userData.f, s = stateAt(f, t);
    if (s.air) {
      const l = s.leg, ll = gcLL(l.a, l.b, s.u);
      if (!onMap(ll[0], ll[1])) { me.visible = false; continue; }
      me.visible = true; arcPt(l.a, l.b, s.u, _p); arcPt(l.a, l.b, Math.min(1, s.u + 0.004), _q);
      if (s.u > 0.996) arcPt(l.a, l.b, s.u - 0.004, _q).sub(_p).multiplyScalar(-1).add(_p);
      me.position.copy(_p); me.lookAt(_q);
      // am Rand der Karte ausblenden
      const e = Math.min(ll[1] - MAP.lon0, MAP.lon1 - ll[1], ll[0] - MAP.lat0, MAP.lat1 - ll[0]); me.scale.setScalar(PS * clamp(e / 1.5, 0.2, 1));
    } else {
      const id = s.at, a = AP[id];
      if (!S.parked || !onMap(a[0], a[1])) { me.visible = false; continue; }
      const k = (ground[id] = (ground[id] || 0) + 1) - 1, hub = NET.hubs.includes(id), R0 = hub ? 0.95 : 0.42, per = hub ? 10 : 6;
      const ang = (k % per) / per * TAU + Math.floor(k / per) * 0.31 + 0.4, R = R0 + Math.floor(k / per) * 0.62;
      const c = apV(id); me.visible = true; me.scale.setScalar(PS * 0.8);
      me.position.set(c.x + Math.cos(ang) * R, 0.03, c.z + Math.sin(ang) * R); me.lookAt(c.x + Math.cos(ang) * (R + 1), 0.03, c.z + Math.sin(ang) * (R + 1));
    }
  }
  // Ringe der Drehkreuze: wie voll das Drehkreuz gerade ist
  HUB_RINGS.forEach(h => { const n = ground[h.id] || 0, k = 1 + Math.min(n, 30) * 0.035; h.ring.scale.setScalar(k); h.ring.material.opacity = 0.25 + Math.min(n, 20) * 0.03; });
  return ground;
}

/* ---------- Freiheiten der Luft ---------- */
const FRG = new T.Group(); MAPG.add(FRG);
const ROLE = { home: '#d6246e', grant: '#2f7de1', other: '#f2a516', over: '#7f8ea3' };
const LEG_COL = { rev: '#16a34a', own: '#ffffff', tech: '#9aa7b8' };
const blobTex = (() => { const t = canvasTex(256, 256), g = t.g, gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); t.t.needsUpdate = true; return t.t; })();
let FR_PLANE = null, FR_LEGS = [], stLabels = [];
function buildFreedom(n) {
  clearGroup(FRG); stLabels.forEach(o => { o.d.remove(); LB.splice(LB.indexOf(o), 1); }); stLabels = [];
  const F = FREEDOMS[n - 1], letters = { home: 'A', grant: 'B', other: 'C', over: 'B' };
  // B ist immer der Staat, der das Recht gibt; ein dritter Staat heisst C
  for (const id in F.st) {
    const s = STATES[id], role = F.st[id], c = ROLE[role];
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: blobTex, color: lin(c), transparent: true, opacity: 0.55, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.scale.set(s[2] * 2.4 * KX / Math.cos(47 * DEG) * Math.cos(s[0] * DEG), s[2] * 2.4 * KZ, 1); m.position.set(mx(s[1]), 0.015, mz(s[0])); FRG.add(m);
    const pos = V(mx(s[1]), 0.05, mz(s[0]) - s[2] * KZ * 0.95);
    stLabels.push(label('st', letters[role], c, () => pos, () => S.scene === 'map' && S.mode === 'rights', 1));
  }
  // Abschnitte
  FR_LEGS = F.legs.map(([a, b, k]) => ({ a, b, k, d: blockMin(a, b, 'jet') }));
  FR_LEGS.forEach(L => { const tb = tubeOf(arcPts(L.a, L.b, 48), L.k === 'rev' ? 0.05 : 0.03); if (!tb) return; const me = new T.Mesh(tb, new T.MeshBasicMaterial({ color: lin(LEG_COL[L.k]), transparent: true, opacity: L.k === 'tech' ? 0.55 : 0.9, depthWrite: false })); FRG.add(me); L.me = me; });
  const ids = new Set(); FR_LEGS.forEach(L => { ids.add(L.a); ids.add(L.b); });
  ids.forEach(id => { const p = apV(id), g = new T.Group(); g.position.copy(p); FRG.add(g);
    const st = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.22, 10), apDark); st.position.y = 0.11; g.add(st);
    const hd = new T.Mesh(new T.SphereGeometry(0.08, 16, 10), id === F.stop ? mStd('#e0a800', { emissive: lin('#e0a800'), emissiveIntensity: 0.4 }) : apMat); hd.position.y = 0.27; g.add(hd);
    const top = V(p.x, 0.4, p.z); stLabels.push(label('ap', id, '#8c9cab', () => top, () => S.scene === 'map' && S.mode === 'rights', 3)); });
  FR_PLANE = new T.Mesh(PGEO.jet, planeMat(MODELS.fsc.c)); FR_PLANE.scale.setScalar(2.4); FR_PLANE.castShadow = true; FRG.add(FR_PLANE);
  // Fluggäste: grüne Punkte über dem Flugzeug, wenn es Verkehr dieser Freiheit trägt
  const dots = new T.Group(); for (let i = 0; i < 6; i++) { const d = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: lin(LEG_COL.rev) })); d.position.set((i % 3 - 1) * 0.13, 0.22, (Math.floor(i / 3) - 0.5) * 0.13); dots.add(d); }
  FR_PLANE.add(dots); FR_PLANE.userData.dots = dots;
  dirty = true;
}
// Ablauf in Sekunden der Vorführung: jeder Abschnitt 6 s, Halt 2 s
const FR_LEG_S = 6, FR_STOP_S = 2;
const frLen = () => FR_LEGS.length * (FR_LEG_S + FR_STOP_S) + 1.5;
function placeFreedom(ts) {
  if (!FR_PLANE || !FR_LEGS.length) return;
  let t = ts % frLen(), i = 0;
  for (; i < FR_LEGS.length; i++) { if (t < FR_STOP_S) { t = -1; break; } t -= FR_STOP_S; if (t < FR_LEG_S) break; t -= FR_LEG_S; }
  let L, u;
  if (i >= FR_LEGS.length) { L = FR_LEGS[FR_LEGS.length - 1]; u = 1; }
  else if (t < 0) { L = FR_LEGS[i]; u = 0; }
  else { L = FR_LEGS[i]; const x = t / FR_LEG_S; u = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  arcPt(L.a, L.b, u, _p); arcPt(L.a, L.b, Math.min(1, u + 0.01), _q); if (u >= 0.99) { arcPt(L.a, L.b, 0.98, _q); _q.sub(_p).multiplyScalar(-1).add(_p); }
  FR_PLANE.position.copy(_p); FR_PLANE.position.y += 0.05; FR_PLANE.lookAt(_q.x, _q.y + 0.05, _q.z);
  FR_PLANE.userData.dots.visible = L.k === 'rev';
  FR_LEGS.forEach(q => { if (q.me) q.me.material.opacity = q === L ? (q.k === 'tech' ? 0.75 : 1) : 0.35; });
}
