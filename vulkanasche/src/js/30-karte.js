// Die Karte: Nordeuropa mit Island als Tischplatte (Kartenbild wie im Modell «Airline Business Models»), Flughäfen, Verkehr,
// die eigene Strecke Zürich – Oslo und der Vulkan.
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
  [[[-22.5, 65.6], [-20.0, 65.0], [-17.5, 64.6], [-15.0, 64.8]], 0.7],                                    // Island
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
  for (let lo = -25; lo <= 35; lo += 5) { g.strokeStyle = TH.grid; g.lineWidth = (lo % 10 ? 0.7 : 1.4) * k; g.globalAlpha = lo % 10 ? 0.6 : 1; g.beginPath(); g.moveTo(px(lo), 0); g.lineTo(px(lo), H); g.stroke(); }
  for (let la = 40; la <= 65; la += 5) { g.strokeStyle = TH.grid; g.lineWidth = (la % 10 ? 0.7 : 1.4) * k; g.globalAlpha = la % 10 ? 0.6 : 1; g.beginPath(); g.moveTo(0, pz(la)); g.lineTo(W, pz(la)); g.stroke(); }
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
