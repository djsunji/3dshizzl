// Flugschreiber: aufklappbarer Recorder mit gepanzertem Speicher, die fünf Crashtests nach ED-112A, der Endlosspeicher als Ring.
// Masse am Tisch: 1 Einheit = 10 cm. Dieselben Recorder sitzen klein im Heck der A321neo (unten: Datenwege von FDR und CVR).
const orangeM = mStd('#ff5a00', { roughness: 0.42, metalness: 0.08 }), steelM = mStd('#b4bbc4', { metalness: 0.95, roughness: 0.28 }), darkM = mStd('#23282f', { metalness: 0.5, roughness: 0.45 }), blackM = mStd('#101318', { roughness: 0.75 }),
  insM = mStd('#efe6cf', { roughness: 0.95 }), pcbM = mStd('#0d6b45', { roughness: 0.45, metalness: 0.1 }), chipM = mStd('#15181d', { roughness: 0.35 }), goldM = mStd('#d8a93a', { metalness: 1, roughness: 0.25 }), stripeM = mStd('#f4f6f8', { roughness: 0.25, emissive: '#ffffff', emissiveIntensity: 0.06 }), concM = mStd('#8d949c', { roughness: 0.9 });
// Quader mit gerundeten Kanten, Mitte im Ursprung
function rbox(l, h, b, r) {
  const s = new T.Shape(), x = l / 2 - r, y = h / 2 - r, k = 0; s.moveTo(-x - r, -y); s.lineTo(-x - r, y); s.quadraticCurveTo(-x - r, y + r, -x, y + r); s.lineTo(x, y + r); s.quadraticCurveTo(x + r, y + r, x + r, y); s.lineTo(x + r, -y); s.quadraticCurveTo(x + r, -y - r, x, -y - r); s.lineTo(-x, -y - r); s.quadraticCurveTo(-x - r, -y - r, -x - r, -y);
  const g = new T.ExtrudeGeometry(s, { depth: b - r, bevelEnabled: true, bevelSize: r / 2, bevelThickness: r / 2, bevelSegments: 3, bevelOffset: -r / 2, curveSegments: 5 }); g.translate(0, 0, -(b - r) / 2 + k); g.computeVertexNormals(); return g;
}
// Halbe Schale um die x-Achse (oben: up = 1), Länge L, Radien a > b, mit Stirnwänden der Dicke a − b
function halfShell(a, b, L, up) {
  const s = new T.Shape(); s.absarc(0, 0, a, 0, Math.PI, false); s.absarc(0, 0, b, Math.PI, 0, true); const d = new T.Shape(); d.absarc(0, 0, a, 0, Math.PI, false); d.closePath(); const w = a - b, o = { bevelEnabled: false, curveSegments: 40 };
  const g = [new T.ExtrudeGeometry(s, { ...o, depth: L - 2 * w }), new T.ExtrudeGeometry(d, { ...o, depth: w }), new T.ExtrudeGeometry(d, { ...o, depth: w })]; g[0].translate(0, 0, w); g[2].translate(0, 0, L - w);
  const m = merge(g); m.translate(0, 0, -L / 2); m.rotateY(Math.PI / 2); if (up < 0) m.rotateX(Math.PI); return m;
}
const textM = (lines, w, h, o) => new T.MeshStandardMaterial(Object.assign({ map: canvasTex(w, h, g => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, s, y]) => { g.font = `800 ${s}px ${FONT}`; g.fillText(t, w / 2, h * y); }); }).t, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, o));
const TXT = { en: l => textM([[l, 56, 0.24], ['FLIGHT RECORDER', 78, 0.54], ['DO NOT OPEN', 78, 0.84]], 820, 330), fr: l => textM([[l, 56, 0.24], ['ENREGISTREUR DE VOL', 68, 0.54], ['NE PAS OUVRIR', 78, 0.84]], 820, 330) };
// Gepanzerter Speicher (CSMU) als ganzes Teil für die Tests
function csmu(parent, mat) {
  const g = group(parent), m = mat || orangeM; mesh(new T.CylinderGeometry(0.8, 0.8, 1.7, 48), m, g, null, [0, 0, Math.PI / 2]); for (const s of [-1, 1]) { mesh(new T.CylinderGeometry(0.92, 0.92, 0.16, 48), m, g, [s * 0.55, 0, 0], [0, 0, Math.PI / 2]); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(new T.CylinderGeometry(0.05, 0.05, 0.24, 6), steelM, g, [s * 0.55, Math.cos(a) * 0.86, Math.sin(a) * 0.86], [0, 0, Math.PI / 2]); } }
  mesh(new T.CylinderGeometry(0.805, 0.805, 0.14, 48, 1, true), stripeM, g, [0, 0, 0], [0, 0, Math.PI / 2]); return g;
}
function makeRecorder(kind) {
  const g = new T.Group(), P0 = [], part = (dx, dy, dz) => { const p = group(g); P0.push({ p, d: V(dx, dy, dz) }); return p; };
  const base = part(0, 0, 0); mesh(rbox(4.6, 0.18, 1.72, 0.06), orangeM, base, [0, 0.09, 0]); mesh(rbox(0.12, 0.7, 1.72, 0.04), orangeM, base, [2.24, 0.4, 0]); for (const x of [-1.5, 1.4]) for (const z of [-0.7, 0.7]) mesh(new T.CylinderGeometry(0.07, 0.07, 0.24, 8), steelM, base, [x, 0.12, z]);
  // Elektronik vorn unter einer Haube
  const hood = part(0.2, 2.9, 0); mesh(rbox(1.75, 1.5, 1.6, 0.09), orangeM, hood, [1.12, 0.95, 0]); for (const x of [0.42, 1.82]) mesh(rbox(0.13, 1.52, 1.62, 0.05), stripeM, hood, [x, 0.95, 0]);
  const nm = kind === 'cvr' ? 'COCKPIT VOICE' : 'FLIGHT DATA'; mesh(new T.PlaneGeometry(1.2, 0.5), TXT.en(nm), hood, [1.12, 1.0, 0.815]); mesh(new T.PlaneGeometry(1.2, 0.5), TXT.fr(nm), hood, [1.12, 1.0, -0.815], [0, Math.PI, 0]);
  const ele = part(0.2, 0.55, 0); for (let i = 0; i < 4; i++) { mesh(new T.BoxGeometry(1.5, 0.05, 1.3), pcbM, ele, [1.12, 0.35 + i * 0.32, 0]); for (let k = 0; k < 7; k++) mesh(new T.BoxGeometry(0.2 + 0.12 * (k % 2), 0.08, 0.24), chipM, ele, [0.62 + (k % 4) * 0.33, 0.41 + i * 0.32, k < 4 ? -0.3 : 0.28]); } for (const x of [0.45, 1.79]) for (const z of [-0.58, 0.58]) mesh(new T.CylinderGeometry(0.035, 0.035, 1.2, 8), goldM, ele, [x, 0.8, z]);
  // Speicher hinten: Panzer, Isolation, Speicherkarten
  const cx = -1.15, cy = 1.02; const lo = part(0, 0, 0); mesh(halfShell(0.8, 0.66, 1.75, -1), steelM, lo, [cx, cy, 0]); mesh(halfShell(0.82, 0.8, 1.77, -1), orangeM, lo, [cx, cy, 0]); mesh(rbox(1.5, 0.3, 1.0, 0.05), orangeM, lo, [cx, 0.3, 0]); mesh(halfShell(0.655, 0.36, 1.44, -1), insM, lo, [cx, cy, 0]);
  const up = part(0, 3.4, 0); mesh(halfShell(0.8, 0.66, 1.75, 1), steelM, up, [cx, cy, 0]); mesh(halfShell(0.82, 0.8, 1.77, 1), orangeM, up, [cx, cy, 0]); { const st = new T.CylinderGeometry(0.826, 0.826, 0.16, 40, 1, true, -Math.PI / 2, Math.PI); st.rotateZ(Math.PI / 2); st.rotateX(Math.PI / 2 * 0); const q = mesh(st, stripeM, up, [cx, cy, 0]); q.rotation.x = 0; q.visible = false; for (const s of [-0.5, 0.5]) mesh(halfShell(0.845, 0.8, 0.13, 1), stripeM, up, [cx + s, cy, 0]); }
  const ins = part(0, 2.15, 0); mesh(halfShell(0.655, 0.36, 1.44, 1), insM, ins, [cx, cy, 0]);
  const mem = part(0, 1.05, 0); for (let i = 0; i < 3; i++) { mesh(new T.BoxGeometry(0.82, 0.035, 0.42), pcbM, mem, [cx, cy - 0.16 + i * 0.16, 0]); for (let k = 0; k < 4; k++) mesh(new T.BoxGeometry(0.16, 0.05, 0.28), chipM, mem, [cx - 0.3 + k * 0.2, cy - 0.12 + i * 0.16, 0]); }
  // Unterwassersender vorn quer, Stecker hinten
  const ulb = part(1.9, 0.2, 0); mesh(new T.CylinderGeometry(0.17, 0.17, 1.02, 28), mStd('#d9dde2', { metalness: 0.9, roughness: 0.25 }), ulb, [2.52, 0.55, 0], [Math.PI / 2, 0, 0]); for (const z of [-0.34, 0.34]) mesh(new T.TorusGeometry(0.18, 0.035, 8, 24), orangeM, ulb, [2.52, 0.55, z]); mesh(new T.CylinderGeometry(0.06, 0.06, 0.06, 16), goldM, ulb, [2.52, 0.55, 0.53], [Math.PI / 2, 0, 0]); mesh(rbox(0.12, 0.5, 0.8, 0.04), orangeM, ulb, [2.36, 0.5, 0]);
  const con = part(-1.2, 0.1, 0); mesh(rbox(0.22, 0.6, 1.0, 0.05), darkM, con, [-2.28, 0.5, 0]); for (let i = 0; i < 24; i++) mesh(new T.CylinderGeometry(0.02, 0.02, 0.1, 6), goldM, con, [-2.42, 0.36 + (i % 3) * 0.13, -0.38 + Math.floor(i / 3) * 0.108], [0, 0, Math.PI / 2]);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.explode = u => { for (const q of P0) q.p.position.copy(q.d).multiplyScalar(u); }; g.parts = { hood, ele, up, ins, mem, ulb, con, lo }; return g;
}

/* ---------- Ort «rec»: Tisch und Studio ---------- */
const REC = group(scene);
const floorTex = canvasTex(512, 512, g => { const r = g.createRadialGradient(256, 256, 30, 256, 256, 256); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }).t;
const floorM = new T.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false, color: new T.Color(0.62, 0.68, 0.76) });
mesh(new T.CircleGeometry(26, 64), floorM, REC, [0, -0.62, 0], [-Math.PI / 2, 0, 0]).renderOrder = -5;
const recSh = mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: 0.32 }), REC, [0, -0.61, 0], [-Math.PI / 2, 0, 0]); recSh.receiveShadow = true;
const TABLE = group(REC); { const m = mesh(new T.CylinderGeometry(4.6, 4.7, 0.5, 96), mStd('#e9edf2', { roughness: 0.5 }), TABLE, [0, -0.35, 0]); m.receiveShadow = true; m.castShadow = true; mesh(new T.TorusGeometry(4.62, 0.05, 8, 96), mStd('#1d6fe0', { emissive: '#1d6fe0', emissiveIntensity: 0.5 }), TABLE, [0, -0.2, 0], [Math.PI / 2, 0, 0]); }
const BOXR = makeRecorder('fdr'); BOXR.position.y = -0.1; REC.add(BOXR);

/* ---------- Crashtests: je ein Prüfstand, Zeit u 0 … 1 ---------- */
const RIG = {}, TD = 14;                                              // Dauer eines Tests im Bild (s)
const hot = mStd('#ff5a00', { roughness: 0.55, emissive: '#ff3a08', emissiveIntensity: 0 });
(function rigs() {
  const frame = mStd('#39424e', { metalness: 0.6, roughness: 0.4 }), yel = mStd('#f2c21a', { roughness: 0.45 });
  const mk = k => { const g = group(REC); RIG[k] = { g }; return RIG[k]; };
  { const r = mk('shock'), g = r.g; mesh(new T.CylinderGeometry(1.25, 1.25, 6.4, 40, 1, true), mStd('#8fa3b8', { metalness: 0.3, roughness: 0.2, side: T.DoubleSide, transparent: true, opacity: 0.3, depthWrite: false }), g, [-6.2, 2.2, 0], [0, 0, Math.PI / 2]); for (const x of [-9, -6.4, -3.6]) { mesh(new T.TorusGeometry(1.32, 0.12, 10, 40), frame, g, [x, 2.2, 0], [0, Math.PI / 2, 0]); mesh(new T.BoxGeometry(0.4, 1.6, 1.6), frame, g, [x, 0.2, 0]); } mesh(new T.CylinderGeometry(1.7, 1.7, 2.4, 40), yel, g, [-10.6, 2.2, 0], [0, 0, Math.PI / 2]);
    mesh(new T.BoxGeometry(1.6, 5.4, 5.0), concM, g, [6.4, 2.1, 0]); mesh(new T.BoxGeometry(0.4, 4.2, 4.0), steelM, g, [5.4, 2.2, 0]);
    r.hc = mesh(new T.BoxGeometry(1.8, 2.6, 2.6), new T.MeshStandardMaterial({ map: canvasTex(256, 256, c => { c.fillStyle = '#c7ccd2'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#6d7681'; c.lineWidth = 3; for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { const x = i * 34 + (j % 2) * 17, y = j * 30; c.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19); } c.stroke(); } }).t, metalness: 0.7, roughness: 0.4 }), g, [4.3, 2.2, 0]); r.c = csmu(g); r.c.position.y = 2.2; r.c.scale.setScalar(1.1);
    r.set = u => { const s = smooth(u, 0.30, 0.42), hit = 0.42; const x = u < hit ? lerp(-7.5, 2.3, s * s) : 2.3 + 1.0 * smooth(u, hit, hit + 0.05); r.c.position.x = x; const q = 1 - 0.62 * smooth(u, hit, hit + 0.05); r.hc.scale.x = q; r.hc.position.x = 5.2 - 0.9 * q; }; }
  { const r = mk('pin'), g = r.g; for (const z of [-1.5, 1.5]) mesh(new T.CylinderGeometry(0.1, 0.1, 9.6, 14), steelM, g, [0, 4.4, z]); mesh(new T.BoxGeometry(1.2, 0.5, 4), frame, g, [0, 9.3, 0]); mesh(new T.BoxGeometry(4, 0.6, 4.2), concM, g, [0, -0.3, 0]); mesh(new T.BoxGeometry(2, 0.5, 1.6), frame, g, [0, 0.25, 0]);
    r.w = group(g); mesh(new T.CylinderGeometry(1.05, 1.05, 1.7, 40), darkM, r.w, [0, 1.7, 0]); mesh(new T.BoxGeometry(0.5, 0.35, 3.4), yel, r.w, [0, 2.3, 0]); mesh(new T.CylinderGeometry(0.1, 0.1, 0.8, 16), steelM, r.w, [0, 0.5, 0]); mesh(new T.CylinderGeometry(0.1, 0.035, 0.18, 16), steelM, r.w, [0, 0.05, 0]); mesh(new T.PlaneGeometry(1.5, 0.6), textM([['227 kg', 150, 0.5]], 512, 205), r.w, [0, 1.7, 1.07]); mesh(new T.PlaneGeometry(1.5, 0.6), textM([['227 kg', 150, 0.5]], 512, 205), r.w, [0, 1.7, -1.07], [0, Math.PI, 0]);
    r.c = csmu(g); r.c.position.y = 1.35; r.set = u => { const a = 0.3, b = 0.4, top = 5.9, y0 = 2.14; let y; if (u < a) y = top; else if (u < b) { const k = (u - a) / (b - a); y = top - (top - y0) * k * k; } else { const k = (u - b) / 0.09; y = y0 + (k < 1 ? 0.4 * 4 * k * (1 - k) : k < 1.6 ? 0.12 * 4 * ((k - 1) / 0.6) * (1 - (k - 1) / 0.6) : 0) - 0.04; } r.w.position.y = y; }; }
  { const r = mk('crush'), g = r.g; for (const x of [-2.1, 2.1]) for (const z of [-1.2, 1.2]) mesh(new T.CylinderGeometry(0.16, 0.16, 7, 18), steelM, g, [x, 3.1, z]); mesh(rbox(5.4, 0.8, 3.4, 0.1), frame, g, [0, -0.1, 0]); mesh(rbox(5.4, 0.9, 3.4, 0.1), frame, g, [0, 6.6, 0]); mesh(new T.CylinderGeometry(0.95, 0.95, 1.5, 36), yel, g, [0, 5.6, 0]);
    r.p = group(g); mesh(rbox(3.0, 0.4, 2.6, 0.08), steelM, r.p, [0, 0.2, 0]); mesh(new T.CylinderGeometry(0.6, 0.6, 3.2, 32), steelM, r.p, [0, 1.9, 0]); r.c = csmu(g); r.c.position.y = 1.23; r.set = u => { r.p.position.y = lerp(3.5, 2.15, smooth(u, 0.05, 0.25)); }; }
  { const r = mk('fire'), g = r.g; mesh(new T.CylinderGeometry(2.0, 1.7, 0.6, 40, 1, true), mStd('#2b3037', { metalness: 0.5, roughness: 0.6, side: T.DoubleSide }), g, [0, 0.1, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new T.CylinderGeometry(0.09, 0.12, 0.5, 10), darkM, g, [Math.cos(a) * 1.1, 0.15, Math.sin(a) * 1.1]); } for (const z of [-1.0, 1.0]) for (const x of [-1.5, 1.5]) mesh(new T.CylinderGeometry(0.07, 0.07, 2.2, 10), darkM, g, [x, 0.8, z]); for (const z of [-0.45, 0.45]) mesh(new T.BoxGeometry(3.4, 0.09, 0.09), darkM, g, [0, 1.85, z]); for (const x of [-1.5, 1.5]) mesh(new T.BoxGeometry(0.09, 0.09, 2.1), darkM, g, [x, 1.85, 0]);
    r.c = csmu(g, hot); r.c.position.y = 2.72; r.set = u => { hot.emissiveIntensity = 1.5 * smooth(u, 0.06, 0.6) * (1 - 0.8 * smooth(u, 0.82, 1)); }; }
  { const r = mk('deep'), g = r.g; mesh(new T.CylinderGeometry(2.6, 2.7, 0.7, 56), frame, g, [0, -0.1, 0]); mesh(new T.CylinderGeometry(2.6, 2.6, 0.6, 56), frame, g, [0, 6.4, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(new T.CylinderGeometry(0.1, 0.1, 6.6, 10), steelM, g, [Math.cos(a) * 2.42, 3.1, Math.sin(a) * 2.42]); mesh(new T.CylinderGeometry(0.19, 0.19, 0.2, 6), steelM, g, [Math.cos(a) * 2.42, 6.8, Math.sin(a) * 2.42]); }
    r.wat = mStd('#2b86b5', { transparent: true, opacity: 0.38, roughness: 0.05, depthWrite: false }); const w = mesh(new T.CylinderGeometry(2.1, 2.1, 5.8, 48), r.wat, g, [0, 3.15, 0]); w.renderOrder = 3; w.userData.ns = 1; r.c = csmu(g); r.c.position.y = 2.6; for (const z of [-0.5, 0.5]) mesh(new T.BoxGeometry(3.4, 0.1, 0.12), steelM, g, [0, 1.7, z]);
    r.b = []; for (let i = 0; i < 26; i++) { const m = mesh(new T.SphereGeometry(0.04 + 0.05 * rnd(), 8, 6), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.05 }), g); m.userData = { a: rnd() * TAU, r: 0.9 + rnd() * 0.9, p: rnd(), ns: 1 }; r.b.push(m); }
    const c0 = lin('#3f9ac4'), c1 = lin('#04182e'); r.set = (u, t) => { const d = smooth(u, 0.05, 0.6); r.wat.color.copy(c0).lerp(c1, d); r.wat.opacity = 0.34 + 0.3 * d; r.c.scale.setScalar(1 - 0.012 * d); for (const m of r.b) { const q = m.userData, k = (q.p + t * 0.12) % 1; m.position.set(Math.cos(q.a) * q.r, 0.5 + k * 5.3, Math.sin(q.a) * q.r); m.scale.setScalar(1 - 0.75 * d); m.visible = d < 0.95; } }; }
  for (const k in RIG) RIG[k].g.traverse(o => { if (o.isMesh && !o.userData.ns) { o.castShadow = true; o.receiveShadow = true; } });
})();

/* ---------- Endlosspeicher als Ring: der Schreibkopf oben überschreibt das Älteste ---------- */
const LOOP = group(REC, [0, 3.7, 0]), LR = 2.7;
const loopU = { uEv: { value: 0 }, uW: { value: 0.03 }, uN: { value: 50 }, uNow: { value: 0 }, uC0: { value: lin('#1d6fe0') }, uC1: { value: lin('#a9c4e6') }, uC2: { value: lin('#d6246e') } };
{ const m = new T.ShaderMaterial({ uniforms: loopU, extensions: { derivatives: true }, vertexShader: 'varying vec2 vP; varying vec3 vN2; varying vec3 vV; void main(){ vP = position.xy; vN2 = normalMatrix * normal; vec4 q = modelViewMatrix * vec4(position, 1.0); vV = -q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: `uniform float uEv, uW, uN, uNow; uniform vec3 uC0, uC1, uC2; varying vec2 vP; varying vec3 vN2; varying vec3 vV;
void main(){ float age = fract(atan(vP.x, vP.y) / 6.2831853 + 1.0); vec3 c = mix(uC0, uC1, age); float s = fract((age - uNow) * uN); c *= 0.80 + 0.20 * step(0.08, s);
  if (age >= uEv - uW && age <= uEv && uEv < 1.0 + uW) c = uC2 * 1.35; if (age < 0.004 || age > 0.996) c = vec3(1.0);
  float d = abs(dot(normalize(vN2), normalize(vV))); gl_FragColor = vec4(c * (0.55 + 0.6 * d), 1.0); }` });
  const s = new T.Shape(); s.absarc(0, 0, LR, 0, TAU, false); const h = new T.Path(); h.absarc(0, 0, LR - 0.75, 0, TAU, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 160 }); g.translate(0, 0, -0.25); const r = mesh(g, m, LOOP); r.castShadow = true;
  mesh(new T.ConeGeometry(0.3, 0.6, 24), mStd('#e0364b', { emissive: '#e0364b', emissiveIntensity: 0.4 }), LOOP, [0, LR + 0.38, 0], [Math.PI, 0, 0]); mesh(rbox(0.7, 0.35, 0.9, 0.08), darkM, LOOP, [0, LR + 0.82, 0]); mesh(new T.CylinderGeometry(0.12, 0.2, 1.2, 16), darkM, LOOP, [0, -LR - 0.75, 0]); }

/* ---------- Recorder im Heck und ihre Datenwege ---------- */
const ACR = group(ACF), RFX = 35.4, RY = FLY - 0.42;
const RF = makeRecorder('fdr'), RC = makeRecorder('cvr'); for (const [r, X, col] of [[RF, RFX - 0.55, C.fdr], [RC, RFX + 0.45, C.cvr]]) { r.scale.setScalar(0.17); r.position.set(OX - X, RY - 0.1, -0.28); ACR.add(r); r.led = mesh(new T.SphereGeometry(0.035, 12, 8), new T.MeshBasicMaterial({ color: lin(col) }), ACR, [OX - X, RY + 0.28, -0.28]); }
const flowMs = [];
function flowPipe(pts, r, col, sp) {
  const cu = new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.12), L = cu.getLength(), m = new T.ShaderMaterial({ transparent: true, uniforms: { uC: { value: lin(col) }, uT: { value: 0 }, uL: { value: L }, uOn: { value: 1 }, uS: { value: sp || 3 } },
    vertexShader: 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC; uniform float uT, uL, uOn, uS; varying float vU; void main(){ float f = fract(vU * uL / 1.6 - uT * uS / 1.6), p = smoothstep(0.55, 0.95, f) * uOn; gl_FragColor = vec4(mix(uC * mix(0.25, 0.75, uOn), uC * 1.4 + 0.5, p), mix(0.45, 1.0, uOn)); }' });
  const o = mesh(new T.TubeGeometry(cu, Math.max(20, Math.round(L * 3)), r, 8, false), m); flowMs.push(m); return o;
}
const FDG = group(ACR), CVG = group(ACR), BAY = V(OX - 6.6, FLY - 1.0, -0.25), YL = FLY - 0.32;
const SRC = { air: [2.4, 2.9, -1.55, 'Pitot tube and angle of attack vane', 'speed, altitude, angle of attack'], eng: [17.6, 2.6, -5.75, 'Engine sensors', 'N1, EGT, fuel flow'], gear: [21.9, 2.0, -3.3, 'Landing gear and brakes', 'air/ground, brake pressure'], ctl: [41.4, 0, 0, 'Control surfaces', 'position of every surface'], fc: [3.0, FLY + 0.55, -0.2, 'Sidesticks and levers', 'what the pilots ordered'] };
{ const q = (X, y, z) => V(OX - X, y, z), pp = (p, r) => FDG.add(flowPipe(p, r || 0.03, C.fdr, 3));
  pp([q(2.4, 2.9, -1.5), q(3.4, 2.6, -1.2), q(5.4, 2.35, -0.5), BAY]); pp([q(17.6, 2.7, -5.75), q(18.2, 3.05, -4.6), q(18.6, 2.9, -2.4), q(17, YL - 0.35, -0.75), q(9, YL - 0.35, -0.75), BAY]); pp([q(21.9, 2.0, -3.3), q(21.6, 2.75, -3.0), q(20.8, 2.75, -1.6), q(18, YL - 0.5, -0.85), q(9, YL - 0.5, -0.85), BAY]);
  pp([q(41.4, 5.0, -0.2), q(39.0, 4.9, -0.25), q(37.6, FLY + 0.35, 0.15), q(36.2, FLY - 0.12, 0.35), q(33.5, YL - 0.1, 0.3), q(30, YL - 0.4, -0.5), q(9, YL - 0.62, -0.95), BAY]); pp([q(3.0, FLY + 0.5, -0.25), q(3.4, FLY - 0.4, -0.25), q(5, FLY - 0.7, -0.25), BAY]);
  mesh(rbox(1.0, 0.42, 0.6, 0.05), mStd('#8fa3bd', { metalness: 0.5, roughness: 0.4, emissive: C.fdr, emissiveIntensity: 0.15 }), FDG, [BAY.x, BAY.y, BAY.z]);
  pp([BAY, q(8.4, YL - 0.1, -0.5), q(20, YL - 0.1, -0.5), q(33.6, YL - 0.1, -0.5), q(RFX - 0.98, RY + 0.02, -0.28)], 0.06);
  const YC = FLY + 2.15, cc = (p, r) => CVG.add(flowPipe(p, r || 0.022, C.cvr, 3)), J = q(5.2, YC, -0.2);
  cc([q(2.68, 4.6, -0.56), q(2.95, 4.72, -0.78), q(3.9, FLY + 1.65, -0.42), J]); cc([q(2.68, 4.6, 0.56), q(2.95, 4.72, 0.78), q(3.9, FLY + 1.7, 0.3), J]); cc([q(3.05, FLY + 1.92, 0), q(4.0, FLY + 2.05, -0.1), J], 0.028); cc([q(4.7, FLY + 1.1, 0.35), q(4.9, FLY + 1.8, 0.1), J]);
  cc([J, q(8, YC + 0.03, -0.25), q(20, YC + 0.03, -0.25), q(34.6, YC, -0.25), q(36.4, FLY + 1.3, -0.3), q(RFX + 0.45, RY + 0.3, -0.28)], 0.05);
  for (const p of [[2.68, 4.6, -0.56], [2.68, 4.6, 0.56], [4.7, FLY + 1.1, 0.35]]) mesh(new T.SphereGeometry(p[0] < 3 ? 0.024 : 0.045, 12, 8), mStd('#1b1e22'), CVG, [OX - p[0], p[1], p[2]]); mesh(new T.BoxGeometry(0.16, 0.08, 0.12), mStd('#1b1e22', { emissive: C.cvr, emissiveIntensity: 0.5 }), CVG, [OX - 3.05, FLY + 1.92, 0]); }
