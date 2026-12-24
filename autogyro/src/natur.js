// Landschaft dieses Modells: schärft Gelände und Bäume aus helikopter-leistung/ nach. Berge aus Graten statt einzelner Zacken, feineres Netz,
// Felsen und Waldhänge mit Licht und Schatten, Bäume mit ausgefranstem Laub statt glatter Kugeln. build.js setzt die Stücke ein.
const GRAT = `// Berge: Grate aus sechs Stufen Rauschen, jede gedreht und verzogen, damit weder Pyramiden noch Raster entstehen
const grat = (x, z) => { let s = 0, a = 0.5, w = 1, f = 0.00017, c = 0.8, d = 0.6; x += 1500 * (vnoise(x * 0.00031 + 9, z * 0.00031 + 3) - 0.5); z += 1500 * (vnoise(x * 0.00029 + 51, z * 0.00029 + 23) - 0.5);
  for (let i = 0; i < 6; i++) { const u = (x * c - z * d) * f + 40 + i * 17, v = (x * d + z * c) * f + 60 + i * 11, n = 1 - Math.abs(2 * vnoise(u, v) - 1), q = n * n; s += a * q * w; w = clamp(q * 1.7, 0.12, 1); a *= 0.52; f *= 2.13; const t = c * 0.8 - d * 0.6; d = c * 0.6 + d * 0.8; c = t; } return s; };
`;
const BUMP = `#include <normal_fragment_maps>
 { float bd = length(vViewPosition), bp = max(0.5, bd * uPx * 1.5), ho = smoothstep(60.0, 260.0, vHo); vec3 g3 = vec3(0.0);
   if (ho > 0.0) for (int i = 0; i < 4; i++) { float L = i == 0 ? 620.0 : i == 1 ? 240.0 : i == 2 ? 95.0 : 34.0, k = (1.0 - smoothstep(L * 0.12, L * 0.42, bp)) * (i == 0 ? 0.5 : i == 1 ? 0.62 : 0.55); vec2 q = vWp.xz / L + float(i) * 7.3; float a = vn(q); g3.xz += k * vec2(a - vn(q + vec2(0.35, 0.0)), a - vn(q + vec2(0.0, 0.35))) * 2.2; }
   normal = normalize(normal + mat3(viewMatrix) * g3 * ho); }`;
const LAUB = `const laub = (det, fein) => { const G = [], mitte = []; const kr = fein ? [[0, 0.64, 0, 0.27], [0.2, 0.5, 0.07, 0.2], [-0.17, 0.52, -0.14, 0.21], [-0.06, 0.47, 0.21, 0.2], [0.07, 0.8, -0.05, 0.18], [0.12, 0.62, -0.2, 0.19], [-0.2, 0.66, 0.09, 0.18], [0.17, 0.68, 0.15, 0.17]] : [[-0.03, 0.6, 0.03, 0.31], [0.15, 0.45, -0.11, 0.23], [-0.13, 0.43, 0.13, 0.22]];
    kr.forEach(([x, y, z, r], i) => { const a = dent(new T.IcosahedronGeometry(r, i ? (fein ? 1 : 0) : det), 0.42, 1.5 / r * 0.4); a.rotateY(i * 1.3); a.scale(1, 0.9, 1); a.translate(x, y, z); G.push(a); for (let k = 0; k < a.attributes.position.count; k++) mitte.push(x, y, z); }); if (fein) { const b = new T.CylinderGeometry(0.02, 0.036, 0.44, 7, 1, true); b.translate(0, 0.2, 0); G.push(b); }
    const g = mergeGeo(G), P = g.attributes.position, aG = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { if (i * 3 >= mitte.length) continue; const v = V(P.getX(i) - mitte[i * 3], P.getY(i) - mitte[i * 3 + 1], P.getZ(i) - mitte[i * 3 + 2]).normalize(); aG.set([v.x, v.y, v.z], i * 3); g.attributes.normal.setXYZ(i, v.x, v.y, v.z); } g.setAttribute('aG', new T.BufferAttribute(aG, 3));
    return paint(soft(g, 0.5, 0.45), (x, y, z) => { if (fein && Math.hypot(x, z) < 0.045 && y < 0.42) return [0.5, 0.4, 0.33]; const q = (0.4 + 0.6 * sstep(0.24, 0.9, y)) * (0.84 + 0.32 * vnoise(x * 7 + 30, z * 7 + y * 6 + 30)); return [q, q, q]; }); };
  `;
// Laub im Shader: Blattgruppen als Flecken in Hell und Dunkel, am Rand fallen Stücke weg; jeder Baum etwas anders gewachsen
const BAUMMAT = `const mat = fein => { const m = new T.MeshLambertMaterial({ vertexColors: true, side: fein ? T.DoubleSide : T.FrontSide }); m.onBeforeCompile = sh => { sh.uniforms.uCut = CUT; sh.uniforms.uPx = BODU.uPx;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\\nuniform float uCut; attribute vec3 aG; varying vec3 vL; varying vec3 vG; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\\n vec3 ip = instanceMatrix[3].xyz; float ph = ip.x * 0.37 + ip.z * 0.53; vL = position * length(instanceMatrix[1].xyz) + ip; vH = length(instanceMatrix[1].xyz); vG = dot(aG, aG) > 0.1 ? normalize(normalMatrix * mat3(instanceMatrix) * aG) : vec3(0.0); if (dot(aG, aG) > 0.1) { transformed.xz *= 1.0 + 0.2 * sin(position.y * 9.0 + ph); transformed += aG * 0.045 * sin(position.zxy * 13.0 + ph * 1.7); } if (instanceMatrix[3].z > uCut) transformed *= 0.17;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\\nuniform float uPx; varying vec3 vL; varying vec3 vG; varying float vH;\\nfloat hb(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\\nfloat nb(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hb(i), hb(i + vec3(1,0,0)), f.x), mix(hb(i + vec3(0,1,0)), hb(i + vec3(1,1,0)), f.x), f.y), mix(mix(hb(i + vec3(0,0,1)), hb(i + vec3(1,0,1)), f.x), mix(hb(i + vec3(0,1,1)), hb(i + vec3(1,1,1)), f.x), f.y), f.z); }')
      .replace('#include <color_fragment>', '#include <color_fragment>\\n { float d = length(vViewPosition) * uPx, k1 = 1.0 - smoothstep(0.35, 1.3, d), k2 = 1.0 - smoothstep(0.1, 0.4, d); float a = nb(vL * 0.95), b = nb(vL * 2.7 + 9.0), c = mix(0.5, nb(vL * 7.5), k2); float bl = mix(0.5, a * 0.42 + b * 0.36 + c * 0.22, k1); bl = clamp(0.5 + (bl - 0.5) * 1.75, 0.0, 1.0); if (dot(vG, vG) > 0.1) { float fa = abs(dot(normalize(vG), normalize(vViewPosition))); if (fa < 0.62 * k1 * smoothstep(0.42, 0.72, 1.0 - bl + 0.12)) discard; } diffuseColor.rgb *= 0.42 + 1.12 * bl; }'); }; m.customProgramCacheKey = () => 'gyrobaum' + fein; return m; };
  `;
// [Datei, Anfang, Ende (ohne), neuer Text]: ganze Stücke
const STUECKE = [['27-baeume.js', 'const laub = (det, fein)', 'const GF = ', LAUB], ['27-baeume.js', 'const mat = fein =>', 'const mk = ', BAUMMAT]];
// Spiegelungen: Himmel in linearen Farben und darunter grünes Land, damit Lack und Metall nicht nach unten hin blass werden
const SPIEGEL = `const U = [skyU.uTop.value, skyU.uHor.value, skyU.uBot.value], alt = U.map(c => c.clone()), dk = skyU.uDark.value > 0.5; U[2].set(dk ? '#0c1410' : '#5d6b45'); U.forEach((c, i) => c.convertSRGBToLinear().multiplyScalar(dk ? 1.6 : i === 2 ? 1 : 1.12));
  const old = envRT; envRT = pmrem.fromScene(envScene, 0.02, 0.1, 100); skyU.uHigh.value = h; U.forEach((c, i) => c.copy(alt[i]));`;
const NEU = {
  '20-szene.js': [['const old = envRT; envRT = pmrem.fromScene(envScene, 0.035, 0.1, 100); skyU.uHigh.value = h;', SPIEGEL]],
  '25-gelaende.js': [
    ['function hAt(x, z) {', GRAT + 'function hAt(x, z) {'],
    ['k = 1 - Math.abs(2 * vnoise(x * 0.00021 + 31, z * 0.00021 + 7) - 1), k2 = 1 - Math.abs(2 * vnoise(x * 0.00055 + 5, z * 0.00055 + 17) - 1), k3 = 1 - Math.abs(2 * vnoise(x * 0.0017 + 8, z * 0.0017 + 2) - 1);', 'k = berg > 0 ? grat(x, z) : 0;'],
    ['berg * (250 + 1500 * k * k + 620 * k2 * k2 * k + 210 * k3)', 'berg * (180 + 2650 * k)'],
    ['nr = COARSE ? 96 : 130, ns = COARSE ? 128 : 192', 'nr = COARSE ? 120 : 200, ns = COARSE ? 200 : 360'],
    ['vec3 bN = normalize(cross(dFdx(vWp), dFdy(vWp))); if (bN.y < 0.0) bN = -bN;', 'vec3 bN = normalize(vBn);'],
    ['varying vec3 vWp; varying float vHo;\')', 'varying vec3 vWp; varying float vHo; varying vec3 vBn;\')'], ['vHo = position.y;', 'vHo = position.y; vBn = normal;'],
    ["'#include <common>\\n' + NATUR_GLSL + BODEN_GLSL)", "'#include <common>\\nvarying vec3 vBn;\\n' + NATUR_GLSL + BODEN_GLSL).replace('#include <normal_fragment_maps>', " + JSON.stringify(BUMP) + ')'],
    ['vec3(0.42, 0.45, 0.29) * (0.85', 'vec3(0.33, 0.37, 0.22) * (0.8'],
    ['vec3(0.47, 0.465, 0.46) * (0.78 + 0.4 * vn(p * 0.006))', 'mix(vec3(0.27, 0.265, 0.26), vec3(0.43, 0.42, 0.4), vn(p * 0.0045)) * (0.7 + 0.6 * vn(vec2(p.x * 0.013 + p.y * 0.004, h * 0.021)))'],
    ['1.0 + 0.055 * (step(0.5', '1.0 + 0.028 * (step(0.5'],
    ['smoothstep(1250.0, 1550.0, h + 260.0 * (0.82 - n.y) + 120.0 * vn(p * 0.004))', 'smoothstep(1050.0, 1350.0, h + 900.0 * (0.86 - n.y) + 160.0 * (vn(p * 0.004) - 0.5) + 90.0 * (vn(p * 0.016) - 0.5))'],
    ['smoothstep(1480.0, 1640.0, h + 200.0 * (vn(p * 0.0035) - 0.5)) * smoothstep(0.45, 0.66, n.y)', 'smoothstep(1300.0, 1560.0, h + 260.0 * (vn(p * 0.0035) - 0.5) + 120.0 * (vn(p * 0.013) - 0.5)) * smoothstep(0.62, 0.8, n.y + 0.16 * (vn(p * 0.009) - 0.5) + 0.1 * (vn(p * 0.03) - 0.5))'],
  ],
  '27-baeume.js': [["[['#2f4d2b', '#4a6b36'], ['#46682f', '#7d9442']]", "[['#2b4a2c', '#46653a'], ['#3e5c2d', '#6c7f3f']]"], ['kegel(3, 7, false)', 'kegel(3, 7, true)']],
};
module.exports = { NEU, STUECKE };
