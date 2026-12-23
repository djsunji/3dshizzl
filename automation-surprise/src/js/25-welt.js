// Welt (aus warnsysteme/src/js/25-welt.js): Ackerland weit unter dem Flugzeug (Shader aus reichweite/, alles nach Pixelgrösse gefiltert), Volumenwolken, die
// vorbeiziehen, und der Flughafen für die Landung. Das Flugzeug bleibt im Ursprung, die Welt bewegt sich darunter weg
// (WPOS = Ort des Flugzeugs in Metern), so bleibt auch nach langem Flug alles ruhig.
const WPOS = V(0, 3048, 0);
const NOISE_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.9375; }
float fb6(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++){ s += a * vn(p); p = p * 2.03 + vec2(7.3, 1.9); a *= 0.5; } return s / 0.984; }
float rg(vec2 p){ float s = 0.0, a = 0.55; for (int i = 0; i < 4; i++){ float n = 1.0 - abs(vn(p) * 2.0 - 1.0); s += a * n * n; p = p * 2.1 + 3.1; a *= 0.5; } return s; }`;
// Ackerland (in Metern): Felder in Streifen (Wiese, Getreide, Stoppeln, Acker, Mais), Ränder,
// Hecken und Feldwege, Waldstücke mit scharfem Rand, Dörfer mit Dächern und Gärten, Fluss mit Ufergehölz, Hauptstrasse.
// Alles nach Pixelgrösse gefiltert (pm = Meter je Pixel): feine Linien werden schwächer statt zu flimmern.
const FARM_GLSL = `
uniform float uWood; uniform vec4 uBox;
float rim(vec2 m){ vec2 a = min(m - uBox.xz, uBox.yw - m); return 1.0 - smoothstep(0.0, 15000.0, min(a.x, a.y)); }   // Rand der echten Höhen: läuft in Dunst aus
float gVil;
float lin(float d, float w, float pm){ return clamp((w - d) / pm + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / pm); }
vec3 crop(float k){
  if (k < 0.28) return vec3(0.30, 0.44, 0.17);
  if (k < 0.42) return vec3(0.41, 0.52, 0.21);
  if (k < 0.54) return vec3(0.71, 0.63, 0.35);
  if (k < 0.63) return vec3(0.62, 0.57, 0.40);
  if (k < 0.73) return vec3(0.45, 0.36, 0.25);
  if (k < 0.86) return vec3(0.21, 0.35, 0.12);
  return vec3(0.53, 0.56, 0.27);
}
vec3 farm(vec2 p, float px){
  vec2 q = p * 1852.0; float pm = max(px * 1852.0, 0.05);
  vec3 avg = vec3(0.43, 0.48, 0.23);
  // Blöcke zwischen Wegen (leicht gedreht, Reihen versetzt), darin Streifen quer oder längs
  vec2 r = mat2(0.958, 0.287, -0.287, 0.958) * q;
  vec2 bs = vec2(560.0, 340.0);
  float row = floor(r.y / bs.y); r.x += h21(vec2(row, 7.1)) * bs.x;
  vec2 bc = floor(r / bs), bf = fract(r / bs);
  float dir = step(0.5, h21(bc + 5.3)), n = floor(mix(3.0, 9.0, h21(bc + 2.9)));
  float ac = mix(bf.y, bf.x, dir) * n, si = floor(ac), sf = fract(ac), sw = mix(bs.y, bs.x, dir) / n;
  vec3 c = crop(h21(bc * 1.7 + vec2(si * 3.1, si * 0.7) + 0.5));
  float near = 1.0 - smoothstep(2.0, 9.0, pm);
  c *= 0.93 + 0.14 * vn(q / 40.0 + si * 7.0) * (1.0 - smoothstep(10.0, 40.0, pm)) + 0.04 * sin(mix(r.y, r.x, 1.0 - dir) * 0.35) * near;
  c = mix(c, c * 0.72, lin(min(sf, 1.0 - sf) * sw, 0.9, pm) * 0.7);                          // Feldränder
  // Ränder der Blöcke: Hecken (dunkel) oder Feldwege (hell), je Kante zufällig
  float ex = min(bf.x, 1.0 - bf.x) * bs.x, ez = min(bf.y, 1.0 - bf.y) * bs.y;
  vec2 ix = vec2(bc.x + step(0.5, bf.x), bc.y), iz = vec2(bc.x, bc.y + step(0.5, bf.y));
  float hedge = max(lin(ex, 4.0, pm) * step(0.55, h21(ix + 9.3)), lin(ez, 4.0, pm) * step(0.6, h21(iz + 4.1)));
  float track = max(lin(ex, 1.8, pm) * step(h21(ix + 9.3), 0.55) * step(0.45, h21(ix + 2.2)), lin(ez, 1.8, pm) * step(h21(iz + 4.1), 0.6) * step(0.3, h21(iz + 8.8)));
  c = mix(c, vec3(0.63, 0.60, 0.50), track * 0.85);
  c = mix(c, vec3(0.13, 0.22, 0.09) * (0.8 + 0.4 * vn(q / 5.0)), hedge * 0.9);
  // aus der Ferne: Mittelwert der Streifen, dann der Blöcke
  c = mix(avg * (0.88 + 0.24 * h21(bc)), c, 1.0 - smoothstep(sw * 0.3, sw * 1.2, pm));
  c = mix(avg, c, 1.0 - smoothstep(180.0, 600.0, pm));
  // Wald: grosse Stücke mit scharfem Rand, am Rand Laubbäume, aus der Nähe Baumkronen
  float fn = fb(p * 1.25 + vec2(4.2, 1.3)) * 0.86 + fb(p * 4.6 + 1.1) * 0.14, aa = fwidth(fn) + 1e-4;
  float fo = smoothstep(0.585 - aa, 0.585 + aa, fn) * uWood;
  vec3 wood = mix(vec3(0.085, 0.15, 0.07), vec3(0.15, 0.24, 0.10), vn(q / 70.0));
  wood = mix(vec3(0.20, 0.31, 0.12), wood, smoothstep(0.585, 0.595, fn));
  wood *= 1.0 + (vn(q / 6.0) - 0.5) * 0.7 * (1.0 - smoothstep(1.5, 6.0, pm));
  // Dörfer: Häuser mit roten und grauen Dächern, Gärten, Strassen; aus der Ferne ein Mittelwert
  vec2 vc = floor(q / 2600.0), vo = (vec2(h21(vc + 1.3), h21(vc + 7.9)) - 0.5) * 1300.0, vp = q - (vc + 0.5) * 2600.0 - vo;
  float vr = 170.0 + 260.0 * h21(vc + 4.4);
  float vil = step(0.42, h21(vc + 3.3)) * (1.0 - smoothstep(vr * 0.7, vr, length(vp) + (vn(q / 90.0) - 0.5) * 140.0));
  vec2 ls = vec2(30.0, 24.0), lc = floor(r / ls), lf = fract(r / ls) - 0.5;
  float hk = h21(lc + 2.2), street = step(mod(lc.y, 4.0), 0.5);
  vec2 hs = vec2(0.2 + 0.14 * h21(lc + 5.1), 0.18 + 0.12 * h21(lc + 6.7));
  float house = step(abs(lf.x), hs.x) * step(abs(lf.y), hs.y) * step(0.22, hk) * (1.0 - street);
  vec3 roof = hk < 0.5 ? vec3(0.58, 0.31, 0.22) : hk < 0.7 ? vec3(0.66, 0.40, 0.28) : hk < 0.85 ? vec3(0.40, 0.40, 0.42) : vec3(0.64, 0.62, 0.60);
  vec3 vcol = mix(vec3(0.34, 0.46, 0.20) * (0.85 + 0.3 * vn(q / 9.0)), roof, house);
  vcol = mix(vcol, vec3(0.52, 0.52, 0.52), street * 0.9);
  vcol = mix(vec3(0.50, 0.45, 0.37), vcol, 1.0 - smoothstep(3.0, 9.0, pm));
  gVil = vil;
  // Fluss mit Ufergehölz (südlich des Flughafens), Hauptstrasse (nördlich)
  float zr = (0.95 + 0.22 * sin(p.x * 0.8 + 0.6) + 0.10 * sin(p.x * 2.1 + 1.7) + 0.04 * sin(p.x * 5.3)) * 1852.0, dr = abs(q.y - zr);
  float riv = lin(dr, 20.0, pm), bank = lin(dr, 60.0, pm) * (1.0 - riv) * (0.6 + 0.4 * step(0.35, vn(q / 50.0)));
  float zs = (-1.25 + 0.06 * sin(p.x * 0.7 + 2.0)) * 1852.0, road = lin(abs(q.y - zs), 4.0, pm);
  vec3 col = mix(c, wood, fo);
  col = mix(col, vcol, vil);
  col = mix(col, vec3(0.12, 0.21, 0.09) * (0.8 + 0.4 * vn(q / 6.0)), bank);
  col = mix(col, vec3(0.33, 0.50, 0.53) * (0.9 + 0.15 * vn(q / 30.0)), riv);
  col = mix(col, vec3(0.38, 0.38, 0.40), road);
  return col;
}`;

const groundU = { uFog: { value: new T.Color() }, uOff: { value: new T.Vector2() }, uDark: { value: 0 }, uLight: { value: 1 }, uSun: { value: SUN }, uApt: { value: new T.Vector3(1e7, 0, 0) }, uVis: { value: 30000 }, uWood: { value: 1 }, uBox: { value: new T.Vector4(-1e8, 1e8, -1e8, 1e8) } };
// Netz: unter dem Flugzeug feine Dreiecke, nach aussen gröbere (zwei riesige Dreiecke werden nah an der Kamera falsch abgeschnitten)
function groundGeo() {
  const v = [0]; let x = 0, st = 60; while (x < 95000) { x += st; if (x > 600) st *= 1.3; v.push(x, -x); }
  const a = v.sort((p, q) => p - q), n = a.length, pos = new Float32Array(n * n * 3), idx = [];
  a.forEach((z, j) => a.forEach((u, i) => { const o = (j * n + i) * 3; pos[o] = u; pos[o + 2] = z; }));
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const k = j * n + i; idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const ground = new T.Mesh(groundGeo(), new T.ShaderMaterial({
  uniforms: groundU, depthWrite: false, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uFog; uniform vec2 uOff; uniform float uDark; uniform float uLight; uniform vec3 uSun; uniform vec3 uApt; uniform float uVis; varying vec3 vW;
${NOISE_GLSL}
${FARM_GLSL}
void main(){
  vec2 m = vW.xz + uOff, p = m / 1852.0; gVil = 0.0;
  float d = length(cameraPosition - vW), px = length(fwidth(p));
  vec3 c = farm(p, px);
  // Flughafen: Gras um die Piste (uApt: Schwelle x, Länge)
  vec2 q = vec2(m.x - uApt.x, m.y); float ap = smoothstep(-900.0, -780.0, q.x) * (1.0 - smoothstep(uApt.y + 300.0, uApt.y + 420.0, q.x)) * smoothstep(-330.0, -260.0, q.y) * (1.0 - smoothstep(470.0, 560.0, q.y));
  vec3 gr = vec3(0.36, 0.47, 0.22) * (0.9 + 0.12 * vn(m / 7.0) + 0.1 * step(0.5, fract(m.y / 36.0)));
  c = mix(c, gr, ap);
  float rel = fb(p / 3.0 + 5.0); c *= 0.86 + 0.26 * rel;
  c *= (0.62 + 0.62 * uSun.y) * uLight;
  c = mix(c, c * vec3(0.16, 0.19, 0.32), uDark);
  c += vec3(1.0, 0.72, 0.4) * gVil * uDark * (0.2 + 0.6 * step(0.62, vn(m / 14.0)) * (1.0 - smoothstep(4.0, 20.0, px * 1852.0))) * (1.0 - ap);
  float hz = 1.0 - exp(-pow(d / uVis, 1.35));
  gl_FragColor = vec4(mix(c, uFog, clamp(max(hz, rim(m)), 0.0, 1.0)), 1.0);
}`,
}));
ground.frustumCulled = false; ground.renderOrder = -5; scene.add(ground);

/* ---------- Volumenwolken (gemeinsam/volumenwolken.js): fünf Formen, 26 Kopien in einem Kasten von 44 km um das Flugzeug ---------- */
const CU = (() => {
  let sd = 77; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, BOX = 44000, BASE = 1050, list = [];
  const phoneC = matchMedia('(pointer: coarse)').matches, U = { uOp: { value: 0.96 }, uDark: { value: 0 }, uSun: { value: SUN.clone() } }, forms = [];
  for (let f = 0; f < 5; f++) {
    const s = 520 + R() * 480, L = [], n = Math.round(9 + s / 90);
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), a = R() * TAU, d = s * (1 - 0.6 * u) * Math.sqrt(R()) * 1.05, r = s * (0.44 - 0.18 * u) * (0.8 + 0.4 * R());
      L.push([Math.cos(a) * d * 1.4, r * 0.35 + s * 0.6 * u * (0.8 + 0.4 * R()), Math.sin(a) * d, r * 1.35, r * 0.95, r * 1.15, clamp(0.15 + 0.8 * Math.pow(u, 0.7) - 0.15 * d / s, 0.05, 1), 0]);
    }
    const v = makeVolumenWolke(T, L, { renderer, uniforms: U, steps: phoneC ? 40 : 64, res: 48, density: 0.05 });
    if (!v) break; v.mesh.raycast = () => {}; forms.push({ v, s });
  }
  if (forms.length < 5) return { step() {}, show() {}, list, on: false };
  const st = (() => { const K = canvasTex(128, 128), g = K.g, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); K.t.needsUpdate = true; return K.t; })();
  const N = phoneC ? 16 : 26;
  for (let i = 0; i < N; i++) {
    const f = forms[i % 5], m = f.v.mesh.clone(); m.onBeforeRender = () => {}; m.material.side = T.FrontSide; m.renderOrder = 1; scene.add(m);
    list.push({ m, s: f.s, x: (R() - 0.5) * BOX, z: (R() - 0.5) * BOX, y: BASE + R() * 200 });
  }
  const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2);
  const sh = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.3, depthWrite: false, depthTest: false, color: '#000000' }), N);
  sh.frustumCulled = false; sh.renderOrder = -4; scene.add(sh);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), p = V(0, 0, 0), wr = v => ((v + BOX / 2) % BOX + BOX) % BOX - BOX / 2;
  themeHooks.push(d => { U.uDark.value = d ? 1 : 0; sh.visible = !d; });
  return { list, on: true, show(v) { list.forEach(c => { c.m.visible = v; }); sh.visible = v && !isDark(); }, step() {
    list.forEach((c, i) => {
      const x = wr(c.x - WPOS.x), z = wr(c.z - WPOS.z); c.m.position.set(x, c.y - WPOS.y, z);
      p.set(x - SUN.x / SUN.y * c.y, -WPOS.y + 1, z - SUN.z / SUN.y * c.y); sc.set(c.s * 3, 1, c.s * 2.5); m4.compose(p, q, sc); sh.setMatrixAt(i, m4);
    });
    sh.instanceMatrix.needsUpdate = true;
  } };
})();

/* ---------- Flughafen für die Landung: Piste 27 (3,000 m), Rollweg, Vorfeld, Gebäude, Randfeuer, PAPI ---------- */
const APT = group(scene); APT.visible = false;
let RWX = 0;                           // Schwelle der gerade gezeigten Piste (m)
const RWY_TEX = (function () {
  const c = canvasTex(256, 4096), g = c.g, W = 256, H = 4096, mpp = 3000 / H;   // Meter pro Pixel längs
  g.fillStyle = '#3b3f45'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? 255 : 0},${Math.random() < 0.5 ? 255 : 0},255,0.03)`; g.fillRect(Math.random() * W, Math.random() * H, 3, 8); }
  const Y = m => H - m / mpp;            // Pixel-Zeile für Meter ab der Schwelle (Schwelle unten)
  g.fillStyle = '#f4f4f0';
  // Randlinien
  g.fillRect(4, 0, 5, H); g.fillRect(W - 9, 0, 5, H);
  // Schwellenbalken (8 + 8) und Zahl 27
  for (let i = 0; i < 16; i++) { const x = 14 + i * 14.6 + (i >= 8 ? 6 : 0); g.fillRect(x, Y(36), 9, 30 / mpp); }
  g.save(); g.translate(W / 2, Y(70)); g.scale(1, 3.2); g.font = '700 78px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('27', 0, 0); g.restore();
  g.save(); g.translate(W / 2, Y(3000 - 70)); g.rotate(Math.PI); g.scale(1, 3.2); g.font = '700 78px "Barlow Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('09', 0, 0); g.restore();
  for (let i = 0; i < 16; i++) { const x = 14 + i * 14.6 + (i >= 8 ? 6 : 0); g.fillRect(x, Y(3000 - 6), 9, 30 / mpp); }
  // Mittellinie
  for (let m = 130; m < 2870; m += 50) g.fillRect(W / 2 - 2, Y(m + 30), 4, 30 / mpp);
  // Zielpunkt (300 m) und Aufsetzzone
  for (const sd of [-1, 1]) { g.fillRect(W / 2 + sd * 46 - (sd < 0 ? 22 : 0), Y(345), 22, 45 / mpp); for (const m of [150, 450, 600, 750, 900]) for (let j = 0; j < (m < 500 ? 3 : m < 700 ? 2 : 1); j++) g.fillRect(W / 2 + sd * (30 + j * 12) - (sd < 0 ? 6 : 0), Y(m + 22), 6, 22 / mpp); }
  for (const sd of [-1, 1]) for (const m of [2550, 2400, 2250, 2100]) g.fillRect(W / 2 + sd * 34 - (sd < 0 ? 6 : 0), Y(3000 - m + 22), 6, 22 / mpp);
  c.t.anisotropy = 16; c.t.encoding = T.sRGBEncoding;
  return c.t;
})();
const flatM = (c, o) => mStd(c, Object.assign({ roughness: 0.95, metalness: 0, envMapIntensity: 0.25, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }, o));
const RUNWAY = mesh(new T.PlaneGeometry(45, 3000), flatM('#ffffff', { map: RWY_TEX }), APT);
RUNWAY.geometry.rotateX(-Math.PI / 2); RUNWAY.geometry.rotateY(-Math.PI / 2); RUNWAY.position.set(1500, 0.05, 0); RUNWAY.renderOrder = -2;
(() => {
  const asph = flatM('#4a4f57'), conc = flatM('#8f959c'), ylw = new T.MeshBasicMaterial({ color: lin('#d9ab14'), depthWrite: false });
  const flat = (w, d, m, x, z, o) => { const q = mesh(new T.PlaneGeometry(w, d), m, APT, [x, 0.03, z], [-Math.PI / 2, 0, 0]); q.renderOrder = o || -3; return q; };
  flat(3040, 60, flatM('#59614e'), 1500, 0, -3.5);
  flat(3000, 23, asph, 1500, 190); for (const x of [12, 700, 1500, 2300, 2988]) flat(23, 170, asph, x, 105); flat(820, 170, conc, 1500, 330);
  flat(3000, 0.6, ylw, 1500, 190, -2);
  const wall = mStd('#dfe3e8', { roughness: 0.6 }), roof = mStd('#8e98a4', { roughness: 0.7 }), glass = mStd('#2b3d55', { roughness: 0.15, metalness: 0.4 });
  const box = (w, h, d, m, x, z, y) => mesh(new T.BoxGeometry(w, h, d), m, APT, [x, (y || 0) + h / 2, z]);
  box(720, 16, 46, wall, 1500, 445); box(722, 1.2, 48, roof, 1500, 445, 16); box(722, 5, 47, glass, 1500, 445, 6);
  box(9, 42, 9, wall, 1960, 430); box(15, 6, 15, glass, 1960, 430, 42); box(16, 1, 16, roof, 1960, 430, 48);
  for (const x of [2280, 2420]) { box(110, 22, 70, mStd('#c9ced5', { roughness: 0.7 }), x, 360); box(112, 1.4, 72, roof, x, 360, 22); }
  const P = [], C3 = []; const add = (x, z, r, g, b) => { P.push(x, 0.6, z); C3.push(r, g, b); };
  for (let x = 0; x <= 3000; x += 60) for (const z of [-24, 24]) add(x, z, 1, 0.95, 0.8);
  for (let z = -24; z <= 24; z += 3) { add(0, z, 0.15, 1, 0.35); add(3000, z, 1, 0.12, 0.1); }
  for (let x = -720; x < 0; x += 30) for (let j = -2; j <= 2; j++) add(x, j * 1.1, 1, 1, 0.92);
  for (let i = 0; i < 4; i++) add(300, -39 - i * 9, 1, i < 2 ? 1 : 0.1, i < 2 ? 0.95 : 0.08);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C3, 3));
  const l = new T.Points(g, new T.PointsMaterial({ size: 3.4, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false })); l.frustumCulled = false; APT.add(l);
})();
themeHooks.push(d => { groundU.uFog.value.set(TH.hor); groundU.uDark.value = d ? 1 : 0; });
// vis: Sichtweite (m), clouds: Wolken zeigen
function placeWorld(withRunway, vis, clouds) {
  ground.position.set(0, -WPOS.y, 0); groundU.uOff.value.set(WPOS.x, WPOS.z); groundU.uApt.value.set(withRunway ? RWX : 1e7, 3000, 0); groundU.uVis.value = vis;
  APT.visible = !!withRunway; APT.position.set(RWX - WPOS.x, -WPOS.y, -WPOS.z);
  CU.show(clouds); if (clouds) CU.step(); skyU.uHigh.value = clamp(WPOS.y / 9000, 0.05, 0.6); placeTerrain();
}
