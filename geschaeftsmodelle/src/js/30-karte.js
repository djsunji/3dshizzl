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
// Gebirge als weiche Reliefschattierung (Licht von Nordwesten): Linienzüge [Länge, Breite], Breite in Grad
const RANGES = [
  [[[5.8, 44.2], [6.9, 45.6], [7.8, 46.0], [9.5, 46.4], [11.3, 46.8], [13.0, 47.1], [15.0, 47.5]], 1.5],   // Alpen
  [[[-1.8, 43.0], [0.5, 42.7], [2.6, 42.5]], 0.9],                                                       // Pyrenäen
  [[[-8.5, 42.9], [-5.5, 43.0], [-3.0, 43.1]], 0.6],                                                     // Kantabrisches Gebirge
  [[[-5.2, 40.3], [-3.8, 40.8], [-2.5, 41.2]], 0.6], [[[-3.6, 37.1], [-2.6, 37.1]], 0.6],                // Zentralkordillere, Sierra Nevada
  [[[-9.0, 30.6], [-6.0, 31.6], [-4.0, 32.6], [-1.0, 34.0], [3.0, 35.8], [7.5, 36.4]], 1.0],             // Atlas
  [[[8.0, 44.3], [10.5, 44.1], [12.6, 43.0], [14.0, 41.8], [15.8, 40.4], [16.2, 38.7]], 0.7],           // Apennin
  [[[14.5, 46.0], [16.5, 44.6], [18.5, 43.3], [20.0, 42.2], [21.0, 40.5], [21.6, 39.0]], 0.9],          // Dinariden, Pindos
  [[[18.5, 49.4], [21.5, 49.3], [24.5, 48.2], [25.8, 47.0], [25.8, 45.6], [24.0, 45.4], [22.5, 45.0]], 0.9], // Karpaten
  [[[22.5, 42.7], [25.5, 42.7], [27.0, 42.8]], 0.5],                                                     // Balkan
  [[[6.2, 58.8], [8.0, 61.0], [10.5, 62.6], [13.0, 63.8], [15.0, 65.5]], 1.2],                           // Skanden
  [[[29.0, 37.4], [32.0, 36.9], [35.0, 37.4]], 0.8], [[[3.5, 45.0], [2.8, 45.6]], 0.6], [[[-4.3, 57.0], [-5.2, 57.6]], 0.5], // Taurus, Zentralmassiv, Highlands
];
const PLATE = { w: phoneLike() ? 2048 : 3072 }; PLATE.h = Math.round(PLATE.w * MH / MW);
function phoneLike() { return Math.min(screen.width, screen.height) < 600; }
const mapTex = canvasTex(PLATE.w, PLATE.h);
const px = lon => (mx(lon) - (MCX - MW / 2)) / MW * PLATE.w, pz = lat => (mz(lat) - (MCZ - MH / 2)) / MH * PLATE.h;
function landPath(g, ox, oy) { ox = ox || 0; oy = oy || 0; g.beginPath(); for (const r of RINGS) { r.forEach((p, i) => { const X = px(p[0]) + ox, Y = pz(p[1]) + oy; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); } }
// Nur der weiche Schatten einer Form (die Form selbst liegt ausserhalb des Bildes): geht in allen Browsern
function glow(g, col, blur, path, dx, dy) { const F = 30000; g.save(); g.shadowColor = col; g.shadowBlur = blur; g.shadowOffsetX = F + (dx || 0); g.shadowOffsetY = dy || 0; g.fillStyle = '#000'; path(-F); g.restore(); }
const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256); let sd = 7; for (let i = 0; i < d.data.length; i += 4) { sd = (sd * 16807) % 2147483647; const v = sd % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
let _wc = null; const waterCv = () => { if (!_wc) { _wc = document.createElement('canvas'); _wc.width = PLATE.w; _wc.height = PLATE.h; } return _wc; };
function paintMap() {
  const g = mapTex.g, W = PLATE.w, H = PLATE.h, k = W / 2048, dk = isDark();
  // Meer: tief in der Mitte des Atlantiks, heller zur Küste
  const sg = g.createRadialGradient(W * 0.6, H * 0.42, W * 0.08, W * 0.5, H * 0.5, W * 0.85); sg.addColorStop(0, TH.sea); sg.addColorStop(1, TH.sea2);
  g.fillStyle = sg; g.fillRect(0, 0, W, H);
  // Flachwasser: weicher, heller Saum vor den Küsten, dann feine Wasserlinien wie auf alten Karten
  const fillLand = ox => { landPath(g, ox, 0); g.fill('nonzero'); };
  glow(g, TH.shallow, 40 * k, fillLand); glow(g, TH.shallow, 12 * k, fillLand);
  const o = waterCv(), og = o.getContext('2d'); og.clearRect(0, 0, W, H); og.lineJoin = 'round'; og.strokeStyle = TH.coast;
  [[34, 0.16], [20, 0.22], [9, 0.32]].forEach(([w, a]) => { og.globalCompositeOperation = 'source-over'; og.globalAlpha = a * (dk ? 0.8 : 1); og.lineWidth = w * k; landPath(og); og.stroke(); og.globalCompositeOperation = 'destination-out'; og.globalAlpha = 1; og.lineWidth = (w - 2.2) * k; landPath(og); og.stroke(); });
  og.globalCompositeOperation = 'source-over'; g.drawImage(o, 0, 0);
  // Land mit Schlagschatten nach Südosten
  g.save(); g.shadowColor = dk ? 'rgba(0,0,0,.55)' : 'rgba(20,45,80,.35)'; g.shadowBlur = 12 * k; g.shadowOffsetX = 3 * k; g.shadowOffsetY = 5 * k; g.fillStyle = TH.land; landPath(g); g.fill('nonzero'); g.restore();
  g.save(); landPath(g); g.clip('nonzero');
  // Farbe nach Breite: Wüste im Süden, grüner in der Mitte, kühl im Norden
  const lg = g.createLinearGradient(0, pz(63), 0, pz(27)); TH.belts.forEach(([la, c]) => lg.addColorStop(clamp((pz(la) - pz(63)) / (pz(27) - pz(63)), 0, 1), c));
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  // Relief: Licht von Nordwesten, Schatten nach Südosten, Grat etwas heller
  const rpath = (w, ox, oy) => (fx) => { for (const [pts, wd] of RANGES) { g.lineWidth = wd * KX / MW * W * w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => { const X = px(p[0]) + (fx || 0) + ox, Y = pz(p[1]) + oy; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke(); } };
  const strokeGlow = (col, blur, w, ox, oy) => { const F = 30000; g.save(); g.shadowColor = col; g.shadowBlur = blur * k; g.shadowOffsetX = F; g.strokeStyle = '#000'; rpath(w, ox * k, oy * k)(-F); g.restore(); };
  strokeGlow(TH.reliefDark, 26, 0.75, 7, 9); strokeGlow(TH.reliefDark, 10, 0.45, 4, 5);
  strokeGlow(TH.reliefLight, 18, 0.6, -6, -7); strokeGlow(TH.reliefLight, 6, 0.25, -2, -2);
  // Körnung wie Papier
  g.globalAlpha = dk ? 0.05 : 0.06; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.restore();
  g.strokeStyle = TH.coast; g.globalAlpha = 0.8; g.lineWidth = 1.5 * k; g.lineJoin = 'round'; landPath(g); g.stroke(); g.globalAlpha = 1;
  // Gradnetz: alle 5° fein, alle 10° etwas kräftiger
  for (let lo = -15; lo <= 35; lo += 5) { g.strokeStyle = TH.grid; g.lineWidth = (lo % 10 ? 0.7 : 1.4) * k; g.globalAlpha = lo % 10 ? 0.6 : 1; g.beginPath(); g.moveTo(px(lo), 0); g.lineTo(px(lo), H); g.stroke(); }
  for (let la = 30; la <= 60; la += 5) { g.strokeStyle = TH.grid; g.lineWidth = (la % 10 ? 0.7 : 1.4) * k; g.globalAlpha = la % 10 ? 0.6 : 1; g.beginPath(); g.moveTo(0, pz(la)); g.lineTo(W, pz(la)); g.stroke(); }
  g.globalAlpha = 1;
  // Rand der Platte: Vignette und feiner Rahmen
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.74); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dk ? 'rgba(0,0,0,.35)' : 'rgba(30,60,100,.16)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  g.strokeStyle = dk ? 'rgba(150,180,230,.35)' : 'rgba(255,255,255,.85)'; g.lineWidth = 6 * k; g.strokeRect(14 * k, 14 * k, W - 28 * k, H - 28 * k);
  g.strokeStyle = dk ? 'rgba(150,180,230,.18)' : 'rgba(40,70,110,.25)'; g.lineWidth = 1.2 * k; g.strokeRect(22 * k, 22 * k, W - 44 * k, H - 44 * k);
  mapTex.t.needsUpdate = true; dirty = true;
}
// Platte: Oberseite mit dem Bild, Kanten wie Holz/Metall, weicher Schatten darunter
const plate = new T.Mesh(new T.BoxGeometry(MW, 0.5, MH), [mStd('#3a4a60'), mStd('#3a4a60'), new T.MeshStandardMaterial({ map: mapTex.t, roughness: 0.8, metalness: 0 }), mStd('#2a3546'), mStd('#3a4a60'), mStd('#3a4a60')]);
plate.position.set(MCX, -0.25, MCZ); plate.receiveShadow = true; MAPG.add(plate);
const shTex = (() => { const t = canvasTex(256, 256), g = t.g; g.shadowColor = '#fff'; g.shadowBlur = 34; g.shadowOffsetX = 2000; g.fillStyle = '#fff'; g.fillRect(48 - 2000, 48, 160, 160); t.t.needsUpdate = true; return t.t; })();
const plateShadow = new T.Mesh(new T.PlaneGeometry(MW * 1.6, MH * 1.6), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.35, depthWrite: false }));
plateShadow.rotation.x = -Math.PI / 2; plateShadow.position.set(MCX + 0.6, -0.9, MCZ + 1.0); MAPG.add(plateShadow);
themeHooks.push(d => { paintMap(); plate.material.forEach((m, i) => { if (i !== 2) m.color.copy(lin(d ? '#121c30' : '#46586f')); }); plateShadow.material.opacity = d ? 0.3 : 0.18; });

/* ---------- Tag und Nacht: Schatten der Erde wandert mit der Uhrzeit über Europa, Lichter an den Flughäfen ---------- */
// Uhr der Karte ist Ortszeit Zürich (MEZ = UTC+1); Deklination der Sonne wie Mitte April
const SUN = { uUtc: { value: 12 }, uDec: { value: 9.5 * DEG }, uOn: { value: 1 } };
const SUN_GLSL = `uniform float uUtc, uDec, uOn;
  float nightOf(vec2 ll){ float la = radians(ll.y), H = radians((uUtc - 12.0) * 15.0 + ll.x);
    float cz = sin(la) * sin(uDec) + cos(la) * cos(uDec) * cos(H); return uOn * (1.0 - smoothstep(-0.14, 0.05, cz)); }
  vec2 llOf(vec3 w){ return vec2(${LON0.toFixed(1)} + w.x / ${KX.toFixed(6)}, ${LAT0.toFixed(1)} - w.z / ${KZ.toFixed(6)}); }`;
const nightMat = new T.ShaderMaterial({
  uniforms: Object.assign({ uCol: { value: new T.Color() }, uMax: { value: 0.3 } }, SUN),
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: SUN_GLSL + `uniform vec3 uCol; uniform float uMax; varying vec3 vW;
    void main(){ float n = nightOf(llOf(vW)); gl_FragColor = linearToOutputTexel(vec4(uCol, n * uMax)); }`,
  transparent: true, depthWrite: false,
});
const nightPl = new T.Mesh(new T.PlaneGeometry(MW, MH), nightMat); nightPl.rotation.x = -Math.PI / 2; nightPl.position.set(MCX, 0.003, MCZ); nightPl.renderOrder = 1; MAPG.add(nightPl);
const lightsMat = new T.ShaderMaterial({
  uniforms: Object.assign({ uPx: { value: 1 } }, SUN),
  vertexShader: SUN_GLSL + `uniform float uPx; attribute float sz; varying float vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = nightOf(llOf(w.xyz));
    vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv; gl_PointSize = min(sz * uPx / -mv.z, 90.0); }`,
  fragmentShader: `varying float vN; void main(){ vec2 c = gl_PointCoord - 0.5; float d = length(c); float a = smoothstep(0.5, 0.0, d); a = a * a;
    gl_FragColor = linearToOutputTexel(vec4(vec3(1.0, 0.78, 0.45) * (0.6 + 0.8 * a), a * vN)); }`,
  transparent: true, depthWrite: false, blending: T.AdditiveBlending,
});
themeHooks.push(d => { nightMat.uniforms.uCol.value.copy(lin(d ? '#00030c' : '#0c1a3c')); nightMat.uniforms.uMax.value = d ? 0.5 : 0.42; });
function setSun(tLocal) { SUN.uUtc.value = ((tLocal / 60 - 1) % 24 + 24) % 24; lightsMat.uniforms.uPx.value = renderer.getPixelRatio() * stage.clientHeight / (2 * Math.tan(camera.fov * DEG / 2)); }

/* ---------- Geometrie-Hilfen ---------- */
function mergeGeos(list) {
  let nv = 0, ni = 0; list.forEach(g => { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = list.some(g => g.attributes.color) ? new Float32Array(nv * 3) : null, ad = list.every(g => g.attributes.ad) ? new Float32Array(nv * 2) : null, idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const P = g.attributes.position, N = g.attributes.normal, Cc = g.attributes.color;
    pos.set(P.array, ov * 3); if (N) nor.set(N.array, ov * 3); if (col && Cc) col.set(Cc.array, ov * 3); if (ad) ad.set(g.attributes.ad.array, ov * 2);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi++] = g.index.array[i] + ov; else for (let i = 0; i < P.count; i++) idx[oi++] = i + ov;
    ov += P.count;
  }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (col) out.setAttribute('color', new T.BufferAttribute(col, 3)); if (ad) out.setAttribute('ad', new T.BufferAttribute(ad, 2)); out.setIndex(new T.BufferAttribute(idx, 1));
  return out;
}
const tinted = (geo, c) => { const n = geo.attributes.position.count, a = new Float32Array(n * 3), cc = lin(c); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo; };
const at = (geo, x, y, z, rx, ry, rz) => { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); geo.translate(x, y, z); return geo; };

/* ---------- Kleine Flugzeuge (Symbol, stark vergrössert): Nase nach +z ---------- */
function planeGeo(kind, col) {
  col = col || '#2f7de1';
  const L = kind === 'wide' ? 0.62 : kind === 'prop' ? 0.34 : 0.44, r = L * (kind === 'wide' ? 0.07 : 0.06), span = L * (kind === 'prop' ? 1.05 : 0.95), parts = [];
  const body = new T.CapsuleGeometry ? new T.CapsuleGeometry(r, L - 2 * r, 4, 10) : new T.CylinderGeometry(r, r, L, 10);
  parts.push(tinted(at(body, 0, 0, 0, Math.PI / 2), '#ffffff'));
  const wing = new T.BufferGeometry(), sw = kind === 'prop' ? 0.02 : 0.2, ch = L * 0.2;
  // Flügel als flaches Dreieck-Trapez mit Pfeilung
  const wv = [0, 0, ch * 0.5, span / 2, 0, ch * 0.5 - span / 2 * sw - ch * 0.55, span / 2, 0, -span / 2 * sw - ch * 0.5 + ch * 0.5 - ch * 0.15, 0, 0, -ch * 0.5];
  const wingTri = sd => { const g = new T.BufferGeometry(); const v = [0, 0, ch * 0.55, sd * span / 2, 0, -span / 2 * sw + ch * 0.05, sd * span / 2, 0, -span / 2 * sw - ch * 0.2, 0, 0, -ch * 0.55]; g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(sd > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); return g; };
  void wv; void wing;
  const thick = g => { const a = g.clone(); a.translate(0, 0.004, 0); const b = g.clone(); b.translate(0, -0.004, 0); const idx = b.index.array.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } b.setIndex(Array.from(idx)); b.computeVertexNormals(); return [a, b]; };
  [1, -1].forEach(sd => thick(wingTri(sd)).forEach(g => parts.push(tinted(at(g, 0, kind === 'prop' ? r * 0.8 : -r * 0.3, kind === 'prop' ? L * 0.08 : 0), '#e2e8ef'))));
  // Höhenleitwerk und Seitenleitwerk
  [1, -1].forEach(sd => { const g = new T.BoxGeometry(span * 0.36 / 2, 0.006, L * 0.1); parts.push(tinted(at(g, sd * span * 0.09, kind === 'prop' ? r * 1.9 : r * 0.2, -L * 0.42), col)); });
  const fin = new T.BoxGeometry(0.008, L * 0.17, L * 0.13); fin.translate(0, r + L * 0.07, -L * 0.42); parts.push(tinted(fin, col));
  // Bauchstreifen und Cockpitfenster in Airline-Farbe bzw. dunkel
  const st = new T.BoxGeometry(r * 0.5, r * 0.5, L * 0.7); st.translate(0, -r * 0.62, -L * 0.03); parts.push(tinted(st, col));
  const ck = new T.BoxGeometry(r * 1.3, r * 0.32, r * 0.5); ck.translate(0, r * 0.55, L / 2 - r * 0.9); parts.push(tinted(ck, '#1b2433'));
  // Triebwerke (Gondeln dunkel)
  const nac = kind === 'prop' ? [0.22, -0.22] : kind === 'wide' ? [0.3, -0.3] : [0.26, -0.26];
  nac.forEach(f => { const g = new T.CylinderGeometry(r * 0.55, r * 0.5, L * 0.16, 8); at(g, f * span, kind === 'prop' ? r * 0.5 : -r * 1.1, L * 0.08, Math.PI / 2); parts.push(tinted(g, '#2a3140')); });
  return mergeGeos(parts.map(g => { if (!g.index) { const n = g.attributes.position.count; g.setIndex([...Array(n).keys()]); } return g; }));
}
// Lackierung: weisser Rumpf, Leitwerk und Bauchstreifen in der Farbe der Airline (je Typ und Farbe eine Geometrie)
const PGEO = {};
const geoOf = (type, col) => { const k = (type === 'prop' || type === 'wide' ? type : 'jet') + col; return PGEO[k] || (PGEO[k] = planeGeo(type === 'prop' || type === 'wide' ? type : 'jet', col)); };
const PLANE_MAT = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.35, metalness: 0.15, envMapIntensity: 0.8 });
const planeMat = () => PLANE_MAT;

// Strecken mit Fluss: helle Pulse laufen in Flugrichtung, die Enden blenden weich aus
const FLOW = { uTime: { value: 0 } };
function flowMat(op, speed, gap) {
  return new T.ShaderMaterial({
    uniforms: { uTime: FLOW.uTime, uOp: { value: op }, uSp: { value: speed || 0.9 }, uGap: { value: gap || 2.2 }, uTint: { value: new T.Color(1, 1, 1) } },
    vertexShader: 'attribute vec3 color; attribute vec2 ad; varying vec3 vC; varying vec2 vA; void main(){ vC = color; vA = ad; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime, uOp, uSp, uGap; uniform vec3 uTint; varying vec3 vC; varying vec2 vA;
      void main(){ float s = fract(vA.x / uGap - uTime * uSp / uGap); float p = smoothstep(0.62, 0.98, s) * (1.0 - smoothstep(0.985, 1.0, s));
        float e = smoothstep(0.0, 0.35, vA.x) * smoothstep(0.0, 0.35, vA.y - vA.x);
        vec3 c = mix(vC * uTint, vec3(1.0), p * 0.55); gl_FragColor = linearToOutputTexel(vec4(c, uOp * (0.5 + 0.8 * p) * (0.35 + 0.65 * e))); }`,
    transparent: true, depthWrite: false,
  });
}
/* ---------- Netz des Modells ---------- */
const NETG = new T.Group(); MAPG.add(NETG);
let NET = null, ACS = [], AP_OBJ = {}, ROUTE_MESH = null, PICK_MESH = null, HUB_RINGS = [];
const routeMat = flowMat(0.7, 0.9, 2.4);
const pickMat = flowMat(1.0, 1.4, 1.6);
const trackMat = new T.LineBasicMaterial({ color: 0x1a2a44, transparent: true, opacity: 0.16, depthWrite: false });
const apMat = mStd('#ffffff', { roughness: 0.4 }), apDark = mStd('#1d2533', { roughness: 0.6 });
function clearGroup(g) { while (g.children.length) { const o = g.children.pop(); o.traverse(c => { if (c.geometry && !Object.values(PGEO).includes(c.geometry)) c.geometry.dispose(); }); } }
// Punkte des Bogens, auf der Karte abgeschnitten (Langstrecke verlässt die Platte)
function arcPts(a, b, n) {
  const P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, ll = gcLL(a, b, u); if (!onMap(ll[0], ll[1])) { if (P.length) break; else continue; } P.push(arcPt(a, b, u)); }
  return P;
}
function tubeOf(P, r, c) {
  if (P.length < 2) return null; const cu = new T.CatmullRomCurve3(P), L = cu.getLength(), g = new T.TubeGeometry(cu, Math.max(8, P.length * 2), r, 5, false);
  const uv = g.attributes.uv, a = new Float32Array(uv.count * 2); for (let i = 0; i < uv.count; i++) { a[i * 2] = uv.getX(i) * L; a[i * 2 + 1] = L; } g.setAttribute('ad', new T.BufferAttribute(a, 2));
  return c ? tinted(g, c) : g;
}
const apLabels = [];
function buildNet(m) {
  clearGroup(NETG); ACS = []; AP_OBJ = {}; HUB_RINGS = [];
  apLabels.forEach(o => { o.d.remove(); LB.splice(LB.indexOf(o), 1); }); apLabels.length = 0;
  NET = networkOf(m);
  // Strecken
  const tubes = NET.routes.map(r => tubeOf(arcPts(r.a, r.b, 40), r.type === 'wide' ? 0.032 : 0.024, r.col)).filter(Boolean);
  ROUTE_MESH = new T.Mesh(mergeGeos(tubes), routeMat); ROUTE_MESH.renderOrder = 2; NETG.add(ROUTE_MESH);
  // Spur am Boden unter jedem Bogen: zeigt, wo die Strecke über der Karte liegt
  const tr = []; NET.routes.forEach(r => { const P = arcPts(r.a, r.b, 40); for (let i = 0; i < P.length - 1; i++) tr.push(P[i].x, 0.006, P[i].z, P[i + 1].x, 0.006, P[i + 1].z); });
  const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(tr, 3)); NETG.add(new T.LineSegments(tg, trackMat));
  // Flughäfen: Sockel und Kopf; Drehkreuze gross mit Ring
  for (const id of NET.aps) {
    const a = AP[id]; if (!onMap(a[0], a[1])) continue;
    const hub = NET.hubs.includes(id), p = apV(id), g = new T.Group(); g.position.copy(p); NETG.add(g);
    const h = hub ? 0.5 : 0.16, rr = hub ? 0.13 : 0.07;
    const st = new T.Mesh(new T.CylinderGeometry(rr * 0.35, rr * 0.45, h, 10), apDark); st.position.y = h / 2; st.castShadow = true; g.add(st);
    const hd = new T.Mesh(new T.SphereGeometry(rr, 16, 10), hub ? mStd(hubCol(id), { emissive: lin(hubCol(id)), emissiveIntensity: 0.35 }) : apMat); hd.position.y = h + rr * 0.6; hd.castShadow = true; g.add(hd);
    const base = new T.Mesh(new T.CylinderGeometry(rr * 1.4, rr * 1.4, 0.02, 20), apDark); base.position.y = 0.01; g.add(base);
    if (hub) { const ring = new T.Mesh(new T.RingGeometry(0.62, 0.69, 48), new T.MeshBasicMaterial({ color: lin(hubCol(id)), transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
      const pulse = new T.Mesh(new T.RingGeometry(0.9, 1.0, 64), new T.MeshBasicMaterial({ color: lin(hubCol(id)), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); pulse.rotation.x = -Math.PI / 2; pulse.position.y = 0.015; g.add(pulse);
      const gl = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ map: blobTex, color: lin(hubCol(id)), transparent: true, opacity: 0.32, depthWrite: false })); gl.rotation.x = -Math.PI / 2; gl.position.y = 0.008; g.add(gl);
      HUB_RINGS.push({ id, ring, pulse }); }
    AP_OBJ[id] = { g, hub, top: V(p.x, h + rr * 1.6, p.z) };
    const o = label('ap' + (hub ? ' hub' : ''), id, hub ? hubCol(id) : '#8c9cab', () => AP_OBJ[id] ? AP_OBJ[id].top : V(0, 0, 0), () => S.scene === 'map' && S.mode === 'net' && (hub || S.codes || pickHas(id)), hub ? 1 : pickHas(id) ? 2 : 8);
    o.d.title = a[2]; apLabels.push(o);
  }
  // Lichter der Städte (nur nachts sichtbar)
  { const pos = [], sz = []; NET.aps.forEach(id => { const a = AP[id]; if (!onMap(a[0], a[1])) return; const p = apV(id); pos.push(p.x, 0.03, p.z); sz.push(NET.hubs.includes(id) ? 1.5 : 0.75); });
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); lg.setAttribute('sz', new T.Float32BufferAttribute(sz, 1));
    const pts = new T.Points(lg, lightsMat); pts.renderOrder = 4; pts.frustumCulled = false; NETG.add(pts); }
  // Flugzeuge
  for (const f of NET.F) { const me = new T.Mesh(geoOf(f.type, f.col), PLANE_MAT); me.castShadow = true; me.userData.f = f; NETG.add(me); ACS.push(me); }
  buildPick(); dirty = true;
}
function hubCol(id) { if (S.model === 'ally') { const a = ALLY.find(x => x.hub === id); if (a) return a.c; } return MODELS[S.model].c; }

/* ---------- Ein Markt (O&D) hervorgehoben: mit Umsteigen am Drehkreuz oder direkt ---------- */
const pickPath = () => (S.pick && NET ? pathOf(NET, ...S.pick.split('-')) : null) || [];
const pickHas = id => pickPath().includes(id);
function buildPick() {
  if (PICK_MESH) { NETG.remove(PICK_MESH); PICK_MESH.geometry.dispose(); PICK_MESH = null; }
  const P = pickPath(); routeMat.uniforms.uOp.value = P.length ? 0.16 : 0.7;
  if (P.length < 2) return;
  const tubes = []; for (let i = 0; i < P.length - 1; i++) { const tb = tubeOf(arcPts(P[i], P[i + 1], 48), 0.045, S.model === 'ally' ? routeCol(NET, P[i], P[i + 1]) : isDark() ? '#ffffff' : '#0f2a66'); if (tb) tubes.push(tb); }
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
  const ph = performance.now() / 2600 % 1;
  HUB_RINGS.forEach(h => { const n = ground[h.id] || 0, k = 1 + Math.min(n, 30) * 0.035; h.ring.scale.setScalar(k); h.ring.material.opacity = 0.25 + Math.min(n, 20) * 0.03;
    h.pulse.scale.setScalar(k * (0.75 + ph * 1.6)); h.pulse.material.opacity = 0.45 * (1 - ph) * smooth(ph, 0, 0.08); });
  setSun(t);
  return ground;
}


/* ---------- Strecken zählen: n Städte direkt verbunden (orange) oder über das Drehkreuz (blau) ---------- */
const COUNTG = new T.Group(); MAPG.add(COUNTG); COUNTG.visible = false;
let COUNT_N = 0;
function buildCount(n) {
  if (COUNT_N === n) return; COUNT_N = n; clearGroup(COUNTG);
  // Städte gleichmässig rund um Zürich verteilt wählen
  const hub = 'ZRH', h = AP[hub], all = SPOKES_FSC.filter(id => onMap(AP[id][0], AP[id][1]))
    .map(id => ({ id, a: Math.atan2(AP[id][0] - h[0], (AP[id][1] - h[1]) * Math.cos(47 * DEG)) })).sort((x, y) => x.a - y.a);
  const pick = []; for (let i = 0; i < n - 1; i++) pick.push(all[Math.floor(i * all.length / (n - 1))].id);
  const ids = [hub, ...pick], direct = [], spokes = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const tb = tubeOf(arcPts(ids[i], ids[j], 32), 0.022, '#f08a24'); if (tb) direct.push(tb); }
  pick.forEach(id => { const tb = tubeOf(arcPts(hub, id, 32).map(p => p.clone().setY(p.y * 0.25 + 0.04)), 0.06, '#2f7de1'); if (tb) spokes.push(tb); });
  if (direct.length) { const m = new T.Mesh(mergeGeos(direct), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })); m.renderOrder = 3; COUNTG.add(m); }
  if (spokes.length) { const m = new T.Mesh(mergeGeos(spokes), new T.MeshBasicMaterial({ vertexColors: true })); m.renderOrder = 4; COUNTG.add(m); }
  ids.forEach(id => { const p = apV(id), b = new T.Mesh(new T.SphereGeometry(id === hub ? 0.2 : 0.13, 16, 10), id === hub ? mStd('#2f7de1', { emissive: lin('#2f7de1'), emissiveIntensity: 0.4 }) : mStd('#f08a24', { emissive: lin('#f08a24'), emissiveIntensity: 0.3 })); b.position.set(p.x, 0.2, p.z); COUNTG.add(b); });
  dirty = true;
}

/* ---------- Kostenindex: zwei gleiche Flugzeuge auf derselben Strecke, CI 0 und CI 80 ---------- */
const CIG = new T.Group(); MAPG.add(CIG); CIG.visible = false;
const CI = { a: 'ZRH', b: 'LIS', slow: null, fast: null, k: 1.055 };    // CI 80 etwa 5,5 % schneller (Mach 0.80 statt 0.76)
{
  const tb = tubeOf(arcPts(CI.a, CI.b, 48), 0.035, '#5a6b80'); if (tb) { const m = new T.Mesh(tb, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false })); CIG.add(m); }
  CI.slow = new T.Mesh(geoOf('jet', '#16a34a'), PLANE_MAT); CI.fast = new T.Mesh(geoOf('jet', '#f08a24'), PLANE_MAT);
  [CI.slow, CI.fast].forEach(m => { m.scale.setScalar(3.4); m.castShadow = true; CIG.add(m); });
}
// ts in Sekunden: das schnelle Flugzeug braucht 9 s, das langsame 9 s × k, dann 2 s Pause
function placeCI(ts) {
  const T1 = 9, per = T1 * CI.k + 2.5, t = ts % per;
  [[CI.slow, T1 * CI.k, 0.55], [CI.fast, T1, -0.55]].forEach(([m, d, off]) => {
    const u = clamp(t / d, 0, 1); arcPt(CI.a, CI.b, u, _p); arcPt(CI.a, CI.b, Math.min(1, u + 0.01), _q); if (u >= 0.99) { arcPt(CI.a, CI.b, 0.98, _q); _q.sub(_p).multiplyScalar(-1).add(_p); }
    // seitlich versetzt, damit beide zu sehen sind
    const dx = _q.x - _p.x, dz = _q.z - _p.z, L = Math.hypot(dx, dz) || 1; m.position.set(_p.x - dz / L * off, _p.y + 0.05, _p.z + dx / L * off); m.lookAt(_q.x - dz / L * off, _q.y + 0.05, _q.z + dx / L * off);
  });
  return t;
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
  FR_LEGS.forEach(L => { const tb = tubeOf(arcPts(L.a, L.b, 48), L.k === 'rev' ? 0.05 : 0.03, L.k === 'own' ? '#eef3f9' : LEG_COL[L.k]); if (!tb) return; const me = new T.Mesh(tb, flowMat(L.k === 'tech' ? 0.55 : 0.9, 1.2, 1.4)); me.renderOrder = 3; FRG.add(me); L.me = me;
    const ol = tubeOf(arcPts(L.a, L.b, 48), (L.k === 'rev' ? 0.05 : 0.03) * 1.7); if (ol) { const o = new T.Mesh(ol, new T.MeshBasicMaterial({ color: 0x1d2a40, transparent: true, opacity: 0.22, depthWrite: false })); o.renderOrder = 2; FRG.add(o); } });
  const ids = new Set(); FR_LEGS.forEach(L => { ids.add(L.a); ids.add(L.b); });
  ids.forEach(id => { const p = apV(id), g = new T.Group(); g.position.copy(p); FRG.add(g);
    const st = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 0.22, 10), apDark); st.position.y = 0.11; g.add(st);
    const hd = new T.Mesh(new T.SphereGeometry(0.08, 16, 10), id === F.stop ? mStd('#e0a800', { emissive: lin('#e0a800'), emissiveIntensity: 0.4 }) : apMat); hd.position.y = 0.27; g.add(hd);
    const top = V(p.x, 0.4, p.z); stLabels.push(label('ap', id, '#8c9cab', () => top, () => S.scene === 'map' && S.mode === 'rights', 3)); });
  FR_PLANE = new T.Mesh(geoOf('jet', MODELS.fsc.c), PLANE_MAT); FR_PLANE.scale.setScalar(2.4); FR_PLANE.castShadow = true; FRG.add(FR_PLANE);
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
  FR_LEGS.forEach(q => { if (q.me) q.me.material.uniforms.uOp.value = q === L ? (q.k === 'tech' ? 0.75 : 1) : 0.35; });
}
