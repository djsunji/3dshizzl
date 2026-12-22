// Die A321neo (a321neo/src/a321-auszug.js): Zonen und Brandspuren als Farbe auf der Haut, Entlader an den Hinterkanten,
// Blitzableiter-Streifen auf dem Radom, Stromwege vom Einschlag zum Austritt.
let A321;
try { A321 = window.makeA321(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACG = group(scene); ACG.add(A321.ROOT);
A321.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
A321.pose({ gear: 0, conf: 0 });
const SK = A321.skin, OX = A321.OX, CYF = A321.CY;
const PT = p => V(OX - p[0], CYF + p[1], -p[2]);                           // Punkt des Modells (Station, Höhe, links) ins Bild
const fus = (x, a, off) => PT(SK.fpt(clamp(x, 0.02, 44.5), a, off || 0));   // a: 0 links, π/2 oben, π rechts, −π/2 unten
const foil = (D, s, f, side, sd) => { const p = SK.foilPt(D, s, f, side); return V(OX - p[0], CYF + p[1], sd * p[2]); };   // sd +1 rechts
const finPt = (h, f, side) => { const p = SK.foilPt(SK.VT, h, f, side); return V(OX - p[0], CYF + p[1], -p[2]); };

/* ---------- Farbe auf der Haut ---------- */
const NM = 20, MK = [];
const acU = { uInv: { value: new T.Matrix4() }, uZone: { value: 0 }, uZm: { value: 1 }, uMk: { value: Array.from({ length: NM }, () => new T.Vector4(0, -999, 0, 1)) }, uMkOn: { value: 0 } };
const ZC = { '1A': '#e0364b', '1B': '#a21caf', '2A': '#f59e0b', '2B': '#fde047', '3': '#5b8fb9' }, MC = { al: '#aeb8c4', cf: '#2a2f38', gl: '#2dd4bf', other: '#8b95a3' };
const glc = c => { const q = lin(c); return `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`; };
const KIND = { rumpf: 1, radom: 2, tueren: 1, verkleidung: 1, fluegel: 3, vorfluegel: 3, klappen: 4, querruder: 4, spoiler: 4, sharklet: 5, gondel: 6, triebwerk: 7, anbau: 7, pylone: 8, hoehenleitwerk: 9, hoehenruder: 9, seitenleitwerk: 10, seitenruder: 10 };
const ZFN = {
  1: 'z = st < 1.9 ? 1 : st > 43.2 ? 2 : 3; m = st > 40.6 ? 2 : 1;', 2: 'z = 1; m = 3;',
  W: `float le = 17.10 + max(0.0, az - 1.98) * 0.5095, te = az <= 6.3 ? 23.2 : 23.26 + (az - 6.3) * 0.2916, f = (st - le) / (te - le); z = az > 16.0 ? (f > 0.86 ? 2 : 1) : az > 4.3 && az < 7.2 ? (f > 0.86 ? 4 : 3) : 5;`,
  5: 'float u = clamp((y - 0.18) / 2.43, 0.0, 1.0); z = st > mix(26.26, 27.73, u) - 0.28 ? 2 : 1; m = 2;', 6: 'z = st < 14.7 ? 1 : 3; m = st > 17.4 ? 2 : 1;', 7: 'z = 5; m = 4;', 8: 'z = 3; m = 1;',
  9: 'float f9 = (st - 38.35 - 0.668 * az) / (3.9 - 0.4578 * az); z = az > 5.5 ? (f9 > 0.72 ? 2 : 1) : az < 1.0 ? 3 : 5; m = 2;',
  10: 'float h = y - 1.55; z = h > 5.6 ? (st > 41.904 + 0.2349 * h - 0.5 ? 2 : 1) : 5; m = 2;' };
ZFN[3] = ZFN.W + ' m = 1;'; ZFN[4] = ZFN.W + ' m = 2;';
function paintable(mat, k) {
  const n = mat.clone(); n.userData = mat.userData; const had = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile'), old = mat.onBeforeCompile;
  n.onBeforeCompile = (sh, r) => {
    if (had && old) old.call(n, sh, r); Object.assign(sh.uniforms, acU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; uniform mat4 uInv;').replace('#include <project_vertex>', 'vM = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; uniform float uZone, uZm, uMkOn; uniform vec4 uMk[${NM}];
float bh(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float bn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(bh(i), bh(i + vec3(1,0,0)), f.x), mix(bh(i + vec3(0,1,0)), bh(i + vec3(1,1,0)), f.x), f.y), mix(mix(bh(i + vec3(0,0,1)), bh(i + vec3(1,0,1)), f.x), mix(bh(i + vec3(0,1,1)), bh(i + vec3(1,1,1)), f.x), f.y), f.z); }`);
    const mk = '#include <color_fragment>';
    if (f.includes(mk)) f = f.replace(mk, `${mk}\nfloat brn = 0.0;
      if (uMkOn > 0.5) for (int i = 0; i < ${NM}; i++) { vec3 q = vM - uMk[i].xyz; if (abs(q.y) > 1.5) continue; float r = uMk[i].w, w = 0.75 + 0.5 * bn(vM * 9.0 / r * 0.12 + float(i)); q.x = q.x < 0.0 ? q.x * 0.42 : q.x * 1.1; float e = length(q) / (r * w);
        float soot = smoothstep(1.0, 0.25, e) * 0.86, bare = smoothstep(0.34, 0.26, e), pit = smoothstep(0.13, 0.08, e); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.016, 0.015), soot); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.42, 0.38), bare); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.004), pit); brn = max(brn, soot); }
      ${k ? `if (uZone > 0.003) { float st = ${OX.toFixed(1)} - vM.x, y = vM.y - ${CYF.toFixed(3)}, az = abs(vM.z); int z = 5, m = 1; { ${ZFN[k]} }
        vec3 zc = z == 1 ? ${glc(ZC['1A'])} : z == 2 ? ${glc(ZC['1B'])} : z == 3 ? ${glc(ZC['2A'])} : z == 4 ? ${glc(ZC['2B'])} : ${glc(ZC['3'])};
        if (uZm > 1.5) zc = m == 1 ? ${glc(MC.al)} : m == 2 ? ${glc(MC.cf)} : m == 3 ? ${glc(MC.gl)} : ${glc(MC.other)};
        diffuseColor.rgb = mix(diffuseColor.rgb, zc, uZone * 0.92); }` : ''}`);
    if (f.includes('#include <metalnessmap_fragment>')) f = f.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - 0.9 * uZone; roughnessFactor = mix(roughnessFactor, 0.85, brn);');
    sh.fragmentShader = f;
  };
  n.customProgramCacheKey = () => 'zap-' + k + (had ? old.toString().length : ''); return n;
}
{
  const done = new Map();
  for (const c of A321.comps) { const k = KIND[c.id] || 0; c.g.traverse(o => { if (!o.material || o.isSprite) return; const one = m => { if (!m.isMeshStandardMaterial) return m; const key = m.uuid + k; if (!done.has(key)) done.set(key, paintable(m, k)); return done.get(key); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); }
}
const setInv = () => { ACG.updateMatrixWorld(true); acU.uInv.value.copy(ACG.matrixWorld).invert(); };
function marks(L) { for (let i = 0; i < NM; i++) { const m = L[i]; if (m) acU.uMk.value[i].set(m.p.x, m.p.y, m.p.z, m.r); else acU.uMk.value[i].set(0, -999, 0, 1); } acU.uMkOn.value = L.length ? 1 : 0; }

/* ---------- Statische Entlader (Dochte) an den Hinterkanten ---------- */
const WICKS = [], WICKG = group(ACG), wickM = mStd('#2b3036', { roughness: 0.6 }), wickB = mStd('#aab2bb', { metalness: 0.8, roughness: 0.35 });
function wick(p, d) {
  const g = group(WICKG); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  mesh(new T.CylinderGeometry(0.012, 0.016, 0.10, 8), wickB, g, [0, 0.03, 0]); mesh(new T.CylinderGeometry(0.006, 0.010, 0.24, 8), wickM, g, [0, 0.19, 0]); WICKS.push({ g, p, tip: p.clone().addScaledVector(d.clone().normalize(), 0.31) }); return g;
}
for (const sd of [1, -1]) {
  for (const s of [13.1, 14.1, 15.1, 15.75]) wick(foil(SK.W, s, 1, 1, sd), V(-1, -0.05, 0));
  for (const u of [0.55, 0.78, 0.97]) wick(foil(SK.SD, u, 1, 1, sd), V(-1, 0.15, 0));
  for (const s of [3.4, 4.3, 5.2, 6.0]) wick(foil(SK.HT, s, 1, 1, sd), V(-1, 0, 0));
}
for (const h of [3.4, 4.4, 5.4, 6.25]) wick(finPt(h, 1, 1), V(-1, 0.05, 0));
/* ---------- Streifen auf dem Radom ---------- */
{ const g = group(ACG); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, P = []; for (let k = 0; k <= 14; k++) P.push(fus(0.32 + k * 0.095, a, 0.006)); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 28, 0.009, 6), M.alu, g); } }

/* ---------- Stromwege ---------- */
const STB = 5.95;                                                    // Austritt an der rechten Spitze des Höhenleitwerks (m von der Mitte)
const A0 = Math.PI * 0.70;                                           // Umfangswinkel, auf dem der Fusspunkt über den Rumpf wandert
const cum = (u, a, b) => smooth(u, a, b);
function linesFus(xa, aa, xb, ab, n, out) {                           // Linien, die sich vom Einschlag rund um den Rumpf verteilen und wieder sammeln
  const L = []; for (let i = 0; i < n; i++) { const o = ((i + 0.5) / n - 0.5) * TAU * 0.96, P = [], m = Math.max(8, Math.round((xb - xa) * 1.6)); for (let k = 0; k <= m; k++) { const x = xa + (xb - xa) * k / m, sp = cum(x - xa, 0, 4.5) * (out ? 1 : 1 - cum(x, xb - 5, xb)); P.push(fus(x, lerp(aa, ab, cum(x, xa, xb)) + o * sp, 0.035)); } L.push(P); } return L;
}
function route(id, foot) {                                            // liefert { in, out, lines }
  const L = [], add = (P, a) => L.push({ p: P, w: 0.055, a });
  if (id === 'nose') {
    const xs = foot === undefined ? R.FEET[0].x : R.FEET[foot].x, xe = 40.6, inn = fus(xs, A0, 0.03), out = foil(SK.HT, STB, 0.98, 1, 1);
    const n = 14; for (let i = 0; i < n; i++) {
      const o = ((i + 0.5) / n - 0.5) * TAU * 0.96, P = [], x0 = Math.min(xs, xe - 0.5), m = Math.max(6, Math.round((xe - x0) * 1.5)), v = Math.abs(o) / Math.PI, up = i % 2 ? 1 : -1, f = 0.12 + 0.7 * ((i * 5) % n) / n;
      if (xs > xe) { P.push(inn.clone()); P.push(fus(lerp(xs, 41.5, 0.6), Math.PI + (up > 0 ? -0.35 : 0.35), 0.03)); } else for (let k = 0; k <= m; k++) { const x = x0 + (xe - x0) * k / m, sp = cum(x - xs, 0, 4.5) * (1 - 0.92 * cum(x, xe - 7, xe)); P.push(fus(x, lerp(A0, Math.PI - 0.1 * up, cum(x, xe - 12, xe)) + o * sp, 0.035)); }
      for (let k = 0; k <= 10; k++) { const s = lerp(1.2, STB, k / 10), q = foil(SK.HT, s, lerp(f, 0.9, cum(k / 10, 0.6, 1)), up, 1); q.y += up * 0.03; P.push(q); } P.push(out.clone()); add(P, (i * 0.37) % 1); void v;
    }
    return { in: inn, out, lines: L };
  }
  if (id === 'wing') {
    const inn = foil(SK.SD, 1, foot ? 0.98 : 0.05, 1, 1), out = foil(SK.SD, 1, 0.98, 1, -1), n = 12;
    for (let i = 0; i < n; i++) { const up = i % 2 ? 1 : -1, f = 0.14 + 0.62 * Math.floor(i / 2) / (n / 2 - 1), P = [inn.clone()];
      for (const sd of [1, -1]) { const Q = []; for (let k = 0; k <= 8; k++) Q.push(foil(SK.SD, 1 - k / 8, lerp(0.5, f, cum(k / 8, 0, 0.6)), up, sd)); for (let k = 1; k <= 26; k++) { const q = foil(SK.W, lerp(16.6, 2.0, k / 26), f, up, sd); q.y += up * 0.035; Q.push(q); }
        if (sd > 0) { P.push(...Q); const x = 17.5 + f * 5.6; for (let k = 1; k < 12; k++) P.push(fus(x, up > 0 ? lerp(Math.PI * 1.02, -0.02, k / 12) : -lerp(Math.PI * 0.72, Math.PI * 0.28, k / 12), 0.04)); } else P.push(...Q.reverse()); }
      P.push(out.clone()); add(P, (i * 0.37) % 1); }
    return { in: inn, out, lines: L };
  }
  // Triebwerk rechts → Spitze des Seitenleitwerks
  const e = A321.DIM.eng, inn = V(OX - e.x + 0.42, e.y + 1.27, e.z), out = finPt(6.3, 0.9, 1), n = 10;
  for (let i = 0; i < n; i++) { const P = [], o = ((i + 0.5) / n - 0.5) * 2, up = i % 2 ? 1 : -1, r0 = 1.31, f = 0.16 + 0.05 * i;
    for (let k = 0; k <= 6; k++) { const a = o * 1.5 * Math.sin(k / 6 * Math.PI); P.push(V(OX - e.x + 0.42 - k * 0.42, e.y + Math.cos(a) * r0, e.z + Math.sin(a) * r0)); }
    P.push(V(OX - e.x - 2.2, e.y + 1.35, e.z + 0.1 * up)); for (let k = 0; k <= 10; k++) { const q = foil(SK.W, lerp(5.6, 2.0, k / 10), f, up, 1); q.y += up * 0.035; P.push(q); }
    for (let k = 1; k <= 22; k++) { const u = k / 22, x = lerp(17.3 + f * 6, 38.6 + i * 0.22, u); P.push(fus(x, lerp(up > 0 ? Math.PI * 1.03 : Math.PI * 1.25, Math.PI / 2 + 0.02, cum(u, 0.45, 1)) + o * 0.9 * Math.sin(u * Math.PI), 0.04)); }
    for (let k = 1; k <= 10; k++) { const q = finPt(lerp(0.5, 6.2, k / 10), clamp(0.2 + 0.06 * i + 0.1 * k / 10, 0, 0.92), -1); q.z += 0.03; P.push(q); } P.push(out.clone()); add(P, (i * 0.37) % 1); }
  return { in: inn, out, lines: L };
}
const FLOW = band('flow', '#ff8a00', { min: 1.6, gap: 3.2, parent: ACG });
