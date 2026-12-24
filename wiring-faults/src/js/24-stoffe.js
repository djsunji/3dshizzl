// Oberflächen: feine Unregelmässigkeit im Shader (Farbe, Rauheit, Relief), dazu Licht und Umgebung je Szene.
// skin(Werkstoff, o): sc Feinheit [x, y, z], c Farbstreuung, r Rauheitsstreuung, b Relief, fade Rand läuft in den Hintergrund aus ('xy' Wand, 'xz' Tisch)
const FADE = { value: new T.Vector4(1.35, 7, 15, 0) };
function skin(m, o) {
  o = o || {}; const prev = m.onBeforeCompile, own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'), pk = own ? prev.toString().length : 0, sc = o.sc || [3, 3, 3], U = { uSk: { value: new T.Vector3(...sc) }, uSa: { value: new T.Vector3(o.c === undefined ? 0.12 : o.c, o.r === undefined ? 0.25 : o.r, o.b || 0) }, uFd: FADE };
  m.onBeforeCompile = (h, r) => {
    if (own) prev(h, r); Object.assign(h.uniforms, U);
    h.vertexShader = 'varying vec3 vSk, vWk;\n' + h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvSk = position; vWk = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    let f = 'varying vec3 vSk, vWk; uniform vec3 uSk, uSa; uniform vec4 uFd; float skh(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); } float skn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(skh(i), skh(i + vec3(1,0,0)), f.x), mix(skh(i + vec3(0,1,0)), skh(i + vec3(1,1,0)), f.x), f.y), mix(mix(skh(i + vec3(0,0,1)), skh(i + vec3(1,0,1)), f.x), mix(skh(i + vec3(0,1,1)), skh(i + vec3(1,1,1)), f.x), f.y), f.z); }\nfloat skA, skF;\n' + h.fragmentShader;
    f = f.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 skp = vSk * uSk + 40.0; vec3 skw = fwidth(skp); skF = 1.0 - smoothstep(0.25, 0.9, max(skw.x, max(skw.y, skw.z))); skA = skn(skp * 0.23) * 0.55 + mix(0.5, skn(skp), skF) * 0.45 - 0.5; diffuseColor.rgb *= 1.0 + uSa.x * 2.0 * skA;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (1.0 + uSa.y * 2.0 * skA), 0.06, 1.0);');
    if (o.b) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float e = 0.12, n0 = skn(skp); vec3 gr = vec3(skn(skp + vec3(e, 0, 0)), skn(skp + vec3(0, e, 0)), skn(skp + vec3(0, 0, e))) - n0; normal = normalize(normal - normalMatrixF(gr / e * uSa.z * skF)); }').replace('float skA, skF;', 'uniform mat4 viewMatrixK; float skA, skF; vec3 normalMatrixF(vec3 g){ return (viewMatrix * vec4(g, 0.0)).xyz; }'.replace('uniform mat4 viewMatrixK; ', ''));
    if (o.fade) f = f.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n{ float q = length(vec2(vWk.x / uFd.x, ${o.fade === 'xz' ? 'vWk.z * 1.3' : 'vWk.y'})); gl_FragColor *= 1.0 - smoothstep(uFd.y, uFd.z, q); }`);
    h.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'skin' + (o.b ? 'b' : '') + (o.fade || '') + pk; return m;
}
// Licht je Szene: Himmel, Hauptlicht, Gegenlicht, Umgebung (hell für die Werkbank, gedämpft für Hohlräume im Rumpf)
const ROOM = { chf: [0.3, 1.55, 0.5, 'dim'], ins: [0.3, 1.5, 0.5, 'dim'], brk: [0.3, 1.35, 0.9, 'day'], trk: [0.26, 1.5, 0.8, 'dim'], fir: [0.16, 0.45, 0.3, 'low'], jet: [0.7, 0.8, 1.1, 'day'], wire: [0.3, 1.35, 0.8, 'day'] };
let roomNow = 'chf';
function setRoom(k) { if (k) roomNow = k; const r = ROOM[roomNow]; hemiL.intensity = r[0]; keyL.intensity = r[1]; rimL.intensity = r[2]; scene.environment = ENV[r[3]]; stage.dataset.room = roomNow; }
themeHooks.push(() => setRoom());
