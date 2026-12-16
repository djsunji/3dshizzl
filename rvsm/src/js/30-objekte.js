// Objekte: Himmel (auch als Spiegelbild auf den Flugzeugen), Sonne, Wolkendecke mit weichen Quellwolken, Flugflächen als Platten mit Raster,
// eigenes Flugzeug (A321neo), Verkehr (die ganze Flotte der Seiten: 777-9, 747-8, 787-9, A350, A380, 737-200, Dash 8) mit Kondensstreifen, blinkenden Lichtern und Symbolen aus der Ferne,
// Fehlerbalken, 2000-ft-Schutzraum, Spuren für den Offset und die Wirbelschleppe.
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
const YD = Y(21000), CLOUD_N = 36;              // Decke 340 km breit, Muster alle 9,4 km wiederholt
// Wolkendecke: Höhenfeld aus «Billow»-Rauschen (runde Kuppen, scharfe Falten), mit Licht und Schatten aus der Sonnenrichtung gemalt
const CLOUD_T = (() => {
  const N = 512, c = canvasTex(N, N), g = c.g, H = new Float32Array(N * N);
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
  const img = g.createImageData(N, N), d = img.data, at = (x, y) => H[((y + N) % N) * N + (x + N) % N];
  const top = [255, 255, 255], sh = [150, 170, 196], deep = [112, 132, 160];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const h = at(x, y), sl = (at(x + dx, y + dz) - at(x - dx, y - dz)) * 5.5;         // zur Sonne hin ansteigend = beleuchtet
    let b = clamp(0.62 + sl + (h - 0.5) * 0.9, 0, 1.15);
    const low = smooth(h, 0.05, 0.4);
    const i = (y * N + x) * 4;
    for (let j = 0; j < 3; j++) { const v0 = deep[j] + (sh[j] - deep[j]) * low; d[i + j] = Math.min(255, v0 + (top[j] - v0) * Math.min(1, b)); }
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.repeat.set(CLOUD_N, CLOUD_N); c.t.needsUpdate = true; return c.t;
})();
const CLOUDS = mesh(new T.PlaneGeometry(340000, 340000), new T.MeshBasicMaterial({ map: CLOUD_T, color: 0xffffff }), WORLD, [0, YD, 0], [-Math.PI / 2, 0, 0]);
themeHooks.push(d => { CLOUDS.material.color.set(d ? 0x2a3447 : 0xf4f7fb); });
// Quellwolken aus weichen Bäuschen (gemeinsam/puffwolken.js; Dejan 16.12.2026: nie mehr Wolken aus Kugeln). Jede Wolke: breiter Fuss
// in der Decke, darüber Kuppen, oben kleine helle Blumenkohl-Bäusche. Im Höhenmesser-Teil ziehen sie mit der Decke unter den
// Flugzeugen durch: das Netz wird verschoben, alle 20 km legt place() die Bäusche neu (Muster alle 300 km wiederholt).
const TOWERS = (() => {
  let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const B = [];
  for (let i = 0; i < 90; i++) {
    const cx = (rnd() - 0.5) * 300000, cz = -130000 + rnd() * 148000;
    if (Math.abs(cz) < 12000 && cx > -25000 && cx < 95000) continue;                  // nicht direkt unter der Strecke: dort bleibt der Blick frei
    const big = rnd() < 0.2, R0 = (big ? 1900 : 800) + rnd() * 1000, H0 = (big ? 2300 : 700) + rnd() * 900;
    const nb = Math.round((big ? 22 : 9) + rnd() * (big ? 12 : 6));
    for (let k = 0; k < nb; k++) {
      const u = k / (nb - 1), a = rnd() * TAU, spread = R0 * (1 - 0.7 * u) * Math.sqrt(rnd());
      const r = R0 * (0.5 - 0.3 * u) * (0.75 + 0.5 * rnd());
      // Licht: unten und aussen grau, oben hell; dazu etwas Zufall, damit die Kuppen sich abheben
      const out = spread / R0, li = clamp(0.12 + 0.85 * Math.pow(u, 0.7) - 0.18 * out + 0.16 * (rnd() - 0.5), 0.05, 1);
      B.push([cx + Math.cos(a) * spread, YD + r * 0.4 + H0 * u * (0.8 + 0.3 * rnd()), cz + Math.sin(a) * spread * 0.85, r, li]);
    }
  }
  const W = makePuffWolken(T, { top: '#ffffff', bottom: '#7d8ca6', fogColor: '#d3e4f5', fogDensity: 1 / 110000, renderOrder: -1 });
  W.mesh.raycast = () => {};
  const PER = 300000, list = B.map(b => b.slice());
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
function cloudShift(s) { CLOUD_T.offset.x = (s / (340000 / CLOUD_N)) % 1; TOWERS.place(s); PLATE_U.goff.value = s; }

/* ---------- Flugflächen ---------- */
const FLS = []; for (let f = 250; f <= 510; f += 10) FLS.push(f);
const PL = { W: 20000, D: 6000, cx: 0 };          // Platten: Länge entlang der Luftstrasse (x), Breite (z), Mitte in x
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
  // Mittellinie der Luftstrasse
  const cl = new T.Line(new T.BufferGeometry().setFromPoints([V(-0.5, 0, 0), V(0.5, 0, 0)]), new T.LineDashedMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, dashSize: 0.01, gapSize: 0.008, toneMapped: false }));
  cl.computeLineDistances(); g.add(cl);
  g.scale.set(PL.W, 1, PL.D);
  // Ost-Flächen links, West-Flächen etwas weiter rechts: so überdecken sich die Schilder bei 1000 ft Abstand nicht
  const lb = label(flTxt(f), '', COL.E, () => V(PL.cx - PL.W / 2 * (PLATES[f].k === 'W' ? 0.86 : 0.985), Y(f * 100), PL.D / 2), () => PLATES[f].lab, 4);
  lb.d.className = 'lbl fl';
  PLATES[f] = { g, m, ln, cl, lb, f, lab: false };
}
// Platte einfärben: k = 'E', 'W', 'own', 'blocked' oder null (ausgeblendet)
function setPlate(f, k, strong) {
  const p = PLATES[f]; if (!p) return;
  const show = !!k && S.plates; p.g.visible = show; p.lab = !!k; p.k = k;
  if (!k) return;
  const c = k === 'blocked' ? COL.bad : k === 'own' ? COL.own : COL[k] || COL.grey, u = p.m.material.uniforms;
  u.col.value.copy(lin(c)); p.ln.material.color.copy(lin(c)); p.cl.material.color.copy(lin(c)).lerp(new T.Color(1, 1, 1), 0.5);
  u.op.value = k === 'blocked' ? 0.2 : k === 'own' ? 0.12 : strong ? 0.14 : 0.08; u.lop.value = k === 'blocked' ? 0.3 : k === 'own' ? 0.34 : strong ? 0.1 : 0;
  p.ln.material.opacity = strong || k === 'blocked' ? 0.95 : 0.6;
  p.lb.d.style.setProperty('--c', c);
}
// Senkrechter Massstab am Westende: RVSM-Luftraum FL290–FL410
const RULER = group(WORLD);
{
  const m = mStd('#d6246e', { roughness: 0.5, emissive: '#d6246e', emissiveIntensity: 0.4 });
  const bar = mesh(new T.BoxGeometry(60, 1, 60), m, RULER); bar.position.y = (Y(29000) + Y(41000)) / 2; bar.scale.y = Y(41000) - Y(29000);
  for (const h of [29000, 41000]) mesh(new T.BoxGeometry(600, 40, 60), m, RULER, [150, Y(h), 0]);
}
const RLB = label('RVSM airspace', 'FL290 – FL410', COL.own, () => RULER.position.clone().add(V(0, Y(35000), 0)), () => RULER.visible, 2);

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
// Die Flotte: alle Flugzeuge der Seite. fn = Baufunktion aus dem Ordner des Flugzeugs (siehe build.js und
// gemeinsam/flugzeug-auszug.js), span = Spannweite (m), eng = Lage der Triebwerke als Anteil der Spannweite (für die
// Kondensstreifen), ceil = höchste Flugfläche (Dienstgipfelhöhe). Jedes Modell wird erst gebaut, wenn es im Bild gross genug ist.
const TYPES = {
  a321: { name: 'A321neo', span: 35.8, eng: [0.16], ceil: 398 },
  b779: { name: '777-9', fn: 'makeB7779', span: 71.8, eng: [0.135], ceil: 431 },
  b748: { name: '747-8', fn: 'makeB7478', span: 68.4, eng: [0.18, 0.31], ceil: 431 },
  b789: { name: '787-9', fn: 'makeB7879', span: 60.1, eng: [0.165], ceil: 431 },
  a359: { name: 'A350-900', fn: 'makeA359', span: 64.8, eng: [0.15], ceil: 431 },
  a388: { name: 'A380', fn: 'makeA380', span: 79.8, eng: [0.19, 0.32], ceil: 431 },
  b732: { name: '737-200', fn: 'makeB732', span: 28.4, eng: [0.17], ceil: 370 },
  dh8d: { name: 'Dash 8-400', fn: 'makeDH8D', span: 28.4, eng: [0.145], ceil: 270 },
};
// Positions- und Blinklichter für die Modelle, die keine eigenen haben: rot links, grün rechts, weiss am Heck,
// Blitzlichter an den Flügelspitzen, Drehlichter oben und unten am Rumpf
const litMats = {};
function lamp(root, col, size, kind, pos) {
  const m = litMats[col] || (litMats[col] = new T.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  const sp = new T.Sprite(m); sp.scale.setScalar(size); sp.position.copy(pos); sp.userData.kind = kind; root.add(sp); return sp;
}
function addLamps(root) {
  root.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(root.matrixWorld).invert(), v = V(), box = new T.Box3().setFromObject(root), cx = (box.min.x + box.max.x) / 2;
  let L = null, Rt = null, tail = null, top = -1e9, bot = 1e9;
  root.traverse(o => {
    if (!o.isMesh || !o.visible || o.isSprite) return; const p = o.geometry.attributes.position; if (!p) return;
    for (let i = 0; i < p.count; i += 2) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      if (!L || v.z < L.z) L = v.clone(); if (!Rt || v.z > Rt.z) Rt = v.clone(); if (!tail || v.x < tail.x) tail = v.clone();
      if (Math.abs(v.z) < 0.4 && Math.abs(v.x - cx) < 3) { top = Math.max(top, v.y); bot = Math.min(bot, v.y); }
    }
  });
  if (!L) return;
  [L, Rt, tail].forEach(q => q.applyMatrix4(inv));
  lamp(root, '#ff3030', 1.6, 'nav', L.clone().add(V(-0.2, 0, -0.15))); lamp(root, '#30ff60', 1.6, 'nav', Rt.clone().add(V(-0.2, 0, 0.15)));
  lamp(root, '#ffffff', 1.8, 'nav', tail.clone().add(V(-0.3, 0, 0)));
  lamp(root, '#ffffff', 3.2, 'strobe', L.clone().add(V(-0.6, 0, -0.1))); lamp(root, '#ffffff', 3.2, 'strobe', Rt.clone().add(V(-0.6, 0, 0.1)));
  if (top > -1e8) { const a = V(cx, top + 0.25, 0).applyMatrix4(inv), b = V(cx + 4, bot - 0.2, 0).applyMatrix4(inv); lamp(root, '#ff2020', 3, 'beacon', a); lamp(root, '#ff2020', 3, 'beacon', b); }
}
// Vorlage eines Typs bauen (einmal); die Flugzeuge im Verkehr sind Kopien davon und teilen Formen und Werkstoffe
let builtNow = 0;
function tpl(type) {
  const t = TYPES[type]; if (t.M !== undefined) return t.M;
  if (type === 'a321') return (t.M = A321 ? { ROOT: A321.ROOT } : null);
  t.M = null;
  try { const M = window[t.fn](T, renderer, {}); centre(M.ROOT); addLamps(M.ROOT); t.M = M; builtNow++; }
  catch (e) { console.error(type, e); }
  return t.M;
}
// Statikdruck-Abnahmen links und rechts am Bug des eigenen Flugzeugs, mit dem «RVSM critical area» darum
const STATIC = group(null);
function addStaticPorts(root) {
  root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(root), len = box.max.x - box.min.x, rc = new T.Raycaster(), hits = [];
  const meshes = []; root.traverse(o => { if (o.isMesh && o.visible) meshes.push(o); });
  for (const sd of [1, -1]) {
    // Station etwa 6,5 m hinter der Nase, Höhe knapp unter der Rumpfmitte (Rumpfradius ~2,1 m)
    const x = box.max.x - 0.145 * len;
    const fusY = (() => { rc.set(V(x, 20, 0), V(0, -1, 0)); const h = rc.intersectObjects(meshes, false); return h.length ? h[0].point.y - 2.25 : 0; })();
    rc.set(V(x, fusY - 0.4, sd * 20), V(0, 0, -sd));
    const h = rc.intersectObjects(meshes, false); if (!h.length) continue;
    const p = h[0].point, n = V(0, 0, sd);
    const disc = new T.Mesh(new T.CircleGeometry(0.11, 24), new T.MeshBasicMaterial({ color: 0x1a1f27 }));
    disc.position.copy(p).addScaledVector(n, 0.03); disc.lookAt(p.clone().addScaledVector(n, 2)); STATIC.add(disc);
    const ring = new T.Mesh(new T.RingGeometry(0.11, 0.16, 24), new T.MeshBasicMaterial({ color: 0xcfd6df })); ring.position.copy(disc.position); ring.quaternion.copy(disc.quaternion); STATIC.add(ring);
    const area = new T.LineLoop(new T.BufferGeometry().setFromPoints([V(-0.9, -0.45, 0), V(0.9, -0.45, 0), V(0.9, 0.45, 0), V(-0.9, 0.45, 0)]), new T.LineBasicMaterial({ color: 0xe0364b }));
    area.position.copy(disc.position).addScaledVector(n, 0.02); area.quaternion.copy(disc.quaternion); STATIC.add(area);
    hits.push(p.clone());
  }
  root.add(STATIC); STATIC.userData.pts = hits.map(q => root.worldToLocal(q.clone()));
  // die Teile lagen in Weltkoordinaten; in den Rahmen von root umrechnen
  const inv = new T.Matrix4().copy(root.matrixWorld).invert(); STATIC.children.forEach(c => { c.applyMatrix4(inv); });
}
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
function makeTrail(t) {
  const g = new T.Group();
  for (const f of t.eng) for (const sd of [-1, 1]) for (const r of [0, Math.PI / 2]) { const m = new T.Mesh(trailGeo, trailMat); m.rotation.x = r; m.position.set(0, -1, sd * f * t.span); g.add(m); }
  return g;
}
// Symbol für die Ansicht aus der Ferne: Flugzeug von oben, Nase oben; im Bild in die Flugrichtung gedreht
const planeTex = (() => {
  const c = canvasTex(96, 96), g = c.g, P = [[0, -40], [3.4, -35], [4.6, -26], [4.6, -8], [38, 10], [38, 15], [4.6, 6], [4, 26], [14, 34], [14, 38], [2, 36], [0, 41]];
  g.translate(48, 48); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); for (let i = P.length - 1; i >= 0; i--) g.lineTo(-P[i][0], P[i][1]); g.closePath();
  g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = 'rgba(10,20,40,.55)'; g.stroke(); g.fillStyle = '#fff'; g.fill(); c.t.needsUpdate = true; return c.t;
})();
// Ein Flugzeug: Halter (Ort) → Kurs → Querlage → Modell; dazu Kondensstreifen und eine Marke, die aus der Ferne sichtbar bleibt.
// Das Modell kommt erst dazu, wenn das Flugzeug im Bild gross genug wird (ensureModel).
function makeSlot(type, own) {
  const t = TYPES[type], g = group(WORLD), hd = group(g), bk = group(hd);
  const trail = makeTrail(t); hd.add(trail);
  const mk = new T.Sprite(new T.SpriteMaterial({ map: planeTex, color: own ? COL.own : COL.E, sizeAttenuation: false, depthWrite: false, depthTest: false, transparent: true, toneMapped: false }));
  mk.scale.setScalar(0.034); mk.renderOrder = 5; g.add(mk);
  const s = { g, hd, bk, model: null, trail, mk, lt: { strobe: [], beacon: [] }, ph: Math.random() * 3, type, own: !!own, span: t.span, used: false, rot: 0 };
  if (own && A321) attachModel(s, A321.ROOT);
  return s;
}
// Lichter: Blitzlichter (weiss) und Drehlichter (rot) blinken, jedes Flugzeug mit eigenem Takt
function attachModel(s, model) {
  if (s.model) s.bk.remove(s.model);
  s.model = model; s.lt = { strobe: [], beacon: [] };
  if (!model) return;
  s.bk.add(model);
  model.traverse(c => { if (!c.isSprite) return; const k = c.userData.kind; if (k === 'strobe') s.lt.strobe.push(c); else if (k === 'beacon' || k === 'beaconT' || k === 'beaconB') s.lt.beacon.push(c); });
}
function ensureModel(s) {
  if (s.model || s.noModel) return;
  const t = TYPES[s.type];
  if (t.M === undefined && builtNow > 0) return;          // höchstens ein neues Modell je Bild, sonst stockt das Bild
  const M = tpl(s.type);
  if (M) attachModel(s, M.ROOT.clone()); else s.noModel = true;
}
// Eigenes Flugzeug: A321neo; über seiner Gipfelhöhe (Flächen-Teil) eine 787-9
function setOwnType(type) {
  if (OWN.type === type) return;
  const M = tpl(type); if (!M) return;
  OWN.type = type; OWN.span = TYPES[type].span;
  OWN.hd.remove(OWN.trail); OWN.trail = makeTrail(TYPES[type]); OWN.hd.add(OWN.trail);
  attachModel(OWN, M.ROOT);
}
function spinOwn(a) {
  if (!OWN.model || !OWN.model.visible) return;
  if (OWN.type === 'a321') { if (A321 && A321.fans) for (const f of A321.fans) f.set(a); }
  else { const M = TYPES[OWN.type].M; if (M && M.spin) M.spin(a); }
}
const OWN = makeSlot('a321', true);
if (A321) { try { addStaticPorts(A321.ROOT); } catch (e) { console.warn('static', e); } }
const POOL = {};
function slot(type) { const L = POOL[type] || (POOL[type] = []); let s = L.find(q => !q.used); if (!s) { s = makeSlot(type, false); L.push(s); } s.used = true; s.g.visible = true; return s; }
function freeSlots() { for (const k in POOL) for (const s of POOL[k]) { s.used = false; s.g.visible = false; } }
// Flugzeug setzen: Ort (Bild), Kurs (° missweisend, 090 = +x), Querlage (°, + rechts)
function poseSlot(s, x, y, z, psi, ph, col) {
  s.g.position.set(x, y, z); s.hd.rotation.y = (90 - psi) * DEG; s.bk.rotation.x = (ph || 0) * DEG;
  if (col) s.mk.material.color.set(col);
}
// Modelle nur in der Nähe zeigen (aus der Ferne sind sie nur wenige Bildpunkte gross; dort zeigt das Symbol den Ort)
const _cp = V(), LOD_PX = matchMedia('(pointer: coarse)').matches ? 6 : 3;
function lodSlots() {
  _cp.copy(camera.position); builtNow = 0;
  const all = [OWN]; for (const k in POOL) all.push(...POOL[k]);
  for (const s of all) {
    if (!s.g.visible) continue;
    const d = s.g.position.distanceTo(_cp), px = s.span / d / (2 * Math.tan(camera.fov * DEG / 2)) * stage.clientHeight, want = px > LOD_PX;
    if (want && !s.model) ensureModel(s);
    if (s.model) s.model.visible = want;
    s.mk.visible = px < 16 || !s.model;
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

/* ---------- Fehlerbalken, Abstand, Schutzraum ---------- */
function bar(col, r) { const m = mesh(new T.CylinderGeometry(r, r, 1, 10), mStd(col, { roughness: 0.4, emissive: col, emissiveIntensity: 0.45 }), WORLD); m.visible = false; return m; }
function setBar(m, x, y0, y1, z) { m.visible = Math.abs(y1 - y0) > 0.3; m.position.set(x, (y0 + y1) / 2, z); m.scale.y = Math.max(0.01, Math.abs(y1 - y0)); }
const TVE_OWN = bar(COL.ok, 1.2), TVE_777 = bar(COL.ok, 1.2), GAP = bar('#ffffff', 0.9);
const GAP_END = [mesh(new T.ConeGeometry(3.2, 9, 14), mStd('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), WORLD), mesh(new T.ConeGeometry(3.2, 9, 14), mStd('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), WORLD)];
GAP_END[1].rotation.x = Math.PI; GAP_END.forEach(m => m.visible = false);
// Schutzraum 2000 ft: rote Schicht über und unter dem eigenen Flugzeug (die Flächen ±1000 ft bleiben frei)
const BUFFER = mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: lin(COL.bad), transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide }), WORLD);
BUFFER.visible = false;
const BLB = label('2000 ft from all traffic', 'FL above and below kept clear', COL.bad, () => V(BUFFER.position.x + PL.W * 0.25, BUFFER.position.y + BUFFER.scale.y / 2, PL.D / 2), () => BUFFER.visible, 2);

/* ---------- Spuren: Mittellinie und Offset, Flugweg, Wirbelschleppen ---------- */
// Spur als flaches, gestricheltes Band (Linien sind in WebGL nur 1 Pixel breit und von oben kaum zu sehen)
const dashTex = (() => { const c = canvasTex(64, 8), g = c.g; g.clearRect(0, 0, 64, 8); g.fillStyle = '#fff'; g.fillRect(0, 0, 40, 8); c.t.wrapS = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
function dashLine(col, op) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: col, map: dashTex.clone(), transparent: true, opacity: op || 0.9, depthWrite: false, side: T.DoubleSide })); m.material.map.needsUpdate = true; m.rotation.x = -Math.PI / 2; WORLD.add(m); m.visible = false; return m; }
// waagrechtes Band in x-Richtung von a nach b, Breite nach Abstand der Kamera
function setLine(l, a, b) { const L = b.x - a.x, w = S.view === 'top' ? 140 : 8; l.position.set((a.x + b.x) / 2, a.y - (S.view === 'top' ? 0 : 40), a.z); l.scale.set(L, w, 1); l.material.map.repeat.set(L / 900, 1); l.visible = true; }
const TRACK_C = dashLine(0xffffff, 0.8), TRACK_O = dashLine(lin(COL.amber), 1);
const PATH = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: lin(COL.own), transparent: true, opacity: 0.9 })); WORLD.add(PATH); PATH.visible = false; PATH.frustumCulled = false;
function setPath(run, t) {
  const pts = []; for (let i = 0; i < run.length && run[i].t <= t; i += 10) pts.push(V(run[i].x, Y(run[i].h), run[i].z));
  if (pts.length < 2) { PATH.visible = false; return; }
  PATH.geometry.dispose(); PATH.geometry = new T.BufferGeometry().setFromPoints(pts); PATH.visible = true;
}
// Wirbelschleppe: zwei Wirbelröhren hinter der 777, die mit dem Alter sinken (gerade Linie: Alter wächst linear nach hinten)
const swirlTex = (() => { const c = canvasTex(64, 256), g = c.g; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 16; i++) { const y = i * 16; const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.save(); g.translate(0, y); g.transform(1, 0.25, 0, 1, 0, 0); g.fillRect(0, 0, 64, 16); g.restore(); } c.t.wrapS = c.t.wrapT = T.RepeatWrapping; c.t.needsUpdate = true; return c.t; })();
const WAKES = [-1, 1].map(sd => {
  const m = new T.Mesh(new T.CylinderGeometry(7, 7, 1, 16, 1, true), new T.MeshBasicMaterial({ color: lin(COL.wake), map: swirlTex, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide }));
  m.material.map = swirlTex.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set(2, 1600);
  WORLD.add(m); m.visible = false; m.userData.sd = sd; return m;
});
function setWake(a, b, spin) {
  for (const m of WAKES) {
    const sd = m.userData.sd, p0 = V(a.x, a.y, a.z + sd * R.WAKE.half), p1 = V(b.x, b.y, b.z + sd * R.WAKE.half), d = p1.clone().sub(p0), L = d.length();
    m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, L, 1);
    m.material.map.offset.y = (spin * sd) % 1; m.visible = true;
  }
}
const WLB = label('Wake vortices', 'sinking about 2.4 m/s', COL.wake, () => WAKES[0].position.clone().add(V(-6000, 30, 0)), () => WAKES[0].visible && S.mode === 'cont', 2);
