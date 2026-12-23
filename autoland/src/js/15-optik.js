// Stimmung: Bodennebel im Tal für alle Werkstoffe und die Nachbearbeitung des Bildes (Leuchten heller Stellen, Farben, Randabdunklung).

/* ---------- Bodennebel: dünne Schicht über dem Talboden, Dichte fällt mit der Höhe; gegen die Sonne leuchtet der Dunst ---------- */
// Der Weg durch die Schicht wird geschlossen gerechnet (exponentielle Dichte), darum gilt er für jede Kamerahöhe. Ersetzt die
// Nebelbausteine von three.js, bevor der erste Shader entsteht (Kameraort aus viewMatrix, denn cameraPosition fehlt beim Lambert-Werkstoff); die Dichte nach RVR (fogDensity) bleibt wie sie war.
const SUN_ = [-0.66, 0.34, 0.55], SL = Math.hypot(...SUN_), GL3 = a => `vec3(${a.map(v => (v / SL).toFixed(4)).join(', ')})`;
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n\tvarying float vFogDepth; varying vec3 vFogW; varying vec3 vFogR;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n\tvFogDepth = - mvPosition.z; vFogR = transpose( mat3( viewMatrix ) ) * mvPosition.xyz; vFogW = vFogR - transpose( mat3( viewMatrix ) ) * viewMatrix[ 3 ].xyz;\n#endif';
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogW; varying vec3 vFogR; uniform float fogDensity;
  float fgH(vec2 p){ vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
  float fgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fgH(i), fgH(i + vec2(1.0, 0.0)), f.x), mix(fgH(i + vec2(0.0, 1.0)), fgH(i + vec2(1.0, 1.0)), f.x), f.y); }
#endif`;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  { vec3 fr = vFogR; float fL = length(fr), y0 = vFogW.y - vFogR.y - ${(THR_FT * FTK).toFixed(4)}, y1 = vFogW.y - ${(THR_FT * FTK).toFixed(4)}, H = 0.045, dy = y1 - y0;
    float e0 = exp(-max(y0, -0.02) / H), e1 = exp(-max(y1, -0.02) / H), lay = abs(dy) < 0.0008 ? 0.5 * (e0 + e1) : (e0 - e1) * H / dy;
    float n = fgN(vFogW.xz * 0.55 + 3.0) * 0.65 + fgN(vFogW.xz * 1.7 - 7.0) * 0.35, pist = smoothstep(0.25, 1.3, abs(vFogW.z)), tau = fL * max(lay, 0.0) * mix(0.10, 0.2 + 4.2 * smoothstep(0.42, 0.8, n), pist);
    float tag = smoothstep(0.35, 0.6, fogColor.r), so = pow(max(dot(fr / max(fL, 1e-5), ${GL3(SUN_)}), 0.0), 5.0);
    vec3 fc = mix(fogColor, vec3(1.0, 0.86, 0.66), 0.75 * so * tag);
    float ff = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth) * exp(-min(tau, 2.2) * 0.8);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, ff); }
#endif`;

/* ---------- Nachbearbeitung: Szene → Textur, helle Stellen weichzeichnen (¼ Grösse), Farbkurve ---------- */
const POST = { on: false, rt: null, a: null, b: null, str: 0.55 };
function postInit() {
  if (!renderer.capabilities.isWebGL2) return; const par = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
  POST.rt = new T.WebGLRenderTarget(4, 4, Object.assign({ stencilBuffer: true, samples: 4 }, par)); for (const k of ['a', 'b']) POST[k] = new T.WebGLRenderTarget(4, 4, Object.assign({ depthBuffer: false }, par));
  const vs = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: f, depthTest: false, depthWrite: false });
  POST.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); POST.sc = new T.Scene(); POST.q = new T.Mesh(new T.PlaneGeometry(2, 2)); POST.q.frustumCulled = false; POST.sc.add(POST.q);
  POST.hell = mat({ t: { value: null }, px: { value: new T.Vector2() }, uC: { value: 0.8 } }, 'uniform sampler2D t; uniform vec2 px; uniform float uC; varying vec2 vU; void main(){ vec3 s = vec3(0.0); for (int i = 0; i < 4; i++) { vec3 c = texture2D(t, vU + px * (vec2(float(i / 2), float(i - (i / 2) * 2)) - 0.5) * 2.0).rgb; float m = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)); s += c * max(smoothstep(uC, 1.0, m) * 0.9, 0.55 * smoothstep(0.45, 0.8, m - lo) * smoothstep(0.55, 0.95, m)); } gl_FragColor = vec4(s * 0.25, 1.0); }');
  POST.blur = mat({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; varying vec2 vU; void main(){ vec3 s = texture2D(t, vU).rgb * 0.227; s += (texture2D(t, vU + d * 1.3846).rgb + texture2D(t, vU - d * 1.3846).rgb) * 0.316; s += (texture2D(t, vU + d * 3.2308).rgb + texture2D(t, vU - d * 3.2308).rgb) * 0.0702; gl_FragColor = vec4(s, 1.0); }');
  POST.end = mat({ t: { value: null }, g: { value: null }, uB: { value: 0.5 }, uN: { value: 0 }, uAs: { value: 1 } }, `uniform sampler2D t; uniform sampler2D g; uniform float uB; uniform float uN; uniform float uAs; varying vec2 vU;
void main(){
  vec3 c = texture2D(t, vU).rgb, b = texture2D(g, vU).rgb; c = 1.0 - (1.0 - c) * (1.0 - min(b * uB, vec3(0.9)));
  c = mix(1.0 - pow(1.0 - min(c, vec3(1.0)), vec3(1.16)), c, uN);                                 // bei Tag etwas heller
  float l = dot(c, vec3(0.299, 0.587, 0.114)), gr = clamp((c.g - max(c.r, c.b)) * 5.0, 0.0, 1.0) * (1.0 - smoothstep(0.62, 0.8, c.g));
  c = mix(c, mix(vec3(l), c, 0.72) * vec3(1.05, 1.0, 0.94), gr);                                    // Wiesen ruhiger und wärmer
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.32);                                                        // sanfte Kurve
  c += mix(vec3(-0.012, 0.0, 0.022), vec3(0.022, 0.008, -0.02), smoothstep(0.1, 0.75, l)) * (1.0 - uN);   // Schatten kühl, Lichter warm
  vec2 q = (vU - 0.5) * vec2(min(uAs, 1.4), 1.0); c *= 1.0 - 0.2 * smoothstep(0.3, 0.95, length(q));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`);
  POST.on = true;
}
const _sz = new T.Vector2();
function postBegin() { if (!POST.on) return; renderer.getDrawingBufferSize(_sz); if (POST.rt.width !== _sz.x || POST.rt.height !== _sz.y) { POST.rt.setSize(_sz.x, _sz.y); const w = Math.max(2, _sz.x >> 2), h = Math.max(2, _sz.y >> 2); POST.a.setSize(w, h); POST.b.setSize(w, h); } renderer.setRenderTarget(POST.rt); }
function postEnd(night, str) {
  if (!POST.on) return; const go = (m, to) => { POST.q.material = m; renderer.setRenderTarget(to); renderer.render(POST.sc, POST.cam); }, w = POST.a.width, h = POST.a.height;
  POST.hell.uniforms.t.value = POST.rt.texture; POST.hell.uniforms.px.value.set(1 / _sz.x, 1 / _sz.y); POST.hell.uniforms.uC.value = night ? 0.45 : 0.9; go(POST.hell, POST.a);
  for (const r of [1, 2.2]) { POST.blur.uniforms.t.value = POST.a.texture; POST.blur.uniforms.d.value.set(r / w, 0); go(POST.blur, POST.b); POST.blur.uniforms.t.value = POST.b.texture; POST.blur.uniforms.d.value.set(0, r / h); go(POST.blur, POST.a); }
  const u = POST.end.uniforms; u.t.value = POST.rt.texture; u.g.value = POST.a.texture; u.uB.value = str; u.uN.value = night ? 1 : 0; u.uAs.value = _sz.x / _sz.y; go(POST.end, null);
}
