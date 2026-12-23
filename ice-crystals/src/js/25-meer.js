// Tropisches Meer: eine grosse Ebene mit Wellen, Spiegelung des Himmels, Glitzern und dem Schatten der Wolken. Vor dem Schnitt fehlt das Wasser.
const terrU = { uSun: { value: SUN }, uFog: skyU.uHazeC, tS: { value: null }, uSh: { value: new T.Vector4(0, 0, 1, 1) }, uCut: { value: 1e7 }, uVis: { value: 700 }, uDark: skyU.uDark, uT: { value: 0 } };
const MEER = mesh((() => { const g = new T.CircleGeometry(1500000, 128); g.rotateX(-Math.PI / 2); return g; })(), new T.ShaderMaterial({ uniforms: terrU, extensions: { derivatives: true },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tS; uniform vec4 uSh; uniform vec3 uSun, uFog; uniform float uCut, uVis, uDark, uT; varying vec3 vW;
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float sch(vec2 p){ vec2 q = (p + uSh.xy) * uSh.z; float e = max(abs(q.x), abs(q.y)); return mix(texture2D(tS, q + 0.5).r, 1.0, smoothstep(0.42, 0.5, e)); }
void main(){ if (vW.z > uCut) discard; vec3 v = vW - cameraPosition; float d = length(v); vec3 r = v / d; float px = fwidth(vW.x) + fwidth(vW.z), k = 1.0 - smoothstep(300.0, 2500.0, px), g = vn(vW.xz / 5200.0) * 0.55 + vn(vW.xz / 1700.0 + 7.0) * 0.45;
  vec2 w = vec2(vn(vW.xz / 900.0 + uT * 0.05) - 0.5, vn(vW.zx / 900.0 + 3.0 - uT * 0.05) - 0.5) * 0.16 * k; vec3 n = normalize(vec3(w.x, 1.0, w.y)); float f = 0.03 + 0.97 * pow(1.0 - max(dot(-r, n), 0.0), 5.0), s = sch(vW.xz);
  vec3 c = mix(vec3(0.030, 0.150, 0.270), vec3(0.055, 0.225, 0.345), g) * (0.55 + 0.45 * s); vec3 h = normalize(uSun - r); float gl = pow(max(dot(n, h), 0.0), 90.0) * 0.55 * s + pow(max(dot(n, h), 0.0), 12.0) * 0.10 * s;
  c = mix(c, vec3(0.62, 0.76, 0.90) * (0.6 + 0.4 * s), min(f, 0.75)) + vec3(1.0, 0.96, 0.88) * gl; c *= 1.0 - 0.8 * uDark; float a = exp(-pow(d / 1000.0 / uVis, 1.4)); gl_FragColor = vec4(mix(uFog, c, a), 1.0); }` }), scene);
MEER.frustumCulled = false;
// Wasser im Schnitt
const TIEF = mesh(new T.PlaneGeometry(3000000, 60000), new T.MeshBasicMaterial({ color: '#123a5c' }), scene, [0, -30000, 0]); TIEF.visible = false;
