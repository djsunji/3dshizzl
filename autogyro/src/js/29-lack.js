// Lack, Metall und runde Formen für den Tragschrauber.
// Klarlack über der Grundfarbe; die Farbfelder rechnet der Shader, damit die Kanten in jeder Grösse glatt bleiben.
// art 'wanne': aL = [x, Höhe zwischen Boden 0 und Rand 1, z]; art 'flosse': Lage im Bauplan (Meter)
const LACKBILD = {
  wanne: `float li = 0.33 + 0.12 * sin((vAl.x + 0.45) * 1.25), h = vAl.y; vec3 k = ROT; float a = max(fwidth(h), 1e-4);
    k = mix(GRAU, k, kante(h - li - 0.075, a)); k = mix(ROT, k, kante(h - li - 0.04, a)); k = mix(WEISS, k, kante(h - li, a)); k = mix(DUNKEL, k, kante(h - 0.12, a));
    float z = abs(vAl.z), b = max(fwidth(z), 1e-4), w = 0.03 + 0.05 * smoothstep(2.05, 1.45, vAl.x), o = step(1.001, h); k = mix(k, WEISS, o * (1.0 - kante(z - w, b))); k = mix(k, GRAU, o * kante(z - w - 0.014, b) * (1.0 - kante(z - w - 0.022, b)));`,
  flosse: `vec3 k = vColor; float s = vAl.y - 0.35 * (vAl.x + 2.55), a = max(fwidth(s), 1e-4), r = step(vColor.g, 0.3);
    k = mix(k, WEISS, r * kante(s - 0.93, a) * (1.0 - kante(s - 0.99, a))); k = mix(k, GRAU, r * kante(s - 1.005, a) * (1.0 - kante(s - 1.018, a)));`,
};
const glslF = c => { const q = lin(c); return `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`; };
function lack(art, o) {
  const m = new T.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, vertexColors: art !== 'wanne', roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 0.85, side: T.DoubleSide }, o)); if (!art) return m;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAl;' + (art === 'wanne' ? ' attribute vec3 aL;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n vAl = ' + (art === 'wanne' ? 'aL' : 'position') + ';');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAl;\n#define ROT ${glslF('#c20d16')}\n#define WEISS ${glslF('#f1f3f4')}\n#define GRAU ${glslF('#3a4148')}\n#define DUNKEL ${glslF('#24282d')}\nfloat kante(float d, float a){ return clamp(d / a + 0.5, 0.0, 1.0); }`).replace('#include <color_fragment>', `#include <color_fragment>\n { ${LACKBILD[art]} diffuseColor.rgb = k; }`);
  }; m.customProgramCacheKey = () => 'gyrolack' + art; return m;
}
// Kasten mit gerundeten Kanten (Breite x, Höhe y, Tiefe z, Radius)
function kasten(w, h, d, r) {
  const n = 4, g = new T.BoxGeometry(1, 1, 1, 2 * n, 2 * n, 2 * n), P = g.attributes.position, N = g.attributes.normal, S = [w, h, d], v = [0, 0, 0], q = V(0, 0, 0); r = Math.min(r, w / 2, h / 2, d / 2);
  // jede Seite: die Hälfte der Teilung liegt in den Rundungen, die Mitte bleibt eben
  const leg = (t, s) => { const a = Math.abs(t) * 2, e = s / 2 - r, k = a <= 1 / n ? a * n * e : e + r * Math.tan((a - 1 / n) / (1 - 1 / n) * PI / 4); return Math.sign(t) * k; };
  for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)]; for (let k = 0; k < 3; k++) v[k] = leg(p[k], S[k]); const c = v.map((t, k) => clamp(t, -(S[k] / 2 - r), S[k] / 2 - r)); q.set(v[0] - c[0], v[1] - c[1], v[2] - c[2]).normalize(); P.setXYZ(i, c[0] + q.x * r, c[1] + q.y * r, c[2] + q.z * r); N.setXYZ(i, q.x, q.y, q.z); }
  return g;
}
// Schnitte einer Fläche mit runden Spitzen: an den freien Enden läuft die Tiefe als Viertelellipse aus (e: Länge der Rundung in Metern)
function runde(S, e, a, b) {
  const O = S.slice(), ende = (A, B) => { const d = A.p.map((x, k) => x - B.p[k]), l = Math.hypot(...d), R = []; for (const w of [0.35, 0.65, 0.9, 1.1, 1.3, 1.45, 1.54]) { const c = Math.cos(w), s = Math.sin(w), p = A.p.map((x, k) => x + d[k] / l * e * s); p[0] -= A.c * (1 - c) * 0.62; R.push(Object.assign({}, A, { p, c: A.c * c })); } return R; };
  if (a) O.unshift(...ende(S[0], S[1]).reverse()); if (b) O.push(...ende(S[S.length - 1], S[S.length - 2])); return O;
}
// Rotationskörper um die x-Achse aus [x, Radius]
const dreh = (L, n) => { const g = new T.LatheGeometry(L.map(([x, r]) => new T.Vector2(Math.max(0, r), x)), n || 28); g.rotateZ(-PI / 2); return g; };
