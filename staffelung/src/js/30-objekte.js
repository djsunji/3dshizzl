// Objekte: Himmel (auch als Spiegelbild auf den Flugzeugen), Sonne, Wolkendecke mit Quellwolken, Flugflächen als Platten mit Raster,
// eigenes Flugzeug (A321neo), Verkehr (Boeing 777-9 und A321neo) mit Kondensstreifen, blinkenden Lichtern und Symbolen aus der Ferne.
// Himmel, Wolken und Flugzeuge wie im RVSM-Modell. Dazu für die Staffelung: Bänder für Abstände, Tore für das Minimum, Radar-«Puck»,
// Funkstationen mit 15-NM-Ring, Tracks und eine Gewitterzelle.
const WORLD = group(scene);
scene.fog = new T.Fog(0xbcd3ec, 40000, 170000);
// Sonne links hinten oben (von den üblichen Kameras aus gesehen): so fällt das Licht auf die Seite der Flugzeuge, die man sieht
const SUN_DIR = V(-0.55, 0.62, 0.56).normalize();
keyL.position.copy(SUN_DIR).multiplyScalar(100);
themeHooks.push(d => {
  hemiL.intensity = d ? 0.32 : 0.5; keyL.intensity = d ? 0.42 : 1.75; rimL.intensity = d ? 0.12 : 0.28;
  keyL.color.set(d ? 0xa8bde6 : 0xfff1de); hemiL.color.set(d ? 0x50607e : 0xdcebf8); hemiL.groundColor.set(d ? 0x10151f : 0x8d9aa8);
});

/* ---------- Himmel ---------- */
// Farbe des Himmels in Richtung (x, h, z), Einheitsvektor: Horizont hell, Zenit tiefblau (auf FL350 ist die Luft dünn), Schein um die Sonne
function skyCol(x, h, z, dark, c, P) {
  if (h >= 0) { const u = Math.pow(h, 0.45); c.copy(P.hor).lerp(P.mid, smooth(u, 0, 0.35)).lerp(P.zen, smooth(u, 0.35, 1)); } else c.copy(P.hor).lerp(P.low, smooth(-h, 0, 0.2));
  const s = Math.max(0, x * SUN_DIR.x + h * SUN_DIR.y + z * SUN_DIR.z);
  c.lerp(P.sun, (dark ? 0.12 : 0.6) * Math.pow(s, 14) + (dark ? 0.04 : 0.14) * Math.pow(s, 3));
  return c;
}
function skyPal(dark) {
  return { zen: lin(dark ? '#03081a' : '#174a96'), mid: lin(dark ? '#0b2450' : '#4a8ad4'), hor: lin(dark ? '#2b3f66' : '#d3e4f5'), low: lin(dark ? '#0d1a33' : '#a9c0da'), sun: lin(dark ? '#43577f' : '#fff6e2') };
}
const SKY = (() => {
  const g = new T.SphereGeometry(180000, 64, 32), n = g.attributes.position.count, col = new Float32Array(n * 3);
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true, fog: false, depthWrite: false }));
  m.renderOrder = -10; scene.add(m);
  function paint(dark) {
    const P = skyPal(dark), p = g.attributes.position, c = new T.Color();
    for (let i = 0; i < n; i++) {
      skyCol(p.getX(i) / 180000, p.getY(i) / 180000, p.getZ(i) / 180000, dark, c, P);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.attributes.color.needsUpdate = true;
    scene.fog.color.copy(P.hor);
    skyEnv(dark, P);
  }
  themeHooks.push(paint);
  return m;
})();
// Spiegelbild: der Himmel, unten die helle Wolkendecke und die Sonne, vorgefiltert für glatte und raue Flächen (PMREM)
let envRT = null;
function skyEnv(dark, P) {
  const es = new T.Scene(), g = new T.SphereGeometry(10, 48, 24), n = g.attributes.position.count, col = new Float32Array(n * 3), p = g.attributes.position, c = new T.Color();
  const deck = lin(dark ? '#18202e' : '#e9eef5');
  for (let i = 0; i < n; i++) {
    const x = p.getX(i) / 10, h = p.getY(i) / 10, z = p.getZ(i) / 10;
    if (h >= 0) skyCol(x, h, z, dark, c, P); else c.copy(P.hor).lerp(deck, smooth(-h, 0, 0.1));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  es.add(new T.Mesh(g, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const sun = new T.Mesh(new T.SphereGeometry(0.5, 16, 8), new T.MeshBasicMaterial({ color: dark ? new T.Color(0.5, 0.55, 0.7) : new T.Color(14, 13, 11) }));
  sun.position.copy(SUN_DIR).multiplyScalar(8); es.add(sun);
  try {
    const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(es, 0.02); pm.dispose();
    if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture;
  } catch (e) { console.warn('env', e); }
  g.dispose();
}
const glowTex = (() => { const c = canvasTex(128, 128), g = c.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(255,252,240,.95)'); gr.addColorStop(0.3, 'rgba(255,245,220,.35)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); c.t.needsUpdate = true; return c.t; })();
const SUN = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xfff4d8, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, toneMapped: false }));
SUN.scale.setScalar(30000); scene.add(SUN);
themeHooks.push(d => { SUN.material.color.set(d ? 0x8fa3c8 : 0xfff4d8); SUN.material.opacity = d ? 0.5 : 1; SUN.scale.setScalar(d ? 9000 : 30000); });

/* ---------- Wolken unter den Flugflächen: Decke auf FL210 mit Quellwolken bis gegen FL250 ---------- */
const YD = Y(21000), CLOUD_W = 1200000, CLOUD_N = 128;   // Decke 1200 km breit (für den Nordatlantik), Muster alle 9,4 km wiederholt
// Wolkendecke: Höhenfeld aus «Billow»-Rauschen (runde Kuppen, scharfe Falten), mit Licht und Schatten aus der Sonnenrichtung gemalt
const CLOUD_T = (() => {
  const N = 512, H = new Float32Array(N * N);
  let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (const [k, a, bil] of [[3, 0.42, 0], [6, 0.3, 1], [12, 0.17, 1], [24, 0.085, 1], [48, 0.03, 1], [96, 0.01, 0]]) {
    const L = new Float32Array(k * k); for (let i = 0; i < k * k; i++) L[i] = rnd();
    const s = N / k;
    for (let y = 0; y < N; y++) {
      const fy = y / s, y0 = Math.floor(fy), ty = fy - y0, uy = ty * ty * (3 - 2 * ty), r0 = (y0 % k) * k, r1 = ((y0 + 1) % k) * k;
      for (let x = 0; x < N; x++) {
        const fx = x / s, x0 = Math.floor(fx), tx = fx - x0, ux = tx * tx * (3 - 2 * tx), c0 = x0 % k, c1 = (x0 + 1) % k;
        let v = (L[r0 + c0] * (1 - ux) + L[r0 + c1] * ux) * (1 - uy) + (L[r1 + c0] * (1 - ux) + L[r1 + c1] * ux) * uy;
        if (bil) v = 1 - Math.abs(2 * v - 1);
        H[y * N + x] += v * a;
      }
    }
  }
  let lo = 9, hi = -9; for (const v of H) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < H.length; i++) H[i] = (H[i] - lo) / (hi - lo);
  // Sonnenrichtung im Bild: Spalte = +x, Zeile = +z
  const lx = SUN_DIR.x, lz = SUN_DIR.z, ll = Math.hypot(lx, lz), dx = Math.round(lx / ll * 3), dz = Math.round(lz / ll * 3);
  const d = new Uint8Array(N * N * 4), at = (x, y) => H[((y + N) % N) * N + (x + N) % N];
  const top = [255, 255, 255], sh = [150, 170, 196], deep = [112, 132, 160];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const h = at(x, y), sl = (at(x + dx, y + dz) - at(x - dx, y - dz)) * 5.5;         // zur Sonne hin ansteigend = beleuchtet
    let b = clamp(0.62 + sl + (h - 0.5) * 0.9, 0, 1.15);
    const low = smooth(h, 0.05, 0.4);
    const i = (y * N + x) * 4;
    for (let j = 0; j < 3; j++) { const v0 = deep[j] + (sh[j] - deep[j]) * low; d[i + j] = Math.min(255, v0 + (top[j] - v0) * Math.min(1, b)); }
    d[i + 3] = Math.round(h * 255);                                                      // Höhe im Alphakanal: daraus die Lücken
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
})();
// Bedeckung im Grossen (wiederholt sich erst nach 200 km): wo sie hoch ist, schliesst sich die Decke, sonst reisst sie auf
const COVER_T = (() => {
  const N = 256, H = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  let sd = 29; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (const [k, a] of [[4, 0.5], [8, 0.28], [16, 0.14], [32, 0.08]]) {
    const L = new Float32Array(k * k); for (let i = 0; i < k * k; i++) L[i] = rnd(); const s = N / k;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / s, fy = y / s, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, ux = tx * tx * (3 - 2 * tx), uy = ty * ty * (3 - 2 * ty);
      const q = (i, j) => L[((j % k) * k) + (i % k)];
      H[y * N + x] += ((q(x0, y0) * (1 - ux) + q(x0 + 1, y0) * ux) * (1 - uy) + (q(x0, y0 + 1) * (1 - ux) + q(x0 + 1, y0 + 1) * ux) * uy) * a;
    }
  }
  let lo = 9, hi = -9; for (const v of H) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < N * N; i++) { const v = Math.round((H[i] - lo) / (hi - lo) * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
})();
// Wolkendecke als eigener Shader: Farbe und Höhe aus CLOUD_T (alle 9,4 km), Lücken nach Höhe und Bedeckung, Dunst nach Abstand
const CLOUD_U = { map: { value: CLOUD_T }, cov: { value: COVER_T }, rep: { value: CLOUD_N }, crep: { value: CLOUD_W / 210000 }, off: { value: new T.Vector2() },
  tint: { value: new T.Color(1, 1, 1) }, fogC: { value: new T.Color() }, fogN: { value: 40000 }, fogF: { value: 170000 } };
const CLOUDS = mesh(new T.PlaneGeometry(CLOUD_W, CLOUD_W), new T.ShaderMaterial({
  uniforms: CLOUD_U, transparent: true, depthWrite: false, fog: false, extensions: { derivatives: true },
  vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
varying vec2 vUv; varying vec3 vW;
void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
#include <logdepthbuf_vertex>
}`,
  fragmentShader: `uniform sampler2D map, cov; uniform float rep, crep, fogN, fogF; uniform vec2 off; uniform vec3 tint, fogC;
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec2 vUv; varying vec3 vW;
void main() {
#include <logdepthbuf_fragment>
  vec4 c = texture2D(map, vUv * rep + off);
  // zweite, gedrehte Lage in anderem Massstab: so wiederholt sich das Muster nicht mehr sichtbar
  vec4 c2 = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * (vUv * rep + off) * 0.31 + 0.37);
  float h = mix(c.a, c2.a, 0.45);
  float cv = mix(texture2D(cov, vUv * crep + off / rep * crep).r, texture2D(cov, mat2(0.6, 0.8, -0.8, 0.6) * vUv * crep * 6.3 + 0.21).r, 0.4);
  float thr = mix(0.6, 0.1, smoothstep(0.28, 0.72, cv));
  float a = smoothstep(thr - 0.06, thr + 0.08, h);
  vec3 col = pow(mix(c.rgb, c2.rgb, 0.35), vec3(2.2)) * tint * mix(0.76, 1.0, smoothstep(thr, thr + 0.28, h));
  // aus der Ferne ist das Muster kleiner als ein Bildpunkt: dort nur noch die Bedeckung, weich
  float k = smoothstep(0.03, 0.2, length(fwidth(vUv * rep)));
  a = mix(a, smoothstep(0.3, 0.62, cv), k); col = mix(col, 0.86 * tint, k);
  float f = smoothstep(fogN, fogF, distance(vW, cameraPosition));
  col = mix(col, fogC, f); a = mix(a, 1.0, f * f);
  gl_FragColor = linearToOutputTexel(vec4(col, a));
}`,
}), WORLD, [0, YD, 0], [-Math.PI / 2, 0, 0]);
CLOUDS.renderOrder = -5;
themeHooks.push(d => { CLOUD_U.tint.value.set(d ? 0x2a3447 : 0xf4f7fb).convertSRGBToLinear(); });
// Meer: tief unten unter der aufgerissenen Decke, mit dem Himmel als Spiegelbild und leichten Wellen
const OCEAN = (() => {
  const N = 256, d = new Uint8Array(N * N * 4);
  let sd = 41; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const W = []; for (let i = 0; i < 24; i++) W.push([rnd() * TAU, 2 + Math.floor(rnd() * 14), rnd() * TAU, 0.3 + rnd()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let nx = 0, ny = 0;
    for (const [a, k, ph, s] of W) { const kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), q = TAU * (kx * x + ky * y) / N + ph, c = Math.cos(q) * s / Math.max(1, Math.hypot(kx, ky)) * 6; nx += kx * c / N * 4; ny += ky * c / N * 4; }
    const i = (y * N + x) * 4; d[i] = clamp(128 + nx * 60, 0, 255); d[i + 1] = clamp(128 + ny * 60, 0, 255); d[i + 2] = 255; d[i + 3] = 255;
  }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(600, 600); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  const m = mesh(new T.PlaneGeometry(CLOUD_W * 2, CLOUD_W * 2), new T.MeshStandardMaterial({ color: lin('#0b3554'), roughness: 0.22, metalness: 0.05, normalMap: t, normalScale: new T.Vector2(0.35, 0.35), envMapIntensity: 0.9 }), WORLD, [0, Y(0), 0], [-Math.PI / 2, 0, 0]);
  m.renderOrder = -6;
  themeHooks.push(dk => { m.material.color.copy(lin(dk ? '#04121f' : '#0b3554')); });
  return m;
})();
// Quellwolken aus weichen Bäuschen (gemeinsam/puffwolken.js; Dejan 16.12.2026: nie mehr Wolken aus Kugeln). Jede Wolke: breiter Fuss
// in der Decke, darüber Kuppen, oben kleine helle Bäusche. Das Netz wird mit der Decke verschoben, alle 20 km legt place() die Bäusche neu.
const TOWERS = (() => {
  let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const B = [];
  for (let i = 0; i < 150; i++) {
    const cx = (rnd() - 0.5) * 800000, cz = (rnd() - 0.5) * 600000;
    if (Math.abs(cz) < 9000 && Math.abs(cx) < 60000) continue;                  // nicht direkt unter der Strecke: dort bleibt der Blick frei
    const big = rnd() < 0.2, R0 = (big ? 1900 : 800) + rnd() * 1000, H0 = (big ? 2300 : 700) + rnd() * 900;
    const nb = Math.round((big ? 22 : 9) + rnd() * (big ? 12 : 6));
    for (let k = 0; k < nb; k++) {
      const u = k / (nb - 1), a = rnd() * TAU, spread = R0 * (1 - 0.7 * u) * Math.sqrt(rnd());
      const r = R0 * (0.5 - 0.3 * u) * (0.75 + 0.5 * rnd());
      const out = spread / R0, li = clamp(0.12 + 0.85 * Math.pow(u, 0.7) - 0.18 * out + 0.16 * (rnd() - 0.5), 0.05, 1);
      B.push([cx + Math.cos(a) * spread, YD + r * 0.4 + H0 * u * (0.8 + 0.3 * rnd()), cz + Math.sin(a) * spread * 0.85, r, li]);
    }
  }
  const W = makePuffWolken(T, { top: '#ffffff', bottom: '#7d8ca6', fogColor: '#d3e4f5', fogDensity: 1 / 160000, renderOrder: -1 });
  W.mesh.raycast = () => {};
  const PER = 800000, list = B.map(b => b.slice());
  let base = null;
  function place(s) {
    if (base === null || Math.abs(s - base) > 20000) {
      base = Math.round(s);
      B.forEach((b, i) => { list[i][0] = ((b[0] - base) % PER + PER * 1.5) % PER - PER / 2; });
      W.set(list);
    }
    W.mesh.position.x = base - s;
  }
  place(0); WORLD.add(W.mesh);
  themeHooks.push(d => {
    W.uniforms.uTop.value.copy(lin(d ? '#5a6884' : '#ffffff')); W.uniforms.uBot.value.copy(lin(d ? '#161e2e' : '#7d8ca6'));
    W.uniforms.uFog.value.copy(scene.fog.color);
  });
  return { W, B, place, n: B.length, sort: cam => W.sort(cam) };
})();
function cloudShift(s) { CLOUD_U.off.value.x = (s / (CLOUD_W / CLOUD_N)) % 1; TOWERS.place(s); PLATE_U.goff.value = s; }

/* ---------- Flugflächen ---------- */
const FLS = []; for (let f = 320; f <= 380; f += 10) FLS.push(f);
const PL = { W: 20000, D: 6000, cx: 0, cz: 0 };   // Platten: Länge in x, Breite in z, Mitte
const PLATES = {};
const PLATE_G = group(WORLD);
// Füllung als eigener Shader: in der Nähe der Kamera blasst sie aus (sonst liegt in Nahansichten ein Farbschleier über dem Bild),
// dafür zeigt ein Raster aus 1-km-Linien die Fläche. goff schiebt das Raster im Höhenmesser-Teil mit, damit man die Fahrt sieht.
const PLATE_U = { goff: { value: 0 } };
function plateMat() {
  return new T.ShaderMaterial({
    uniforms: { col: { value: new T.Color() }, op: { value: 0.08 }, lop: { value: 0.3 }, goff: PLATE_U.goff },
    vertexShader: `#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
#include <logdepthbuf_vertex>
}`,
    fragmentShader: `uniform vec3 col; uniform float op, lop, goff;
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec3 vW;
void main() {
#include <logdepthbuf_fragment>
  float d = distance(vW, cameraPosition);
  vec2 q = vec2(vW.x + goff, vW.z) / 1000.0;
  vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
  float ln = (1.0 - min(min(g.x, g.y), 1.0)) * smoothstep(0.03, 0.2, abs(cameraPosition.y - vW.y) / max(d, 1.0));
  float a = op * smoothstep(200.0, 3500.0, d) + lop * ln * (1.0 - smoothstep(2500.0, 16000.0, d));
  a *= 1.0 - smoothstep(60000.0, 160000.0, d);
  gl_FragColor = linearToOutputTexel(vec4(col, a));
}`,
    transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, extensions: { derivatives: true },
  });
}
for (const f of FLS) {
  const g = group(PLATE_G, [0, Y(f * 100), 0]);
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), plateMat());
  m.rotation.x = -Math.PI / 2; g.add(m);
  const lg = new T.BufferGeometry().setFromPoints([V(-0.5, 0, -0.5), V(0.5, 0, -0.5), V(0.5, 0, 0.5), V(-0.5, 0, 0.5)]);
  const ln = new T.LineLoop(lg, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, toneMapped: false })); g.add(ln);
  g.scale.set(PL.W, 1, PL.D);
  const lb = label(flTxt(f), '', COL.E, () => V(PL.cx - PL.W / 2 * (f % 20 ? 0.97 : 0.9), Y(f * 100), PL.cz + PL.D / 2), () => PLATES[f].lab && PLATES[f].g.visible, 4);
  lb.d.className = 'lbl fl';
  PLATES[f] = { g, m, ln, lb, f, lab: false };
}
// Platte einfärben: k = 'E', 'W', 'own', 'blocked' oder null (ausgeblendet)
function setPlate(f, k, strong) {
  const p = PLATES[f]; if (!p) return;
  const show = !!k && S.plates; p.g.visible = show; p.lab = !!k; p.k = k;
  if (!k) return;
  const c = k === 'blocked' ? COL.bad : k === 'own' ? COL.own : COL[k] || COL.grey, u = p.m.material.uniforms;
  u.col.value.copy(lin(c)); p.ln.material.color.copy(lin(c));
  u.op.value = k === 'blocked' ? 0.2 : k === 'own' ? 0.12 : strong ? 0.14 : 0.08; u.lop.value = k === 'blocked' ? 0.3 : k === 'own' ? 0.34 : strong ? 0.1 : 0;
  p.ln.material.opacity = strong || k === 'blocked' ? 0.95 : 0.6;
  if (S.view === 'behind' || S.view === 'ahead') { u.op.value *= 0.3; u.lop.value *= 0.5; }
  p.lb.d.style.setProperty('--c', c);
}
// Senkrechter Massstab am Westende: RVSM-Luftraum FL290–FL410
function platesAt(cx, cz, W, D) { PL.cx = cx; PL.cz = cz; PL.W = W; PL.D = D; for (const f of FLS) { const g = PLATES[f].g; g.scale.set(W, 1, D); g.position.x = cx; g.position.z = cz; } for (const f of FLS) setPlate(f, null); }

/* ---------- Flugzeuge ---------- */
function centre(o) { o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), c = b.getCenter(V()); o.position.sub(c); return b; }
let A321 = null;
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|beaconT|beaconB)$/.test(c.userData.kind)) { c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite) c.visible = false;
    else if (c.userData && c.userData.kind === 'beam') c.visible = false;
    if (c.isMesh) c.castShadow = c.receiveShadow = false;
  });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  for (const s of A321.surfs) s.piv.quaternion.identity();
  if (A321.gearN) A321.gearN.grp.rotation.z = 92 * DEG;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); }
  for (const b of A321.braces) b.visible = false;
  centre(A321.ROOT);
} catch (e) { console.error('A321', e); fail('The aircraft model could not be built. Please reload the page.'); }
// Boeing 777-9 aus dem EDTO-Modell (beim Bauen übernommen und umgebaut, siehe edto/src/b777-auszug.js).
// Die Bühne gibt sRGB aus: Farben nach linear, Bilder als sRGB (wie in wirbelschleppen). Lichter nach Grösse erkennen.
let B777 = null;
try {
  B777 = makeB777(); centre(B777.root);
  const done = new Set();
  B777.root.traverse(c => {
    if (c.isSprite) { const k = c.scale.x; c.userData.kind = k > 2.9 ? 'beacon' : k > 2.5 ? 'strobe' : 'nav'; c.material.toneMapped = false; return; }
    if (!c.isMesh) return;
    const m = c.material; if (done.has(m)) return; done.add(m); if (m.color) m.color.convertSRGBToLinear();
    if (m.map) { m.map.encoding = T.sRGBEncoding; m.map.needsUpdate = true; } if (m.isMeshStandardMaterial) m.envMapIntensity = 0.7;
  });
} catch (e) { console.error('B777', e); }
// Statikdruck-Abnahmen links und rechts am Bug des eigenen Flugzeugs, mit dem «RVSM critical area» darum
// Kondensstreifen: zwei gekreuzte, weiche Bänder je Triebwerk; sie setzen etwa 60 m hinter dem Flugzeug ein und werden nach hinten breiter
const trailTex = (() => {
  const W = 256, Hh = 32, c = canvasTex(W, Hh), g = c.g, img = g.createImageData(W, Hh), d = img.data;
  let sd = 3; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const lump = []; for (let i = 0; i < W; i++) lump.push(rnd());
  for (let x = 0; x < W; x++) {
    const u = x / (W - 1), along = smooth(u, 0.012, 0.06) * Math.pow(1 - u, 1.1) * (0.82 + 0.18 * (lump[x] + lump[(x + 1) % W] + lump[(x + 2) % W]) / 3);
    for (let y = 0; y < Hh; y++) { const v = (y + 0.5) / Hh - 0.5, a = Math.exp(-v * v / 0.045) * along, i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.round(255 * clamp(a, 0, 1)); }
  }
  g.putImageData(img, 0, 0); c.t.needsUpdate = true; return c.t;
})();
const TRAIL_L = 3200;
const trailGeo = (() => {
  const n = 24, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -20 - u * TRAIL_L, w = 1.2 + 30 * Math.pow(u, 0.75);
    pos.push(x, -w, 0, x, w, 0); uv.push(u, 0, u, 1);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
})();
const trailMat = new T.MeshBasicMaterial({ color: 0xffffff, map: trailTex, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide });
themeHooks.push(d => { trailMat.color.set(d ? 0x7d8aa3 : 0xffffff); trailMat.opacity = d ? 0.5 : 0.85; });
function makeTrail(span) {
  const g = new T.Group();
  for (const z of [-span * 0.18, span * 0.18]) for (const r of [0, Math.PI / 2]) { const m = new T.Mesh(trailGeo, trailMat); m.rotation.x = r; m.position.set(0, -1, z); g.add(m); }
  return g;
}
// Symbol für die Ansicht aus der Ferne: Flugzeug von oben, Nase oben; im Bild in die Flugrichtung gedreht
const planeTex = (() => {
  const c = canvasTex(96, 96), g = c.g, P = [[0, -40], [3.4, -35], [4.6, -26], [4.6, -8], [38, 10], [38, 15], [4.6, 6], [4, 26], [14, 34], [14, 38], [2, 36], [0, 41]];
  g.translate(48, 48); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = P.length - 1; i >= 0; i--) g.lineTo(-P[i][0], P[i][1]); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = 'rgba(10,20,40,.55)'; g.stroke(); g.fillStyle = '#fff'; g.fill(); c.t.needsUpdate = true; return c.t;
})();
// Ein Flugzeug: Halter (Ort) → Kurs → Querlage → Modell; dazu Kondensstreifen und eine Marke, die aus der Ferne sichtbar bleibt
function makeSlot(type, own) {
  const g = group(WORLD), hd = group(g), bk = group(hd);
  let model = null, span = 36;
  if (type === 'b777' && B777) { model = B777.root.clone(); span = 64.8; }
  else if (A321) { model = own ? A321.ROOT : A321.ROOT.clone(); span = 35.8; }
  if (model) bk.add(model);
  // Fans der Kopien (das eigene Flugzeug dreht seine Fans selbst): am Merkmal userData.fan aus dem Modell erkannt
  const fans = []; if (model && !own) model.traverse(c => { if (c.userData && c.userData.fan) fans.push(c); });
  const trail = makeTrail(span); hd.add(trail);
  const mk = new T.Sprite(new T.SpriteMaterial({ map: planeTex, color: own ? COL.own : COL.E, sizeAttenuation: false, depthWrite: false, depthTest: false, transparent: true, toneMapped: false }));
  mk.scale.setScalar(0.034); mk.renderOrder = 5; g.add(mk);
  // Lichter: Blitzlichter (weiss) und Drehlichter (rot) blinken, jedes Flugzeug mit eigenem Takt
  const lt = { strobe: [], beacon: [] };
  if (model) model.traverse(c => { if (!c.isSprite) return; const k = c.userData.kind; if (k === 'strobe') lt.strobe.push(c); else if (k === 'beacon' || k === 'beaconT' || k === 'beaconB') lt.beacon.push(c); });
  return { g, hd, bk, model, trail, mk, lt, fans, ph: Math.random() * 3, type, own: !!own, span, used: false, rot: 0 };
}
const OWN = makeSlot('a321', true);
const POOL = { a321: [], b777: [] };
function slot(type) { const L = POOL[type]; let s = L.find(q => !q.used); if (!s) { s = makeSlot(type, false); L.push(s); } s.used = true; s.g.visible = true; return s; }
function freeSlots() { for (const k in POOL) for (const s of POOL[k]) { s.used = false; s.g.visible = false; } }
// Flugzeug setzen: Ort (Bild), Kurs (° missweisend, 090 = +x), Querlage (°, + rechts)
function poseSlot(s, x, y, z, psi, ph, col) {
  s.g.position.set(x, y, z); s.hd.rotation.y = (90 - psi) * DEG; s.bk.rotation.x = (ph || 0) * DEG;
  if (col) s.mk.material.color.set(col);
}
// Modelle nur in der Nähe zeigen (aus der Ferne sind sie kleiner als ein Bildpunkt; dort zeigt die Marke den Ort)
const _cp = V();
function lodSlots() {
  _cp.copy(camera.position);
  const all = [OWN].concat(POOL.a321, POOL.b777);
  for (const s of all) {
    if (!s.g.visible) continue;
    const d = s.g.position.distanceTo(_cp), px = s.span / d / (2 * Math.tan(camera.fov * DEG / 2)) * stage.clientHeight;
    if (s.model) s.model.visible = px > 1.2;
    s.mk.visible = px < 26;
    s.trail.visible = S.trails !== false;
    if (s.mk.visible) markRot(s);
    if (s.model && s.model.visible) blink(s);
  }
}
// Symbol in die Flugrichtung im Bild drehen
const _a = V(), _b = V();
function markRot(s) {
  const r = s.hd.rotation.y; _a.copy(s.g.position).project(camera); _b.set(Math.cos(r), 0, -Math.sin(r)).multiplyScalar(400).add(s.g.position).project(camera);
  const dx = (_b.x - _a.x) * stage.clientWidth, dy = (_b.y - _a.y) * stage.clientHeight;
  if (Math.hypot(dx, dy) > 0.5) s.rot = Math.atan2(dy, dx) - Math.PI / 2;
  s.mk.material.rotation = s.rot;
}
// Blitzlicht: zwei kurze Blitze je 1,2 s; Drehlicht: einmal je Sekunde
function blink(s) {
  const t = performance.now() / 1000 + s.ph, a = t % 1.2, st = a < 0.05 || (a > 0.14 && a < 0.19), bc = (t * 1.05) % 1 < 0.14;
  for (const o of s.lt.strobe) o.visible = st;
  for (const o of s.lt.beacon) o.visible = bc;
}

