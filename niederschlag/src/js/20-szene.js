// Bühne: Renderer, Kamera, Hintergrund des Mikroskops, Beschriftungen.
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(COARSE ? 1.6 : 2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping;
const micro = new T.Scene(), out = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, 0.05, 3000);
let tw = null; const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.09; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.9; controls.addEventListener('start', () => { tw = null; });
const RES = { value: new T.Vector2(1, 1) }, clock = { value: 0 };

/* ---------- Licht in der Wolke: eine Formel für Hintergrund, Spiegelung und Brechung ---------- */
const SUN = V(-0.42, 0.74, 0.52).normalize();
const ENV = `const vec3 SUND = vec3(${SUN.toArray().map(x => x.toFixed(4)).join(',')});
vec3 envC(vec3 d){ float u = d.y * 0.5 + 0.5; vec3 c = mix(vec3(0.035, 0.085, 0.17), vec3(0.17, 0.33, 0.53), smoothstep(0.0, 0.62, u)); c = mix(c, vec3(0.80, 0.89, 0.97), smoothstep(0.60, 0.98, u)); float s = max(dot(d, SUND), 0.0); return c + vec3(1.0, 0.95, 0.85) * (pow(s, 10.0) * 0.35 + smoothstep(0.985, 0.995, s) * 1.2); }`;
const NOISE = `float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return vn(p) * 0.55 + vn(p * 2.1 + 3.1) * 0.28 + vn(p * 4.3 + 7.7) * 0.17; }`;
{ // Nebel der Wolke hinter den Teilchen, zieht langsam nach oben (wir fallen mit)
  const m = new T.Mesh(new T.SphereGeometry(900, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uT: clock },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }',
    fragmentShader: `uniform float uT; varying vec3 vP; ${NOISE} void main(){ vec3 d = normalize(vP); float u = d.y * 0.5 + 0.5; vec3 c = mix(vec3(0.045, 0.095, 0.18), vec3(0.15, 0.29, 0.46), smoothstep(0.1, 0.8, u)); float n = fbm(d * 3.2 + vec3(0.0, -uT * 0.03, 0.0)); c += vec3(0.20, 0.27, 0.34) * smoothstep(0.42, 0.85, n) * (0.35 + 0.65 * u); c += vec3(0.5, 0.5, 0.45) * pow(max(dot(d, normalize(vec3(-0.42, 0.74, -0.52))), 0.0), 5.0) * 0.35; gl_FragColor = vec4(c, 1.0); }` }));
  m.renderOrder = -10; micro.add(m);
}

/* ---------- Beschriftungen ---------- */
const LB = [], labelsEl = $('#labels');
function mkLabel(html, cls, get, o) {
  const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labelsEl.appendChild(d);
  const l = Object.assign({ d, get, pr: 5, show: () => true, html }, o || {}); if (l.c) d.style.setProperty('--c', l.c); LB.push(l);
  if (l.act) { d.classList.add('click'); d.addEventListener('click', e => { e.stopPropagation(); act(typeof l.act === 'function' ? l.act() : l.act); }); }
  return l;
}
function setLabel(o, html, c) { if (o.html !== html) { o.html = html; o.d.innerHTML = html; } if (c && o.c !== c) { o.c = c; o.d.style.setProperty('--c', c); } }
const v3 = V(0, 0, 0), hits = (a, b) => a.left < b.right + 3 && a.right > b.left - 3 && a.top < b.bottom + 3 && a.bottom > b.top - 3;
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of LB) {
    const p = S.labels && o.show() ? o.get() : null; let on = !!p;
    if (on) { v3.copy(p).project(camera); on = v3.z <= 1 && Math.abs(v3.x) <= 1.02 && Math.abs(v3.y) <= 1.02; }
    if (!on) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.x = (v3.x + 1) / 2 * w; o.y = (1 - v3.y) / 2 * h; o.d.style.left = o.x.toFixed(1) + 'px'; o.d.style.top = o.y.toFixed(1) + 'px';
  }
  const kept = [], sr = stage.getBoundingClientRect(), obs = $$('#hud, #timebar, #camSeg, #call, #sbar, .ar-fk').filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && !e.hidden).map(e => e.getBoundingClientRect()).filter(b => b.width > 0);
  for (const o of LB.filter(o => o.d.style.visibility === 'visible').sort((a, b) => a.pr - b.pr)) {
    let r = o.d.getBoundingClientRect(); const dx = r.left < sr.left + 4 ? sr.left + 4 - r.left : r.right > sr.right - 4 ? sr.right - 4 - r.right : 0;
    if (dx) { o.d.style.left = (o.x + dx).toFixed(1) + 'px'; r = o.d.getBoundingClientRect(); }
    if (obs.some(b => hits(r, b)) || kept.some(k => hits(r, k))) o.d.style.visibility = 'hidden'; else kept.push(r);
  }
}
const FONT = 'Inter, "Segoe UI", system-ui, sans-serif';
