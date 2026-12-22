// Übernommen aus grenzschicht/src/js/30-kanal.js, Farben für die sRGB-Ausgabe umgerechnet.
// Windkanal: Düse mit Gleichrichter, offene Messstrecke mit dunkler Rückwand (Rauch und Farben heben sich ab), Diffusor mit Gebläse, Halle.
// Wände der Messstrecke zeigen nach innen und verschwinden von aussen gesehen, so sieht jede Kamera hinein.
const TUN = group(scene), hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const YB = -5.2, YT = 5.2, XA = -13, XE = 17;
const TM = {
  back: new T.MeshStandardMaterial({ color: lin('#14233c'), roughness: 0.75, metalness: 0.15 }),
  floor: new T.MeshStandardMaterial({ color: lin('#24344f'), roughness: 0.55, metalness: 0.3 }),
  shell: new T.MeshStandardMaterial({ color: lin('#e3e9f0'), roughness: 0.42, metalness: 0.25 }),
  navy: new T.MeshStandardMaterial({ color: lin('#0b2350'), roughness: 0.4, metalness: 0.35 }),
  steel: new T.MeshStandardMaterial({ color: lin('#97a4b5'), roughness: 0.35, metalness: 0.75 }),
  led: new T.MeshBasicMaterial({ color: lin('#eef6ff') }),
  inside: new T.MeshStandardMaterial({ color: lin('#1b2b46'), roughness: 0.7, metalness: 0.2, side: T.BackSide }),
};
// Rückwand mit feinem Raster (Teilstriche alle halbe Einheit)
const wallTex = canvasTex(1024, 512);
{ const g = wallTex.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,10,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i <= 30; i++) { g.fillStyle = i % 5 ? 'rgba(120,160,220,0.20)' : 'rgba(140,185,245,0.42)'; g.fillRect(i * 1024 / 30 - 0.5, 0, i % 5 ? 1 : 2, 512); } for (let j = 0; j <= 10; j++) { g.fillStyle = 'rgba(120,160,220,0.20)'; g.fillRect(0, j * 51.2 - 0.5, 1024, 1); } }
TM.back.map = wallTex.t;
function plane(w, h, mat, parent, pos, rot) { return mesh(new T.PlaneGeometry(w, h), mat, parent, pos, rot); }
// Mantel aus Rechtecken bei x, halbe Höhe hy, halbe Tiefe hz um die Mitte zc
function loft(secs, zc, mat, parent) {
  const pos = [], idx = [], R = 6;
  // Ring im Umlauf: y = cos, z = sin
  const rr = (hy, hz) => { const p = [], r = Math.min(hy, hz) * 0.12, cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; cs.forEach(([sy, sz], q) => { for (let k = 0; k <= R; k++) { const a = (q * 90 + k * 90 / R) * DEG; const cy = sy * (hy - r), cz = sz * (hz - r), c = Math.cos(a + 0), s = Math.sin(a + 0); p.push([cy + r * c, cz + r * s]); } }); return p; };
  const n = rr(1, 1).length; secs.forEach(([x, hy, hz]) => rr(hy, hz).forEach(([y, z]) => pos.push(x, y, zc + z)));
  for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return mesh(g, mat, parent);
}
const FANS = [];
function makeTunnel(zb, zf) {
  const g = group(TUN), zc = (zb + zf) / 2, D = zf - zb, L = XE - XA, xc = (XA + XE) / 2, H = YT - YB, top = group(g);
  plane(L, H, TM.back, g, [xc, 0, zb]);
  plane(L, D, TM.floor, g, [xc, YB, zc], [-Math.PI / 2, 0, 0]);
  plane(L, D, TM.floor, top, [xc, YT, zc], [Math.PI / 2, 0, 0]);
  for (let k = 0; k < 2; k++) { mesh(new T.BoxGeometry(L - 2, 0.06, 0.32), TM.led, top, [xc, YT - 0.05, zb + D * (k ? 0.72 : 0.3)]); }
  // Rahmen und Träger aussen, Fensterkante vorne
  for (const x of [XA, XE]) { for (const y of [YB - 0.2, YT + 0.2]) mesh(new T.BoxGeometry(0.5, 0.4, D + 0.6), TM.navy, y > 0 ? top : g, [x, y, zc]); mesh(new T.BoxGeometry(0.5, H + 0.8, 0.4), TM.navy, g, [x, 0, zb - 0.2]); mesh(new T.BoxGeometry(0.5, H + 0.8, 0.4), TM.navy, g, [x, 0, zf + 0.1]); }
  mesh(new T.BoxGeometry(L, 0.4, 0.4), TM.navy, g, [xc, YB - 0.2, zf + 0.1]); mesh(new T.BoxGeometry(L, 0.4, 0.4), TM.navy, top, [xc, YT + 0.2, zf + 0.1]);
  mesh(new T.BoxGeometry(L, 0.4, D), TM.shell, g, [xc, YB - 0.42, zc]);
  // Düse: aussen hell, innen dunkel
  const noz = [], NZ = 18; for (let i = 0; i <= NZ; i++) { const u = i / NZ, k = 1 + 0.62 * (1 - smooth(u, 0, 1)); noz.push([XA - 11 + 11 * u, H / 2 * k + 0.02, D / 2 * k + 0.02]); }
  loft([[XA - 15, H / 2 * 1.62, D / 2 * 1.62], ...noz], zc, TM.shell, g); loft([[XA - 15, H / 2 * 1.6, D / 2 * 1.6], ...noz.map(q => [q[0], q[1] - 0.04, q[2] - 0.04])], zc, TM.inside, g);
  mesh(new T.BoxGeometry(0.4, H * 1.66, D * 1.66), new T.MeshStandardMaterial({ map: honey(), color: 0x8fa2bb, roughness: 0.6, metalness: 0.4 }), g, [XA - 14.6, 0, zc]);
  for (const x of [XA - 15, XA - 11, XA]) loft([[x - 0.2, H / 2 * (x < XA ? 1.62 : 1) + 0.28, D / 2 * (x < XA ? 1.62 : 1) + 0.28], [x + 0.2, H / 2 * (x < XA ? 1.62 : 1) + 0.28, D / 2 * (x < XA ? 1.62 : 1) + 0.28]], zc, TM.navy, g);
  // Diffusor und Gebläse
  const R = Math.max(H, D) * 0.5 * 1.18, dif = [[XE, H / 2, D / 2], [XE + 13, H / 2 * 1.3, D / 2 * 1.22]];
  loft(dif, zc, TM.shell, g); loft(dif.map(q => [q[0], q[1] - 0.05, q[2] - 0.05]), zc, TM.inside, g);
  const cy = mesh(new T.CylinderGeometry(R, R, 6, 56, 1, true), TM.shell, g, [XE + 16, 0, zc], [0, 0, Math.PI / 2]); cy.material = TM.shell.clone(); cy.material.side = T.DoubleSide;
  for (const x of [XE + 13, XE + 19]) mesh(new T.TorusGeometry(R, 0.22, 10, 56), TM.navy, g, [x, 0, zc], [0, Math.PI / 2, 0]);
  const fan = group(g, [XE + 17.6, 0, zc]); mesh(new T.SphereGeometry(R * 0.26, 28, 18), TM.navy, fan).scale.x = 1.3;
  const bl = new T.BoxGeometry(0.12, R * 0.72, R * 0.2); for (let k = 0; k < 9; k++) { const p = group(fan); p.rotation.x = k / 9 * TAU; mesh(bl, TM.steel, p, [0, R * 0.6, 0], [0, 0.75, 0]); }
  FANS.push(fan);
  // Stützen
  for (const x of [XA - 13, XA - 2, xc, XE - 1, XE + 16]) for (const z of [zc - D * 0.38, zc + D * 0.38]) mesh(new T.BoxGeometry(0.5, 12, 0.5), TM.steel, g, [x, YB - 6.2, z]);
  g.userData.top = top; return g;
}
let _honey = null;
function honey() { if (_honey) return _honey; const c = canvasTex(256, 256), g = c.g; g.fillStyle = '#5b6b82'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#121c2e'; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6; g.lineTo(i * 28.4 + (j % 2 ? 14.2 : 0) + 14 * Math.cos(a), j * 28.4 + 14 * Math.sin(a)); } g.fill(); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(4, 4); return _honey = c.t; }
const ZB = -4.6, ZF = 2.4;                        // Profil: Rückwand und Schnittebene
const TUN1 = makeTunnel(ZB, 4.4);
// Hallenboden
const hall = plane(400, 400, new T.MeshStandardMaterial({ color: lin('#b9c5d3'), roughness: 0.95, metalness: 0, envMapIntensity: 0.25 }), TUN, [0, -17, 0], [-Math.PI / 2, 0, 0]);
{ const t = canvasTex(512, 512), g = t.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(20,35,60,${0.03 * hash(i)})`; g.fillRect(hash(i + 1) * 512, hash(i + 2) * 512, 4 + 40 * hash(i + 3), 2 + 20 * hash(i + 4)); } g.strokeStyle = 'rgba(20,40,80,.22)'; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); t.t.wrapS = t.t.wrapT = T.RepeatWrapping; t.t.repeat.set(40, 40); hall.material.map = t.t;
  for (const z of [22, -24]) plane(120, 0.6, new T.MeshBasicMaterial({ color: 0xe0a32c }), TUN, [0, -16.95, z], [-Math.PI / 2, 0, 0]); }
themeHooks.push(d => { hall.material.color.copy(lin(TH.floor)); TM.shell.color.copy(lin(d ? '#8793a5' : '#c3ccd7')); });

/* ---------- Rauch in abgelöster Strömung: Schichten mit wanderndem, wirbelndem Rauschen (keine Kugeln) ---------- */
const smokeU = { uT: { value: 0 } };
function smokeMat(op, scale, col) {
  return new T.ShaderMaterial({ uniforms: { uT: smokeU.uT, uA: { value: op }, uK: { value: scale || 1 }, uC: { value: new T.Color(col || '#ff5a68') } }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute float aV; attribute float aF; varying vec3 vP; varying float vV; varying float vF; void main(){ vP = position; vV = aV; vF = aF; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uA; uniform float uK; uniform vec3 uC; varying vec3 vP; varying float vV; varying float vF;
float h3(vec3 p){ p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 p = vP * uK; float t = uT;
  // oben mit der Strömung, unten zurück nach vorne
  float sh = (vV - 0.35) * 1.6;
  vec3 q = vec3(p.x * 1.1 - t * 1.5 * sh, p.y * 1.5, p.z * 0.8 + t * 0.25);
  float a = n3(q * 1.3), b = n3(q * 1.3 + vec3(5.2, 1.3, 2.8));
  vec3 w = q + vec3(a - 0.5, b - 0.5, 0.0) * 2.4;
  float n = 0.55 * n3(w * 1.7 + vec3(0.0, 0.0, t * 0.4)) + 0.30 * n3(w * 3.6) + 0.15 * n3(w * 7.5);
  float d = smoothstep(0.30, 0.68, n), e = smoothstep(0.0, 0.10, vV) * (1.0 - smoothstep(0.80, 1.0, vV + (n - 0.5) * 0.25));
  vec3 c = mix(uC * 0.62, mix(uC, vec3(1.0), 0.62), d);
  gl_FragColor = vec4(c, uA * (0.28 + 0.72 * d) * max(e, 0.0) * vF);
}` });
}
// Streifen zwischen zwei Linien (Punktlisten gleicher Länge) bei mehreren z; fade(u) = Deckkraft längs
function smokeStrip(geo, slices, NV, at, fade) {
  const pos = [], v = [], f = [], idx = []; let base = 0;
  for (const s of slices) {
    const n = s.n; for (let i = 0; i < n; i++) for (let k = 0; k <= NV; k++) { const p = at(s, i / (n - 1), k / NV); pos.push(p[0], p[1], p[2]); v.push(k / NV); f.push(fade(i / (n - 1), s)); }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < NV; k++) { const a = base + i * (NV + 1) + k, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    base += n * (NV + 1);
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aV', new T.Float32BufferAttribute(v, 1)); geo.setAttribute('aF', new T.Float32BufferAttribute(f, 1)); geo.setIndex(idx); geo.boundingSphere = new T.Sphere(V(0, 0, 0), 60);
}

/* ---------- Wollfäden: dünne Stäbchen, anliegend ruhig nach hinten, abgelöst wild ---------- */
const tuftGeo = (() => { const g = new T.CylinderGeometry(0.014, 0.022, 1, 6); g.translate(0, 0.5, 0); return g; })();
const _q = new T.Quaternion(), _m = new T.Matrix4(), _s = V(1, 1, 1), _up = V(0, 1, 0), _d = V(0, 0, 0), _p = V(0, 0, 0), _qc = new T.Color();
function tufts(n, parent) { const m = new T.InstancedMesh(tuftGeo, new T.MeshBasicMaterial({ color: 0xffffff }), n); m.frustumCulled = false; m.setColorAt(0, _qc.set('#fff')); parent.add(m); return m; }
function setTuft(m, i, p, d, len, col) { _q.setFromUnitVectors(_up, _d.copy(d).normalize()); _s.set(1, len, 1); _m.compose(p, _q, _s); m.setMatrixAt(i, _m); m.setColorAt(i, _qc.set(col)); }

/* ---------- Hintergrund der Halle ---------- */
const halU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() } };
const HSKY = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({
  uniforms: halU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; varying vec3 vD;
void main(){ vec3 d = normalize(vD); float h = d.y; vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.6)) : mix(uHor, uBot, smoothstep(0.0, 0.35, -h));
  float lamp = smoothstep(0.86, 0.9, h) * 0.25; gl_FragColor = vec4(c + lamp, 1.0); }`,
}));
HSKY.frustumCulled = false; HSKY.renderOrder = -10; TUN.add(HSKY);
const HFOG = new T.Fog(0xffffff, 70, 260);
themeHooks.push(() => { halU.uTop.value.set(TH.top); halU.uHor.value.set(TH.hor); halU.uBot.value.set(TH.bot); HFOG.color.copy(lin(TH.hor)); });
