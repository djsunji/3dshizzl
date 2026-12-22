// Das Treibstofflabor: ein langer Tisch mit sechs Versuchen nebeneinander (Masse in Dezimetern, etwas vergrössert).
// Sorten, Dichte mit Aräometer, Flammpunkt im geschlossenen Tiegel, Sieden unter der Glocke, Kältebad, Wasserprobe.
const shade = m => { if (m.isMesh && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } return m; };
function mesh(geo, mat, parent, pos, rot) { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); shade(m); if (parent) parent.add(m); return m; }
function group(parent, pos) { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; }
const cyl = (r0, r1, h, seg, open) => new T.CylinderGeometry(r1, r0, h, seg || 40, 1, !!open);
function rshape(w, h, r) { const s = new T.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; }
function rbox(w, h, d, r, bv) { bv = bv === undefined ? Math.min(0.05, d * 0.3, h * 0.3) : bv; const g = new T.ExtrudeGeometry(rshape(w - 2 * bv, h - 2 * bv, r === undefined ? 0.1 : r), { depth: d - 2 * bv, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * bv) / 2); return g; }
function tube(pts, r, mat, parent, seg) { const c = new T.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p), false, 'centripetal'), m = mesh(new T.TubeGeometry(c, Math.max(24, pts.length * (seg || 16)), r, 12, false), mat, parent); m.userData.curve = c; return m; }
function inst(geo, mat, n, parent) { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); parent.add(m); return m; }
const O3 = new T.Object3D(), ZERO = new T.Matrix4().makeScale(0, 0, 0);
function setI(im, i, x, y, z, sx, sy, sz, rx, ry, rz) { if (!sx) { im.setMatrixAt(i, ZERO); return; } O3.position.set(x, y, z); O3.rotation.set(rx || 0, ry || 0, rz || 0); O3.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); }

const MT = {
  steel: mStd('#c3cad1', { metalness: 0.95, roughness: 0.26 }), dark: mStd('#23282f', { roughness: 0.5, metalness: 0.35 }), black: mStd('#15181c', { roughness: 0.8 }), brass: mStd('#cfa550', { metalness: 1, roughness: 0.25 }),
  white: mStd('#f2f4f6', { roughness: 0.4 }), top: mStd('#e9edf1', { roughness: 0.32 }), wood: mStd('#c89f6c', { roughness: 0.6 }), red: mStd('#c8282c', { roughness: 0.4 }), rubber: mStd('#1b1d20', { roughness: 0.9 }), copper: mStd('#c27a48', { metalness: 1, roughness: 0.3 }),
  glass: new T.MeshPhysicalMaterial({ color: lin('#eaf4fb'), roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.7, clearcoat: 1 }),
  water: new T.MeshPhysicalMaterial({ color: lin('#4aa3dc'), roughness: 0.04, transparent: true, opacity: 0.6, depthWrite: false, envMapIntensity: 1.6 }),
  drop: new T.MeshPhysicalMaterial({ color: lin('#3f9ee6'), roughness: 0.05, transparent: true, opacity: 0.85, envMapIntensity: 1.8 }),
  ice: new T.MeshPhysicalMaterial({ color: lin('#e4f4ff'), roughness: 0.22, transparent: true, opacity: 0.9, emissive: lin('#5f86a8'), emissiveIntensity: 0.22, envMapIntensity: 1.3 }),
  wax: mStd('#fbfaf0', { roughness: 0.6, emissive: lin('#8d8a78'), emissiveIntensity: 0.25 }),
};
const deep = c => { const k = lin(c); return k.setRGB(Math.pow(k.r, 1.5), Math.pow(k.g, 1.5), Math.pow(k.b, 1.5)); };   // Glas und Licht hellen auf: Farbe der Flüssigkeit satter
const liquid = (col, op) => new T.MeshPhysicalMaterial({ color: deep(col), roughness: 0.04, transparent: true, opacity: op || 0.55, depthWrite: false, envMapIntensity: 0.55, clearcoat: 0.3 });
/* Glasgefäss mit Boden und dickem Rand; r innen, h Höhe */
function jar(parent, r, h, x, z, o) {
  o = o || {}; const g = group(parent, [x, 0, z]), w = o.w || 0.05, P = [[0, 0], [r + w, 0], [r + w, h], [r + w + 0.05, h + 0.03], [r, h + 0.03], [r, 0.12], [0, 0.12]].map(p => new T.Vector2(p[0], p[1]));
  const m = mesh(new T.LatheGeometry(P, 56), MT.glass, g); m.renderOrder = 6; g.r = r; g.h = h; return g;
}
function fill(g, col, y, op) {
  const m = mesh(cyl(g.r - 0.015, g.r - 0.015, 1, 56, true), liquid(col, op), g); m.renderOrder = 4; const t = mesh(new T.CircleGeometry(g.r - 0.015, 56), liquid(col, Math.min(1, (op || 0.55) * 1.25)), g, null, [-Math.PI / 2, 0, 0]); t.renderOrder = 5; const b = mesh(new T.CircleGeometry(g.r - 0.015, 56), m.material, g, [0, 0.125, 0], [-Math.PI / 2, 0, 0]); b.renderOrder = 3;
  const o = { m, t, b, set: v => { o.y = v; m.scale.y = Math.max(0.001, v - 0.12); m.position.y = 0.12 + (v - 0.12) / 2; t.position.y = v; }, tint: (c, a) => { m.material.color.copy(deep(c)); t.material.color.copy(m.material.color); if (a) { m.material.opacity = a; t.material.opacity = Math.min(1, a * 1.25); } } }; o.set(y); return o;
}
// Schild auf der Tischkante: Farbband wie an Zapfsäule und Flugzeug (rot = Avgas, schwarz = Jet)
function plate(parent, w, h, x, y, z, draw, rx) { const c = canvasTex(Math.round(w * 200), Math.round(h * 200)); draw(c.g, c.c.width, c.c.height); c.t.needsUpdate = true; const m = new T.Mesh(rbox(w + 0.08, h + 0.08, 0.06, 0.06, 0.015), MT.white); m.position.set(x, y, z); m.rotation.x = rx || 0; shade(m); parent.add(m); const f = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: c.t, roughness: 0.6 })); f.position.z = 0.034; m.add(f); m.tex = c; return m; }
const gradePlate = (g, w, h, k, band) => { const A = k === 'red'; g.fillStyle = A ? '#c8202a' : '#16181b'; g.fillRect(0, 0, w, h); g.fillStyle = band; g.fillRect(0, h * 0.8, w, h * 0.2); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; };

const LAB = group(scene), EX = { grades: 0, dens: 15, flash: 30, boil: 45, cold: 60, water: 75 };
/* ---------- Tisch ---------- */
{ const L = 92, x0 = 37.5; mesh(rbox(L, 0.55, 9.6, 0.2, 0.08), MT.top, LAB, [x0, -0.28, 0]); mesh(new T.BoxGeometry(L - 1, 0.12, 9), MT.dark, LAB, [x0, -0.62, 0]);
  for (let x = -7; x < 82; x += 7.5) { mesh(rbox(7.2, 6.2, 0.25, 0.08, 0.04), mStd('#dbe2e9', { roughness: 0.5 }), LAB, [x + 3.7, -3.9, 4.1]); mesh(rbox(1.7, 0.16, 0.16, 0.06, 0.03), MT.steel, LAB, [x + 3.7, -1.5, 4.32]); }
  mesh(new T.BoxGeometry(L - 1.4, 6.3, 8), mStd('#b9c4cf', { roughness: 0.7 }), LAB, [x0, -3.85, 0]);
  mesh(rbox(L, 1.6, 0.22, 0.05, 0.04), mStd('#cfd8e1', { roughness: 0.4 }), LAB, [x0, 0.75, -4.7]); }
const EG = {}; for (const k in EX) EG[k] = group(LAB, [EX[k], 0, 0]);

/* ---------- 1 Sorten ---------- */
const GR = {}; {
  const L = [['ll', 'AVGAS', '100LL', '#2f6fd8'], ['ul', 'AVGAS', 'UL91', '#8a8f96'], ['a1', 'JET', 'A-1', '#8a8f96'], ['saf', 'JET A-1', 'SAF blend', '#2e9e57'], ['b', 'JET', 'B', '#e0a800']];
  L.forEach(([k, a, b, band], i) => { const x = (i - 2) * 2.35, g = jar(EG.grades, 0.8, 3.1, x, -0.6), f = fill(g, R.G[k].col, 2.45, k === 'll' ? 0.78 : 0.62);
    const lid = mesh(cyl(0.9, 0.9, 0.22, 48), R.G[k].mark === 'red' ? MT.red : MT.black, g, [0, 3.2, 0]); mesh(cyl(0.94, 0.94, 0.06, 48), MT.steel, g, [0, 3.07, 0]);
    const p = plate(EG.grades, 1.75, 0.95, x, 0.55, 1.3, (c, w, h) => { gradePlate(c, w, h, R.G[k].mark, band); c.font = `700 ${h * 0.24}px ${FONT}`; c.fillText(a, w / 2, h * 0.2); c.font = `800 ${h * (b.length > 6 ? 0.27 : 0.38)}px ${FONT}`; c.fillText(b, w / 2, h * 0.53); }, -0.22);
    const ring = mesh(new T.RingGeometry(0.98, 1.12, 64), new T.MeshBasicMaterial({ color: lin('#1d6fe0') }), EG.grades, [x, 0.012, -0.6], [-Math.PI / 2, 0, 0]); GR[k] = { g, f, p, ring, x, lid }; });
}
/* ---------- 2 Dichte: zwei Standzylinder mit Aräometer, zwei Waagen mit je einem Liter ---------- */
const DN = {}; {
  const top = 4.7, SC = r => 1.55 + (880 - r) / 200 * 2.35;                       // Skala am Stiel: Dichte → Höhe über der Spitze
  const st = canvasTex(64, 768); { const g = st.g; g.fillStyle = '#fffef6'; g.fillRect(0, 0, 64, 768); g.fillStyle = '#17202b'; for (let r = 680; r <= 880; r += 5) { const y = 768 * (r - 680) / 200, big = r % 20 === 0; g.fillRect(0, y - 1, big ? 26 : 13, 2.4); } st.t.needsUpdate = true; }
  [['ll', -2.9], ['a1', 0.2]].forEach(([k, x]) => {
    const g = jar(EG.dens, 0.62, 5.2, x, -0.8), f = fill(g, R.G[k].col, top, k === 'll' ? 0.66 : 0.52); mesh(cyl(1.0, 1.0, 0.14, 48), MT.glass, g, [0, 0.07, 0]);
    const h = group(g); mesh(new T.CapsuleGeometry(0.27, 0.75, 8, 24), new T.MeshPhysicalMaterial({ color: lin('#dfeaf2'), roughness: 0.05, transparent: true, opacity: 0.42, depthWrite: false }), h, [0, 0.95, 0]).renderOrder = 2; mesh(new T.CapsuleGeometry(0.2, 0.1, 6, 18), mStd('#6d747c', { metalness: 0.8, roughness: 0.4 }), h, [0, 0.62, 0]);
    mesh(cyl(0.105, 0.105, 2.55, 20), new T.MeshStandardMaterial({ map: st.t, roughness: 0.5 }), h, [0, 1.55 + 1.175, 0]); const cap = mesh(new T.SphereGeometry(0.105, 16, 10), MT.white, h, [0, 4.0, 0]); void cap;
    const mk = mesh(new T.TorusGeometry(0.125, 0.018, 8, 24), new T.MeshBasicMaterial({ color: lin('#e0364b') }), g, [0, top, 0], [Math.PI / 2, 0, 0]);
    DN[k] = { g, f, h, mk, x, put: r => { h.position.y = top - SC(r); } };
    plate(EG.dens, 1.75, 0.6, x, 0.36, 1.25, (c, w, hh) => { gradePlate(c, w, hh, R.G[k].mark, k === 'll' ? '#2f6fd8' : '#8a8f96'); c.font = `800 ${hh * 0.42}px ${FONT}`; c.fillText(R.G[k].n.toUpperCase(), w / 2, hh * 0.4); }, -0.22);
  });
  [['ll', 2.75], ['a1', 4.95]].forEach(([k, x]) => {
    const s = group(EG.dens, [x, 0, -0.5]); mesh(rbox(1.9, 0.5, 1.9, 0.12, 0.05), MT.white, s, [0, 0.28, 0]); mesh(cyl(0.8, 0.8, 0.08, 48), MT.steel, s, [0, 0.6, 0]);
    const j = jar(s, 0.55, 1.25, 0, 0), f = fill(j, R.G[k].col, 1.12, k === 'll' ? 0.78 : 0.6); j.position.y = 0.64; f.set(1.12);
    const d = canvasTex(256, 96), sc = new T.Mesh(new T.PlaneGeometry(1.15, 0.42), new T.MeshBasicMaterial({ map: d.t })); sc.position.set(0, 0.29, 0.965); s.add(sc);
    DN[k].scale = { d, k: '', x, show: v => { const q = v.toFixed(3); if (q === DN[k].scale.k) return; DN[k].scale.k = q; const c = d.g; c.fillStyle = '#12261c'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#7dffb0'; c.font = `700 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q + ' kg', 128, 52); d.t.needsUpdate = true; } };
  });
}
/* Thermometer: Säule zwischen t0 und t1 */
function thermo(parent, x, y, z, h, t0, t1, col) {
  const g = group(parent, [x, y, z]); mesh(new T.CapsuleGeometry(0.1, h, 6, 18), MT.glass, g, [0, h / 2 + 0.2, 0]).renderOrder = 6; mesh(new T.SphereGeometry(0.15, 20, 14), mStd(col || '#d8262e', { roughness: 0.3 }), g, [0, 0.1, 0]);
  const c = mesh(cyl(0.05, 0.05, 1, 12), mStd(col || '#d8262e', { roughness: 0.3 }), g), k = canvasTex(96, 512); k.g.clearRect(0, 0, 96, 512); k.g.fillStyle = '#fff'; k.g.fillRect(0, 0, 96, 512); k.g.fillStyle = '#17202b'; k.g.font = `700 25px ${FONT}`; k.g.textBaseline = 'middle';
  for (let t = t0; t <= t1; t += 10) { const y1 = 500 - (t - t0) / (t1 - t0) * 488; k.g.fillRect(0, y1 - 1.5, 20, 3); if ((t - t0) % 20 === 0) k.g.fillText(String(t).replace('-', '−'), 28, y1); } k.t.needsUpdate = true;
  const s = new T.Mesh(new T.PlaneGeometry(0.5, h), new T.MeshStandardMaterial({ map: k.t, roughness: 0.7, side: T.DoubleSide })); s.position.set(0.4, h / 2 + 0.2, 0); g.add(s);
  g.setT = t => { const u = clamp((t - t0) / (t1 - t0), 0, 1), L = 0.2 + u * h * 0.955 + h * 0.022; c.scale.y = L - 0.1; c.position.y = 0.1 + (L - 0.1) / 2; }; return g;
}
/* ---------- Flammen und Dampf ---------- */
const flameMat = (a, b) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uT: { value: 0 }, uA: { value: 1 }, c0: { value: new T.Color(a) }, c1: { value: new T.Color(b) } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); p.xyz += vec3(1.0, 0.0, 0.0) * position.x * s.x + up * (position.y + 0.5) * s.y; gl_Position = projectionMatrix * p; }',
  fragmentShader: `varying vec2 vU; uniform float uT, uA; uniform vec3 c0, c1; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 u = vU; float w = (n(vec2(u.x * 3.0, u.y * 3.5 - uT * 3.2)) - 0.5) * 0.45 * u.y + (n(vec2(u.x * 7.0 + 9.0, u.y * 7.0 - uT * 5.0)) - 0.5) * 0.2 * u.y; float x = abs(u.x - 0.5 + w) * 2.0; float sh = 0.62 * pow(max(u.y, 0.001), 0.22) * pow(1.0 - u.y, 0.75) * 1.5; float a = smoothstep(sh, sh * 0.25, x) * smoothstep(0.0, 0.06, u.y); vec3 c = mix(c0, c1, smoothstep(0.05, 0.75, u.y + x * 0.35)); gl_FragColor = vec4(c * a * uA, a * uA); }` });
const FLAMES = [];
function flame(parent, w, h, x, y, z, a, b) { const m = new T.Mesh(new T.PlaneGeometry(1, 1), flameMat(a, b)); m.scale.set(w, h, 1); m.position.set(x, y, z); m.renderOrder = 9; m.frustumCulled = false; parent.add(m); FLAMES.push(m); return m; }
const VAPM = new T.MeshBasicMaterial({ color: lin('#ff8a1f'), transparent: true, opacity: 0.85, depthWrite: false });
/* ---------- 3 Flammpunkt: geschlossener Tiegel auf der Heizplatte, die Zündflamme taucht kurz ein ---------- */
const FP = {}; {
  const g = EG.flash; mesh(rbox(4.2, 0.9, 3.4, 0.2, 0.08), MT.dark, g, [0, 0.46, 0]); mesh(cyl(1.6, 1.6, 0.14, 56), MT.steel, g, [0, 0.98, 0]); const kn = mesh(cyl(0.26, 0.26, 0.2, 24), MT.steel, g, [1.45, 0.46, 1.78], [Math.PI / 2, 0, 0]); mesh(new T.BoxGeometry(0.05, 0.05, 0.22), MT.red, kn, [0, 0.11, -0.1]);
  FP.glow = mesh(new T.RingGeometry(1.1, 1.52, 56), new T.MeshBasicMaterial({ color: lin('#ff4a12'), transparent: true, opacity: 0 }), g, [0, 1.056, 0], [-Math.PI / 2, 0, 0]);
  const j = jar(g, 1.25, 2.5, 0, 0); j.position.y = 1.05; FP.j = j; FP.f = fill(j, R.G.a1.col, 0.95, 0.5);
  const lid = new T.Shape(); lid.absarc(0, 0, 1.36, 0, TAU); const ho = new T.Path(); ho.absarc(0, 0, 0.3, 0, TAU, true); lid.holes.push(ho); const lg = new T.ExtrudeGeometry(lid, { depth: 0.1, bevelEnabled: false, curveSegments: 40 }); mesh(lg, MT.steel, j, [0, 2.66, 0], [Math.PI / 2, 0, 0]);
  FP.vap = inst(new T.SphereGeometry(0.036, 8, 6), VAPM, 240, j); FP.vap.renderOrder = 5; const rr = rng(77); FP.P = Array.from({ length: 240 }, () => ({ a: rr() * TAU, r: Math.sqrt(rr()) * 1.15, y: rr(), p: rr() * TAU, s: 0.5 + rr() }));
  FP.arm = group(g, [2.1, 4.9, 0]); mesh(cyl(0.09, 0.09, 4.5, 16), MT.steel, g, [2.1, 2.75, 0]); tube([[0, 0, 0], [-1.2, 0.05, 0], [-2.0, 0.0, 0], [-2.1, -0.35, 0], [-2.1, -0.75, 0]], 0.05, MT.brass, FP.arm);
  FP.pilot = flame(FP.arm, 0.24, 0.42, -2.1, -0.8, 0, '#3a7bff', '#ffb04a'); FP.pilot.rotation.z = 0;
  FP.fl = mesh(new T.SphereGeometry(1, 32, 16), new T.MeshBasicMaterial({ color: lin('#2f78ff'), transparent: true, opacity: 0, depthWrite: false }), j); FP.fl.renderOrder = 8; FP.fl.castShadow = false;
  FP.top = flame(j, 1.1, 1.9, 0, 2.6, 0, '#5a8cff', '#ff9a32'); FP.light = new T.PointLight(0xffa050, 0, 12); FP.light.position.set(0, 3.6, 0.5); j.add(FP.light);
  FP.th = thermo(g, -2.5, 0.0, 0.3, 3.6, -40, 60); FP.th.scale.setScalar(1.15);
}
/* ---------- 4 Sieden: Becherglas unter der Glasglocke, Pumpe saugt Luft ab ---------- */
const BO = {}; {
  const g = EG.boil; mesh(cyl(2.25, 2.35, 0.4, 72), MT.dark, g, [0, 0.2, 0]); mesh(new T.TorusGeometry(2.0, 0.07, 10, 72), MT.rubber, g, [0, 0.42, 0], [Math.PI / 2, 0, 0]);
  const P = [[2.0, 0]]; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; P.push([2.0 * Math.cos(a), 2.9 + 1.35 * Math.sin(a)]); } const bell = mesh(new T.LatheGeometry(P.map(p => new T.Vector2(Math.max(0.001, p[0]), p[1])), 72), MT.glass, g, [0, 0.42, 0]); bell.renderOrder = 7; mesh(new T.SphereGeometry(0.2, 24, 16), MT.steel, g, [0, 4.85, 0]);
  const j = jar(g, 1.0, 2.0, 0, 0); j.position.y = 0.42; BO.f = fill(j, R.G.ll.col, 1.45, 0.6); BO.bub = inst(new T.SphereGeometry(1, 14, 10), new T.MeshPhysicalMaterial({ color: lin('#ffffff'), roughness: 0.02, transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 2.4 }), 110, j); BO.bub.renderOrder = 6;
  const rr = rng(31); BO.P = Array.from({ length: 110 }, () => ({ a: rr() * TAU, r: Math.sqrt(rr()) * 0.85, p: rr(), s: 0.03 + rr() * 0.07, v: 0.6 + rr() * 0.8 }));
  BO.vap = inst(new T.SphereGeometry(0.032, 8, 6), VAPM, 160, g); BO.vap.renderOrder = 6;
  // Höhenanzeige und Pumpe
  const pu = group(g, [3.7, 0, -0.4]); mesh(rbox(1.8, 1.0, 1.5, 0.15, 0.06), mStd('#2f5f9e', { roughness: 0.4 }), pu, [0, 0.52, 0]); BO.rot = mesh(cyl(0.42, 0.42, 1.1, 32), MT.steel, pu, [0, 1.25, 0], [0, 0, Math.PI / 2]); tube([[-0.5, 1.25, 0], [-1.0, 1.5, 0.1], [-1.4, 0.8, 0.2], [-1.75, 0.22, 0.3]], 0.09, MT.rubber, pu);
  const d = canvasTex(320, 200), sc = plate(g, 1.9, 1.2, -3.35, 0.85, 0.5, () => {}, -0.18); void d; BO.scr = sc.tex; BO.show = (ft, p) => { const k = Math.round(ft / 100) + '|' + Math.round(p); if (BO.k === k) return; BO.k = k; const c = sc.tex.g, w = sc.tex.c.width, h = sc.tex.c.height; c.fillStyle = '#0d1826'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fb4dc'; c.font = `600 ${h * 0.14}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ALTITUDE', w / 2, h * 0.14); c.fillStyle = '#fff'; c.font = `800 ${h * 0.27}px ${FONT}`; c.fillText(fmt(Math.round(ft / 100) * 100) + ' ft', w / 2, h * 0.4); c.fillStyle = '#ffc861'; c.font = `700 ${h * 0.2}px ${FONT}`; c.fillText(Math.round(p) + ' kPa', w / 2, h * 0.76); sc.tex.t.needsUpdate = true; };
  BO.th = thermo(g, 2.6, 0.4, 1.7, 2.2, -20, 60); BO.th.scale.setScalar(1.0);
}
/* ---------- 5 Kältebad: vier Proben in derselben Kälte ---------- */
const CO = { L: [] }; {
  const g = EG.cold; const w = 9.6, h = 2.3, d = 2.7; const box = mesh(new T.BoxGeometry(w, h, d), new T.MeshPhysicalMaterial({ color: lin('#cfe9fb'), roughness: 0.05, transparent: true, opacity: 0.13, depthWrite: false, envMapIntensity: 1.4 }), g, [0, h / 2 + 0.2, 0]); box.renderOrder = 7; mesh(rbox(w + 0.3, 0.22, d + 0.3, 0.1, 0.04), MT.dark, g, [0, 0.12, 0]);
  CO.bath = mesh(new T.BoxGeometry(w - 0.16, 1.75, d - 0.16), new T.MeshPhysicalMaterial({ color: lin('#9fd4f2'), roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false }), g, [0, 0.22 + 0.9, 0]); CO.bath.renderOrder = 6;
  { const e = new T.LineSegments(new T.EdgesGeometry(box.geometry), new T.LineBasicMaterial({ color: 0x7f9bb5, transparent: true, opacity: 0.7 })); box.add(e); }
  mesh(rbox(w - 0.6, 0.12, 0.35, 0.05, 0.02), MT.steel, g, [0, 2.72, -0.42]);
  const rr = rng(5);
  [['a', 'JET A', -3.55], ['a1', 'JET A-1', -1.25], ['b', 'JET B', 1.05], ['ll', '100LL', 3.35]].forEach(([k, n, x]) => {
    const j = jar(g, 0.62, 3.4, x, 0, { w: 0.04 }); j.position.y = 0.3; const f = fill(j, R.G[k].col, 2.2, k === 'll' ? 0.68 : 0.58), N = 110, im = inst(new T.BoxGeometry(1, 0.05, 0.16), MT.wax, N, j), P = Array.from({ length: N }, () => { const a = rr() * TAU, q = Math.sqrt(rr()); return { x: Math.cos(a) * q * 0.5, z: Math.sin(a) * q * 0.5, y: 0.2 + rr() * 1.9, k: rr(), s: 0.16 + rr() * 0.3, a: rr() * 3, b: rr() * 3, c: rr() * 3 }; }); im.renderOrder = 2;
    plate(g, 1.7, 0.62, x, 0.4, 2.35, (c, W, H) => { gradePlate(c, W, H, R.G[k].mark, k === 'll' ? '#2f6fd8' : k === 'b' ? '#e0a800' : '#8a8f96'); c.font = `800 ${H * 0.42}px ${FONT}`; c.fillText(n, W / 2, H * 0.4); }, -0.25);
    CO.L.push({ k, x, j, f, im, P, w: -1 });
  });
  CO.th = thermo(g, 5.6, 0.0, 0.2, 3.6, -70, 20, '#2a63c8'); CO.th.scale.setScalar(1.15);
}
/* ---------- 6 Wasser: Glas mit Streifenkarte dahinter, Spritze mit Prüfkapsel ---------- */
const WA = {}; {
  const g = EG.water, j = jar(g, 1.35, 3.6, -1.6, -0.3); WA.f = fill(j, R.G.a1.col, 3.0, 0.4); WA.x = -1.6;
  plate(g, 3.4, 3.2, -1.6, 1.85, -2.5, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let i = 0; i < 7; i++) c.fillRect(0, h * (0.05 + i * 0.135), w, 4 + i * 5); });
  WA.pool = mesh(cyl(1.33, 1.33, 1, 56), MT.water, j); WA.pool.renderOrder = 3; WA.im = inst(new T.SphereGeometry(1, 10, 8), MT.drop, 220, j); WA.im.renderOrder = 3;
  const rr = rng(91); WA.P = Array.from({ length: 220 }, () => ({ a: rr() * TAU, r: Math.sqrt(rr()) * 1.22, p: rr(), s: 0.012 + rr() * 0.028, k: rr() }));
  // Spritze, vergrössert, mit Kapsel an der Spitze
  const s = group(g, [2.6, 1.05, 0.3]); s.rotation.z = -0.0; mesh(cyl(0.42, 0.42, 2.3, 40, true), MT.glass, s, [0, 1.35, 0]).renderOrder = 6; WA.sf = mesh(cyl(0.39, 0.39, 1.1, 40), liquid(R.G.a1.col, 0.5), s, [0, 0.78, 0]); WA.sf.renderOrder = 4; mesh(cyl(0.39, 0.39, 0.16, 32), MT.rubber, s, [0, 1.42, 0]); mesh(cyl(0.09, 0.09, 1.7, 16), MT.white, s, [0, 2.3, 0]); mesh(cyl(0.4, 0.4, 0.1, 32), MT.white, s, [0, 3.15, 0]); mesh(cyl(0.6, 0.6, 0.08, 32), MT.white, s, [0, 2.48, 0]);
  for (let i = 1; i <= 5; i++) mesh(new T.BoxGeometry(0.22, 0.02, 0.01), MT.black, s, [0.1, 0.25 + i * 0.22, 0.425]); mesh(cyl(0.16, 0.42, 0.26, 32), MT.white, s, [0, 0.1, 0]); mesh(cyl(0.34, 0.34, 0.2, 40), MT.white, s, [0, -0.12, 0]);
  const st = group(g, [2.6, 0, 0.3]); mesh(rbox(2.0, 0.16, 1.7, 0.1, 0.04), MT.dark, st, [0, 0.08, 0]); mesh(cyl(0.06, 0.06, 3.0, 14), MT.steel, st, [0.75, 1.55, -0.55]); mesh(rbox(0.9, 0.14, 0.16, 0.05, 0.03), MT.steel, st, [0.4, 2.3, -0.5]);
  // Kapsel von vorn, gross daneben
  const cg = group(g, [4.9, 1.25, 0.2]); mesh(cyl(0.95, 0.95, 0.35, 56), MT.white, cg, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(0.72, 0.05, 10, 48), MT.steel, cg, [0, 0, 0.18]); WA.cap = mesh(new T.CircleGeometry(0.7, 48), new T.MeshStandardMaterial({ color: lin('#f6e27a'), roughness: 0.9 }), cg, [0, 0, 0.182]); mesh(rbox(1.1, 0.35, 0.8, 0.08, 0.04), MT.dark, cg, [0, -1.08, 0]);
}
// Farbe der Kapsel: gelb, bei rund 30 ppm klar grün, bei viel Wasser blauschwarz
const capCol = p => { const c = new T.Color('#f3e07c'); c.lerp(new T.Color('#4fae4e'), smooth(p, 4, 32)); c.lerp(new T.Color('#1d4f63'), smooth(p, 45, 120)); c.lerp(new T.Color('#132533'), smooth(p, 120, 200)); return c; };

let labT = 0, dip = { t: 0, done: false, res: 'lean' };
function placeLab(dt, ph) {
  labT += dt; const e = S.exp; FLAMES.forEach((m, i) => { m.material.uniforms.uT.value = labT + i * 3.7; });
  if (e === 'grades') { for (const k in GR) { const on = S.view === 'all' ? k === S.pickG : S.view === 'g_' + k; GR[k].ring.visible = on; const u = on && S.view === 'all' ? 1 : 0, p = GR[k].p; p.scale.setScalar(1 + 0.14 * u); p.position.z = 1.3 + 0.35 * u; } }
  else if (e === 'dens') { for (const k of ['ll', 'a1']) { const r = R.rho(k, S.dt); DN[k].r = DN[k].r === undefined || !dt ? r : DN[k].r + (r - DN[k].r) * (1 - Math.exp(-dt / 0.35)); DN[k].put(DN[k].r); DN[k].scale.show(DN[k].r / 1000); } }
  else if (e === 'flash') {
    FP.th.setT(S.lt); FP.f.tint(R.G[S.fg].col, S.fg === 'll' ? 0.7 : 0.6); FP.glow.material.opacity = smooth(S.lt, 18, 60) * 0.9;
    const v = R.vap(S.fg, S.lt), n = Math.round(clamp(240 * Math.sqrt(v / 14), 0, 240)); for (let i = 0; i < 240; i++) { const q = FP.P[i]; if (i >= n) { setI(FP.vap, i, 0, 0, 0, 0); continue; } const a = q.a + Math.sin(labT * 0.4 * q.s + q.p) * 0.6, r = q.r * (0.9 + 0.1 * Math.sin(labT * 0.7 + q.p)); setI(FP.vap, i, Math.cos(a) * r, 1.0 + (0.5 + 0.5 * Math.sin(labT * 0.35 * q.s + q.p * 2 + q.y * 6)) * 1.55, Math.sin(a) * r, 1); } FP.vap.instanceMatrix.needsUpdate = true;
    // Zündversuch alle 4 s: Arm senkt sich, Ergebnis je nach Gemisch
    dip.t += dt; const u = dip.t % 4, res = R.flash(S.fg, S.lt); if (u < 0.6) dip.res = res; const dn = smooth(u, 0.6, 1.1) * (1 - smooth(u, 1.6, 2.2)); FP.arm.position.y = 4.95 - 0.95 * dn; const hit = u > 1.1, w = u - 1.1; FP.now = hit && w < 1.5 ? dip.res : '';
    const b = dip.res === 'burn' && hit ? Math.exp(-w / 0.3) * smooth(w, 0, 0.08) : 0; FP.fl.scale.set(1.2 * smooth(w, 0, 0.18) + 0.01, 0.8 * smooth(w, 0, 0.18) + 0.01, 1.2 * smooth(w, 0, 0.18) + 0.01); FP.fl.position.y = 1.72; FP.fl.material.opacity = b * 0.85; FP.fl.visible = b > 0.01;
    const r = dip.res === 'rich' && hit ? smooth(w, 0, 0.15) * (1 - smooth(w, 1.3, 1.9)) : dip.res === 'burn' && hit ? 0.6 * smooth(w, 0, 0.1) * (1 - smooth(w, 0.35, 0.7)) : 0; FP.top.material.uniforms.uA.value = r; FP.top.visible = r > 0.01; FP.top.scale.set(0.9 + 0.3 * r, 1.0 + 1.1 * r, 1); FP.light.intensity = r * 1.6 + b * 2;
  } else if (e === 'boil') {
    const p = R.press(S.ft), pv = R.pvap(S.fg, S.lt), b = pv > p ? clamp(0.25 + (pv / p - 1) * 1.6, 0, 1) : 0; BO.b = BO.b === undefined || !dt ? b : BO.b + (b - BO.b) * (1 - Math.exp(-dt / 0.4)); BO.show(S.ft, p); BO.th.setT(S.lt); BO.f.tint(R.G[S.fg].col, S.fg === 'll' ? 0.68 : 0.55); BO.rot.rotation.x += dt * (S.ft > 100 ? 9 : 0);
    const n = Math.round(110 * BO.b); for (let i = 0; i < 110; i++) { const q = BO.P[i]; if (i >= n) { setI(BO.bub, i, 0, 0, 0, 0); continue; } const u = (labT * q.v * 0.9 + q.p) % 1; setI(BO.bub, i, Math.cos(q.a) * q.r + Math.sin(u * 9 + q.a) * 0.03, 0.16 + u * 1.28, Math.sin(q.a) * q.r, q.s * (0.35 + 0.85 * u)); } BO.bub.instanceMatrix.needsUpdate = true; BO.f.t.position.y = 1.45 + (BO.b > 0.02 ? Math.sin(labT * 21) * 0.012 * BO.b : 0);
    const m = Math.round(clamp(160 * Math.pow(pv / 60, 0.6), 0, 160)); for (let i = 0; i < 160; i++) { if (i >= m) { setI(BO.vap, i, 0, 0, 0, 0); continue; } const q = FP.P[i], a = q.a + Math.sin(labT * 0.3 + q.p) * 0.7; setI(BO.vap, i, Math.cos(a) * q.r * 1.45, 2.3 + (0.5 + 0.5 * Math.sin(labT * 0.4 * q.s + q.p * 3)) * 2.0, Math.sin(a) * q.r * 1.45, 1); } BO.vap.instanceMatrix.needsUpdate = true;
  } else if (e === 'cold') {
    CO.T = CO.T === undefined || !dt ? S.ct : CO.T + (S.ct - CO.T) * (1 - Math.exp(-dt / 0.5)); CO.th.setT(CO.T);
    for (const c of CO.L) { const w = R.wax(c.k, CO.T); if (Math.abs(w - c.w) < 0.002) continue; c.w = w; c.f.tint('#' + new T.Color(R.G[c.k].col).lerp(new T.Color('#f7f6ee'), Math.min(1, w * 1.5)).getHexString(), lerp(c.k === 'll' ? 0.68 : 0.58, 0.96, smooth(w, 0, 0.8))); for (let i = 0; i < c.P.length; i++) { const q = c.P[i], u = smooth(w * 1.9, q.k, q.k + 0.35); setI(c.im, i, q.x, q.y, q.z, u * q.s, u * 0.8, u * 0.8, q.a, q.b, q.c); } c.im.instanceMatrix.needsUpdate = true; }
  } else if (e === 'water') {
    WA.p = WA.p === undefined || !dt ? S.ppm : WA.p + (S.ppm - WA.p) * (1 - Math.exp(-dt / 0.4)); const p = WA.p, h = R.haze(p); WA.f.tint('#' + new T.Color(R.G.a1.col).lerp(new T.Color('#e9ecee'), h).getHexString(), lerp(0.5, 0.95, h)); WA.cap.material.color.copy(capCol(p).convertSRGBToLinear());
    const pool = smooth(p, 60, 200) * 0.42; WA.pool.visible = pool > 0.004; WA.pool.scale.y = Math.max(0.001, pool); WA.pool.position.y = 0.125 + pool / 2; const n = Math.round(clamp(p / 200, 0, 1) * 220); for (let i = 0; i < 220; i++) { const q = WA.P[i]; if (i >= n) { setI(WA.im, i, 0, 0, 0, 0); continue; } const u = (q.p + labT * (0.02 + q.s * 1.4)) % 1; setI(WA.im, i, Math.cos(q.a) * q.r, 2.95 - u * (2.8 - pool), Math.sin(q.a) * q.r, q.s * 1.3); } WA.im.instanceMatrix.needsUpdate = true;
  }
}
